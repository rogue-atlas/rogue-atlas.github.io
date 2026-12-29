// Small Blades use the existing mixed spawn pins, with independent weapon paths.
const blades=()=>family.value==='Dagger';
const bladePlan=(()=>{
 const A='Abyss Keep',N='Necropolis',H='Hell',B='Badlands',F='Frostgrave Ruins',T='Toxicum',K='Banished Knight Castle';
 const acid='Twisted Dagger',fire='Demon Claws',disease='Dagger of Dread',cold='Cold Iron Knife',grips='Grips of Winter',holy='Dagger of Divinity',fury='Hand of Fury',shadow='Shadowfang',shiv='Corrosion Shiv',poison='Poison Dagger',power='Energized Power Hilt';
 const tyrant='Death Tyrant',pirate='Swashbuckler',glut='Glutton Slave',giants='Storm Giant',eye='Floating Horror',black='Black Dragon',green='Green Dragon',red='Red Dragon',blue='Blue Dragon',knight='Undead Knight',guard='Banished Knight',ice='Ice Dragon',devil='Ice Devil',yeti='Greater Yeti';
 const w=name=>weapons.find(t=>t[0]===name);
 // Include the high-tier weapons absent from the original levelling subset.
 function extend(){
  addCamps();
  for(const [id,name,,level,skill,f] of buildData.items){
   if(f!=='Dagger'||w(name))continue;
   const s=buildData.stats['w'+id];
   weapons.push([name,f,level,skill,s[11],...s.slice(12)]);
  }
 }
 const tracks={
  [A]:[disease,'Dagger of Rage',shadow,"Death's Whisper"],
  [N]:[fire,power,holy,fury,"Purifier's Blade"],
  [H]:[cold,power,grips,holy,'Power Blade'],
  [B]:[cold,power,grips,'Power Blade'],
  [T]:[acid,disease,fury,shiv,"Death's Whisper"],
  [F]:[fire,acid,'Venomblade',fury,shiv],
  [K]:[acid,disease,grips,shadow,shiv]
 };
 const briefs={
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
 const fast={
  [A]:[eye,'Blightscale',black,black,knight,black,black,black],
  [N]:[eye,'Blightscale',black,'Lich',knight,knight,'Anubis','Anubis'],
  [T]:['Venomdrake','Venomdrake',green,green,'Hydra','Hydra','Nycadaemon','Nycadaemon'],
  [K]:[giants,'Venomdrake',blue,guard,guard,guard,'Banished Warden','Banished Warden'],
  [F]:['Yeti','Frost Giant','Ice Golem',red,'Icehand','Icehand','Master of Frost','Master of Frost'],
  [H]:[giants,'Hellfiend',red,devil,'Infernal','Demon','Balron','Orcus'],
  [B]:[giants,'Hellfiend',red,devil,'Infernal','Demon','Juggernaut','Juggernaut']
 };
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
  if(i>=5)options.push('Orc Wizard','Golem','Yeti',...lines[dest][i-5]);
  if(i===6)options.push(...lines[dest][0]);
  return [...new Set(options)];
 }
 // A sidegrade only counts if it improves an actual upcoming matchup.
 function upgrade(t,state){
  const [name,,lvl]=t,held=state.weapon;
  if(lvl<35||lvl>65||lvl>state.level+35)return 0;
  const base=held?dps(held):Math.min(60,35+(state.level-20)*1.5);
  const gain=m=>dps(t)*mult(m,t[4])/(base*mult(m,state.element))-1;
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
 function order(i){
  const dest=goal.value,held=huntPlan.weapon(i)?.[0];
  if(middle(i))return midCamps(i,dest);
  const list=lines[dest][i-5];
  let first=gearFirst()?fast[dest][i-5]:list[0];
  const options=[first,...list];
  if(i>=8&&[H,B].includes(dest))options.push('Lich',red,devil);
  if(i>=9&&[K,T].includes(dest))options.push(black,'Infernal');
  if(i>=10&&dest===F)options.push('Demon','Infernal');
  if(i>=10&&[T,K].includes(dest)&&held===shiv)first=dest===K?i===12?'Banished Warden':guard:'Hydra';
  return [...new Set([first,...options])];
 }
 const legs='Leggings of Rage',wall='Wall of Darkness',robe="Rune Lord's Robe",absorb='Magic Absorber',protect='Corrosion Protector',blackChest='Black Dragon Armor',rage='Gauntlets of Rage';
 const sl='Beastslayer',con='Consecration',ven='Venomshock',bane='Demonsbane',iceHit='Iceshatter',hz='Hazmat',net='Nether Shield';
 // In the editor's slot order. Applied perks are tier II, separate from innates.
 const kits={
  [A]:[[shadow,'Helmet of Rage',blackChest,'Black Dragon Gauntlets',legs,wall,protect],[sl,net,'Antacid',sl,net,net],'Finish Nether Shield inside the Keep. With +2 racial, three tier II rolls cap dark and leave two Beastslayer slots. Two tier III Nether Shield rolls also cap dark, freeing Wall of Darkness for a third Beastslayer. Two tier II rolls alone give 56% dark.'],
  [N]:[[holy,'Black Dragon Helmet',blackChest,rage,legs,wall,protect],[con,hz,'Antacid',con,hz,hz],'This surface set prioritises acid. At +2 racial, three Hazmat II rolls give 42% disease. Keep Hazmat for disease packs. Swap Wall for Black Dragon Shield to add innate Consecration for Anubis, at the expense of disease protection.'],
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
  return '<details><summary>Compare blades against '+area[2]+'</summary><div class="pad">'+tracks[goal.value].map(w).map(t=>{
   const mobs=[...new Set(rows.slice(3).flat().flatMap(n=>sources(n,t[2])))].sort((a,b)=>Math.abs(mons[a].lv-t[2])-Math.abs(mons[b].lv-t[2]));
   const a=buildData.items.find(x=>x[1]===t[0]);
   return '<div class="alt"><b>'+t[0]+' · '+(dps(t)*mult(boss,t[4])).toFixed(1)+' DPS</b><p>'+t[4]+' · Skill '+t[3]+(a[6]?' · '+perkText(a[6]):'')+'</p><small>Item '+t[2]+' · '+(mobs.slice(0,4).join(', ')||'No eligible enemy in this route')+(a[7]?' · Recipe option '+a[7][1]+' × '+a[7][0]:'')+'</small></div>';
  }).join('')+'<small>Base DPS with native element only. Excludes level gap, accuracy, stats and perk effects. Item eligibility uses the ±5 level window.</small></div></details>';
 }
 function prep(){
  return '<div class="title"><h2>Small Blades · '+goal.value+'</h2><a href="#s3">Level 20 onwards ↓</a></div><p>'+briefs[goal.value]+'</p><p class="gold">'+tracks[goal.value].join(' · ')+'</p>'+outfit()+targetTable()+
   ([H,B].includes(goal.value)?'<p><button class="mini" id="flipFire">Switch destination to '+(goal.value===B?'Hell':'Badlands')+'</button> Main Hell → Lava → Isle of Dread. Use the Hell portals near Crestshore or Shadowhaven.</p>':'');
 }
 function finish(){
  const d=goal.value;
  const extra=d===A?keepLink+' · Duskmaws and Voidmaws supply Nether Shield. Keep the dark blade for the Leviathan.':d===K?castleQuest():d===H?map(point('Orcus'),'Isle approach · ')+' → '+map(point('Hells Warden'),'Warden group · '):map(point(area[2]),'Boss mix · ');
  return '<div class="card pad"><div class="cap">Small Blades · final preparation</div><h2>'+area[2]+'</h2><p>'+extra+'</p><p>'+briefs[d]+'</p>'+outfit()+'<a href="#huntBox">Review equipped gear ↑</a></div>';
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
   const weighted=dps(t)*mult(boss,t[4]);
   const early=i<=2&&t[0]===poison?25:i<=4&&[acid,fire].includes(t[0])?14:0;
   return early+(i>=5&&tracks[d].includes(t[0])?15:0)+weighted-(held?.[0]===t[0]?150:0);
  };
  ws.sort((a,b)=>value(b)-value(a));
  const armour=a=>kits[d][0].includes(a[0])?100:a[0].startsWith('Magic Crystal ')?65:a[0].includes('Holy')?40:a[1]/4;
  as.sort((a,b)=>armour(b)-armour(a));
 }
 function opportunities(n,i){
  const list=weapons.filter(x=>sources(n,x[2]).length);
  sort(list,[],n,i);
  const keys=i<2?[5,10,15,20,25,30]:null;
  const best=keys?keys.map(l=>list.filter(t=>t[2]===l).sort((a,b)=>dps(b)-dps(a))[0]).filter(Boolean):list.slice(0,4);
  return best.map(t=>'<div class="sub"><b class="gold">'+t[0]+'</b> · '+dps(t).toFixed(1)+' DPS · Skill '+t[3]+' · '+sources(n,t[2]).join(', ')+'</div>').join('');
 }
 function earlyText(n){
  return ({
   batCave:'Both enemies reach Poison Dagger. Vampire Bats also reach Demon Claws and Magic Crystal Dagger. Check the mixed poison and acid pressure.',
   earlyPirate:'Pirates and Swashbucklers can roll Poison Dagger. Swashbucklers and Captains reach Demon Claws, while Captains add Twisted Dagger.',
   earlyGlut:'Regular Gluttons and Slaves reach Poison Dagger and Demon Claws. Shamans offer Twisted Dagger and Dagger of Dread.',
   earlyCyclops:'Cyclops can drop Poison Dagger, Magic Crystal Dagger and Demon Claws. Physical damage beats poison here. The level gap ends at 20.'
  })[n]||tenCamps[n][2];
 }
 function guide(n,i){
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
  const local=middle(i)?({Yeti:'Fire gains 30% on this mix. Collect Ice Crystals for Frostgrave and keep a cold blade for Hell or Badlands.',Nightmare:'Cold gains 30%. Fire loses 30%.',Dretch:'The fire and acid mix favours cold over fire.',Centaur:'Poison and disease gain 25% on both types.',Golem:'Cold gains 15% on giants. Bank Executioner for humanoids and giants.','Orc Wizard':'Poison and disease gain 25% across the camp. Wizards also supply Knowledge.'})[n]:null;
  return '<p>'+(local||advice[n]||fallback)+'</p>'+perkNames.map(p=>'<div class="sub"><b>'+p+' tatters</b> · '+m.filter(t=>mons[t].perks.includes(p)).join(', ')+'</div>').join('')+specials.map(([item,who])=>'<div class="sub"><b>'+item+'</b> · '+m.filter(t=>who.includes(t)).join(', ')+'</div>').join('');
 }
 function midReport(n,i){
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
 function compare(n,i){
  if(i<2)return '';
  const candidates=i===2?['Magic Golden Dagger','Royal Dagger',poison,'Magic Crystal Knife']:middle(i)?[poison,fire,'Magic Crystal Dagger',acid,disease,cold]:tracks[goal.value];
  const equipped=i<3?openingPlan.weapon(i):huntPlan.weapon(i);
  const options=[...new Set([equipped?.[0],...candidates].filter(Boolean))].map(w).filter(Boolean);
  const hits=options.map(t=>[t,model20(n,t,levels[i]).output]).sort((a,b)=>b[1]-a[1]);
  return (middle(i)?midReport(n,i):'')+'<details><summary>Compare Small Blades at this camp</summary><div class="pad">'+hits.map(([t,r])=>'<div class="member"><b>'+t[0]+(equipped?.[0]===t[0]?' · selected':'')+'</b><small>'+r.toFixed(1)+' DPS · '+(t[4]||'Physical')+' · Skill '+t[3]+'</small></div>').join('')+'<small>One kill of each mapped type at level '+levels[i]+'. Native element and level penalty only. These are weapons to bring, including future upgrades.</small></div></details>';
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
 return {middle,upgrade,earlyText,site,order,extend,prep,finish,sort,opportunities,guide,compare,stepKit,brief:()=>briefs[goal.value],targets:()=>tracks[goal.value].map(w),firstUpgrade};
})();
