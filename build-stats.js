// Codex weapons_data05.json, proc_chance for native Poison and Disease weapons.
const statusRates={
 w217:10,w224:15,w227:30,w233:20,w258:10,w262:10,w278:15,w279:15,
 w280:15,w281:20,w425:10,w426:30,w432:20,w622:10,w623:10,w626:10,
 w636:15,w638:20,w818:10,w824:15,w827:20,w832:20,w833:20,w842:30
};
// Codex race bonuses apply to combat only. Equipping still uses trained skill.
const raceSkills={
 Human:{Sword:5,Dagger:5},Tundrian:{Axe:5},Brimlock:{Blunt:10},Komodan:{Polearm:10},
 Elf:{Polearm:5},Orc:{Blunt:5},Gnoll:{Sword:5},'Dark Elf':{Dagger:5}
};
function calculate(b){
 const race=pvp.races[b.race],warnings=[],perks=new Map(),keys=new Set(),handled=new Set();
 function add(name,tier){
  if(!name)return;
  const copies=perks.get(name)||[];
  copies.push(tier);copies.sort((a,b)=>b-a);perks.set(name,copies);
  if(copies.length===4)warnings.push(name+' only applies three times.');
 }
 function bonus(name,values){
  handled.add(name);
  return (perks.get(name)||[]).slice(0,3).reduce((s,t)=>s+values[t-1],0);
 }
 const raceTier=b.level>=100?3:b.level>=71?2:1;
 add(race[3],raceTier);
 let str=b.str+race[0],dex=b.dex+race[1],con=b.con+race[2],ac=0,hit=0,weight=0,dps=0,element='';
 const resist=pvp.elements.map(()=>0);
 b.gear.forEach((x,i)=>{
  if(!x)return;
  const a=pvp.items.get(x.code),s=a.stats,m=a.meta;
  if(a.req>(i?b.level:b.skill))warnings.push(a.name+' requires '+(i?'level ':'trained skill ')+a.req+'.');
  const innate=a.innate?.match(/^(.+) \(Tier (\d)\)$/);
  if(innate)add(innate[1],+innate[2]);
  add(x.perk,x.tier);
  if(x.key){
   if(keys.has(x.key))warnings.push(x.key+' only applies once.');
   keys.add(x.key);
  }
  str+=s[9]+x.str;dex+=s[10]+x.dex;con+=m[2]+x.con;
  hit+=m[3];weight+=m[4];ac+=[0,0,2,4,5][x.rarity];
  resist.forEach((_,j)=>resist[j]+=s[j+1]);
  if(i===0){
   dps=s[14]?(s[12]+s[13])*500/s[14]*(1+x.mastery/200):0;
   element=s[11]||'Physical';
   if(x.mastery===10)hit+=5;
  }else ac+=s[0]*(1+x.mastery/100)+(x.mastery===10?3:0);
 });
 const k=name=>Number(keys.has(name));
 const convert={Iceburst:'Cold','Flame Strike':'Fire',Shadowstrike:'Dark',Radiance:'Holy','Lightning Javelin':'Electric',Plague:'Disease',Sulfuric:'Acid',Toxicity:'Poison',Elementalist:'Variable'};
 const overrides=Object.keys(convert).filter(n=>perks.has(n));
 if(dps&&overrides.length)element=overrides.length===1?convert[overrides[0]]:'Variable';
 if(overrides.length>1)warnings.push('Multiple element overrides. Check the effective element in game.');
 const magic=bonus('Magic Shield',[2,3,4]);
 const shields=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat','Sanctified Guard','Nether Shield'];
 const res=resist.map((v,i)=>{
  const base=v+magic+bonus(shields[i],[8,10,12])+3*k(pvp.elements[i]+' Resistance');
  return Math.min(60,base+k('Elemental Defense')*Math.min(1,base/10));
 });
 const hp=(20+b.level*15+con*10+str*2+bonus('Vitality',[200,250,300]))*(1+.02*k('Vitality'));
 const regen=Math.floor(con/3)+5*k('Regeneration')+bonus('Rejuvenation',[10,15,20])+Math.floor(b.level/25)*bonus('Rejuvenation',[2,3,4]);
 ac+=2*k('Fortification')+bonus('Impenetrable',[4,5,6])+bonus('Spartan',[5,7,10]);
 hit+=5*k('Relentless')+bonus('Hawkeye',[8,10,12]);
 // Crit chance uses trained DEX. Damage reduction includes race and equipment.
 const dexReduction=100*dex/(800+dex);
 const crit=b.dex/2.5+5*k('Precision')+bonus('Hawkeye',[3,4,5])+bonus('Overpower',[3,4,5]);
 const critMult=1.35+.1*k('Brutality')+bonus('Overpower',[3,4,5])/100;
 const bleed=b.str>=100?str/10+5*k('Hemorrhaging')+bonus('Garrote',[4,5,6]):0;
 if(b.str<100&&(k('Hemorrhaging')||perks.has('Garrote')))warnings.push('Bleed needs 100 trained Strength.');
 const life=2*k('Vampiric')+bonus('Lifesteal',[6,8,10]);
 const prevent=[5*k('Antivenom')+bonus('Antitoxin',[20,25,30]),5*k('Immunity')+bonus('Immunization',[20,25,30])];
 const weapon=pvp.items.get(b.gear[0]?.code);
 const racialSkill=raceSkills[b.race]?.[weapon?.family]||0;
 const effectiveSkill=b.skill+racialSkill;
 const melee=1+effectiveSkill/50+str/100+dex/200;
 const damage=bonus('Berserker',[6,8,10])+bonus('Desperation',[2,3,4])+(element==='Disease'?bonus('Epidemic',[3,4,5]):element==='Poison'?bonus('Lethal Toxins',[3,4,5]):0);
 const incoming=bonus('Berserker',[3,4,5]);
 const capacity=150+3*str+bonus('Bolstered Strength',[25,50,75]);
 if(weight>capacity)warnings.push('Equipment exceeds carrying capacity.');

 function status(type,enabler,boost,key){
  const enabled=perks.has(enabler);
  const variable=element==='Variable';
  if(!weapon||(!enabled&&element!==type&&!variable)){
   if(k(key))warnings.push(key+' needs a '+type.toLowerCase()+' source.');
   return {chance:0,detail:weapon?'No active source':'No weapon equipped'};
  }
  // An element override has no documented base rate on an off-element weapon.
  const native=element===type&&weapon.stats[11]===type;
  const base=native?statusRates[weapon.code]:0;
  const parts=[[enabler,bonus(enabler,[5,10,15])],[boost,bonus(boost,[4,6,8])],[key,5*k(key)]];
  const extra=parts.reduce((sum,[,v])=>sum+v,0);
  const unknown=variable||(element===type&&!native)||base===undefined;
  const detail=[variable?'Variable element':unknown?'Unverified base chance':base?weapon.name+' '+base+'%':'',
   ...parts.filter(([,v])=>v).map(([name,v])=>name+' +'+v+'%')].filter(Boolean).join(' · ');
  return {chance:unknown?null:Math.min(100,base+extra),detail};
 }
 const poison=status('Poison','Envenomation','Lethal Toxins','Venomous');
 const disease=status('Disease','Lycan','Epidemic','Infectious');
 const averageHit=weapon?dps*weapon.stats[14]/1000*melee*(1+damage/100):0;
 const tickBonus={
  Garrote:b.str>=100?bonus('Garrote',[2.5,3,3.5]):0,
  'Lethal Toxins':bonus('Lethal Toxins',[3,4,5]),
  Epidemic:bonus('Epidemic',[3,4,5])
 };
 const remaining=10+2*(b.level-1)-(b.str+b.dex+b.con-15);
 return {trainedDex:b.dex,dexReduction,trainedSkill:b.skill,racialSkill,effectiveSkill,averageHit,tickBonus,str,dex,con,hp,regen,ac,hit,dps,melee,output:dps*melee*(1+damage/100),element,crit,critMult,life,bleed,poison,disease,res,prevent,weight,capacity,remaining,raceTier,perks,keys,handled,warnings,incoming};
}
// Status damage is conditional on one successful application. A refresh replaces
// the timer, so full-duration damage must not be multiplied by attacks per second.
function statusDamage(s,amount=s.averageHit){
 return [
  ['Bleed',s.bleed,'Garrote',7.5,1.5,4],
  ['Poison',s.poison.chance,'Lethal Toxins',25,2,10],
  ['Disease',s.disease.chance,'Epidemic',35,3,100]
 ].map(([name,chance,perk,base,interval,count])=>{
  const active=s.dps>0&&chance!==0;
  const extra=s.tickBonus[perk],percent=base+extra;
  const tick=active?amount*percent/100:0;
  return {name,active,perk,extra,percent,interval,count,tick,total:tick*count};
 });
}
function renderTicks(target,s,previous){
 const panel=target.querySelector('[data-ticks]');
 const input=panel.querySelector('input');
 const hitType=panel.querySelector('select');
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2});
 panel.open=previous?.open||false;
 input.value=previous?.querySelector('input').value||'';
 hitType.value=previous?.querySelector('select').value||'normal';
 function update(){
  const manual=hitType.value==='manual';
  input.parentElement.style.display=manual?'block':'none';
  const amount=manual&&input.value!==''?Math.max(0,input.valueAsNumber):s.averageHit*(hitType.value==='crit'?s.critMult:1);
  const rows=statusDamage(s,amount);
  target.querySelector('[data-amount]').textContent=(manual&&input.value!==''?'Entered hit':hitType.value==='crit'?'Average critical hit':'Average hit')+' · '+fmt(amount)+' damage';
  panel.querySelector('[data-math]').innerHTML=rows.map(row=>{
   target.querySelector('[data-effect="'+row.name+'"]').textContent=row.active?fmt(row.tick):'—';
   if(!row.active)return '';
   return '<p><b>'+row.name+'</b> · '+fmt(row.percent)+'% of the hit every '+row.interval+'s<br>'+fmt(row.tick)+' × '+row.count+' ticks ≈ '+fmt(row.total)+' damage over '+row.interval*row.count+'s'+(row.extra?'<br>'+row.perk+' +'+fmt(row.extra)+' percentage points':'')+'</p>';
  }).join('');
 }
 hitType.onchange=input.oninput=update;
 update();
}

