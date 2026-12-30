const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../builds.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
  const page=await browser.newPage({viewport:{width:375,height:812}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  async function checkPanel(){
   assert.doesNotMatch(await page.textContent('#stats'),/Dexterity breakdown|Excluded from totals/i);
   const headings=await page.locator('#stats .statGroup h3').allTextContents();
   assert.deepEqual(headings.slice(0,4),['Attributes','Defence','Offense','Ailments']);
   assert.match(headings[4],/^Active perks/);
   assert.equal(await page.locator('#stats details .perkList').count(),0);
   assert.ok(await page.locator('#stats .perkList li').first().isVisible());
  }
  await checkPanel();
  const count=await page.evaluate(()=>{
   for(const item of pvp.items.values()){
    const b=pvp.blank(),i=pvp.slots.indexOf(item.slot);
    b.gear[i]=pvp.normalize(i,{code:item.code,rarity:4,mastery:10});
    const c=calculate(b);
    if(!Number.isInteger(c.ac)||Object.values(c).some(Number.isNaN)||c.res.some(Number.isNaN)||item.family&&!c.dps)throw Error(item.name);
   }
   return pvp.items.size;
  });
  const field=(i,k)=>'#slot'+i+' [data-k="'+k+'"]';
  const ticks=await page.evaluate(()=>{
   const b=pvp.blank();
   b.gear[0]=pvp.normalize(0,{code:'w638',rarity:2,mastery:5,key:'Infectious',perk:'Epidemic',tier:2});
   const a=calculate(b),d=statusDamage(a,100)[2];
   b.gear[0].key='';
   const noKey=calculate(b);
   b.gear[0].mastery=0;
   const base=calculate(b);
   return [d.tick,d.total,a.disease.chance-noKey.disease.chance,statusDamage(noKey,100)[2].tick,
    Math.round(a.averageHit/base.averageHit*1000),statusDamage(a,100)[0].active,statusDamage(a,100)[1].active];
  });
  assert.deepEqual(ticks,[42,4200,5,42,1025,false,false]);
  const rates=await page.evaluate(()=>{
   function check(code,key,perk,trinket){
    const b=pvp.blank();
    b.gear[0]=pvp.normalize(0,{code,rarity:2,mastery:5,key,perk,tier:2});
    b.gear[6]=pvp.normalize(6,{code:trinket});
    const s=calculate(b);
    return [s.poison.chance,s.disease.chance];
   }
   return [
    check('w847','Venomous','Lethal Toxins'),
    check('w638','Infectious','Epidemic'),
    check('w842','Venomous','Lethal Toxins','a1000'),
    check('w842','Infectious','Epidemic'),
    check('w847','Venomous','Lethal Toxins','a1026'),
    check('w847','Infectious','Epidemic','a1027')
   ];
  });
  assert.deepEqual(rates,[[0,0],[0,35],[0,0],[30,0],[16,0],[0,null]]);
  assert.equal(await page.inputValue('[data-k=skill]'),'110');
  await page.fill('[data-k=skill]','100');
  await page.fill('#name','Test & check');
  await page.fill('#description','Poison & bleed\n<test> description');
  assert.equal(await page.evaluate(()=>build.description),'Poison & bleed\n<test> description');
  await page.fill('#character [data-k=str]','100');
  await page.fill('#character [data-k=dex]','85');
  await page.fill('#character [data-k=con]','38');
  assert.equal(await page.textContent('#points'),'0 points left');
  await page.selectOption(field(0,'code'),'w847');
  await page.selectOption(field(0,'perk'),'Lifesteal');
  await page.selectOption(field(0,'mastery'),'10');
  await page.selectOption(field(0,'key'),'Precision');
  await page.fill(field(0,'str'),'12');
  await page.fill(field(0,'dex'),'15');
  const s=await page.evaluate(()=>calculate(build));
  assert.equal(s.str,112);assert.equal(s.dex,88);assert.equal(s.con,43);
  assert.equal(s.hp,2174);assert.equal(s.crit,39);assert.equal(s.life,8);
  assert.equal(s.dexReduction,8800/888);
  const elf=await page.evaluate(()=>calculate({...build,race:'Elf'}));
  assert.equal(elf.dex,98);
  assert.equal(elf.crit,s.crit);
  assert.equal(elf.dexReduction,9800/898);
  assert.equal(s.hit,5);assert.equal(s.res[0],4);
  assert.ok(Math.abs(s.bleed-11.2)<.001);
  await page.selectOption(field(0,'mastery'),'4');
  assert.equal(await page.evaluate(()=>calculate(build).crit),34);
  await page.selectOption(field(0,'rarity'),'1');
  assert.equal(await page.evaluate(()=>calculate(build).life),0);
  for(const [idx,id] of ['a233','a40','a825','a627','a447','a1022'].entries()){
   await page.selectOption(field(idx+1,'code'),id);
   await page.selectOption(field(idx+1,'perk'),'Lifesteal');
  }
  assert.equal(await page.evaluate(()=>calculate(build).life),24);
  await page.click('#max');
  await page.selectOption(field(1,'key'),'Vitality');
  await page.selectOption(field(2,'key'),'Vitality');
  assert.ok(await page.evaluate(()=>calculate(build).warnings.some(x=>x.includes('only applies once'))));
  await page.click('#share');
  assert.ok((await page.inputValue('#link')).startsWith('https://rogue-atlas.github.io/builds.html#pvp1='));
  await page.click('#save');
  const snapshot=await page.evaluate(()=>pvp.encode(build));
  await page.reload();await page.selectOption('#saved','0');
  assert.equal(await page.evaluate(()=>pvp.encode(build)),snapshot);
  await page.goto(url+snapshot);await page.reload();
  assert.equal(await page.evaluate(()=>pvp.encode(build)),snapshot);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await page.selectOption('#priority','gear');await page.click('#plan');
  await page.waitForSelector('#buildItems .buildItem');
  assert.equal(await page.inputValue('#priorityMode'),'gear');
  assert.equal(await page.locator('#buildItems .buildItem').count(),7);
  assert.ok(await page.locator('#buildStops').innerText());
  await page.click('#libraryLink');await page.waitForSelector('#slot0');
  assert.equal(await page.evaluate(()=>pvp.encode(build)),snapshot);
  assert.equal(await page.inputValue('#description'),'Poison & bleed\n<test> description');
  await page.goto(new URL('library.html',url).href);
  await page.click('.feature[href$="=venombleeder"]');await page.waitForSelector('#edit');
  assert.equal(await page.locator('.piece').count(),7);
  assert.match(await page.textContent('#stats'),/Poison chance53%/);
  await page.click('[data-ticks] summary');
  assert.ok(!await page.isVisible('[data-ticks] input'));
  await page.selectOption('[data-ticks] select','manual');
  await page.fill('[data-ticks] input','100');
  assert.equal(await page.textContent('[data-effect=Bleed]'),'16.5');
  assert.equal(await page.textContent('[data-effect=Poison]'),'37');
  assert.equal(await page.textContent('[data-effect=Disease]'),'—');
  assert.match(await page.textContent('[data-math]'),/370 damage over 20s/);
  assert.match(await page.textContent('#stats'),/110 trained \+ 10 racial = 120 effective/);
  assert.match(await page.textContent('#stats'),/Damage reduction14\.71%/);
  assert.match(await page.textContent('#stats'),/Crit chance42\.2%/);
  await checkPanel();
  assert.equal(await page.locator('.perkList li').count(),7);
  assert.match(await page.textContent('#stats'),/Armour282HP/);
  const desc=await page.textContent('#summary');
  assert.ok(desc.includes('Toxic Shell'));
  const detail=page.url();
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await page.click('#edit');await page.waitForSelector('#slot0');
  assert.equal(await page.inputValue('#description'),desc);
  assert.equal(await page.inputValue('#name'),'VenomBleeder');
  assert.equal(await page.inputValue('[data-k=skill]'),'110');
  assert.equal(await page.evaluate(()=>calculate(build).melee.toFixed(2)),'5.99');
  const matrix=await page.evaluate(()=>{
   const b=structuredClone(build);
   const skills=['Komodan','Elf','Human'].map(race=>{b.race=race;return calculate(b).effectiveSkill});
   b.race='Komodan';b.skill=pvp.items.get(b.gear[0].code).req-1;
   return [...skills,calculate(b).warnings.some(x=>x.includes('trained skill'))];
  });
  assert.deepEqual(matrix,[120,115,110,true]);
  assert.equal(await page.evaluate(()=>calculate(build).poison.chance),53);
  assert.equal(await page.evaluate(()=>calculate(build).disease.chance),0);
  assert.match(await page.textContent('#stats'),/Poison chance53%/);
  assert.match(await page.textContent('#stats'),/Disease chance0%/);
  assert.deepEqual(await page.evaluate(()=>build.gear.map(x=>x.code)),['w842','a238','a41','a828','a625','a447','a1033']);
  await page.click('[data-ticks] summary');
  await page.selectOption('[data-ticks] select','crit');
  assert.equal(await page.textContent('[data-effect=Bleed]'),'259.12');
  await page.selectOption('[data-ticks] select','manual');
  await page.fill('[data-ticks] input','100');
  await page.fill('#character [data-k=str]','99');
  assert.equal(await page.textContent('[data-effect=Bleed]'),'—');
  assert.equal(await page.textContent('[data-effect=Poison]'),'37');
  await page.fill('#description','Private copy');
  await page.click('#save');
  for(const mode of ['gear','xp']){
   await page.goto(detail);
   assert.equal(await page.textContent('#summary'),desc);
   await page.selectOption('#priority',mode);
   await page.click('#plan');await page.waitForSelector('#buildItems .buildItem');
   assert.equal(await page.inputValue('#priorityMode'),mode);
   assert.equal(await page.inputValue('#goal'),'Toxicum');
   assert.equal(await page.inputValue('#family'),'Polearm');
   assert.equal(await page.locator('#buildItems .buildItem').count(),7);
   assert.ok((await page.innerText('#buildStops')).includes('Garrote'));
  }
  await page.goto(new URL('library.html?build=the-finisher',url).href);
  await checkPanel();
  assert.equal(await page.textContent('h1'),'The Finisher');
  assert.match(await page.textContent('#stats'),/110 trained \+ 5 racial = 115 effective/);
  assert.equal(await page.locator('.piece').count(),7);
  assert.match(await page.textContent('#stats'),/Disease chance21%/);
  assert.match(await page.textContent('#stats'),/Poison chance15%/);
  await page.click('#edit');await page.waitForSelector('#slot0');
  const copy=await page.evaluate(()=>build);
  assert.deepEqual({...copy,description:''},{"name":"The Finisher","description":"","race":"Human","level":100,"skill":110,"str":5,"dex":50,"con":168,"gear":[{"code":"w285","rarity":4,"perk":"Juggernaut","tier":3,"mastery":5,"key":"Precision","str":5,"dex":6,"con":7},{"code":"a231","rarity":4,"perk":"Juggernaut","tier":3,"mastery":5,"key":"Brutality","str":4,"dex":7,"con":10},{"code":"a35","rarity":4,"perk":"Bloodthirster","tier":3,"mastery":5,"key":"Vitality","str":5,"dex":6,"con":7},{"code":"a827","rarity":4,"perk":"Bloodthirster","tier":3,"mastery":5,"key":"Relentless","str":6,"dex":7,"con":6},{"code":"a616","rarity":4,"perk":"Bloodthirster","tier":3,"mastery":5,"key":"Vampiric","str":7,"dex":5,"con":7},{"code":"a437","rarity":4,"perk":"Desperation","tier":3,"mastery":5,"key":"Regeneration","str":6,"dex":5,"con":7},{"code":"a1034","rarity":3,"perk":"Bloodlust","tier":3,"mastery":5,"key":"Fortification","str":5,"dex":6,"con":7}]});
  await page.click('#plan');await page.waitForSelector('#buildItems .buildItem');
  assert.equal(await page.inputValue('#family'),'Sword');
  assert.equal(await page.locator('#buildItems .buildItem').count(),7);
  for(const mode of ['xp','gear']){
   await page.selectOption('#priorityMode',mode);
   const stops=await page.innerText('#buildStops');
   assert.match(stops,/Werewolf Skin · Werewolf/);
   assert.match(stops,/Vile Sample · Hell Spawn/);
   assert.doesNotMatch(stops,/No confirmed mapped source/);
  }
  assert.deepEqual(errors,[]);
  console.log(count+' items checked. PvP stats, limits, saving, sharing and round trip passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
