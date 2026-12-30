// Large Blades share encounter pins and the route solver with Small Blades.
// Keep first-clear gear separate from optional rewards of the fight itself.
function largeSwordData(){
 const A='Abyss Keep',N='Necropolis',H='Hell',B='Badlands',F='Frostgrave Ruins',T='Toxicum',K='Banished Knight Castle';
 const rage='Blade of Rage',light='Blade of Light',holy='Blade of Divinity',dark='Darkness Falls',acid='Serpent Sword',voidw='Voidweaver',ages='Sword of Ages',fire='Flaming Sword',cold='Ice Sword',power='Lightning Sword',disease='Sword of Affliction',wak='Wakizashi';
 const tracks={
  [A]:[dark,light,disease,rage,'Dark Sword'],
  [N]:[fire,light,wak,holy,ages,'Lightbringer'],
  [H]:[cold,light,holy,ages,'Dreadnought Blade'],
  [B]:[cold,wak,rage,ages,'Dreadnought Blade'],
  [F]:[fire,'Toxic Edge',voidw,ages,'Sword of Talazar'],
  [T]:[acid,disease,holy,voidw],
  [K]:[acid,disease,rage,voidw]
 };
 const briefs={
  [A]:'Bring holy damage to Black Dragons. Blade of Rage from the dragon gives 118.8 DPS against beasts but only 76 against undead. Keep both blades.',
  [N]:'Blade of Light gives 104 DPS on undead. Blade of Divinity gives 116.4. Sword of Ages reaches 126.5, so only take the fire detour if it also advances your gear.',
  [T]:'Sword of Affliction gives 92 DPS on poison beasts. Replace it with Voidweaver from Hydra for 125. Toxic Edge drops to 72 here.',
  [K]:'Blade of Rage gives 109.3 DPS on electric beasts. Knights can drop Voidweaver for 130. An unconverted Sword of Ages drops to 77.',
  [H]:'Keep Ice Sword for fire beasts. Blade of Divinity beats it on demons. Iceburst Amulet turns Sword of Ages into a 143 DPS cold weapon against both groups.',
  [B]:'Ice Sword deals 91 DPS to Juggernaut. Holy loses its demon bonus against the boss. Pair Sword of Ages with Iceburst Amulet for 143.',
  [F]:'Toxic Edge deals 103.5 DPS to ice beasts. Voidweaver reaches 120. Bottled Fire from Red Dragons converts Sword of Ages to fire for 143.'
 };
 const legs='Leggings of Rage',wall='Wall of Darkness',robe="Rune Lord's Robe",protect='Corrosion Protector';
 const fireKit=[[ages,'Red Dragon Scale Helm',robe,'Red Dragon Scale Gloves',legs,'Ethereal Shield','Iceburst Amulet'],['Demonsbane','Demon Blood','Hazmat','Demonsbane','Hazmat','Hazmat'],'Iceburst occupies the trinket slot. Ethereal Shield offsets the lost Magic Absorber. Use Rune Shield with Magic Absorber and a native blade until the conversion set is ready.'];
 const kits={
  [A]:[[rage,'Helmet of Rage','Black Dragon Armor','Black Dragon Gauntlets',legs,wall,protect],['Beastslayer','Nether Shield','Antacid','Beastslayer','Nether Shield','Nether Shield'],'Prioritise the 158-scale chest. Farm Nether Shield inside the Keep. Two tier III rolls can free the shield for another Beastslayer at +2 racial.'],
  [N]:[[holy,'Black Dragon Helmet','Black Dragon Armor','Gauntlets of Rage',legs,wall,protect],['Consecration','Hazmat','Antacid','Consecration','Hazmat','Hazmat'],'Keep the acid set for Anubis. At +2 racial this leaves 42% disease. For both caps use Rune Lord’s Robe, black gloves and black leggings with one Hazmat III and two II.'],
  [H]:fireKit,[B]:fireKit,
  [T]:[[voidw,'Dragon Scale Helmet','Dragon Scale Platemail','Dragon Scale Gauntlets',legs,'Dragon Scale Shield',"Vampire's Keepsake"],['','Venomshock','','Venomshock','','Venomshock'],'Chest and shield supply Antitoxin. Keep Venomshock on armour. Swap recovery for Scholar’s Knowledge while levelling.'],
  [K]:[[voidw,'Banished Helmet','Banished Platemail','Banished Gauntlets','Banished Leggings','Blue Dragon Scale Shield',"Vampire's Keepsake"],['','Venomshock','','','','Venomshock'],'The shield supplies the third Venomshock. Banished Shield and Anti-Shock Collar are an alternative when short of scales.'],
  [F]:[[ages,'Frost Helmet','Magic Crystal Armor','Frost Gauntlets',legs,'Frost Shield','Bottled Fire'],['Iceshatter','Frozen Heart','','Frozen Heart','','Iceshatter'],'The shield supplies another Iceshatter. With native Voidweaver and Magic Absorber, one Frozen Heart II is enough at +2 racial. Recheck cold when switching to Bottled Fire.']
 };
 const endgame={
  [A]:[rage,['Floating Horror','Blightscale','Black Dragon','Undead Knight'],'Horrors supply Beastslayer, Antacid and Corrosion Protector. Move to Blightscales for scales and Vampirism, then Black Dragons for Rage.','Take Rage into the Keep for Nether Shield from Duskmaws and Voidmaws. Keep the mixed resistance set until the Leviathan.','Leviathan can drop Dark Sword. Its 169 DPS against beasts is a later upgrade.'],
  [N]:[holy,['Black Dragon','Undead Knight','Lich','Phantom','Floating Horror','Blightscale','Infernal'],'Black Dragons combine scales, Divinity and Consecration. Collect Hazmat on Liches.','Move to the Knight group for missing Consecration or Hazmat. Demon Lord can drop Sword of Ages if you need the upgrade.','Anubis reaches Dreadnought Blade. Sword of Ages still deals more native damage on undead.'],
  [H]:[holy,['Demon','Balron','Orcus','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Infernal'],'Main Hell supplies Rune gear. Ice Devils and Greater Yetis supply Iceburst and Demonsbane. Return to fire with cold damage.','Balron and Rune Warriors reach Sword of Ages in Lava. Carry disease resistance through Orcus to the Warden.','Orcus reaches Dreadnought Blade for 156 DPS without conversion. The Warden can drop Dark Sword for 175.8 with Iceburst.'],
  [B]:[cold,['Infernal','Hellfiend','Red Dragon','Ice Devil','Greater Yeti','Lich','Demon','Balron'],'Farm Demon Blood on Hellfiends. Hellbinders supply Hazmat and Demon Lord reaches Sword of Ages.','Use Ice Sword until Iceburst and a higher DPS sword are usable. Keep Rune gear for the fire and disease mix.','Juggernaut can drop Dreadnought Blade, freeing the trinket slot.'],
  [F]:[voidw,['Icehand','Greater Yeti','Ice Dragon','Ice Devil','Red Dragon','Hellfiend','Ice Golem','Risen Frost','Infernal'],'Farm ice crystals and Frozen Heart. Red Dragons offer Bottled Fire, Toxic Edge and Iceshatter.','Icehand reaches Voidweaver. Stay local with acid or detour for Sword of Ages once Bottled Fire is available.','Master of Frost reaches Great Blade of Anubis. Compare its poison damage before replacing a fire conversion.'],
  [T]:[voidw,['Hydra','Green Dragon','Hivemind','Venomdrake','Black Dragon'],'Craft the green chest and shield. Move Venomshock to retained armour. Keep Sword of Affliction or Divinity until Hydra.','Hydra reaches Voidweaver. Keep acid for the entire boss pack. Skip Black Dragons if poison gear and the sword are already complete.','Nycadaemon can drop Great Blade of Anubis. Its poison element is resisted here.'],
  [K]:[voidw,['Banished Knight','Blue Dragon','Sparkscale','Venomdrake','Black Dragon'],'Collect Venomshock and Lightning Field. Move to the garrison for Banished armour and Anti-Shock Collar.','Banished Knights can drop both Blade of Rage and Voidweaver. Take the acid sword to the Warden.','The Warden reaches Dreadnought Blade. Cold gains 15% against electric beasts.']
 };
 const exits=Object.fromEntries(Object.entries(endgame).map(([d,v])=>[d,v.slice(2,4)]));
 const farm={ [A]:'Black Dragon',[N]:'Black Dragon',[T]:'Venomdrake',[K]:'Sparkscale',[H]:'Hellfiend',[B]:'Hellfiend',[F]:'Ice Dragon'};
 const entry={ [A]:disease,[N]:light,[H]:cold,[B]:cold,[F]:fire,[T]:disease,[K]:disease};
 const early=['Poison Blade','Magic Golden Long Sword','Soulrender','Magic Crystal Shortsword',acid,fire];
 const middle=['Soulrender','Magic Crystal Shortsword','Magic Crystal Blade',acid,fire,dark,power,cold,light];
 function weight(t,s){
  const [name,,level,skill]=t,held=s.weapon,d=goal.value;
  if(!level||name===held?.[0]||level>100||level<30)return 0;
  const base=held?dps(held):Math.min(90,s.level<40?35+(s.level-20)*1.5:65+s.level-40);
  const gain=m=>dps(t)*mult(m,s.retained||t[4])/(base*mult(m,s.element))-1;
  const boss=gain(mons[area[2]]),hunt=gain(mons[farm[d]]);
  const bridge=s.level<40?Math.max(...['Pirate','Cyclops','Death Tyrant','Floating Horror','Golem'].map(n=>gain(mons[n]))):0;
  const best=Math.max(hunt,boss,bridge);
  if(best<.025)return 0;
  const reach=Math.max(0,skill-Math.max(s.level+25,held?.[3]||0));
  const fit=name===endgame[d][0]?1.7:name===entry[d]?1.35:tracks[d].includes(name)?1.15:1;
  // A resistance on the comparison target can make a weak sidegrade look
  // unusually good. Prefer drops that advance the next two weapon tiers.
  const ageing=level<=40&&s.level>=25 ? .38:level<=45&&s.level>=30 ? .55:1;
  const next=name===dark&&s.level<35?1.55:name===power&&s.level>=25&&s.level<40?1.45:1;
  if(dps(t)<=base&&level<=45&&held?.[2]>=50)return 0;
  return ageing*next*fit*(.65+Math.min(2.3,best*4))*(boss<.025&&hunt<.025 ? .55 : 1)/(1+reach/8);
 }
 function earlyText(n){
  const result=early.filter(name=>sources(n,weapons.find(t=>t[0]===name)[2]).length);
  return 'Look for '+result.join(', ')+'. '+(result.includes('Soulrender')?'Soulrender gains 30% on humanoids and 25% on beasts.':'Use a physical blade on giants until a stronger matchup drops.');
 }
 function guide(n,i){
  if(i===0)return travel(n)+'<p>Replace the starter with Golden Sword, Rapier or Long Sword. Katana gives 18.5 DPS at skill 13.</p>';
  if(i===1)return '<p>Bronze Longsword and Magic Long Sword both give 25 DPS. Prioritise Poison Blade at skill 25 for humanoids. Keep a physical blade for giants.</p>';
  if(i===2)return tenSummary(n)+'<label>Usable sword at 10–19<select id="bladeTen">'+[...$('earlyTen').options].map(o=>'<option value="'+o.value+'" '+(o.selected?'selected':'')+'>'+o.text+'</option>').join('')+'</select></label><p>'+move(i)+'</p>'+tenLinks(n);
  const group=pack(n);
  const wanted=[area[0],'Beastslayer','Antacid','Hazmat','Knowledge','Antitoxin','Venomshock','Demon Blood','Frozen Heart','Iceshatter','Lightning Field','Demonsbane','Vampirism','Consecration'];
  return group.map(k=>{
   const rewards=[...mons[k].perks.filter(p=>wanted.includes(p)).map(p=>p+' tatters'),...Object.entries({...specialSources,...runeSources}).filter(([,who])=>who.includes(k)).map(([name])=>name)];
   return rewards.length?'<p><b>'+k+'</b> · '+rewards.join(' · ')+'</p>':'';
  }).join('');
 }
 function move(i){
  const held=i===2?openingPlan.weapon(i):huntPlan.weapon(i);
  switch(held?.[0]){
   case 'Poison Blade':return 'Move to Pirates or Gluttons. Keep Poison Blade until Soulrender or a stronger physical sword is usable.';
   case 'Soulrender':return 'At 52 DPS on humanoids and 50 on beasts, farm Captains, Shamans or Death Tyrants for Darkness Falls. Keep Soulrender over Magic Crystal Shortsword here.';
   case acid:return 'Use acid on humanoids or beasts. Death Tyrants reach Darkness Falls. Move to Ettins for Lightning Sword with a physical swap.';
   case fire:return 'Move to the Yeti fringe for the fire bonus or farm undead with acid protection. Avoid giants with fire.';
   case dark:return 'Darkness Falls reaches 75 DPS on beasts. Move to Floating Horrors for Ice Sword and Beastslayer, or Ettins for Lightning Sword.';
   case power:return 'Lightning Sword deals 84.5 DPS on giants. Golems reach Blade of Light. Use dark on beasts and keep electric away from Sparkscales.';
   case cold:return 'Take Ice Sword to the fire camps. Swap away from cold for the ice detour.';
   case light:case holy:return 'Move to undead or demons. Keep holy for Black Dragons. Swap to Rage on beasts, or cold on fire beasts.';
   case disease:return 'Use disease on beasts or humanoids. Check your resistance set before entering the Keep, Toxicum or the Castle.';
   case rage:return 'Switch to the Keep when mixed resistances permit. Keep a holy weapon for undead.';
   case voidw:return 'Take acid to the Castle or Toxicum. Keep it on ice until a stronger fire setup is ready.';
   default:return i===2?'Take Poison Blade or Soulrender to humanoids. With physical damage, use Cyclops for Serpent Sword or Flaming Sword.':'Cyclops reach both skill 45 elemental swords. Tyrants add Darkness Falls. Ettins reach Lightning Sword and the crystal helmet.';
  }
 }
 function midReport(n,i){
  const rows=huntPlan.camps(i).map((t,j)=>{
   const drop=t.loot.find(x=>weapons.some(w=>w[0]===x.name));
   return '<div class="alt"><b>#'+(j+1)+' '+camp(t.n)+'</b><p>'+(t.baseDps*t.hit).toFixed(1)+' DPS · '+Math.round(t.pressure)+' incoming · '+Math.ceil(t.seconds)+'s travel</p><small>'+(drop?drop.name+' from '+drop.yes.join(', '):'No tracked weapon upgrade')+'</small></div>';
  }).join('');
  return '<div class="pad"><b class="gold">When to move on</b><p>'+move(i)+'</p>'+(i===6?'<small>'+exits[goal.value][0]+'</small>':'')+'</div><details><summary>Compare camps · '+(huntPlan.weapon(i)?.[0]||'Estimated sword')+'</summary><div class="pad">'+rows+'<small>One kill per mapped type. Damage includes element, level gap and equipped damage perks before stats.</small></div></details>';
 }
 function target(d){
  const set=kits[d][0],boss=mons[area[2]];
  const element=({[H]:'Cold',[B]:'Cold',[F]:'Fire'})[d];
  const sword=weapons.find(t=>t[0]===set[0]);
  const damage=dps(sword)*mult(boss,element||sword[4]);
  return set[0]+(element?' + '+set[6]:'')+' · '+damage.toFixed(1)+' DPS';
 }
 function preference(n,i,state){
  if(i<3||i>6)return 0;
  const e=state.element;
  const next=({Cold:['Minion','Cinderdrake'],Fire:['Yeti','Blightscale'],Electric:['Golem','Storm Giant','Ettin'],Dark:['Death Tyrant','Floating Horror'],Poison:['Swashbuckler','Glutton Slave'],Acid:['Venomdrake','Sparkscale','Yeti']})[e]||[];
  if(!next.includes(n))return 0;
  const goal=state.weapon?.[0]===power?'Golem':state.weapon?.[0]===dark?'Floating Horror':null;
  return n===goal?15:7;
 }
 function next(name,kry){
  return ['Poison Blade','Soulrender',acid].includes(name)?kry?'Pirate':'Glutton':name===dark?'Death Tyrant':name?'Cyclops':null;
 }
 return {target,preference,kits,tracks,briefs,endgame,exits,entry,early,middle,weight,earlyText,guide,midReport,next};
}