function renderStats(target,s){
 const previous=target.querySelector('[data-ticks]');
 const fmt=n=>Math.round(n*100)/100;
 const grid=entries=>'<div class="stats">'+entries.map(([key,v])=>'<div><small>'+key+'</small><b>'+(typeof v==='number'?fmt(v):v)+'</b></div>').join('')+'</div>';
 const rate=proc=>proc.chance===null?'Unknown':proc.chance+'%';
 const block=(name,content)=>'<div class="statGroup"><h3>'+name+'</h3>'+content+'</div>';
 const perks=[...s.perks].map(([name,tiers])=>
  '<li><span>'+name+(s.handled.has(name)?'':'<small>Excluded from totals</small>')+'</span><b>'+
  tiers.slice(0,3).map(t=>['','I','II','III'][t]).join(' · ')+'</b></li>').join('');
 target.innerHTML=
 s.warnings.map(w=>'<p class="warn">'+w+'</p>').join('')+
 block('Attributes',
  grid([['Strength',s.str],['Dexterity',s.dex],['Constitution',s.con]])+'<p>Weight · '+s.weight+' / '+s.capacity+'</p>'+ '<details><summary>Dexterity breakdown</summary><p>Crit chance · '+s.trainedDex+' trained DEX gives '+fmt(s.trainedDex/2.5)+'%'+(s.crit>s.trainedDex/2.5?' + '+fmt(s.crit-s.trainedDex/2.5)+'% from perks and mastery':'')+'.</p><p>Damage reduction · '+s.trainedDex+' trained + '+(s.dex-s.trainedDex)+' bonus = '+s.dex+' total DEX. This reduces 1,000 incoming damage to '+fmt(1000-10*s.dexReduction)+' before other mitigation.</p></details>')+
 block('Defence',
  grid([['Max HP',s.hp],['Armour',s.ac],['HP / tick',s.regen]])+'<p class="reduction">Damage reduction<b>'+fmt(s.dexReduction)+'%</b> from Dexterity</p>'+ '<h4>Resistances</h4><div class="resists">'+s.res.map((v,i)=>'<div><span>'+pvp.elements[i]+'<b>'+fmt(v)+'%</b></span><div class="track"><div style="width:'+v/60*100+'%"></div></div></div>').join('')+'</div>'+ '<p>Prevention · Poison '+s.prevent[0]+'% · Disease '+s.prevent[1]+'%</p>'+ (s.incoming?'<p class="warn">Berserker · +'+s.incoming+'% damage taken</p>':''))+
 block('Offense',
  '<p class="mint">Weapon skill · '+s.trainedSkill+' trained + '+s.racialSkill+' racial = <b>'+s.effectiveSkill+' effective</b></p>'+
  grid([['Weapon DPS',s.dps],['Melee',fmt(s.melee)+'×'],['Est. DPS',s.output],['Crit chance',fmt(s.crit)+'%'],['Crit damage',fmt(s.critMult)+'×'],['To hit',s.hit]])+ '<p>'+(s.element||'No weapon')+' · Before crits and target mitigation</p><p>PvP leech · '+s.life+'%</p>')+
 block('Ailments',
  grid([['Bleed chance',fmt(s.bleed)+'%'],['Poison chance',rate(s.poison)],['Disease chance',rate(s.disease)]])+ '<div class="stats">'+['Bleed','Poison','Disease'].map(name=>'<div><small>'+name+' / tick</small><b data-effect="'+name+'"></b></div>').join('')+'</div>'+
 '<small data-amount></small><details data-ticks><summary>Status damage breakdown</summary>'+
 '<select aria-label="Triggering hit"><option value="normal">Average non-critical hit</option><option value="crit">Average critical hit</option><option value="manual">Enter observed PvP hit</option></select>'+
 '<label>Hit damage<input type="number" min="0" step="any" placeholder="Use average hit"></label><div data-math></div>'+
 '<small>Estimates per successful application. Totals assume no cure or refresh. Repeat hits refresh the timer without stacking. Weapon mastery affects the hit. Matching elemental bonuses are included in the estimated hit and added to the tick rate. Venomous, Infectious and Hemorrhaging affect chance only. Use an observed hit for enemy mitigation.</small></details>'+
 '<details><summary>Status chances per hit</summary><p>Poison · '+s.poison.detail+'</p><p>Disease · '+s.disease.detail+'</p><small>Before enemy prevention. Converted elements without a confirmed base chance show only known bonuses.</small></details>')+
 block('Active perks · '+s.perks.size,
  (perks?'<ul class="perkList">'+perks+'</ul>':'<p>No active perks</p>')+
 (s.keys.size?'<h4>Keystones</h4><p class="mint">'+[...s.keys].map(k=>({Venomous:'+5% poison if enabled',Infectious:'+5% disease if enabled','Elemental Offense':'Ignore 5% matching resistance'})[k]||k).join(' · ')+'</p>':''));
 renderTicks(target,s,previous);
}
