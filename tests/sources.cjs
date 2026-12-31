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
   if(method==='GET')return reply(rows);
   if(!admin)return reply({},403);
   if(method==='POST')rows.push({...req.postDataJSON(),revision:1});
   if(method==='PATCH')Object.assign(rows[0],req.postDataJSON());
   if(method==='DELETE')return reply(rows.splice(0));
   return reply(rows);
  });
  await page.goto(site+'sources.html');
  assert(await page.isHidden('#desk'));
  await page.click('#signIn');
  await page.fill('[type=email]','admin@example.test');
  await page.fill('[type=password]','test');
  await page.click('#adminAuth .gold');
  await page.waitForSelector('.entry');
  console.log(await page.innerText('#total'));
  assert.equal(await page.locator('.entry').count(),41);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.fill('#query','Disease');
  await page.locator('.entry button').first().click();
  await page.fill('#find','Floating Horror');
  await page.click('#choices button');
  await page.fill('#note','Example only');
  await page.click('#sourceForm .gold');
  await page.waitForSelector('#editor',{state:'hidden'});
  assert.equal(rows[0].target,"Disease's Bane");
  await page.reload();
  await page.selectOption('#view','Saved');
  await page.click('.entry button');
  await page.fill('#note','Revised');
  await page.click('#sourceForm .gold');
  await page.waitForSelector('#editor',{state:'hidden'});
  assert.equal(rows[0].note,'Revised');
  const hash=await page.evaluate(()=>{
   const build=pvp.blank();
   build.gear[6]={code:[...pvp.items.values()].find(i=>i.name==="Disease's Bane").code,rarity:3};
   return pvp.encode(build);
  });
  await page.goto(site+'index.html'+hash);
  await page.waitForSelector('#buildStops :text("Revised")');
  assert.match(await page.innerText('#buildStops'),/Floating Horror/);
  await page.goto(site+'sources.html');
  await page.selectOption('#view','Saved');
  await page.click('.entry button');
  await page.click('#resetSource');
  await page.waitForSelector('#editor',{state:'hidden'});
  assert.equal(rows.length,0);
  assert.deepEqual(errors,[]);
  console.log('Source workflow passed.');
 }finally{await browser.close()}
})();
