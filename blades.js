// Small Blades use the existing mixed spawn pins, with independent weapon paths.
const swords=()=>family.value==='Sword';
const axes=()=>family.value==='Axe';
const blunts=()=>family.value==='Blunt';
const blades=()=>family.value==='Dagger'||swords()||axes()||blunts();
function createBladePlan(spec){
 const title=spec?.title||'Small Blades';
 const A='Abyss Keep',N='Necropolis',H='Hell',B='Badlands',F='Frostgrave Ruins',T='Toxicum',K='Banished Knight Castle';
 const acid='Twisted Dagger',fire='Demon Claws',disease='Dagger of Dread',cold='Cold Iron Knife',grips='Grips of Winter',holy='Dagger of Divinity',fury='Hand of Fury',shadow='Shadowfang',shiv='Corrosion Shiv',poison='Poison Dagger',power='Energized Power Hilt';
 const tyrant='Death Tyrant',pirate='Swashbuckler',glut='Glutton Slave',giants='Storm Giant',eye='Floating Horror',black='Black Dragon',green='Green Dragon',red='Red Dragon',blue='Blue Dragon',knight='Undead Knight',guard='Banished Knight',ice='Ice Dragon',devil='Ice Devil',yeti='Greater Yeti';
 const w=name=>weapons.find(t=>t[0]===name);
 // Include the high-tier weapons absent from the original levelling subset.
 function extend(){
  addCamps();
  for(const [id,name,,level,skill,f] of buildData.items){
   if(f!==(spec?.family||'Dagger')||w(name)||(!level&&name!=='Rune Sword'))continue;
   const s=buildData.stats['w'+id];
   weapons.push([name,f,level,skill,s[11],...s.slice(12)]);
  }
 }
 const tracks=spec?.tracks||{
  [A]:[disease,'Dagger of Rage',shadow,"Death's Whisper"],
  [N]:[fire,power,holy,fury,"Purifier's Blade"],
  [H]:[cold,power,grips,holy,'Power Blade'],
  [B]:[cold,power,grips,'Power Blade'],
  [T]:[acid,disease,fury,shiv,"Death's Whisper"],
  [F]:[fire,acid,'Venomblade',fury,shiv],
  [K]:[acid,disease,grips,shadow,shiv]
 };
 const briefs=spec?.briefs||{
  [A]:'Keep two blades. Fire or holy accelerates the undead scale farm. Switch to disease or dark for the Keep. Black Dragons can drop Dagger of Rage and Dagger of Divinity. Shadowfang needs an item 90 window, so consider Death or Icehand.',
  [N]:'Demon Claws give an early fire bonus. Black Dragons overlap the acid build for Abyss Keep and reach Dagger of Divinity. Death can roll Hand of Fury in the Knight mix. Keep the holy dagger for undead until fire beats its adjusted damage.',
  [H]:'Build around cold damage and Demonsbane. Carry a second blade for the ice detour. Reuse the Badlands Rune set in Main Hell, then Lava and the Isle of Dread. Dagger of Divinity is competitive on demons but loses ground on Fire Beasts.',
  [B]:'Use Cold Iron Knife and Grips of Winter on demons and Fire Beasts. Main Hell is an optional Rune Leggings farm. Carry the same fire and disease set to Juggernaut.',
  [T]:'Twisted Dagger gives 75 adjusted base DPS on Poison Beasts. Dagger of Dread gives 74.4. Keep acid for the Hydra mix until Hand of Fury drops. Poison hits at ×0.8 here, even if your final build uses poison procs.',
  [F]:'Fire gains 30% and acid gains 20%. Grips of Winter is a defensive swap with Frozen Heart I, but cold loses 30% here. Hand of Fury from Icehand avoids a Hell detour. Red Dragons overlap the fire routes and offer Bottled Fire and Iceshatter.',
  [K]:'Keep Twisted Dagger for the valley. Venomshock carries over from Toxicum. Shadowfang and Grips of Winter offer upgrades in the garrison. Corrosion Shiv is a stronger acid option from item 100 sources in Hell or Badlands.'
 };
 const lines={
  [A]:[[giants,'Ettin',eye],[eye,giants,'Blightscale'],[eye,'Blightscale','Lich'],['Blightscale',eye,black],['Blightscale',black,knight],[black,'Blightscale',knight],[black,knight,'Icehand'],[black,knight,'Icehand']],
  [N]:[[giants,'Ettin',eye],[eye,giants,'Blightscale'],[eye,'Blightscale','Lich'],['Blightscale','Lich',black],[knight,black,'Lich','Phantom'],[knight,black,'Phantom'],[black,knight,'Anubis'],['Anubis',knight,black]],
  [T]:[['Ettin',giants,'Venomdrake'],[giants,'Venomdrake','Ettin'],['Venomdrake',giants,green],['Venomdrake',green,'Hivemind'],[green,'Hivemind','Venomdrake','Hydra'],[green,'Hydra','Hivemind',black],['Hydra',green,black,'Hivemind'],['Hydra','Nycadaemon',black,'Balron']],
  [K]:[[giants,'Ettin','Venomdrake'],[giants,'Sparkscale','Venomdrake'],['Venomdrake','Sparkscale',green],['Sparkscale',blue,'Venomdrake'],[blue,'Sparkscale',guard],[guard,blue,'Sparkscale'],[guard,blue,'Banished Warden','Balron'],['Banished Warden',guard,'Balron','Infernal']],
  [F]:[['Yeti',giants,'Ettin'],['Yeti',giants,'Frost Giant'],['Frost Giant','Ice Golem','Hellfiend'],[ice,'Ice Golem','Cinderdrake'],[devil,'Risen Frost',ice,red],[red,yeti,'Risen Frost',devil],['Icehand',yeti,red,'Balron'],['Master of Frost','Icehand',yeti]],
  [H]:[[giants,'Minion','Hellfiend'],['Minion',giants,'Hellfiend'],['Hellfiend','Minion','Cinderdrake'],[ice,'Cinderdrake','Lich',devil],[devil,yeti,ice,red],[red,'Infernal','Demon','Hellfiend'],['Infernal','Demon','Balron',red],['Balron','Demon','Orcus','Hells Warden','Infernal']]
 };
 lines[B]=[...lines[H].slice(0,7),['Juggernaut','Infernal','Demon','Balron']];
 // Centre of a mapped 16×16 cell. Keep all monster types in each encounter.
 const extra={
  Nightmare:[[632,792],['Nightmare']],
  Centaur:[[1208,3240],['Centaur','Centaur Warrior']],
  Dretch:[[2040,1400],['Dretch','Night Hag','Abishai']]
 };
 function addCamps(){
  for(const [pt,names] of Object.values(extra))groups[pt]=names;
  for(const [name,lv,hp,type,atk,raw] of [
   ['Centaur',40,950,'Humanoid','None',102.5],['Centaur Warrior',55,1400,'Humanoid','None',168.75],
   ['Dretch',35,800,'Fire Beast','Fire',85],['Night Hag',45,1000,'Undead','Acid',150],
   ['Abishai',45,925,'Fire Beast','Fire',350/3]
  ])mons[name]??={lv,hp,type,atk,raw,perks:[],pts:[]};
 }
 const middle=i=>i>=3&&i<=6;
 function midCamps(i,dest){
  const options=[pirate,glut,tyrant,'Cyclops','Nightmare','Dretch','Centaur','Ettin'];
  if(i>=4||huntPlan.weapon(i)?.[3]>=50)options.push(giants,eye);
  if(i===4&&huntPlan.element(i)==='Fire')options.push('Yeti');
  if(spec&&i>=4&&huntPlan.element(i)==='Electric')options.push('Golem');
  if((axes()||blunts())&&i>=5&&huntPlan.element(i)==='Acid')options.push('Venomdrake','Sparkscale');
  if(spec&&i>=5&&huntPlan.element(i)==='Cold')options.push('Cinderdrake','Minion');
  if(spec&&i>=5&&['Holy','Fire'].includes(huntPlan.element(i)))options.push('Blightscale');
  if(i>=5)options.push('Orc Wizard','Golem','Yeti',...lines[dest][i-5]);
  if(i===6)options.push(...lines[dest][0]);
  return [...new Set(options)];
 }
 // A sidegrade only counts if it improves an actual upcoming matchup.
 function upgrade(t,state){
  if(spec)return spec.weight(t,state);
  const [name,,lvl]=t,held=state.weapon;
  if(lvl<35||lvl>65||lvl>state.level+35)return 0;
  const base=held?dps(held):Math.min(60,35+(state.level-20)*1.5);
  const gain=m=>dps(t)*mult(m,state.retained||t[4])/(base*mult(m,state.element))-1;
  const match=mons[area[2]];
  const next=[mons.Pirate,mons[tyrant],mons.Cyclops,match];
  if([A,N].includes(goal.value))next.push(mons.Blightscale);
  const improvement=Math.max(...next.map(gain));
  if(improvement<.025)return 0;
  if(dps(t)<=base)return (gain(match)>.1||name===fire&&[A,N].includes(goal.value)) ? .55 : 0;
  if(held&&lvl<=40&&held[2]>=35)return name===fire&&[A,N,F].includes(goal.value)?1:.55;
  const tier=held?.[3]||state.level+10;
  const reach=Math.max(0,t[3]-Math.max(tier,state.level+15)-10);
  const fit=tracks[goal.value].includes(name)&&gain(match)>0?1.3:1;
  return (lvl>=50?1.5:1)*fit*(1.5+Math.min(.8,improvement*2))/(1+reach/6);
 }
 function site(n){
  if(extra[n])return extra[n][0];
  if(starts[n])return null;
  if([tyrant,glut,pirate,'Cyclops'].includes(n))return nearest[startTen()][n===glut?'Glutton':n===pirate?'Pirate':n];
  const dest=goal.value;
  const home=dest===F?iceSites:dest===K?keepSites:[B,H].includes(dest)?fireSites:{};
  return home[n]?.[0]||([A,N].includes(dest)?latePin(n):null)||cryptPins[n]||poisonPins[n]||fireSites[n]?.[0]||iceSites[n]?.[0]||keepSites[n]?.[0]||latePin(n);
 }
 // Levels 40–59. The first group is the progression objective for the
 // stage. Keep earlier farms and faster, higher-risk sources selectable.
 const late=i=>i>=7&&i<=10;
 const scales='Blightscale',venom='Venomdrake',spark='Sparkscale',cinder='Cinderdrake',bad='Hellfiend',diver='Icehand';
 const thief='Thieves Dagger',dark='Dagger of Rage',toxin='Venomblade';
 const paths={
  [A]:[[eye,scales],[scales,eye],[scales,black],[black,scales],[knight,diver]],
  [N]:[[scales,eye,'Lich'],[scales,'Lich'],[black,scales,'Lich'],[black,knight],[knight,'Phantom']],
  [T]:[[venom],[venom,green],[green,'Hivemind'],[green,'Hivemind'],['Hydra']],
  [K]:[[spark,venom],[spark,venom],[blue,spark],[blue,guard],[guard]],
  [F]:[['Ice Golem','Frost Giant'],[ice,'Ice Golem'],[devil,'Risen Frost',red],[yeti,red,devil],[diver]],
  [H]:[[cinder,bad,'Minion'],[bad,ice,cinder],[devil,red,bad],[red,yeti,'Demon'],['Demon','Infernal']],
  [B]:[[bad,cinder,'Minion'],[bad,cinder,ice],[bad,devil,red],[red,'Infernal',yeti],['Infernal','Demon']]
 };
 function lateCamps(i,d){
  const j=i-7,p=paths[d],list=[...p[j],...p[j+1],...p[Math.max(0,j-1)]];
  if(i<=8)list.push('Golem',giants,eye);
  if([A,N].includes(d))list.push(black,'Lich',eye,scales);
  if([T,K].includes(d))list.push(venom,green,i>=9?black:spark);
  if([H,B].includes(d))list.push('Lich',ice,devil,red,bad);
  if(d===F)list.push(bad,red,ice);
  if(i>=9&&[H,B,F].includes(d))list.push(diver);
  if(i>=10&&[K,T].includes(d))list.push('Infernal');
  if(spec&&i>=9&&[F,N].includes(d))list.push('Infernal');
  if((axes()||blunts())&&i>=9&&[H,B].includes(d))list.push('Infernal','Demon');
  if(blunts()&&i>=9&&d===T)list.push(red);
  if((axes()||blunts())&&i>=10&&[A,F,T,K].includes(d))list.push('Infernal');
  if(spec&&i>=9&&d===T)list.push('Hydra');
  if(spec&&i>=9&&d===K)list.push(guard);
  return [...new Set(list)];
 }
 const estimate=l=>65+(l-40);
 // Use the two relevant matchups separately. A good boss weapon can be
 // resisted by the monsters that supply the armour for that same boss.
 const farmTarget=d=>({[A]:black,[N]:black,[K]:spark,[T]:venom,[F]:ice,[H]:bad,[B]:bad})[d];
 function lateGain(t,state){
  if(spec)return spec.weight(t,state);
  const d=goal.value,held=state.weapon;
  if(t[2]<50||t[2]>100||held?.[0]===t[0])return 0;
  const base=held?dps(held):estimate(state.level);
  const gain=m=>dps(t)*mult(m,state.retained||t[4])/(base*mult(m,state.element))-1;
  const farm=farmTarget(d);
  const best=Math.max(gain(mons[farm]),gain(mons[area[2]]));
  if(best<.025)return 0;
  const early=!held&&t[2]<state.level+15 ? .55 : 1;
  return early*(.8+Math.min(2,best*5))*(tracks[d].includes(t[0])?1.35:1);
 }
 function kitWeight(name){
  if(kits[goal.value][0].includes(name))return 3.2;
  if(spec&&[H,B].includes(goal.value)&&['Magic Absorber','Rune Shield'].includes(name))return 1.35;
  if(([H,B].includes(goal.value)&&['Iceburst Amulet','Rune Leggings'].includes(name))||
     (goal.value===F&&['Bottled Fire','Heart of Ice Amulet'].includes(name))||
     (goal.value===K&&name==='Anti-Shock Collar'))return 1.6;
  return 0;
 }
 function routeWeight(n,i){
  const p=paths[goal.value],j=i-7;
  if(gearFirst()&&p[j+1].includes(n))return 1.15;
  if(p[j].includes(n))return 1;
  if(p[j+1].includes(n))return .45;
  if(p[j-1]?.includes(n))return .55;
  return 0;
 }
 // The entry benchmark uses a weapon obtainable before the final fight.
 // Resistance and slayer goals are planning targets, never encounter gates.
 const end=i=>i===11||i===12;
 const endgame=spec?.endgame||{
  [A]:[dark,[eye,scales,black,knight,diver],
   'Collect Beastslayer and Corrosion Protector on Horrors. Prioritise the black chest and gauntlets. Black Dragons also reach Dagger of Rage, Wall of Darkness and Rage leggings.',
   'Enter the Keep for Nether Shield from Duskmaws and Voidmaws. Use Shadowfang from Death or Icehand if available. Keep acid protection for the approach.',
   'Death’s Whisper is a later upgrade from Nycadaemon or Anubis.'],
  [N]:[holy,[black,knight,'Lich','Phantom',eye,scales],
   'Farm Black Dragons for Divinity, scales and Consecration. Liches provide Hazmat. Keep Wall of Darkness for the mixed approach.',
   'The Knight group adds Hand of Fury from Death. With acid capped, the Black Dragon Shield swap adds Consecration but gives up disease resistance.',
   'Anubis can drop Purifier’s Blade after the first clear.'],
  [H]:[grips,['Demon','Balron','Orcus',bad,red,devil,yeti,'Lich','Infernal'],
   'Main Hell first. Hell Spawn can drop Rune Lord’s Robe and Rune Leggings. Take Grips from Red Dragons or Infernal and Demonsbane from ice monsters.',
   'Move through Lava for Rune gear. On the Isle, Orcus can drop Power Blade before the Warden. Keep disease protection for Hell Spawn.',
   'Hells Warden reaches Awakened Power Hilt. Power Blade still hits harder here without conversion.'],
  [B]:[grips,['Infernal',bad,red,devil,yeti,'Lich','Demon','Balron'],
   'Infernal supplies Rune Shield and can drop Grips. Demon Lord supplies the robe. Collect Hazmat from Hellbinders or Liches and Demonsbane from ice monsters.',
   'Prioritise cold for Juggernaut. Holy works better on the demon escorts than the boss. Main Hell is optional for Rune Leggings.',
   'Juggernaut can drop Power Blade after the first clear.'],
  [F]:[fury,[diver,yeti,ice,devil,red,bad,'Ice Golem','Risen Frost'],
   'Icehand can drop Hand of Fury. Craft Frost Shield first for its innate Iceshatter. Finish the helm and gloves with ice crystals.',
   'Red Dragons supply Bottled Fire and Iceshatter. Recheck cold resistance when replacing Magic Absorber. The boss group also contains Cryoblade Revenant.',
   'Corrosion Shiv is a small native damage gain over Hand of Fury. Its recovery may justify a Balron detour.'],
  [T]:[fury,['Hydra',green,'Hivemind',venom,'Infernal','Balron',black],
   'Prioritise the green chest and shield for Antitoxin. Collect Venomshock from Venomdrakes or Green Dragons. Hydra can drop Hand of Fury.',
   'Corrosion Shiv from Demon Lord, Balron or Rune Warrior adds recovery. Skip the detour if Hand of Fury and the poison set are ready.',
   'Nycadaemon can drop Death’s Whisper. Its native damage nearly matches Corrosion Shiv.'],
  [K]:[shadow,[guard,blue,spark,venom,'Infernal','Balron',black],
   'Collect Venomshock on Venomdrakes. Craft the blue shield or use Banished Shield. Soldiers supply Anti-Shock Collar and Knights can drop Shadowfang.',
   'Finish Banished armour in the garrison. Move Venomshock rolls to retained pieces. Corrosion Shiv is optional if the Castle set is complete.',
   'The Warden can drop Power Blade. It nearly matches Corrosion Shiv on electric beasts.']
 };
 function checkBoss(state){
  const d=goal.value,[blade]=endgame[d],boss=mons[area[2]],kit=kits[d];
  const count=Math.min(3,state.bonus.get(area[0])?.length||0);
  const wanted=kit[1].filter(p=>p===area[0]).length+kit[0].filter(n=>buildData.items.some(a=>a[1]===n&&a[6]?.startsWith(area[0]+' ('))).length;
  const resist=area[1].split(' / ').map(e=>[e,state.resist[el.indexOf(e)],d===N&&e==='Disease'?42:60]);
  const output=state.weapon?dps(state.weapon)*mult(boss,state.element):0;
  const converted=blunts()&&d===B;
  const target=dps(w(blade))*mult(boss,converted?'Cold':w(blade)[4]);
  const missing=slots.slice(1).filter((s,j)=>!state.items.some(a=>a.slot===(j===5?'Cosmetic':s)));
  const ready=!missing.length&&count>=wanted&&resist.every(([,v,t])=>v>=t)&&output>=target-.01;
  return {blade:converted?blade+' + Iceburst Amulet':blade,count,wanted,resist,output,target,missing,ready};
 }
 function endCamps(i){
  const d=goal.value,list=[...endgame[d][1]];
  if(d===F&&gearFirst())list.push('Balron');
  if(d===N&&gearFirst())list.push('Demon');
  if(d!==A&&checkBoss(huntPlan.profileAt(i)).ready)list.push(area[2]);
  return list;
 }
 function endWeight(t,state){
  if(spec)return spec.weight(t,state);
  const boss=mons[area[2]],held=state.weapon;
  const current=held?dps(held)*mult(boss,state.element):estimate(state.level);
  const hit=dps(t)*mult(boss,state.retained||t[4]);
  if(t[0]===held?.[0]||hit<=current+.01)return 0;
  return t[0]===endgame[goal.value][0]?4:Math.min(3,5*(hit/current-1));
 }
 function endGuide(n,i){
  const d=goal.value;
  if(n===area[2])return 0;
  if(d===H&&i===11&&gearFirst()&&checkBoss(huntPlan.profileAt(i)).ready&&n==='Orcus')return 55;
  const preferred=({
   [A]:[black,knight],[N]:[knight,black],[T]:['Hydra','Hivemind'],
   [K]:[guard,blue],[F]:[diver,yeti],[B]:['Infernal',bad],
   [H]:i===11?['Demon','Balron']:['Balron','Orcus']
  })[d];
  return preferred.includes(n)?(gearFirst()?14:18):0;
 }
 function bossReport(n,i){
  const d=goal.value,state=huntPlan.profileAt(i),boss=mons[area[2]],plan=endgame[d];
  const {blade,count,wanted,resist,output,target,missing,ready}=checkBoss(state);
  const colour=b=>b?'mint':'warn';
  const link=d===A?keepLink:map(point(area[2]),'Boss group · ');
  const list=huntPlan.camps(i).filter(t=>t.n!==area[2]);
  const best=key=>list.reduce((a,b)=>b[key]>a[key]?b:a);
  const xp=best('rate'),loot=best('value');
  const line=t=>camp(t.n)+(t.busy?' (contested)':'');
  const gap=pen(boss.lv,levels[i]);
  const tags=resist.map(([e,v,t])=>tag(e+' '+v+' / '+t+'%',colour(v>=t))).join('')+tag(area[0]+' '+count+' / '+wanted,colour(count>=wanted));
  const bench=state.weapon?state.weapon[0]+' · '+output.toFixed(1)+' DPS':'Select your equipped weapon';
  const needs=plan[1].flatMap(k=>pack(k)).filter((k,j,a)=>a.indexOf(k)===j);
  const perkSource=needs.filter(k=>mons[k].perks.includes(area[0])).join(', ');
  const bladeSource=needs.filter(k=>routeSources.eligible(k,plan[0],w(plan[0])[2])).join(', ');
  const goals=[output<target-.01&&bladeSource?plan[0]+' · '+bladeSource+(blunts()&&d===B?' · Iceburst from Ice Devil or Greater Yeti':''):'',
   count<wanted&&perkSource?area[0]+' · '+perkSource:'',
   ...resist.filter(([,v,t])=>v<t).map(([e,v,t])=>e+' · +'+(t-v)+'% needed')].filter(Boolean);
  const missingGear=missing.length?'<p>Unrecorded slots · '+missing.join(', ')+'</p>':'';
  const detail=list.map(t=>'<div class="alt"><b>'+line(t)+'</b><p>'+Math.round(t.rate/xp.rate*100)+'% of best pace · '+Math.ceil(t.seconds)+'s travel</p><small>'+(t.loot.slice(0,3).map(x=>x.name+' from '+x.yes.join(', ')).join(' · ')||'No tracked upgrades')+'</small></div>').join('');
  return '<div class="pad"><div class="cap">Boss check · level '+levels[i]+' loadout</div><h3>'+area[2]+'</h3><b class="'+colour(ready)+'">'+(ready?'Meets the suggested targets':'Preparation remaining')+'</b><div class="tagrow">'+tags+'</div>'+
   '<p class="'+colour(output>=target-.01)+'">'+bench+'<br>Benchmark · '+blade+' or equivalent · '+target.toFixed(1)+' DPS</p>'+missingGear+
   '<small>Element-adjusted base DPS before perks, stats and level penalty. Targets are planning estimates. Check sustain and group damage separately.</small>'+
   (goals.length?'<p>'+goals.join('<br>')+'</p>':'')+
   (ready?'<p>'+link+'<br>'+(d===A?'Keep entrance. Interior groups are unverified.':d===H?'Check Main Hell and Lava sustain before the Isle.':'Boss group available in the camp list.')+'</p>':'')+
   '<p>'+(ready?plan[4]:plan[i===11?2:3])+'</p><p class="gold">XP · '+line(xp)+'<br>Gear · '+(loot.value?line(loot):'No tracked upgrades')+'</p>'+
   '<button class="mini" data-edit-stage="'+i+'">Review gear at '+levels[i]+'</button></div>'+
   '<details><summary>Boss encounter and upgrades</summary><div class="pad">'+link+'<p>Level '+boss.lv+' · '+boss.hp.toLocaleString('en')+' HP · '+boss.type+' · '+boss.atk+' damage · '+boss.perks.join(' / ')+'</p><p>'+Math.round(gap*100)+'% less dealt and '+Math.round(gap*100)+'% more taken through level 70. '+(state.weapon?(output*(1-gap)*state.power(boss)).toFixed(1)+' attack DPS with tracked damage perks before character stats.':'')+'</p><small>'+(d===A?'Entrance only. The map has no verified Keep spawn group, so interior XP is unranked.':pack(area[2]).map(k=>k+' ('+mons[k].atk+')').join(' · '))+'</small>'+(ready?'':'<p>'+plan[4]+'</p>')+'</div></details>'+
   '<details><summary>Compare preparation camps</summary><div class="pad">'+detail+'<small>Relative estimates assume one kill of each mapped type. The final boss group is excluded from the preparation comparison.</small></div></details>';
 }
 function order(i){
  if(end(i))return endCamps(i);
  return middle(i)?midCamps(i,goal.value):lateCamps(i,goal.value);
 }
 const legs='Leggings of Rage',wall='Wall of Darkness',robe="Rune Lord's Robe",absorb='Magic Absorber',protect='Corrosion Protector',blackChest='Black Dragon Armor',rage='Gauntlets of Rage';
 const sl='Beastslayer',con='Consecration',ven='Venomshock',bane='Demonsbane',iceHit='Iceshatter',hz='Hazmat',net='Nether Shield';
 // In the editor's slot order. Applied perks are tier II, separate from innates.
 const kits=spec?.kits||{
  [A]:[[shadow,'Helmet of Rage',blackChest,'Black Dragon Gauntlets',legs,wall,protect],[sl,net,'Antacid',sl,net,net],'Finish Nether Shield inside the Keep. With +2 racial, three tier II rolls cap dark and leave two Beastslayer slots. Two tier III Nether Shield rolls also cap dark, freeing Wall of Darkness for a third Beastslayer. Two tier II rolls alone give 56% dark.'],
  [N]:[[holy,'Black Dragon Helmet',blackChest,rage,legs,wall,protect],[con,hz,'Antacid',con,hz,hz],'This surface set prioritises acid. At +2 racial, three Hazmat II rolls give 42% disease. Keep Hazmat for disease packs. For 60% in both at +2 racial, swap to Rune Lord’s Robe, Black Dragon Gauntlets and Black Dragon Leggings. Keep the same perk layout with one Hazmat III and two II rolls. This gives up innate Vampirism and Destruction.'],
  [T]:[[fury,'Dragon Scale Helmet','Dragon Scale Platemail','Dragon Scale Gauntlets',legs,'Dragon Scale Shield',scholar],['',ven,ven,ven,'',''],'The chest and shield already supply Antitoxin. Keep Venomshock on armour through the Corrosion Shiv upgrade. Scholar’s Knowledge is the XP choice. Switch to recovery for boss farming.'],
  [H]:[[grips,'Red Dragon Scale Helm',robe,'Red Dragon Scale Gloves',legs,'Rune Shield',absorb],[bane,'Demon Blood',hz,bane,hz,hz],'One set covers both destinations. If replacing Grips soon, delay its scroll. Iceburst replaces Magic Absorber, so recheck both caps before converting another blade.'],
  [F]:[[fury,'Frost Helmet','Magic Crystal Armor','Frost Gauntlets',legs,'Frost Shield',absorb],[iceHit,'','','Frozen Heart','',iceHit],'Frost Shield supplies one innate Iceshatter. Keep the second on the shield and the third on your long-term weapon. Recheck cold after any trinket swap.'],
  [K]:[[shadow,'Banished Helmet','Banished Platemail','Banished Gauntlets','Banished Leggings','Blue Dragon Scale Shield',"Vampire's Keepsake"],['',ven,'','','',ven],'Keep both applied rolls on armour for an eventual Corrosion Shiv. A full Banished set and Anti-Shock Collar also cap electric with +2 racial. Skip the crafted shield if you prefer that pair.']
 };
 kits[B]=kits[H];
 const slots=['Weapon','Helmet','Chest','Gauntlets','Leggings','Shield','Trinket'];
 function outfit(){
  const [pieces,rolls,note]=kits[goal.value];
  const info=pieces.map(n=>buildData.items.find(a=>a[1]===n));
  const mods=rolls.filter(Boolean);
  const costs={};for(const a of info)if(a[7])costs[a[7][0]]=(costs[a[7][0]]||0)+a[7][1];
  const race=+$('huntRace').value;
  const totals=area[1].split(' / ').map(e=>{
   const j=el.indexOf(e);
   const p=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat','','Nether Shield'][j];
   const resist=info.reduce((s,a)=>s+buildData.stats[(a[2]==='Weapon'?'w':'a')+a[0]][j+1],race);
   const total=resist+10*mods.filter(n=>n===p).length+info.reduce((s,a)=>s+(a[6]===p+' (Tier 2)'?10:a[1]===absorb?3:0),0);
   return e+' '+Math.min(total,60)+'%';
  });
  return '<details class="outfit"><summary>Target set · '+totals.join(' · ')+'</summary><div class="pad">'+info.map((a,j)=>'<div class="gearline"><small>'+slots[j]+'</small><div><b>'+a[1]+'</b><br><small>'+(a[6]?'Innate '+perkText(a[6])+' · ':'')+(a[4]?(j?'Level ':'Skill ')+a[4]:'')+'</small></div><span class="mint">'+(rolls[j]?rolls[j]+' II':j===6?'Innate only':'Save tatters')+'</span></div>').join('')+'<p class="gold">'+Object.entries(costs).map(([n,v])=>v+' × '+n).join(' · ')+'</p><p>'+[...new Set(mods)].map(k=>250*mods.filter(x=>x===k).length+' '+k).join(' · ')+' tatters</p><small>From scratch with one successful craft per item, tier II scrolls and +'+race+' racial resistance. Keep existing matching rolls.</small><p>'+note+'</p></div></details>';
 }
 function targetTable(){
  const boss=mons[area[2]];
  return '<details><summary>Compare weapons against '+area[2]+'</summary><div class="pad">'+tracks[goal.value].map(w).map(t=>{
   const mobs=[...new Set(rows.slice(3).flat().flatMap(n=>sources(n,t[2],t[0])))].sort((a,b)=>Math.abs(mons[a].lv-t[2])-Math.abs(mons[b].lv-t[2]));
   const a=buildData.items.find(x=>x[1]===t[0]);
   return '<div class="alt"><b>'+t[0]+' · '+(dps(t)*mult(boss,t[4])).toFixed(1)+' DPS</b><p>'+t[4]+' · Skill '+t[3]+(a[6]?' · '+perkText(a[6]):'')+'</p><small>Item '+t[2]+' · '+(mobs.slice(0,4).join(', ')||'No eligible enemy in this route')+(a[7]?' · Recipe option '+a[7][1]+' × '+a[7][0]:'')+'</small></div>';
  }).join('')+'<small>Base DPS with native element only. Excludes level gap, accuracy, stats and perk effects. Item eligibility uses the ±5 level window.</small>'+(swords()?'<p>Rune Sword is selectable if owned. Its source is unverified, so it is excluded from drop suggestions.</p>':'')+'</div></details>';
 }
 function prep(){
  return '<div class="title"><h2>'+title+' · '+goal.value+'</h2><a href="#s3">Level 20 onwards ↓</a></div><p>'+briefs[goal.value]+'</p><p class="gold">'+tracks[goal.value].join(' · ')+'</p>'+(spec?'<p>Target against '+area[2]+' · '+spec.target(goal.value)+' before stats, perks and penalties.</p>':'')+outfit()+targetTable()+
   ([H,B].includes(goal.value)?'<p><button class="mini" id="flipFire">Switch destination to '+(goal.value===B?'Hell':'Badlands')+'</button> Main Hell → Lava → Isle of Dread. Use the Hell portals near Crestshore or Shadowhaven.</p>':'');
 }
 function finish(){
  const d=goal.value;
  const extra=d===A?keepLink+' · Duskmaws and Voidmaws supply Nether Shield. Use dark or disease against the Leviathan.':d===K?castleQuest():d===H?map(point('Orcus'),'Isle approach · ')+' → '+map(point('Hells Warden'),'Warden group · '):map(point(area[2]),'Boss mix · ');
  return '<div class="card pad"><div class="cap">'+title+' · final preparation</div><h2>'+area[2]+'</h2><p>'+extra+'</p><p>'+briefs[d]+'</p>'+outfit()+'<a href="#huntBox">Review equipped gear ↑</a></div>';
 }
 const advice={
  [tyrant]:'The level 45 item window reaches Twisted Dagger and Demon Claws. Poison has no bonus here. The gap ends at 25.',
  [pirate]:'Poison gains 25% across the mix. Captains can drop Twisted Dagger. Swashbucklers and Captains both reach Demon Claws.',
  [glut]:'Poison gains 25% on all three. Shamans reach Twisted Dagger and Dagger of Dread. Regular Gluttons and Slaves reach Demon Claws.',
  Cyclops:'The gap ends at 20. Look for Demon Claws and Magic Crystal Dagger. Keep the neutral blade for giants, which resist fire, acid and poison.',
  Ettin:'Every Ettin can drop Twisted Dagger or Dagger of Dread. Keep a neutral weapon for this farm. Exit once equipped for your next biome.',
  [giants]:'Both giants reach Twisted Dagger and Dagger of Dread. Storm Giants add Cold Iron Knife. Switch to cold here once usable.',
  [eye]:'Dagger of Dread gains 25%. Bank Beastslayer and Antacid on pieces you will keep. The Corrosion Protector can replace one Antacid roll.',
  Blightscale:'Demon Claws gain 25% against this undead mix. Collect Black Dragon Scales and Vampirism. Cold Iron Knife is in range throughout.',
  [black]:'Only Black Dragons in this mix reach Dagger of Divinity and Dagger of Rage. Keep holy for undead and dark for beasts. Item 90 is out of range.',
  Lich:'Fire or holy for the undead mix. Only Liches offer Knowledge and Hazmat here. Skip the detour when your retained gear covers them.',
  [knight]:'Undead Knights provide Consecration and Antacid. Death reaches Hand of Fury and Shadowfang. Phantom reaches Dagger of Divinity.',
  Phantom:'A fallback for Dagger of Divinity from Phantom. The lower-level enemies dilute that window.',
  Anubis:'Death still offers Hand of Fury. Anubis opens the item 125 window for Purifier’s Blade. Keep disease protection for the mixed farm.',
  Venomdrake:'Twisted Dagger gains 25%. Venomdrakes supply Venomshock and Wyrmlings supply Antitoxin. Retain the rolls for Toxicum or the Castle.',
  [green]:'Use acid, fire or disease. Green Dragons supply scales, Venomshock and Lethal Toxins. Save poison weapons for other monster types.',
  Hivemind:'Venomshock and green scales overlap. Move to the Hydra group for Hand of Fury.',
  Hydra:'Hydra reaches Hand of Fury and Venomglaive. Fire gives better direct damage here. Venomglaive carries Toxic Shell II for poison builds.',
  Nycadaemon:'Hydra still offers Hand of Fury. Nycadaemon reaches Death’s Whisper. Use acid, fire or disease against the mixed spawn.',
  Sparkscale:'Both this camp and Blue Dragons offer blue scales and Lightning Field. Move with Twisted Dagger when the higher damage is sustainable.',
  [blue]:'The 113-scale shield supplies Venomshock II. Blue Dragons can drop Grips of Winter, which gains 15% here. Save extra scales once the Castle is viable.',
  [guard]:'Banished Soldiers drop Anti-Shock Collar. Knights reach Shadowfang, Hand of Fury and Grips of Winter. Only the first and last gain an elemental bonus here.',
  'Banished Warden':'Keep electric resistance for the whole group. Knights still reach Shadowfang. The Warden adds the item 125 window.',
  [red]:'Red Dragons supply Bottled Fire, Iceshatter and red scales. Use cold on the dragons. Save fire conversion for WWL.',
  [ice]:'Ice Dragons offer Heart of Ice Amulet and Demonsbane. Fire and acid both work. Bank the crystals for frost gear.',
  [devil]:'Ice Devils supply Iceburst Amulet and Demonsbane. Remove cold conversion while farming ice enemies.',
  [yeti]:'Both types supply Iceburst and Demonsbane. Greater Yetis can also drop Grips of Winter and Dagger of Divinity.',
  Icehand:'Icehand is the local source for Hand of Fury. Bottled Fire turns a stronger non-fire blade into an alternative. Keep Frozen Heart rolls off temporary weapons.',
  'Master of Frost':'Both bosses are Ice Beasts. Keep fire or acid. Icehand can still drop Hand of Fury.',
  Infernal:'Hellbinders supply Hazmat. Demon Lord reaches Corrosion Shiv, with acid and Vampirism II for Toxicum or the Castle. Infernal offers Grips of Winter.',
  Demon:'Main Hell offers Rune Leggings from Hell Spawn. Balron reaches Corrosion Shiv. Keep cold for the entire mix.',
  Balron:'In Lava, Balron and Rune Warrior both reach Corrosion Shiv. Keep disease resistance for Hell Spawn and Rune Warriors.',
  Orcus:'The Isle approach retains Rune Warrior and Hell Spawn drops. Orcus can roll Power Blade. Keep cold for both boss groups.',
  'Hells Warden':'Power Blade is in the Orcus window. The Warden reaches Awakened Power Hilt. Cold remains the stronger native matchup.',
  Juggernaut:'Cold works on the entire group. Juggernaut reaches Power Blade. Rune Warrior and Demon Lord reach Corrosion Shiv.'
 };
 function sort(ws,as,n,i){
  const d=goal.value,held=i<3?openingPlan.weapon(i):huntPlan.weapon(i),boss=mons[area[2]];
  const value=t=>{
   if(end(i))return endWeight(t,huntPlan.profileAt(i))*100+dps(t)/100;
   if(late(i))return lateGain(t,huntPlan.profileAt(i))*100+dps(t)/100;
   if(spec){
    if(i>=3)return spec.weight(t,huntPlan.profileAt(i))*100+dps(t)/100;
    if(blunts())return dps(t)+(i===1&&t[0]==='Poison Morning Star'||i===2&&t[4]==='Poison'?10:0);
    if(axes())return dps(t)+(i===1&&t[0]==='Axe of the Four Winds'||i===2&&t[0]==='Water Axe'?12:0);
    return (i===1&&t[0]==='Poison Blade'||i===2&&t[0]==='Soulrender'?15:0)+dps(t);
   }
   const weighted=dps(t)*mult(boss,t[4]);
   const early=i<=2&&t[0]===poison?25:i<=4&&[acid,fire].includes(t[0])?14:0;
   return early+(i>=5&&tracks[d].includes(t[0])?15:0)+weighted-(held?.[0]===t[0]?150:0);
  };
  ws.sort((a,b)=>value(b)-value(a));
  const armour=a=>kits[d][0].includes(a[0])?100:a[0].startsWith('Magic Crystal ')?65:a[0].includes('Holy')?40:a[1]/4;
  as.sort((a,b)=>armour(b)-armour(a));
 }
 function opportunities(n,i){
  const list=weapons.filter(x=>x[2]>0&&sources(n,x[2],x[0]).length);
  sort(list,[],n,i);
  const keys=i<2?[5,10,15,20,25,30]:null;
  const best=keys?keys.map(l=>list.filter(t=>t[2]===l).sort((a,b)=>dps(b)-dps(a))[0]).filter(Boolean):list.slice(0,4);
  return best.map(t=>'<div class="sub"><b class="gold">'+t[0]+'</b> · '+dps(t).toFixed(1)+' DPS · Skill '+t[3]+' · '+sources(n,t[2],t[0]).join(', ')+'</div>').join('');
 }
 function earlyText(n){
  if(spec)return spec.earlyText(n);
  return ({
   batCave:'Both enemies reach Poison Dagger. Vampire Bats also reach Demon Claws and Magic Crystal Dagger. Check the mixed poison and acid pressure.',
   earlyPirate:'Pirates and Swashbucklers can roll Poison Dagger. Swashbucklers and Captains reach Demon Claws, while Captains add Twisted Dagger.',
   earlyGlut:'Regular Gluttons and Slaves reach Poison Dagger and Demon Claws. Shamans offer Twisted Dagger and Dagger of Dread.',
   earlyCyclops:'Cyclops can drop Poison Dagger, Magic Crystal Dagger and Demon Claws. Physical damage beats poison here. The level gap ends at 20.'
  })[n]||tenCamps[n][2];
 }
 function guide(n,i){
  if(spec)return spec.guide(n,i);
  const d=goal.value;
  if(i===0)return travel(n)+'<p>Use the 6 DPS starter. Ordinary Orcs can drop the item 5 upgrades. Direct Bandit starts skip that window. Only select drops you can equip by base skill.</p>';
  if(i===1)return '<p>'+midNote(n).replace('a Poison Trident','Magic Golden Dagger').replace('polearms','blades').replace('Both key elemental drops are in range','Poison Dagger is in range')+'</p><p>Magic Dagger and Starburst Splinter at skill 20 lead into Commanders Dirk or Magic Golden Knife at 25. Keep Magic Golden Dagger for skill 30.</p>';
  if(i===2){
   const held=openingPlan.weapon(2)?.[0];
   const next=held===poison?'Poison gains 25% across both humanoid mixes. Try '+(['northFire','earlyPirate'].includes(n)?'Krythan Pirates':'Gluttons')+' for Twisted Dagger at skill 50.':held===fire?'Keep fire for undead. Death Tyrants can roll Twisted Dagger. If the giant route is next, keep a physical blade.':'Poison Dagger needs skill 40. Move to Pirates or Gluttons when sustainable. Without poison, take Royal Dagger or Magic Crystal Knife to Cyclops for Demon Claws or Magic Crystal Dagger.';
   return tenSummary(n)+'<label>Usable blade at 10–19<select id="bladeTen">'+[...$('earlyTen').options].map(o=>'<option value="'+o.value+'" '+(o.selected?'selected':'')+'>'+o.text+'</option>').join('')+'</select></label><p class="gold">'+next+'</p>'+tenLinks(n);
  }
  const fallback=[H,B].includes(d)?'Use Cold Iron Knife against fire. Save Demon Blood rolls for equipment that survives the Rune upgrades.':'Use Demon Claws or Twisted Dagger on ice. Collect Ice Crystals in WWL while hunting for Frozen Heart.';
  const m=pack(n);
  const perkNames=[...new Set(m.flatMap(t=>mons[t].perks))].filter(p=>[area[0],'Executioner','Vampirism','Toxic Shell','Garrote','Lethal Toxins','Knowledge','Beastslayer','Consecration','Venomshock','Antacid','Nether Shield','Hazmat','Antitoxin','Lightning Field','Demon Blood','Frozen Heart','Iceshatter','Demonsbane'].includes(p));
  const specials=Object.entries(runeSources).filter(([,who])=>m.some(t=>who.includes(t)));
  const local=(middle(i)||late(i)||end(i))?({Minion:'Both demons favour cold. Only Minions reach Cold Iron Knife and Demon Blood.',Cinderdrake:'Cold gains 30% throughout. Cinderdrakes reach Energized Power Hilt. Phoenix reaches Cold Iron Knife.',Hellfiend:'Infernal reaches Grips of Winter and Rune Shield. Hellfiends and Horned Devils supply Demon Blood.', 'Ice Golem':'Bank Ice Crystals and Frozen Heart. Ice Dragons reach Energized Power Hilt.', 'Frost Giant':'Collect Frozen Heart and crystal leggings. Switch to Ice Dragons for Demonsbane.', 'Risen Frost':'Risen Frost supplies Frozen Heart. Ice Devils reach Dagger of Rage and Venomblade.',Yeti:'Fire gains 30% on this mix. Collect Ice Crystals for Frostgrave and keep a cold blade for Hell or Badlands.',Nightmare:'Cold gains 30%. Fire loses 30%.',Dretch:'The fire and acid mix favours cold over fire.',Centaur:'Poison and disease gain 25% on both types.',Golem:'Cold gains 15% on giants. Bank Executioner for humanoids and giants.','Orc Wizard':'Poison and disease gain 25% across the camp. Wizards also supply Knowledge.'})[n]:null;
  return '<p>'+(local||advice[n]||fallback)+'</p>'+perkNames.map(p=>'<div class="sub"><b>'+p+' tatters</b> · '+m.filter(t=>mons[t].perks.includes(p)).join(', ')+'</div>').join('')+specials.map(([item,who])=>'<div class="sub"><b>'+item+'</b> · '+m.filter(t=>who.includes(t)).join(', ')+'</div>').join('');
 }
 function midReport(n,i){
  if(spec)return spec.midReport(n,i);
  const held=huntPlan.weapon(i),name=held?.[0],element=huntPlan.element(i);
  const next=element==='Poison'?'Pirates clear the level penalty at 25, Gluttons at 30. Choose Gluttons for Dread or Tyrants for more Twisted rolls. Keep poison on humanoids over either skill 45 blade.':
   element==='Fire'?'Consider the Yeti fringe from 25, especially at 30, then consider Blightscales with acid protection. Use a physical blade for Ettins if it beats 40 DPS.':
   element==='Acid'?'Twisted gives 69 DPS on humanoids and 66 on beasts before penalties. Leave the Captain and Tyrant farm. Seek Dread on Shamans or Horrors, or keep acid for Venomdrakes.':
   element==='Disease'?'Dread gives 80.8 DPS against both humanoids and beasts before penalties. Shift to Floating Horrors for Beastslayer, Antacid and crystal pieces as the gap closes at 35.':
   element==='Cold'?'Cold Iron Knife reaches 91 DPS on Nightmares and 80.5 on giants. For upgrades, prefer Golems from 35–40 for Thieves Dagger and crystal leggings. Keep cold for Hell and Badlands.':
   name==='Magic Crystal Dagger'?'Skip Cyclops once equipped. Death Tyrants unlock Twisted. Ettins add Dread and the crystal helmet. Both giant types in the Storm camp can drop either blade.':
   'Use Cyclops or Nightmares for skill 40–45 blades. Switch to humanoids on Poison Dagger. If you already have competitive physical damage, skip straight to Death Tyrants or Ettins for skill 50–55.';
  const stop={
   [pirate]:'Only Captains reach Twisted. Move for Dread or the crystal helmet.',
   [glut]:'Only Shamans reach Twisted, Dread and the crystal helmet. Both lower types reach Demon Claws.',
   [tyrant]:'Every kill reaches Twisted, Holy Platemail and Magic Shield Vs Acid. Leave for Dread as soon as those needs are met.',
   Cyclops:'The item ceiling is 45. Leave on Poison Dagger, Magic Crystal Dagger or Demon Claws.',
   Nightmare:'Same weapon window as Cyclops. Cold gains 30% here, but no item 50 drops.',
   Dretch:'Night Hags and Abishai reach Twisted. All three types can drop the skill 45 blades.',
   Centaur:'Warriors reach Twisted, Dread and Cold Iron Knife. Ordinary Centaurs only reach item 45.',
   Ettin:'Every kill reaches Twisted, Dread and Magic Crystal Helmet. Add Storm Giants for Cold Iron Knife and crystal gauntlets.',
   [giants]:'Both types reach Twisted and Dread. Only Storm Giants reach Cold Iron Knife. The last penalty clears at 35.',
   [eye]:'Every kill reaches Twisted, Dread, Cold Iron Knife and crystal gauntlets. Keep Corrosion Protector for acid routes.',
   'Orc Wizard':'Wizards and Generals reach Dread, Cold Iron Knife and Thieves Dagger. Both still carry a penalty until 40.',
   Golem:'Every kill reaches items 55–65. The penalty clears at 40.',
   Yeti:'Yeti and Frost Troll both reach Twisted and Dread. Only Frost Troll reaches Cold Iron Knife. Nelm dilutes the farm.'
  };
  const rows=huntPlan.camps(i);
  const exit=({[A]:'Floating Horrors for Beastslayer and Antacid',[N]:'Blightscales for scales and Vampirism',[B]:'the fire camps with cold damage',[H]:'the fire camps with cold damage',[T]:'Venomdrakes with acid damage',[K]:'Venomdrakes for Venomshock',[F]:'Frost Giants with fire or acid damage'})[goal.value];
  const table=rows.map((t,j)=>{
   const members=pack(t.n),hp=members.reduce((s,k)=>s+mons[k].hp,0);
   const rolls=[50,55,60].map(l=>Math.round(sources(t.n,l).length*100000/hp));
   return '<div class="member"><b>#'+(j+1)+' '+camp(t.n)+(t.n===n?' · selected':'')+(t.busy?' · contested':'')+'</b><small>'+(t.baseDps*t.hit).toFixed(1)+' DPS · '+Math.ceil(t.seconds)+'s travel · '+rolls.join(' / ')+' rolls</small></div>';
  }).join('');
  return '<div class="pad"><b class="gold">When to move on</b><p>'+next+'</p>'+(stop[n]?'<small>'+stop[n]+'</small>':'')+(i===6?'<p>Next for '+goal.value+' · '+exit+'.</p>':'')+'</div>'+
   '<details><summary>Compare camps · '+(name||'Estimated blade')+'</summary><div class="pad"><p>Eligible kills per 100,000 damage in order · Twisted Dagger / Dagger of Dread / Cold Iron Knife. A roll means eligibility only. Actual drop rates vary.</p>'+table+
   '<small>One kill per mapped type at level '+levels[i]+'. DPS includes element, damage perks and level penalties before stats and downtime. Ranking also weighs travel, competition, party size, equipment and your priority.</small></div></details>';
 }
 const exits=spec?.exits||{
  [A]:['Finish Beastslayer, Antacid and Corrosion Protector on Horrors. Move to Blightscales for Vampirism and scales.','Prioritise Black Dragon Armor. Keep Rage alternatives for the other slots. Hunt Black Dragons for Dagger of Rage, then take dark damage into the Keep.'],
  [N]:['Collect Antacid and scales. Detour to Liches for Hazmat and Knowledge before the disease packs.','Black Dragons combine scales, Consecration and Dagger of Divinity. Move into the Knight mix for Death’s Hand of Fury drop once acid and disease are covered.'],
  [T]:['Venomdrakes supply Venomshock. Wyrmlings supply Antitoxin. Keep Twisted or Dread until a stronger poison-beast matchup drops.','Prioritise Green Dragon scales for the chest and shield. Move into the Hivemind mix for more Venomshock, then Hydra for Hand of Fury.'],
  [K]:['Collect Venomshock on Venomdrakes and Lightning Field on Sparkscales. Bank 113 blue scales for the shield if needed.','Blue Dragons add Grips of Winter. Move to the garrison for Banished armour, Anti-Shock Collar from Soldiers and Shadowfang from Knights.'],
  [F]:['Collect Frozen Heart and Ice Crystals. Reach Ice Devils for Venomblade or Dagger of Rage. Both beat Cold Iron Knife on ice.','Red Dragons supply Bottled Fire and Iceshatter. Skip the detour if fire conversion and perk needs are covered. Icehand can drop Hand of Fury.'],
  [H]:['Collect Demon Blood and Rune Shield in the Hellfiend mix. Ice Dragons and Devils supply Demonsbane. Carry a second blade for ice.','Red Dragons offer scales and Grips of Winter. Enter Main Hell for Rune Leggings and Rune Lord’s Robe from Hell Spawn before Lava.'],
  [B]:['Hellfiends and Horned Devils supply Demon Blood. Use the ice detour for Demonsbane and Liches for Hazmat.','After red scales and Grips of Winter, shift to the Infernal mix for Rune Shield, Hazmat and Rune Lord’s Robe. Main Hell is optional for Rune Leggings.']
 };
 function lateReport(n,i){
  const d=goal.value,state=huntPlan.profileAt(i),list=huntPlan.camps(i);
  const chosen=list.find(t=>t.n===n),held=state.weapon;
  const match=farmTarget(d);
  const enemy=mons[match],boss=mons[area[2]],base=chosen.baseDps;
  const vs=(m,t)=>t?dps(t)*mult(m,state.retained||t[4]):base*mult(m,state.element);
  const gain=t=>Math.max(vs(enemy,t)/vs(enemy),vs(boss,t)/vs(boss));
  const picks=weapons.filter(t=>lateGain(t,state)>0&&sources(n,t[2],t[0]).length).sort((a,b)=>gain(b)-gain(a));
  const best=picks[0];
  const delta=(k,t)=>'<br>'+k+' · '+vs(mons[k]).toFixed(1)+' → '+vs(mons[k],t).toFixed(1)+' DPS';
  const swap=best&&[match,area[2]].find(k=>vs(mons[k],best)<vs(mons[k]));
  const conversionHint=blunts()&&best&&!state.retained&&['Hammer of Darkness','Corpsemaker'].includes(best[0])&&[H,B,T,F].includes(d)?
   '<br>With '+([H,B].includes(d)?'Iceburst Amulet':'Bottled Fire')+' · '+(dps(best)*mult(boss,[H,B].includes(d)?'Cold':'Fire')).toFixed(1)+' DPS against '+area[2]+'.':'';
  const change=best?'<b>'+best[0]+'</b> · skill '+best[3]+' · '+sources(n,best[2],best[0]).join(', ')+delta(match,best)+delta(area[2],best)+conversionHint+(swap&&held?'<br>Keep '+held[0]+' for '+swap+'.':''):'No clear weapon upgrade here for '+match+' or '+area[2]+'. Prioritise missing gear and perks.';
  const clear=Math.max(...pack(n).map(k=>mons[k].lv))-20;
  const rows=list.map((t,j)=>{
   const blade=t.loot.find(x=>w(x.name)),kit=t.loot.find(x=>!w(x.name));
   return '<div class="alt"><b>#'+(j+1)+' '+camp(t.n)+(t.n===n?' · selected':'')+(t.busy?' · contested':'')+'</b><p>'+(t.baseDps*t.hit).toFixed(1)+' DPS · '+Math.round(t.pressure)+' incoming · '+Math.ceil(t.seconds)+'s travel</p><small>'+[blade,kit].filter(Boolean).map(x=>x.name+' from '+x.yes.join(', ')).join(' · ')+'</small></div>';
  }).join('');
  return '<div class="pad"><b class="gold">'+(gearFirst()?'Gear first':'XP first')+' · '+d+'</b><p>'+change+'</p><small>'+(clear>levels[i]?'Level penalties end at '+clear+'. ':'No level penalty here. ')+'Weapon comparison includes retained element conversions before stats and damage perks.</small><p>'+exits[d][i<9?0:1]+'</p></div>'+
   '<details><summary>Compare camps · '+(held?.[0]||base+' DPS estimate')+'</summary><div class="pad">'+rows+'<small>One kill per mapped type. Damage includes level penalties and equipped damage perks before stats. Incoming DPS is before armour. Eligibility uses ±5 item levels. Respawns and exact drop chances are unknown.</small></div></details>';
 }
 function compare(n,i){
  if(i<2)return '';
  const candidates=spec?(i===2?spec.early:middle(i)?spec.middle:[...tracks[goal.value],...spec.middle.slice(-4)]):i===2?['Magic Golden Dagger','Royal Dagger',poison,'Magic Crystal Knife']:middle(i)?[poison,fire,'Magic Crystal Dagger',acid,disease,cold]:late(i)?[acid,disease,cold,thief,power,dark,toxin,grips,holy,...tracks[goal.value]]:tracks[goal.value];
  const equipped=i<3?openingPlan.weapon(i):huntPlan.weapon(i);
  const options=[...new Set([equipped?.[0],...candidates].filter(Boolean))].map(w).filter(Boolean);
  const conversion=spec&&i>=3?huntPlan.profileAt(i).retained:null;
  const hits=options.map(t=>[t,model20(n,conversion?Object.assign([...t],{4:conversion}):t,levels[i]).output]).sort((a,b)=>b[1]-a[1]);
  return (middle(i)?midReport(n,i):late(i)?lateReport(n,i):end(i)?bossReport(n,i):'')+'<details><summary>Compare '+title+' at this camp</summary><div class="pad">'+hits.map(([t,r])=>'<div class="member"><b>'+t[0]+(equipped?.[0]===t[0]?' · selected':'')+'</b><small>'+r.toFixed(1)+' DPS · '+(conversion||t[4]||'Physical')+' · Skill '+t[3]+'</small></div>').join('')+'<small>One kill of each mapped type at level '+levels[i]+'. '+(conversion?'Includes '+conversion+' conversion and the level penalty.':'Native element and level penalty only.')+' These are weapons to bring, including future upgrades.</small></div></details>';
 }
 function stepKit(i){
  if(i<3)return '';
  if(i>=9)return outfit();
  const d=goal.value;
  const shield=({[A]:'Magic Shield Vs Acid',[N]:'Magic Shield Vs Acid',[T]:'Magic Crystal Shield',[K]:'Magic Shield Vs Elec',[H]:'Fire Shield',[B]:'Fire Shield',[F]:'Magic Shield Vs Cold'})[d];
  const plate=d===T?'Magic Plate Vs Poison':[H,B].includes(d)?'Magic Plate Vs Fire':i<6?'Holy Platemail':'Magic Crystal Armor';
  const set=i<6?['Holy Helm',plate,'Holy Gauntlets','Holy Leggings',shield,'Open slot']:['Magic Crystal Helmet',plate,'Magic Crystal Gauntlets','Magic Crystal Leggings',shield,scholar];
  return '<details class="outfit"><summary>'+(i<6?'Holy / Black':'Magic Crystal')+' · intermediate set</summary><div class="pad">'+set.map((t,j)=>'<div class="member"><b>'+slots[j+1]+'</b><small>'+t+'</small></div>').join('')+'<p>Equip pieces as character level permits. Keep matching resistance pieces and save 250-tatter rolls for the target set.</p></div></details>';
 }
 function firstUpgrade(name){
  return [poison,fire,acid,disease,cold,'Royal Dagger','Magic Crystal Dagger','Magic Crystal Knife'].includes(name);
 }
 return {title,target:spec?.target,preference:spec?.preference,entry:spec?.entry,next:spec?.next,end,endGuide,endWeight,checkBoss,late,estimate,lateGain,kitWeight,routeWeight,middle,upgrade,earlyText,site,order,extend,prep,finish,sort,opportunities,guide,compare,stepKit,brief:()=>briefs[goal.value],targets:()=>tracks[goal.value].map(w),firstUpgrade};
}
const smallPlan=createBladePlan(null);
function weaponStageGuide(n,i,type,move){
  if(i===2)return tenSummary(n)+'<label>Usable '+type+' at 10–19<select id="bladeTen">'+[...$('earlyTen').options].map(o=>'<option value="'+o.value+'" '+(o.selected?'selected':'')+'>'+o.text+'</option>').join('')+'</select></label><p>'+move(i)+'</p>'+tenLinks(n);
  const group=pack(n);
  const wanted=[area[0],'Beastslayer','Antacid','Hazmat','Knowledge','Antitoxin','Venomshock','Demon Blood','Frozen Heart','Iceshatter','Lightning Field','Demonsbane','Vampirism','Consecration'];
  return group.map(k=>{
   const rewards=[...mons[k].perks.filter(p=>wanted.includes(p)).map(p=>p+' tatters'),...Object.entries({...specialSources,...runeSources}).filter(([,who])=>who.includes(k)).map(([name])=>name)];
   return rewards.length?'<p><b>'+k+'</b> · '+rewards.join(' · ')+'</p>':'';
  }).join('');
 }
 function weaponCampReport(i,move,exits,type){
  const rows=huntPlan.camps(i).map((t,j)=>{
   const drop=t.loot.find(x=>weapons.some(w=>w[0]===x.name));
   return '<div class="alt"><b>#'+(j+1)+' '+camp(t.n)+'</b><p>'+(t.baseDps*t.hit).toFixed(1)+' DPS · '+Math.round(t.pressure)+' incoming · '+Math.ceil(t.seconds)+'s travel</p><small>'+(drop?drop.name+' from '+drop.yes.join(', '):'No tracked weapon upgrade')+'</small></div>';
  }).join('');
  return '<div class="pad"><b class="gold">When to move on</b><p>'+move(i)+'</p>'+(i===6?'<small>'+exits[goal.value][0]+'</small>':'')+'</div><details><summary>Compare camps · '+(huntPlan.weapon(i)?.[0]||'Estimated '+type)+'</summary><div class="pad">'+rows+'<small>One kill per mapped type. Damage includes element, level gap and equipped damage perks before stats.</small></div></details>';
 }
const bluntPlan=createBladePlan(bluntData());
const axePlan=createBladePlan(axeData());
const swordPlan=createBladePlan(largeSwordData());
let bladePlan=smallPlan;
