// Run with Playwright installed: node tests/loadouts.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const polearms = [[["Battlespear of Rage","Helmet of Rage","Black Dragon Armor","Black Dragon Gauntlets","Leggings of Rage","Wall of Darkness","Corrosion Protector"],["Beastslayer","Nether Shield","Antacid","Nether Shield","Beastslayer","Nether Shield"]],
[["Battlespear of Divinity","Black Dragon Helmet","Black Dragon Armor","Gauntlets of Rage","Leggings of Rage","Wall of Darkness","Corrosion Protector"],["Consecration","Hazmat","Antacid","Consecration","Consecration","Hazmat"]],
[["Staff of Impartiality","Helmet of Annihilation","Rune Lord's Robe","Red Dragon Scale Gloves","Red Dragon Scale Boots","Rune Shield","Magic Absorber"],["Demonsbane","Demonsbane","Hazmat","Demonsbane","Hazmat","Hazmat"]],
[["Dragonfire Spear","Rune Helmet","Frost Platemail","Rune Gauntlets","Leggings of Rage","Frost Shield","Scholar's Knowledge"],["","Frozen Heart","Frozen Heart","","","Iceshatter"]],
[["Blood Trident","Dragon Scale Helmet","Dragon Scale Platemail","Dragon Scale Gauntlets","Leggings of Rage","Dragon Scale Shield","Cloak of Rage"],["","Venomshock","","Venomshock","","Venomshock"]],null,[["Blood Trident","Banished Helmet","Banished Platemail","Banished Gauntlets","Banished Leggings","Blue Dragon Scale Shield","Vampire's Keepsake"],["Venomshock","","","","","Venomshock"]]];
polearms[5] = polearms[2];

(async () => {
 const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
 try {
  const page = await browser.newPage({viewport:{width:375,height:812}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  for (const mode of ['xp','gear']) for (const familyName of ['Polearm','Dagger','Sword','Axe','Blunt']) {
   await page.reload();
   const result=await page.evaluate(({mode,familyName,polearms})=>{
    family.value=familyName;
    priorityMode.value=mode;
    const errors=[];
    for(let j=0;j<7;j++){
     goal.selectedIndex=j;
     loadFamily();
     const check=(v,msg)=>{if(!v)errors.push([mode,familyName,goal.value,msg])};
     const i=levels.findIndex(l=>l>=45);
     let [names,rolls]=polearms[j];
     const items=blades()?[...document.querySelectorAll('#prep .gearline')].map(x=>{
      const text=x.querySelector('span').textContent;
      return {name:x.querySelector('b').textContent,perk:text.endsWith(' II')?text.slice(0,-3):'',tier:2};
     }):names.map((name,k)=>({name,perk:rolls[k]||'',tier:2}));
     // Rune items require level 50. Select the first available stage at or above that.
     const stage=[2,3,5].includes(j)?levels.findIndex(l=>l>=50):i;
     $('huntStage').value=levels[stage];
     $('huntStage').dispatchEvent(new Event('change',{bubbles:true}));
     function equip(kit){
      huntPlan.imported(kit,[]);
      $('huntImport').click();
      return routeGoals.assess(huntPlan.profileAt(stage));
     }
     const partial=items.map(t=>({...t,perk:t.perk===area[0]?'':t.perk}));
     const approach=equip(partial);
     check(approach.entry&&!approach.ready,'entry should precede boss');
     check($('s'+stage).innerText.includes(goal.value),'entry not shown');
     check(!rows[stage].includes(area[2]),'premature boss');
     const full=equip(items);
     check(full.ready,'complete set failed');
     check($('s'+stage).innerText.includes('Boss targets met'),'missing boss transition');
     check(!full.camp||rows[stage].includes(area[2]),'boss unavailable');
     check(document.body.scrollWidth<=innerWidth,'mobile overflow');
     if(blunts()){
      const expected=[137.5,116.5667,143,143,132,143,126.5][j];
      check(Math.abs(full.output-expected)<.01,'blunt weapon or conversion');
      if([2,3,4,5].includes(j)){
       const native=equip([{name:'Magic Absorber',tier:2,perk:''}]);
       check(huntPlan.profileAt(stage).element==='Dark','conversion persisted');
       if(j===2)check(!native.ready&&native.output===88,'lost cold conversion should reset Hell readiness');
      }
     }
     if(axes()&&[2,5].includes(j)){
      check(full.count===3&&full.output===130,'cleaver or innate Demonsbane missing');
     }
     if(axes()&&j===3){
      check(full.output===143,'Bottled Fire conversion');
      const native=equip([{name:'Magic Absorber',tier:2,perk:''}]);
      check(native.output===132,'acid damage after trinket swap');
     }
     if(swords()&&[2,3,5].includes(j)){
      const converted=huntPlan.profileAt(stage);
      check(converted.element===(j===3?'Fire':'Cold')&&Math.abs(full.output-143)<.01,'wrong trinket conversion');
      equip([{name:'Magic Absorber',tier:2,perk:''}]);
      check(huntPlan.profileAt(stage).element==='Electric','conversion persisted after trinket swap');
     }
     const weak=equip([{name:blunts()?'Bronze Mace':axes()?'Bronze Axe':swords()?'Magic Long Sword':blades()?'Magic Dagger':'Bronze Spear',tier:2,perk:''}]);
     check(!weak.entry&&!weak.ready,'downgrade failed');
    }
    return errors;
   },{mode,familyName,polearms});
   errors.push(...result);
  }
  assert.deepEqual(errors,[]);
  console.log('70 routes passed entry, boss and downgrade checks');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
