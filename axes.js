// First-clear targets use drops available before the destination boss.
// Later boss rewards belong in comparisons, never in the entry gates.
function axeData(){
 const A='Abyss Keep',N='Necropolis',H='Hell',B='Badlands',F='Frostgrave Ruins',T='Toxicum',K='Banished Knight Castle';
 const wind='Axe of the Four Winds',water='Water Axe',poison='Poison Axe',ancient='Ancient Vorpal Axe',earth='Earth Axe',air='Air Axe',vorpal='Vorpal Axe',fire='Fire Axe';
 const rage='Reaper of Rage',holy='Reaper of Divinity',lightning='Lightning Axe',inferno='Inferno Axe',cold='Frostbite Cleaver',dark='Galdruil Axe',famine='Famine Bringer',nexus='Nexus Reaver';
 const tracks={
  [A]:[earth,vorpal,rage,dark,famine],
  [N]:[air,fire,holy,inferno,"Sanctifier's Axe"],
  [H]:[water,air,holy,cold,nexus],
  [B]:[water,vorpal,holy,cold,nexus],
  [F]:[earth,vorpal,fire,inferno,nexus,'Hellreaver'],
  [T]:[earth,vorpal,inferno,nexus],
  [K]:[earth,vorpal,cold,dark,nexus]
 };
 const briefs={
  [A]:'Reaper of Rage from Black Dragons gives 107 DPS on beasts, but only 68.5 on undead. Keep Fire Axe or Divinity for the scale farm. Famine Bringer adds Vampirism II and reaches 137.5 on beasts.',
  [N]:'Reaper of Divinity and Inferno Axe both drop from Black Dragons. Holy gives 116.5 DPS. Fire gives 119 before Berserker I, which also increases incoming damage.',
  [H]:'Iceburst Amulet converts a stronger axe to cold until Frostbite Cleaver drops. The cleaver has native cold and Demonsbane II. Replace Iceburst with Magic Absorber for the mixed set.',
  [B]:'Frostbite Cleaver works on Juggernaut and its demon escorts. Farm Hellbinders for the cleaver and Hazmat together. Reaper of Divinity gains its holy bonus only on the demons.',
  [F]:'Fire Axe gives 104 DPS and Inferno Axe gives 123.8 before Berserker. Bottled Fire converts Nexus Reaver to 143. Keep native fire if the detour costs more than the gain.',
  [T]:'Vorpal Axe gives 94.2 DPS on poison beasts. Poison Axe loses 20% here. Inferno Axe reaches 114.2 before Berserker. Nexus Reaver gives 137.5 plus Lifesteal II.',
  [K]:'Vorpal Axe gives 97.9 DPS against electric beasts. Avoid Air Axe and Lightning Axe here. Knights reach Frostbite Cleaver for 115. Nexus Reaver raises that to 143.'
 };
 const legs='Leggings of Rage',wall='Wall of Darkness',robe="Rune Lord's Robe",protect='Corrosion Protector',recovery="Vampire's Keepsake";
 const shared=[[cold,'Red Dragon Scale Helm',robe,'Red Dragon Scale Gloves',legs,'Rune Shield','Magic Absorber'],['Demonsbane','Demon Blood','Hazmat','Demonsbane','Hazmat','Hazmat'],'The cleaver supplies one Demonsbane. Apply the glove scroll first and the second to the cleaver if keeping it. For 143 cold DPS with Nexus Reaver or Famine Bringer, use Iceburst, replace Rune Shield with Ethereal Shield to cover disease, and recheck Demonsbane after the swap.'];
 const kits={
  [A]:[[famine,'Helmet of Rage','Black Dragon Armor','Black Dragon Gauntlets',legs,wall,protect],['Beastslayer','Nether Shield','Antacid','Beastslayer','Nether Shield','Nether Shield'],'Prioritise the 158-scale chest. Keep Beastslayer on gauntlets and save the weapon roll until the final axe. At +2 racial, two Nether Shield III rolls free a slot for another Beastslayer.'],
  [N]:[[inferno,'Black Dragon Helmet','Black Dragon Armor','Gauntlets of Rage',legs,wall,protect],['Consecration','Hazmat','Antacid','Consecration','Hazmat','Hazmat'],'Use Divinity instead if the added incoming damage matters. For both caps at +2 racial use Rune Lord’s Robe, black gloves and black leggings with one Hazmat III and two II.'],
  [H]:shared,[B]:shared,
  [F]:[[nexus,'Frost Helmet','Magic Crystal Armor','Frost Gauntlets',legs,'Frost Shield','Bottled Fire'],['Iceshatter','Frozen Heart','','Frozen Heart','','Iceshatter'],'Frost Shield supplies one Iceshatter. Add another on the shield and keep the weapon scroll for the retained axe. With native Inferno and Magic Absorber, one Frozen Heart II suffices at +2 racial.'],
  [T]:[[nexus,'Dragon Scale Helmet','Dragon Scale Platemail','Dragon Scale Gauntlets',legs,'Dragon Scale Shield',recovery],['','Venomshock','','Venomshock','','Venomshock'],'The chest and shield supply Antitoxin. Keep Venomshock on armour while upgrading axes. Scholar’s Knowledge is the XP swap.'],
  [K]:[[nexus,'Banished Helmet','Banished Platemail','Banished Gauntlets','Banished Leggings','Blue Dragon Scale Shield',recovery],['','Venomshock','','','','Venomshock'],'Keep the 113-scale shield for its innate Venomshock. Banished Shield and Anti-Shock Collar can replace the shield and recovery trinket.']
 };
 const entry={ [A]:rage,[N]:fire,[H]:air,[B]:vorpal,[F]:vorpal,[T]:earth,[K]:earth };
 const detour='Demon Lord in Badlands or Balron and Rune Warrior in Lava can drop Nexus Reaver. Take this detour only with suitable fire and disease gear.';
 const endgame={
  [A]:[rage,['Floating Horror','Blightscale','Black Dragon','Undead Knight','Infernal','Balron'],'Horrors supply Antacid, Beastslayer and Corrosion Protector. Blightscales reach Fire Axe. Only Black Dragons in the dragon mix reach Reaper of Rage.','Enter with Rage and mixed resists. Duskmaws and Voidmaws supply Nether Shield. Death reaches Galdruil Axe. Demon Lord and Balron reach Famine Bringer.','Leviathan reaches Soulcleaver. Native poison gives 130 here, below Famine Bringer’s disease damage.'],
  [N]:[holy,['Black Dragon','Undead Knight','Lich','Phantom','Floating Horror','Blightscale'],'Blightscales reach Fire Axe and Vampirism. Black Dragons combine scales, Consecration, Divinity and Inferno.','Enter the Knight mix for more Consecration and Hazmat. Keep disease protection for Liches and Phantoms.',"Anubis can drop Sanctifier’s Axe for 156 base DPS against undead before Berserker II."],
  [H]:[cold,['Demon','Balron','Orcus','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Infernal'],'Collect Demonsbane on ice enemies, Demon Blood on Hellfiends and red scales for helm and gloves. Main Hell offers Frostbite Cleaver and the robe from Hell Spawn.','Lava adds Balron as a cleaver source. Move through Orcus to the Warden with cold damage and disease protection for Hell Spawn.','Orcus can drop Hellreaver. Its fire is resisted here. Keep cold for the Isle.'],
  [B]:[cold,['Infernal','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Demon','Balron'],'Collect red scales and Demonsbane. Hellbinders reach the cleaver. Demon Lord reaches both the cleaver and Rune Lord’s Robe.','Keep disease resistance for Rune Warriors and Hellbinders. Go to Main Hell only for missing Rune pieces.','Juggernaut reaches Hellreaver for Frostgrave. Keep cold against fire beasts.'],
  [F]:[inferno,['Icehand','Greater Yeti','Ice Dragon','Ice Devil','Red Dragon','Hellfiend','Ice Golem','Risen Frost','Infernal','Balron'],'Ice Dragons reach Fire Axe. Craft Frost Shield first. Red Dragons offer Iceshatter and Bottled Fire.','Icehand and Greater Yeti reach Inferno Axe. '+detour,'Master of Frost can drop Hellreaver for 162.8 native fire DPS, freeing the trinket slot.'],
  [T]:[inferno,['Hydra','Green Dragon','Hivemind','Venomdrake','Black Dragon','Infernal','Balron'],'Craft green chest and shield first. Collect Venomshock from Venomdrakes and Green Dragons. Enter Toxicum with acid.','Hydra reaches Inferno Axe and Galdruil Axe. '+detour,'Nycadaemon reaches Hellreaver for 150.2 against poison beasts.'],
  [K]:[cold,['Banished Knight','Blue Dragon','Sparkscale','Venomdrake','Hydra','Infernal','Balron'],'Take Venomshock from Venomdrakes. Collect Lightning Field and scales from Sparkscales or Blue Dragons.','Soldiers supply Anti-Shock Collar. Knights reach Frostbite Cleaver. '+detour,'Warden reaches Hellreaver. Keep Nexus Reaver for the electric bonus.']
 };
 const exits=Object.fromEntries(Object.entries(endgame).map(([d,v])=>[d,v.slice(2,4)]));
 const early=[wind,water,'Magic Golden War Axe','Magic Crystal Waraxe',poison,ancient];
 const middle=[water,poison,'Magic Crystal Battleaxe',ancient,earth,air,vorpal,fire];
 const farm={ [A]:'Black Dragon',[N]:'Black Dragon',[T]:'Venomdrake',[K]:'Sparkscale',[F]:'Ice Dragon',[H]:'Hellfiend',[B]:'Cinderdrake' };
 function target(d){
  const name=kits[d][0][0],t=weapons.find(x=>x[0]===name);
  return name+(d===F?' + Bottled Fire':'')+' · '+(dps(t)*mult(mons[area[2]],d===F?'Fire':t[4])).toFixed(1)+' DPS';
 }
 function weight(t,state){
  const [name,,level,skill]=t,held=state.weapon,d=goal.value,l=state.level;
  if(level<35||level>100||held?.[0]===name)return 0;
  const base=held?dps(held):Math.min(90,l<40?35+(l-20)*1.5:65+l-40);
  const gain=m=>dps(t)*mult(m,state.retained||t[4])/(base*mult(m,state.element))-1;
  const final=Math.max(gain(mons[area[2]]),gain(mons[farm[d]]));
  const next=l<40?Math.max(...['Pirate','Cyclops','Death Tyrant','Golem','Minion'].map(k=>gain(mons[k]))):0;
  // An earlier situational swap should not displace the next progression drop.
  if(held&&level<=held[2]&&level<50&&dps(t)<=base)return 0;
  if(held&&level<held[2]&&(final<.025||level<65&&held[2]-level>5))return 0;
  const best=Math.max(final,next);
  if(best<.025||level<=45&&held?.[2]>=50&&dps(t)<=base)return 0;
  const priority=name===endgame[d][0]?1.85:name===kits[d][0][0]?1.55:name===entry[d]?1.4:tracks[d].includes(name)?1.2:1;
  const reach=Math.max(0,skill-Math.max(l+25,held?.[3]||0));
  const step=l<35&&[earth,air].includes(name)?1.5:l>=25&&level<=40 ? .45:1;
  return priority*step*(.6+Math.min(2.5,4*best))*(final<.025 ? .55:1)/(1+reach/8);
 }
 function preference(n,i,s){
  if(i<3||i>6)return 0;
  const matches={Cold:['Cyclops','Nightmare','Minion','Cinderdrake'],Poison:['Swashbuckler','Glutton Slave','Centaur'],Acid:['Death Tyrant','Floating Horror','Yeti','Venomdrake','Sparkscale'],Electric:['Ettin','Golem','Storm Giant'],Fire:['Yeti','Blightscale']};
  if(!matches[s.element]?.includes(n))return 0;
  if(n==='Golem'&&s.weapon?.[0]===air)return 17;
  if(n==='Blightscale'&&s.weapon?.[0]===fire&&[A,N].includes(goal.value))return 17;
  return n==='Golem'||n==='Floating Horror'?12:6;
 }
 function next(name,kry){
  if(name===poison)return kry?'Pirate':'Glutton';
  if([ancient,earth].includes(name))return 'Death Tyrant';
  return name?'Cyclops':null;
 }
 function earlyText(n){
  const hits=early.filter(name=>sources(n,weapons.find(t=>t[0]===name)[2],name).length);
  return 'Look for '+hits.join(', ')+'. '+(hits.includes(water)?'Water Axe gains 30% on demons and fire beasts.':'Cold loses 10% against humanoids. Retain a physical axe for them.');
 }
 function move(i){
  const current=i===2?openingPlan.weapon(i):huntPlan.weapon(i);
  switch(current?.[0]){
   case wind:return 'Move to Hounds and Imps or Beholders for Water Axe. Four Winds gives 45.2 DPS on fire beasts and demons before level penalties.';
   case water:return 'Consider Cyclops or Nightmares for Poison Axe and Ancient Vorpal. Use cold on giants and demons. Move for Earth Axe or Air Axe once the level gap allows.';
   case poison:return 'Hunt Pirates or Gluttons for 62.5 DPS before penalties. Captains reach Earth Axe. Shamans also reach Air Axe and Magic Crystal Helmet.';
   case ancient:return 'Death Tyrants give every kill a chance at Earth Axe. Try the mixed Glutton camp if you also need Air Axe. Keep acid away from giants.';
   case earth:return 'Move to Floating Horrors for Beastslayer and Antacid, or the Venomdrake and Sparkscale routes for Vorpal Axe. Against giants, keep Water Axe until Air Axe drops.';
   case air:return 'Air Axe reaches 84.5 DPS on giants. Golems reach Vorpal Axe. On the Castle route switch back to acid before electric beasts.';
   case vorpal:return 'Take acid to poison, ice or electric beasts. Venomdrakes, Sparkscales and Ice Dragons reach Fire Axe. Keep a separate weapon for undead.';
   case fire:return 'Hunt Blightscales and Black Dragons for the Reapers, or Ice Dragons and the Frostgrave approach for Inferno Axe.';
   default:return i===2?'Leave with Water Axe for giants or Poison Axe for humanoids. Physical alternatives include Magic Crystal Waraxe.':'Cyclops reach Poison Axe and Ancient Vorpal. Move to Death Tyrants for Earth Axe or Ettins for Earth and Air. Replace Holy pieces with crystal as they drop.';
  }
 }
 function guide(n,i){
  if(i===0)return travel(n)+'<p>Hatchet and Karchi improve the starter. Look for Battle Axe at skill 5, Double Axe at 7 or Axe of the Dead at 8.</p>';
  if(i===1)return '<p>Bronze Axe and Magic War Axe lead to Commanders Greataxe or Magic Golden Cleaver. Keep Axe of the Four Winds for Hounds and Imps at skill 30.</p>';
  return weaponStageGuide(n,i,'axe',move);
 }
 function midReport(n,i){return weaponCampReport(i,move,exits,'axe')}
 return {family:'Axe',title:'Axes',target,preference,kits,tracks,briefs,endgame,exits,entry,early,middle,weight,earlyText,guide,midReport,next};
}
