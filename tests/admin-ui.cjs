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
   if(method==='POST'){rows.push({...req.postDataJSON(),created_at:'2026-12-30T17:00:00+00:00'});return reply(rows,201)}
   if(method==='DELETE'){
    if(matches.length!==1||url.searchParams.get('created_at')!=='eq.'+matches[0].created_at)return reply([]);
    rows.splice(rows.indexOf(matches[0]),1);return reply(matches);
   }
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
  for(const width of [375,820,1920]){
   await page.setViewportSize({width,height:840});
   const right=await page.evaluate(()=>innerWidth-document.querySelector('header #signIn').getBoundingClientRect().right);
   assert.ok(right>=0&&right<40);
   assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  }
  await page.setViewportSize({width:375,height:812});
  await login('member');await page.waitForSelector('#adminAuth [role=alert]:not(:empty)');
  await page.click('#adminAuth [type=button]');
  assert.equal(await page.locator('#publishBuild').count(),0);
  await page.fill('#name','Sample <img>');
  await page.fill('#description','Example <b>summary</b>');
  await page.selectOption('#slot0 [data-k=code]','w842');
  await login('admin');await page.click('#publishBuild');
  await page.click('#adminBar [role=status] a');await page.waitForSelector('.visibility');
  assert.equal(await page.textContent('h1'),'Sample <img>');
  const direct=page.url();
  await page.click('#adminEdit');await page.waitForSelector('#saveChanges');
  assert.equal(await page.inputValue('#name'),'Sample <img>');
  assert.equal(await page.locator('#publishBuild,#save').count(),0);
  await page.fill('#name','Renamed');
  await page.fill('#editSummary','New summary');
  await page.fill('#description','Edited description');
  await page.fill('#character [data-k=str]','85');
  await page.click('#saveChanges');await page.waitForSelector('.visibility');
  assert.equal(page.url(),direct);
  assert.equal(rows.length,1);
  assert.equal(rows[0].build.str,85);
  assert.equal(rows[0].summary,'New summary');
  assert.equal(await page.textContent('#summary'),'Edited description');
  assert.equal(await page.textContent('h1'),'Renamed');
  await page.click('.visibility');await page.waitForSelector('h1:has-text("Hidden")');
  assert.equal(rows[0].published,false);
  await page.click('#adminDelete');
  assert.match(await page.textContent('#deleteTitle'),/Renamed/);
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Cancel');
  await page.keyboard.press('Escape');
  await page.click('#adminDelete');await page.click('#confirmDelete [autofocus]');
  assert.equal(rows.length,1);
  await page.click('#adminEdit');await page.waitForSelector('#saveChanges');
  const editURL=page.url();
  await page.fill('#description','Hidden revision');
  await page.click('#saveChanges');await page.waitForSelector('h1:has-text("Hidden")');
  assert.equal(page.url(),direct);
  assert.equal(rows[0].published,false);
  assert.equal(rows[0].build.description,'Hidden revision');
  assert.equal(rows.length,1);
  await page.click('#endSession');await page.waitForSelector('text=Build unavailable',{state:'visible'});
  assert.equal(await page.locator('.piece,.visibility,.feature').count(),0);
  await page.goto(editURL);await page.waitForSelector('#signIn');
  assert.equal(await page.locator('#saveChanges').count(),0);
  assert.equal(await page.isVisible('#name'),false);
  await page.goto(direct);
  await login('admin');await page.click('.visibility');
  await page.waitForSelector('.visibility:has-text("Hide build")');
  await page.click('#endSession');await page.waitForSelector('#signIn');
  await page.goto(direct);await page.waitForSelector('.piece');
  assert.equal(await page.locator('.visibility,#adminEdit,#adminDelete').count(),0);
  await page.goto(site+'library.html');await page.waitForSelector('.feature');
  assert.equal(await page.locator('.feature img,.feature p b').count(),0);
  await page.goto(direct);
  await login('admin');await page.waitForSelector('#adminDelete');
  rows.push({...rows[0],slug:'untouched'});
  await page.click('#adminDelete');await page.click('#confirmDelete .danger');
  await page.waitForURL(site+'library.html');
  assert.deepEqual(rows.map(x=>x.slug),['untouched']);
  await page.goto(direct);await page.waitForSelector('text=Build unavailable');
  assert.deepEqual(errors,[]);
  console.log('Admin publish, hide, hidden direct page, restore, cancel, delete, sign out and public controls passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
