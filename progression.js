// Shared by both developed weapon families. A map pin represents the entire
// approach, not an isolated monster. The Keep only has an entrance pin.
const routeGoals=(()=>{
 const profiles={
  'Abyss Keep': [null,'Battlespear of Rage',2,[60,36],'Black Dragon Armor','Black Dragon Gauntlets','Helmet of Rage','Leggings of Rage','Wall of Darkness','Corrosion Protector'],
  Necropolis: ['Undead Knight','Battlespear of Divinity',3,[40,20],'Black Dragon Armor','Black Dragon Helmet','Leggings of Rage','Gauntlets of Rage','Wall of Darkness','Corrosion Protector'],
  Hell: ['Demon','Staff of Impartiality',3,[40,20],'Rune Shield',"Rune Lord's Robe",'Red Dragon Scale Gloves','Red Dragon Scale Boots','Helmet of Annihilation','Magic Absorber'],
  Badlands: ['Infernal','Staff of Impartiality',3,[40,20],'Rune Shield',"Rune Lord's Robe",'Red Dragon Scale Gloves','Red Dragon Scale Boots','Helmet of Annihilation','Magic Absorber'],
  'Frostgrave Ruins': ['Icehand','Blood Trident',3,[40],'Frost Shield','Frost Platemail','Rune Gauntlets','Rune Helmet','Leggings of Rage','Bottled Fire'],
  Toxicum: ['Hydra','Blood Trident',3,[40],'Dragon Scale Helmet','Dragon Scale Platemail','Dragon Scale Gauntlets','Dragon Scale Shield','Leggings of Rage'],
  'Banished Knight Castle': ['Banished Knight','Blood Trident',3,[40],'Blue Dragon Scale Shield','Banished Helmet','Banished Platemail','Banished Leggings','Banished Gauntlets','Anti-Shock Collar']
 };
 const entryWeapons={
  'Abyss Keep':['Battlespear of Rage','Dagger of Rage'],
  Necropolis:['Flameforged Lance','Energized Power Hilt'],
  Hell:['Trident of Poseidon','Cold Iron Knife'],
  Badlands:['Trident of Poseidon','Cold Iron Knife'],
  'Frostgrave Ruins':['Flameforged Lance','Venomblade'],
  Toxicum:['Serpent Staff','Twisted Dagger'],
  'Banished Knight Castle':['Serpent Staff','Twisted Dagger']
 };
 function overview(){
  if(!active())return '';
  const r=assess(huntPlan.profileAt(levels.length-1));
  if(!r)return '';
  const limits=r.resist.map(([e,,v])=>v+'% '+e.toLowerCase()).join(' + ');
  const approach=r.camp?map(point(r.camp),camp(r.camp)+' · '):'Keep entrance';
  return '<small class="quickThreshold">First hunt · '+approach+'<br>Entry estimate · '+r.entryBlade+' or equivalent · '+limits+(blades()&&bladePlan.target?'<br>Boss target · '+bladePlan.target(goal.value):'')+'</small>';
 }
 const active=()=>guided()||blades();
 const profile=()=>profiles[goal.value];
 function assess(s){
  if(!active()||!s)return null;
  if(s.assessment)return s.assessment;
  const [camp,blade,wanted,limits]=profile(),boss=mons[area[2]];
  const benchmark=weapons.find(t=>t[0]===blade);
  const output=s.weapon?dps(s.weapon)*mult(boss,s.element):0;
  const target=benchmark?dps(benchmark)*mult(boss,benchmark[4]):0;
  const resist=area[1].split(' / ').map((e,j)=>[e,s.resist[el.indexOf(e)],limits[j]]);
  const count=Math.min(3,s.bonus.get(area[0])?.length||0);
  const missing=['Weapon','Helmet','Chest','Gauntlets','Leggings','Shield','Cosmetic'].filter(k=>!s.items.some(x=>x.slot===k));
  // Do not require a drop from inside the zone to start farming there.
  const check=blades()?bladePlan.checkBoss(s):null;
  const bossTarget=check?.target??target;
  const bossCount=check?.wanted??wanted;
  const bossResist=resist.map(([e,v])=>[e,v,e==='Disease'&&necro()?32:e==='Disease'&&goal.value==='Necropolis'?42:60]);
  const ready=check?.ready??(!missing.length&&output>=target-.01&&count>=wanted&&bossResist.every(([,v,t])=>v>=t));
  const entryBlade=blades()&&bladePlan.entry?bladePlan.entry[goal.value]:entryWeapons[goal.value][blades()?1:0];
  const entryWeapon=weapons.find(w=>w[0]===entryBlade);
  const entryDamage=dps(entryWeapon)*mult(boss,entryWeapon[4]);
  const entry=ready||(!missing.includes('Chest')&&missing.length<=2&&output>=entryDamage-.01&&resist.every(([,v,t])=>v>=t));
  return s.assessment={camp,entry,ready,output,entryBlade,entryDamage,resist,bossResist,missing,count,bossCount,bossTarget,weapon:check?.blade||blade};
 }
 function candidates(options,s){
  const r=assess(s);
  if(!r)return options;
  // Boss fights are destinations, never prerequisites for their own first clear.
  const list=options.filter(n=>(n!==area[2]||r.ready)&&
    !(goal.value==='Badlands'&&['Orcus','Hells Warden'].includes(n))&&
    !(goal.value==='Hell'&&n==='Juggernaut'));
  // Include the goal farm as a gear push when it can supply the next
  // benchmark. Avoid relying on an arbitrary number of equipped pieces.
  if(r.camp&&s.level>=45&&(gearFirst()||s.level>=55))list.push(r.camp);
  if(goal.value==='Badlands'&&s.level>=50)list.unshift('Infernal');
  if(r.entry&&r.camp){
   list.push(r.camp);
   if(r.ready)list.push(area[2]);
  }
  return list;
 }
 function preference(n,s){
  const r=assess(s);
  if(!r?.entry||!r.camp)return 0;
  if(n===area[2]&&r.ready)return gearFirst()?95:0;
  if(n===r.camp)return r.ready?12:gearFirst()?38:18;
  return 0;
 }
 function kitWeight(item,s){
  if(!active()||s.level<30)return 0;
  const r=assess(s);
  if(r.ready)return 0;
  const planned=blades()?bladePlan.kitWeight(item.name):profile().slice(4).includes(item.name)?3.2:0;
  if(!planned)return 0;
  const current=s.items.find(x=>x.slot===item.slot);
  if(current&&r.bossResist.every(([,v,t])=>v>=t)&&current.stats[0]>=item.stats[0])return 0;
  return planned;
 }
 function transition(i,n){
  if(i<5||!active()||picks[i])return null;
  const r=assess(huntPlan.profileAt(i));
  if(!r.entry)return null;
  const next=r.ready?area[2]:r.camp;
  const label=r.ready?area[2]:goal.value;
  const link=r.camp?map(point(next),'⌖ '):keepLink;
  const busy=huntPlan.camps(i).find(t=>t.n===next)?.busy;
  if(busy)return null;
  const remaining=huntPlan.camps(i).find(t=>t.n===next)?.loot||[];
  const nextLoot=remaining.slice(0,2).map(t=>t.name).join(' · ');
  const action=r.ready?'Boss targets met':r.camp?'Farm '+camp(next)+(nextLoot?' · '+nextLoot:''):'Nether Shield · Duskmaws and Voidmaws';
  const alt=n===next||r.ready&&gearFirst()?'':' · '+(gearFirst()?'Gear':'XP')+' alternative · '+camp(n);
  return {label,link,action,alt};
 }
 function status(i,n,compact){
  if(i<5||!active())return '';
  const r=assess(huntPlan.profileAt(i));
  const link=r.camp?map(point(r.ready?area[2]:r.camp),r.ready?area[2]+' · ':camp(r.camp)+' · '):keepLink;
  if(compact){
   const previous=assess(huntPlan.profileAt(i-1));
   if(!r.entry||previous?.entry&&previous.ready===r.ready)return '';
   return '<div class="quickGoal"><b>'+(r.ready?'Boss targets met':'Enter '+goal.value)+'</b> · '+link+(r.camp?'':' · Duskmaws and Voidmaws for Nether Shield')+'</div>';
  }
  const checks=r.entry?r.bossResist:r.resist;
  const target=r.entry?r.bossTarget:r.entryDamage;
  const label=r.ready?'Boss targets met':r.entry?'Enter '+goal.value+' · boss preparation':'Biome entry targets';
  const goals=checks.map(([e,v,t])=>e+' '+v+'/'+t+'%');
  goals.push(r.output.toFixed(1)+'/'+target.toFixed(1)+' DPS vs '+area[2]);
  if(r.entry)goals.push(area[0]+' '+r.count+'/'+r.bossCount);
  const show=r.entry&&transition(i,n);
  return (show?'<p class="mint">'+show.label+' · '+show.link+' · '+show.action+'</p>':'')+'<details><summary>'+label+' · '+goal.value+'</summary><div class="pad"><p>'+goals.join(' · ')+'</p><p>'+link+'</p>'+
   '<small>Planning estimates based on equipped gear. Entry uses '+r.entryBlade+' or equivalent, a chest and at least five filled slots. Damage uses the current element before stats, perks and level penalties. Boss targets use '+r.weapon+' or equivalent, all slots and the listed perk and resistance goals. Check group sustain separately.</small></div></details>';
 }
 return {overview,assess,candidates,preference,kitWeight,status,transition,active};
})();
