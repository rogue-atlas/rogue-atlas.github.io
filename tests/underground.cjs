const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const p=await b.newPage({viewport:{width:375,height:812}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(4000);
  await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
  await p.click('#cavePanel>summary');
  await p.click('#caveOptions [data-choice="cave7944_2520"]');
  await p.waitForSelector('#s2 .quick:has-text("Wraith")');
  assert.match(await p.innerText('#s2>.directions'),/NE NK/);
  await p.selectOption('#caveOptions select','6');
  await p.click('#caveOptions [data-choice="cave4984_1496"]');
  await p.waitForSelector('#s6 .quick:has-text("Storm Giant")');
  assert.match(await p.innerText('#s6>.directions'),/Storm Giant Lair/);
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  const issue=await p.evaluate(()=>{
   const failures=[];
   const cfg=openingPlan.settings;
   const leg=(a,b)=>travelPlan.trip(a,b,cfg);
   const near=leg([4982,1468],[4984,1496]);
   if(near?.tiles!==28||near.steps.length)failures.push('walk');
   if(!leg(hubs[4],hubs[1]).steps.length||leg(hubs[1],hubs[4]).steps.some(s=>s.name==='NK → Parian'))failures.push('one-way');
   for(const n of travelPlan.ids){
    const path=leg(hubs[0],point(n));
    if(!path?.steps.some(s=>s.a[0]<4096&&s.b[0]>=4096)||!leg(point(n),hubs[0]))failures.push(n);
    if(path.seconds!==path.tiles/cfg.speed+path.steps.length*cfg.hop)failures.push('cost '+n);
   }
   for(const f of family.options){
    family.value=f.value;loadFamily();
    for(let i=2;i<rows.length;i++)for(const n of rows[i].filter(travelPlan.cave)){
     const before=picks[i];picks[i]=n;
     try{
      const html=card(i);
      if(html.includes('NaN')||html.includes('undefined'))failures.push([f.value,n,i]);
     }catch(e){failures.push([f.value,i,n,e.message])}
     if(before)picks[i]=before;else delete picks[i];
    }
   }
   return failures.slice(0,5);
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(issue,[]);
  console.log('Underground access, walking, portal direction, mixed camps, mobile pinning and route cards passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
