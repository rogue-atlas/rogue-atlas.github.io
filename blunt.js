function bluntData(){
 const A='Abyss Keep',N='Necropolis',H='Hell',B='Badlands',F='Frostgrave Ruins',T='Toxicum',K='Banished Knight Castle';
 const morning='Poison Morning Star',star='Poison Battle Star',earth='Earthen Crusher',crystal='Magic Crystal Warmace',bone='Bonecrusher',cold="Poseidon's Crusher",fire='Hammer of Flames',acid='Noxious Crusher';
 const rage='Warmace of Rage',holy='Warmace of Divinity',bolt='Hammer of Lightning',plague='Plaguebringer',corpse='Corpsemaker',dark='Hammer of Darkness',cosmic='Cosmic Flail',souls='Crusher of Souls';
 const tracks={
  [A]:[fire,acid,rage,plague,dark],
  [N]:[fire,bolt,holy,souls],
  [H]:[cold,holy,corpse,dark,cosmic],
  [B]:[cold,corpse,dark,cosmic],
  [F]:[fire,acid,corpse,dark],
  [T]:[acid,plague,corpse,dark],
  [K]:[acid,plague,corpse,dark]
 };
 const briefs={
  [A]:'Use fire or holy on the undead scale farm. Switch to Warmace of Rage (112.1 DPS) or Plaguebringer (119.2 before Epidemic) inside the Keep. Hammer of Darkness reaches 137.5 with Juggernaut II.',
  [N]:'Hammer of Flames gives 93.8 DPS against undead. Hammer of Lightning improves that to 103.9. Warmace of Divinity reaches 116.6. Leave the dragon farm with holy and sufficient acid and disease protection.',
  [H]:'Poseidon’s Crusher gives 84.2 DPS on demons. Warmace of Divinity gives 112.1. Iceburst converts Corpsemaker to 130.4 and Hammer of Darkness to 143. Removing Iceburst leaves the dark hammer at 88.',
  [B]:'Cold works on Juggernaut and its demon escorts. Keep Poseidon’s Crusher until Iceburst converts a stronger weapon. Corpsemaker with Iceburst gives 130.4 DPS. Warmace of Divinity loses its demon bonus against Juggernaut.',
  [F]:'Hammer of Flames gives 97.5 DPS on ice beasts, just above Noxious Crusher at 96. Corpsemaker gives 115.4 before Overpower. Bottled Fire raises it to 130.4 or converts Hammer of Darkness to 143.',
  [T]:'Noxious Crusher deals 100 DPS to poison beasts. Plaguebringer gives 109.6 before Epidemic. Keep it over native Corpsemaker (80.3). With Bottled Fire, Corpsemaker reaches 120.4 and Hammer of Darkness reaches 132.',
  [K]:'Noxious Crusher gives 104 DPS on electric beasts. Plaguebringer improves that to 109.6 before Epidemic. Keep disease or acid over Hammer of Lightning. Native Hammer of Darkness reaches 126.5.'
 };
 const legs='Leggings of Rage',wall='Wall of Darkness',robe="Rune Lord's Robe",protect='Corrosion Protector',bottle='Bottled Fire',ice='Iceburst Amulet';
 const shared=[[dark,'Red Dragon Scale Helm',robe,'Red Dragon Scale Gloves',legs,'Ethereal Shield',ice],['Demonsbane','Demon Blood','Hazmat','Demonsbane','Hazmat','Hazmat'],'Roll Demonsbane on retained gloves first. Save the weapon scroll for the hammer. Use Rune Shield and Magic Absorber with native cold until Ethereal Shield covers the resistance lost to Iceburst.'];
 const kits={
  [A]:[[dark,'Helmet of Rage','Black Dragon Armor','Black Dragon Gauntlets',legs,wall,protect],['Beastslayer','Nether Shield','Antacid','Beastslayer','Nether Shield','Nether Shield'],'Spend the first 158 scales on the chest. Apply Beastslayer to black gloves. Use the second scroll on Plaguebringer if keeping it, otherwise save it for the hammer. Two Nether Shield III rolls at +2 racial free the shield for another Beastslayer.'],
  [N]:[[holy,'Black Dragon Helmet','Black Dragon Armor','Gauntlets of Rage',legs,wall,protect],['Consecration','Hazmat','Antacid','Consecration','Hazmat','Hazmat'],'Keep Consecration for Rage gloves and Divinity. At +2 racial this gives 42% disease. For both caps use Rune Lord’s Robe, black gloves and black leggings with one Hazmat III and two II.'],
  [H]:shared,[B]:shared,
  [F]:[[dark,'Frost Helmet','Magic Crystal Armor','Frost Gauntlets',legs,'Frost Shield',bottle],['Iceshatter','Frozen Heart','','Frozen Heart','','Iceshatter'],'Frost Shield supplies one Iceshatter. Add one there before spending on a weapon. Keep Frozen Heart on both frost pieces when switching to Bottled Fire.'],
  [T]:[[dark,'Dragon Scale Helmet','Dragon Scale Platemail','Dragon Scale Gauntlets',legs,'Dragon Scale Shield',bottle],['','Venomshock','','Venomshock','','Venomshock'],'Chest and shield supply Antitoxin. Put Venomshock on retained armour. Use Scholar’s Knowledge for XP or Vampire’s Keepsake for recovery with native Plaguebringer. Convert only once fire improves your damage.'],
  [K]:[[dark,'Banished Helmet','Banished Platemail','Banished Gauntlets','Banished Leggings','Blue Dragon Scale Shield',"Vampire's Keepsake"],['','Venomshock','','','','Venomshock'],'The 113-scale shield adds one innate Venomshock. Save the helmet scroll for Banished. If using Banished Shield and Anti-Shock Collar, replace the lost Venomshock on retained armour.']
 };
 const entry={[A]:acid,[N]:fire,[H]:cold,[B]:cold,[F]:acid,[T]:acid,[K]:acid};
 const detour='Demon Lord in Badlands or Balron and Rune Warrior in Lava can drop Hammer of Darkness. Skip the detour if the local set meets the boss checks.';
 const endgame={
  [A]:[rage,['Floating Horror','Blightscale','Black Dragon','Undead Knight','Infernal','Balron'],'Horrors supply Beastslayer, Antacid and Corrosion Protector. Blightscales reach Hammer of Flames and Noxious Crusher for entry and scale farming. Black Dragons reach both Warmaces and Plaguebringer.','Enter for Nether Shield from Duskmaws and Voidmaws. '+detour,'Leviathan reaches Crusher of Souls. Keep dark here and take holy to Necropolis.'],
  [N]:[holy,['Black Dragon','Undead Knight','Lich','Phantom','Floating Horror','Blightscale'],'Farm Blightscales for Hammer of Flames and Vampirism. Black Dragons combine scales, Consecration and Divinity.','Enter the Knight mix for Consecration. Phantoms also reach Divinity. Liches supply Hazmat.','Anubis reaches Pulse Breaker for 138 DPS on undead. Crusher of Souls from Leviathan or Hells Warden gives 169.'],
  [H]:[holy,['Demon','Balron','Orcus','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Infernal'],'Get Iceburst and Demonsbane on Ice Devils or Greater Yetis. Hellfiends supply Demon Blood. Collect red scales and enter Main Hell for Corpsemaker from Hell Spawn.','Balron and Rune Warrior reach Hammer of Darkness. Keep Iceburst for Lava and the Isle of Dread.','Orcus reaches Cosmic Flail for 162.5 native cold DPS. Restore Magic Absorber for the Warden.'],
  [B]:[corpse,['Infernal','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Demon','Balron'],'Farm Ice Devils for Iceburst and Demonsbane. Collect red scales and Demon Blood. Hellbinders reach Corpsemaker and Hazmat.','Demon Lord reaches Hammer of Darkness and Rune Lord’s Robe. Keep Iceburst for Juggernaut.','Juggernaut reaches Cosmic Flail for 162.5 native cold DPS. Replace Iceburst with Magic Absorber.'],
  [F]:[corpse,['Icehand','Greater Yeti','Ice Dragon','Ice Devil','Red Dragon','Hellfiend','Ice Golem','Risen Frost','Infernal','Balron'],'Take Hammer of Flames or Noxious Crusher to Ice Dragons. Craft Frost Shield first. Red Dragons supply Iceshatter and Bottled Fire.','Icehand reaches Corpsemaker. '+detour,'Master of Frost reaches Cosmic Flail. Keep Bottled Fire to convert it to 162.5 DPS against ice.'],
  [T]:[plague,['Hydra','Green Dragon','Hivemind','Venomdrake','Black Dragon','Red Dragon','Infernal','Balron'],'Farm Venomdrakes and Green Dragons for Venomshock and scales. Craft chest and shield. Enter with acid.','Hydra reaches Plaguebringer and Corpsemaker. Red Dragons supply Bottled Fire. '+detour,'Nycadaemon reaches Cosmic Flail. Bottled Fire converts it to 150 DPS here.'],
  [K]:[plague,['Banished Knight','Blue Dragon','Sparkscale','Venomdrake','Hydra','Infernal','Balron'],'Take Venomshock from Venomdrakes. Collect scales and Lightning Field from Sparkscales and Blue Dragons.','Soldiers supply Anti-Shock Collar. Knights reach Plaguebringer and Banished armour. '+detour,'Warden reaches Cosmic Flail for 143.8 native cold DPS against electric beasts.']
 };
 const exits=Object.fromEntries(Object.entries(endgame).map(([d,v])=>[d,v.slice(2,4)]));
 const early=[morning,'Magic Large Golden Mace',star,'Magic Crystal Mace',earth,crystal];
 const middle=[star,earth,crystal,bone,cold,fire,acid];
 const farm={[A]:'Black Dragon',[N]:'Black Dragon',[T]:'Venomdrake',[K]:'Sparkscale',[F]:'Ice Dragon',[H]:'Hellfiend',[B]:'Cinderdrake'};
 const conversion={[H]:'Cold',[B]:'Cold',[F]:'Fire',[T]:'Fire'};
 function target(d){
  const t=weapons.find(x=>x[0]===kits[d][0][0]);
  return t[0]+(conversion[d]?' + '+kits[d][0][6]:'')+' · '+(dps(t)*mult(mons[area[2]],conversion[d]||t[4])).toFixed(1)+' DPS';
 }
 function weight(t,state){
  const [name,,level,skill]=t,held=state.weapon,d=goal.value,l=state.level;
  if(level<30||level>100||held?.[0]===name)return 0;
  const base=held?dps(held):Math.min(90,35+(l-20)*(l<40?1.4:1.2));
  const gain=m=>dps(t)*mult(m,state.retained||t[4])/(base*mult(m,state.element))-1;
  const boss=mons[area[2]],final=gain(boss);
  const follow=l<40?['Pirate','Ettin','Floating Horror','Minion','Ice Dragon']:[];
  const next=Math.max(gain(mons[farm[d]]),...follow.map(k=>gain(mons[k])));
  // Price a future conversion below a usable drop until the trinket is equipped.
  const potential=conversion[d]&&!state.retained&&[corpse,dark].includes(name)?
   dps(t)*mult(boss,conversion[d])/(base*mult(boss,state.element))-1:0;
  const best=Math.max(final,next,potential*.5);
  if(best<.025||held&&level<=held[2]&&final<.025&&dps(t)<=base)return 0;
  if(held&&level<held[2]&&(level<50||held[2]-level>5&&level<65))return 0;
  let priority=tracks[d].includes(name)?1.25:1;
  if(name===entry[d])priority=1.45;
  if(name===kits[d][0][0])priority=1.6;
  if(name===endgame[d][0])priority=1.85;
  if(d===A&&name===plague)priority=2;
  if(name===earth&&l<35&&(!held||held[2]<40))priority=state.element==='Poison'?2.2:1.65;
  const reach=Math.max(0,skill-Math.max(l+25,held?.[3]||0));
  const step=l<35&&[bone,cold].includes(name)?1.5:l>=25&&level<=40 ? .45:1;
  return priority*step*(.6+Math.min(2.5,4*best))*(final<.025 ? .55:1)/(1+reach/8);
 }
 function preference(n,i,s){
  if(i<3||i>6)return 0;
  const d=goal.value;
  if(s.element==='Poison'&&['Swashbuckler','Glutton Slave','Centaur'].includes(n))return n==='Glutton Slave'&&i>=4?15:9;
  if(s.element==='Cold'){
   if([H,B].includes(d)&&['Cinderdrake','Minion','Hellfiend'].includes(n))return 15;
   if(n==='Golem'||n==='Floating Horror'&&[A,N].includes(d))return 13;
  }
  if(s.element==='Fire'&&n==='Blightscale'&&[A,N].includes(d))return 17;
  if(s.element==='Acid'&&n===farm[d])return 14;
  return 0;
 }
 function next(name,kry){
  if([morning,star,earth].includes(name))return kry?'Pirate':'Glutton';
  return name?'Death Tyrant':null;
 }
 function earlyText(n){
  const hits=early.filter(name=>sources(n,weapons.find(t=>t[0]===name)[2],name).length);
  return (hits.length?'Look for '+hits.join(', ')+'. ':'')+'Poison gains 25% against humanoids but loses 20% on giants. Keep a physical mace for Cyclops.';
 }
 function move(i){
  const current=i===2?openingPlan.weapon(i):huntPlan.weapon(i);
  if(i>=3&&huntPlan.profileAt(i).retained)return 'Your conversion overrides native damage. Compare weapons with the current trinket before changing camps. '+briefs[goal.value];
  switch(current?.[0]){
   case morning:return 'Poison Morning Star gives 41.3 DPS on humanoids. Pirates can supply Poison Battle Star and Earthen Crusher. Switch as soon as skill permits.';
   case star:case earth:return 'Take poison to Pirates or Gluttons. Captains reach Bonecrusher. Glutton Shamans also reach Poseidon’s Crusher and Magic Crystal Helmet. Move when the upgrade is usable.';
   case 'Magic Crystal Mace':case crystal:return 'Use physical damage on Death Tyrants for Bonecrusher or Ettins for both Bonecrusher and Poseidon’s Crusher. Switch to poison for the humanoid camps.';
   case bone:return 'At 60 DPS, skip earlier poison drops. Ettins and Floating Horrors reach Poseidon’s Crusher. Golems reach Hammer of Flames directly.';
   case cold:return 'Use cold on giants (74.5 DPS) or demons and fire beasts (84.2). Golems reach Hammer of Flames. Cinderdrakes reach both Hammer of Flames and Noxious Crusher. Keep cold for Hell and Badlands.';
   case fire:return 'Move to Blightscales for scales and Vampirism, Ice Dragons for crystals and Demonsbane, or Venomdrakes for Venomshock. Keep fire over acid against ice and undead.';
   case acid:return 'Take acid to Venomdrakes or Sparkscales. Against undead use Hammer of Flames or Warmace of Divinity instead.';
   default:return current?.[2]>=80?briefs[goal.value]:'Leave with Poison Battle Star for humanoids or a crystal mace for Death Tyrants. Earthen Crusher is poison, too. Ettins open the first cold upgrade.';
  }
 }
 function guide(n,i){
  if(i===0)return travel(n)+'<p>Look for Golden Mace at skill 5, Large Stone Basher at 7 and Morning Star or Battle Hammer at 8.</p>';
  if(i===1)return '<p>Upgrade through Magic Small Mace and Bronze Mace to Commanders Flail. Poison Morning Star at skill 30 opens the humanoid route.</p>';
  return weaponStageGuide(n,i,'blunt weapon',move);
 }
 function midReport(n,i){return weaponCampReport(i,move,exits,'blunt weapon')}
 return {family:'Blunt',title:'Blunt Weapons',target,preference,kits,tracks,briefs,endgame,exits,entry,early,middle,weight,earlyText,guide,midReport,next};
}
