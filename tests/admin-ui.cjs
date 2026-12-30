// Browser workflow against an isolated REST fixture. See admin-policies.cjs for actual RLS checks.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const page=await browser.newPage({viewport:{width:375,height:812}});
  page.setDefaultTimeout(3500);
  const site='https://example.test/',rows=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.route(site+'**',r=>{
   const name=new URL(r.request().url()).pathname.slice(1);
   if(name==='atlas-config.js')return r.fulfill({contentType:'text/javascript',body:"const atlasConfig={url:'https://fixture.supabase.co',key:'sb_publishable_fixture'}"});
   if(name==='collection.js')errors.push('Loaded legacy public data');
   return fs.existsSync(name)?r.fulfill({path:name}):r.fulfill({status:404});
  });
  await page.route('https://fixture.supabase.co/**',r=>{
   const req=r.request(),url=new URL(req.url()),method=req.method(),admin=req.headers().authorization==='Bearer admin';
   const reply=(json,status=200)=>r.fulfill({json,status,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}});
   if(method==='OPTIONS')return reply({});
   if(url.pathname.endsWith('token'))return reply({access_token:req.postDataJSON().email.split('@')[0],expires_in:3600});
   if(url.pathname.endsWith('logout'))return reply({});
   if(url.pathname.endsWith('atlas_admins'))return reply(admin?[{user_id:'1'}]:[]);
   const matches=rows.filter(x=>(admin||x.published)&&(!url.searchParams.has('slug')||url.searchParams.get('slug')==='eq.'+x.slug));
   if(method==='GET')return reply(matches);
   if(!admin)return reply({},403);
   if(method==='POST'){rows.push(req.postDataJSON());return reply(rows,201)}
   if(method==='PATCH'){Object.assign(matches[0],req.postDataJSON());return reply(matches)}
   return reply({},400);
  });
  async function login(user){
   await page.click('#signIn');
   await page.fill('[type=email]',user+'@example.test');await page.fill('[type=password]','fixture');
   await page.click('#adminAuth .gold');
  }
  await page.goto(site+'builds.html');
  assert.equal(await page.locator('#publishBuild').count(),0);
  await login('member');await page.waitForSelector('#adminAuth [role=alert]:not(:empty)');
  await page.click('#adminAuth [type=button]');
  assert.equal(await page.locator('#publishBuild').count(),0);
  await page.fill('#name','Sample <img>');
  await page.fill('#description','Example <b>summary</b>');
  await page.selectOption('#slot0 [data-k=code]','w842');
  await login('admin');await page.click('#publishBuild');
  await page.click('#adminBar a');await page.waitForSelector('.visibility');
  assert.equal(await page.textContent('h1'),'Sample <img>');
  const direct=page.url();
  await page.click('.visibility');await page.waitForSelector('h1:has-text("Hidden")');
  assert.equal(rows[0].published,false);
  await page.click('#endSession');await page.waitForSelector('text=Build unavailable',{state:'visible'});
  assert.equal(await page.locator('.piece,.visibility,.feature').count(),0);
  await login('admin');await page.click('.visibility');
  await page.waitForSelector('.visibility:has-text("Hide build")');
  await page.click('#endSession');await page.waitForSelector('#signIn');
  await page.goto(direct);await page.waitForSelector('.piece');
  assert.equal(await page.locator('.visibility').count(),0);
  await page.goto(site+'library.html');await page.waitForSelector('.feature');
  assert.equal(await page.locator('.feature img,.feature p b').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Admin publish, hide, hidden direct page, restore, sign out and public controls passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
