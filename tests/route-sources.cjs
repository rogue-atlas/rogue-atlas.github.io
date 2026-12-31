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
  const source=(target,monsters,note='')=>({target,monsters,note,revision:1});
  rows.push(source('Skeleton Necklace',['Death']),source("Demon's Chain",['Demon','Infernal']),
    source('Energy Trident',['Floating Horror']),source('Beastslayer tatters',['Black Dragon']),
    source('Corrosion Protector',[],'Quest <test>'),source('Black Dragon Scale',['Lich']),
    source('Poison Trident',['Orc']));
  await page.goto(site+'index.html');
  await page.waitForSelector('#sourceReference:not([hidden])');
  const result=await page.evaluate(()=>{
   for(const mode of ['gear','xp'])for(const weapon of family.options)for(const biome of goal.options){
    priorityMode.value=mode;family.value=weapon.value;goal.value=biome.value;loadFamily();
    if(!document.querySelector('#s0 .quick'))throw Error('Missing opening route');
   }
   family.value='Polearm';loadFamily();
   const seen=[];
   for(const mode of ['gear','xp']){
    priorityMode.value=mode;
    for(const destination of ['Necropolis','Hell','Abyss Keep']){
     goal.value=destination;rebuild();
     const loot=rows.slice(3).flatMap((_,i)=>huntPlan.camps(i+3).flatMap(c=>c.loot));
     for(const t of loot){
      const row=dropSources.saved.get(t.name);
      if(row&&!t.yes.every(n=>row.monsters.includes(n)))throw Error(t.name+' has stale source');
     }
     seen.push([destination,mode,...new Set(loot.map(t=>t.name).filter(n=>dropSources.saved.has(n)))]);
    }
   }
   return {seen,old:loot('Beholder')[0].some(w=>w[0]==='Poison Trident'),
    added:loot('Orc')[0].some(w=>w[0]==='Poison Trident'),
    note:$('sourceReference').textContent.includes('Quest <test>'),
    oldPerk:mons['Floating Horror'].perks.includes('Beastslayer'),
    newPerk:mons['Black Dragon'].perks.includes('Beastslayer')};
  });
  assert(result.added&&!result.old&&result.note&&!result.oldPerk&&result.newPerk);
  for(const [dest,mode,...hits] of result.seen){
   const expected={'Necropolis':'Skeleton Necklace','Hell':"Demon's Chain",'Abyss Keep':'Beastslayer tatters'}[dest];
   assert(hits.includes(expected),JSON.stringify([dest,mode,hits]));
   assert(!hits.includes('Corrosion Protector'));
  }
  rows.length=0;
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForSelector('#sourceReference[hidden]',{state:'attached'});
  assert(await page.evaluate(()=>mons['Floating Horror'].perks.includes('Beastslayer')&&loot('Beholder')[0].some(w=>w[0]==='Poison Trident')));
  assert.deepEqual(errors,[]);
  console.log('Standard route source overrides and reset passed.');
 }finally{await browser.close()}
})();
