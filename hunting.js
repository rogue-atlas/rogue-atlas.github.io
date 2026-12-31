// Acquisition history uses character levels so that a different destination or
// priority can have different stage boundaries without moving drops into the past.
const huntPlan=(()=>{
 const slotNames=['Weapon','Helmet','Chest','Gauntlets','Leggings','Shield','Cosmetic'];
 const escape=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
 const opt=(value,text,sel)=>'<option value="'+escape(value)+'"'+(sel===value?' selected':'')+'>'+escape(text)+'</option>';
 const catalog=buildData.items.map(([id,name,slot,lv,req,family,perk,recipe])=>{
  const stats=buildData.stats[(slot==='Weapon'?'w':'a')+id];
  const w=family&&stats[14]?[name,family,lv,req,stats[11]||null,...stats.slice(12)]:null;
  return {name,slot,lv,req,family,perk,recipe,stats,w};
 });
 // Prefer the levelled Flaming Sword over level-zero namesakes.
 const equipment=new Map();
 for(const item of catalog)if(!equipment.has(item.name)||item.lv>equipment.get(item.name).lv)equipment.set(item.name,item);
 const resistNames=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat',null,'Nether Shield'];
 const slayers={Beastslayer:['Beast','Animal'],Consecration:['Undead','Disease Beast'],Executioner:['Humanoid','Giant'],Demonsbane:['Demon','Fire Beast'],Iceshatter:['Ice Beast'],Venomshock:['Electric Beast','Poison Beast']};
 const elements={'Iceburst':'Cold','Flame Strike':'Fire','Shadowstrike':'Dark'};
 const known=[...Object.keys(slayers),...resistNames.filter(Boolean),'Knowledge','Magic Shield','Slayer','Berserker','Lethal Toxins','Epidemic','Antitoxin','Immunization','Juggernaut','Impenetrable','Alchemist','Toxic Shell','Lifesteal',...Object.keys(elements)];
 const timeline=new Map(),blocked=new Set(),pins=new Map();
 let active=20,stats=[],byStage=[],imports=[],needs=[],pool=[],ready=false;
 const key=(slot,l)=>[slot==='Weapon'?family.value:'all',slot,l].join('|');
 function read(slot,l){
  for(let j=l;j>=20;j--){const rec=timeline.get(key(slot,j));if(rec)return {...rec,from:j}}
  return {name:'',perk:'',tier:2};
 }
 function set(slot,l,rec){timeline.set(key(slot,l),rec)}

 const activeIndex=()=>Math.max(3,levels.findLastIndex(l=>l<=active));
 const num=n=>Number(n.toFixed(1));
 function profile(i){
  const level=levels[i],items=[],bonus=new Map(),resist=el.map(()=>+$('huntRace').value);
  let armour=0,str=0,dex=0,weapon=null,hasCharm=false;
  function add(p,k){if(p){if(!bonus.has(p))bonus.set(p,[]);bonus.get(p).push(+k)}}
  for(const slot of slotNames){
   const rec=read(slot,level);
   let name=rec.name;
   if(slot==='Weapon'&&!name&&rec.from===undefined)name=openingPlan.weapon(2)?.[0]||current?.[0];
   if(slot==='Cosmetic'&&rec.from===undefined&&i>=5)name=fireRoute()&&iceMode?'Iceburst Amulet':frostRoute()&&bottled?'Bottled Fire':frostRoute()&&wearHeart?'Heart of Ice Amulet':'';
   const item=equipment.get(name);
   if(!item||item.slot!==slot||slot!=='Weapon'&&item.req>level)continue;
   if(slot==='Weapon')weapon=item.w;
   if(slot==='Cosmetic')hasCharm=true;
   items.push(item);
   const s=item.stats;
   armour+=s[0];str+=s[9];dex+=s[10];
   for(let j=0;j<8;j++)resist[j]+=s[j+1]||0;
   const m=item.perk?.match(/^(.+) \(Tier (\d)\)$/);
   if(m)add(m[1],m[2]);
   if(rec.name===item.name)add(rec.perk,rec.tier);
  }
  for(const a of bonus.values())a.sort((a,b)=>b-a);
  const amount=(p,tiers)=>(bonus.get(p)||[]).slice(0,3).reduce((sum,k)=>sum+(tiers[k-1]||0),0);
  const magic=amount('Magic Shield',[2,3,4]);
  for(let j=0;j<8;j++)resist[j]=Math.min(60,resist[j]+magic+amount(resistNames[j],[8,10,12]));
  const conversion=Object.keys(elements).find(k=>bonus.has(k));
  const element=elements[conversion]||weapon?.[4];
  const retained=conversion&&items.some(item=>item.slot!=='Weapon'&&
   (item.perk?.startsWith(conversion+' (')||read(item.slot,level).perk===conversion))?elements[conversion]:null;
  const xp=amount('Knowledge',[10,12.5,15]);
  const common=amount('Berserker',[6,8,10])+amount('Slayer',[5,7,9])+(element==='Poison'?amount('Lethal Toxins',[3,4,5]):element==='Disease'?amount('Epidemic',[3,4,5]):0);
  function power(m){
   const type=Object.keys(slayers).find(k=>slayers[k].includes(m.type));
   return 1+(common+amount(type,[11,13,15]))/100;
  }
  function mitigation(m){
   const avoid=m.atk==='Poison'?'Antitoxin':m.atk==='Disease'?'Immunization':'';
   return (1-(resist[el.indexOf(m.atk)]||0)/100)*(1-Math.min(100,amount(avoid,[30,35,40]))/100)*(1+amount('Berserker',[3,4,5])/100);
  }
  armour+=amount('Impenetrable',[4,5,6]);
  const potions=1+amount('Alchemist',[30,40,50])/100;
  const shell=element==='Poison'?amount('Toxic Shell',[25,35,45])/100:0;
  const guard=(bonus.get('Juggernaut')||[]).slice(0,3).reduce((x,k)=>x*(1-.2*[.25,.30,.35][k-1]),1);
  return {guard,potions,shell,retained,leech:amount('Lifesteal',[3,4,5])/100,level,items,bonus,resist,armour,str,dex,weapon,element,power,mitigation,xp,hasCharm};
 }
 function targets(i,state){
  const result=[];
  const owned=new Set(state.items.map(x=>x.name));
  const bossCheck=routeGoals.assess(state);

  const preferred=area[1].split(' / ');
  const perksWanted=[area[0],...preferred.map(x=>resistNames[el.indexOf(x)])].filter(Boolean);
  const slots=new Map(state.items.map(x=>[x.slot,x]));
  const w=state.weapon;
  const target=mons[area[2]];
  const power=a=>dps(a)*mult(target,a===w?state.element:state.retained||a[4]);
  for(const item of pool){
   const {name,slot,lv,req,recipe}=item;
   if(owned.has(name))continue;
   const old=slots.get(slot);
   let weight=0;
   if(item.w&&blades()&&bladePlan.end(i)){
    weight=bladePlan.endWeight(item.w,state);
    if(!weight)continue;
   }else if(item.w&&blades()&&bladePlan.late(i)){
    weight=bladePlan.lateGain(item.w,state);
    if(!weight)continue;
   }else if(item.w&&blades()&&bladePlan.middle(i)){
    weight=bladePlan.upgrade(item.w,state);
    if(!weight)continue;
   }else if(item.w){
    if(guided()&&i<=5&&w&&dps(w)>=dps(equipment.get('Energy Trident').w)&&dps(item.w)<=dps(w))continue;
    const sidegrade=guided()&&w&&i>=5&&['Black Dragon','Ice Dragon','Hellfiend','Storm Giant'].some(k=>
      (k==='Black Dragon'&&(abyss()||necro())||k==='Ice Dragon'&&fireRoute()||k==='Hellfiend'&&frostRoute()||k==='Storm Giant'&&i===5)&&
      dps(item.w)*mult(mons[k],state.retained||item.w[4])>dps(w)*mult(mons[k],state.element)*1.05);
    if(w&&!sidegrade&&power(item.w)<=power(w)&&(i>=6||dps(item.w)<=dps(w)))continue;
    if(!routeSources.fixed(name)&&(lv<35||lv<state.level-10))continue;
    weight=power(item.w)>=(w?power(w):0)?1.25:.6;
    if(name==='Energy Trident'&&i<=5)weight=2.5;
    if(guided()&&i<=5&&w?.[0]==='Energy Trident'&&['Serpent Staff','Trident of Poseidon'].includes(name))weight=3;
    if(guided()&&dps(item.w)<=6)continue; // Placeholder staff stats are below the starter.
   }else{
    if(req>70||bossCheck?.ready)continue;
    const better=preferred.some(e=>{let j=el.indexOf(e);return j>=0&&state.resist[j]<60&&item.stats[j+1]>(old?.stats[j+1]||0)});
    if(better)weight=blades()&&bladePlan.middle(i) ? .55 : 1;
    if(blades()&&bladePlan.middle(i)){
     if(!weight&&/^Holy (Helm|Gauntlets|Leggings|Platemail)$/.test(name)&&(!old||old.stats[0]<item.stats[0]))weight=.45;
     if(name==='Magic Shield Vs Acid'&&!old)weight=.7;
    }
    if(routeGoals.active()&&state.level>=30){
     const fit=routeGoals.kitWeight(item,state);
     weight=fit||weight*.45;
     if(old&&routeGoals.kitWeight(old,state)&&!fit)continue;
    }
    if(!weight&&name.startsWith('Magic Crystal ')&&(!old||old.stats[0]<item.stats[0]))weight=.65;
    if(!weight&&['Leggings of Rage','Gauntlets of Rage'].includes(name)&&(!old||old.stats[0]<item.stats[0]))weight=.6;
    if(slot==='Cosmetic'&&!state.hasCharm&&(name===scholar||name===absorber||perksWanted.some(p=>item.perk?.startsWith(p+' '))))weight=.75;
    if(blades()&&bladePlan.middle(i)&&req>state.level+5)weight*=.4;
    const usefulPerk=perksWanted.some(p=>item.perk?.startsWith(p+' (')&&!old?.perk?.startsWith(p+' (')&&(state.bonus.get(p)?.length||0)<3);
    if(dropSources.saved.has(name)&&usefulPerk)weight=Math.max(weight,1);
    if(!weight)continue;
   }
   const special=routeSources.fixed(name);
   if(!dropSources.saved.has(name)&&recipe&&dropSources.saved.has(recipe[0]))result.push({name:recipe[0],special:routeSources.fixed(recipe[0]),weight});
   else if(special||lv>0)result.push({name,lv,special,weight});
   else if(recipe&&routeSources.fixed(recipe[0]))result.push({name:recipe[0],special:routeSources.fixed(recipe[0]),weight});
  }
  if(i>=5)for(const p of perksWanted){
   if(bossCheck&&(bossCheck.ready||p===area[0]&&bossCheck.count>=bossCheck.bossCount))continue;
   const j=resistNames.indexOf(p);
   if((state.bonus.get(p)?.length||0)>=3||j>=0&&state.resist[j]>=60)continue;
   result.push({name:p+' tatters',perk:p,weight:1.3});
  }
  for(const t of needs){
   if(owned.has(t.label))continue;
   if(t.label.endsWith(' tatters')&&(state.bonus.get(t.label.slice(0,-8))?.length||0)>=3)continue;
   if(t.names.length)result.push({name:t.label,special:t.names,weight:2.5});
  }
  return result;
 }
 function upgrades(n,wanted,mid){
  const result=new Map(),members=pack(n);
  for(const t of wanted){
   const yes=members.filter(k=>t.perk?mons[k].perks.includes(t.perk):t.special?t.special.includes(k):Math.abs(t.lv-mons[k].lv)<=5);
   if(!yes.length)continue;
   const weight=t.weight*(mid?yes.length/members.length:.55+.45*yes.length/members.length);
   if((result.get(t.name)?.weight||0)<weight)result.set(t.name,{name:t.name,weight,yes});
  }
  return [...result.values()].sort((a,b)=>b.weight-a.weight);
 }
 const lockKey=i=>goal.value+'|'+levels[i];
 const coords=n=>point(n).join(',');
 function measure(n,i,rank,state,wanted){
  const names=pack(n),partyN=openingPlan.players(),cfg=openingPlan.settings;
  const hp=names.reduce((sum,k)=>sum+mons[k].hp,0);
  const base=state.weapon?dps(state.weapon):blades()&&(bladePlan.late(i)||bladePlan.end(i))?bladePlan.estimate(state.level):blades()&&bladePlan.middle(i)?35+(state.level-20)*1.5:Math.min(95,24+state.level*1.12);
  const stat=1+Math.min(100,state.level+20)/50+Math.min(100,Math.max(10,state.level*2-20))/100+.05+state.str/100+state.dex/200;
  let duration=0,hurt=0,multiplier=0;
  for(const k of names){
   const m=mons[k],gap=pen(m.lv,state.level);
   const hit=mult(m,state.element)*(1-gap)*state.power(m);
   const t=m.hp/(base*stat*hit);
   duration+=t;hurt+=t*m.raw*(1+gap)*state.mitigation(m)*state.guard;multiplier+=m.hp/hit;
  }
  const pressure=hurt/duration;
  const sustained=Math.max(0,pressure/(1+state.armour/220)/Math.sqrt(partyN)-(state.leech+state.shell)*hp/duration);
  const strain=Math.max(0,sustained/(state.potions*(45+state.level*3))-1);
  const busy=blocked.has(coords(n));
  const time=(duration+cfg.swap*partyN*names.length)*(1+.16*Math.min(4,strain))/(busy?1-cfg.lost/100:1);
  const rate=hp/time*(1+state.xp/100);
  const mid=blades()&&(bladePlan.middle(i)||bladePlan.late(i));
  const loot=upgrades(n,wanted,mid);
  // The route knows which weapon unlocks the next hunt. Generic eligibility
  // alone gives many weapons the same weight, leaving catalogue order to decide.
  if(guided()&&i>=3){
   const priority=routeDrops(n,i).targets.map(w=>w[0]);
   const rank=x=>{const k=priority.indexOf(x.name);return k<0?Infinity:k};
   const first=loot.find(t=>rank(t)===0);
   if(first&&i>=5){
    const blade=equipment.get(first.name)?.w;
    const boss=mons[area[2]];
    const payoff=blade?dps(blade)*mult(boss,state.retained||blade[4]):0;
    const best=Math.max(...pool.filter(x=>x.w&&x.lv<=100).map(x=>dps(x.w)*mult(boss,state.retained||x.w[4])));
    // Reward the route's strongest boss matchup only while it is missing.
    if((payoff>=best&&best>0)||first.name===routeGoals.assess(state).weapon)first.weight+=2.5;
   }
   loot.sort((a,b)=>b.weight-a.weight||rank(a)-rank(b)||a.name.localeCompare(b.name));
  }
  const value=loot.slice(0,5).reduce((v,t,j)=>v+t.weight/(1+j*.4),0);
  // Weight coverage per 1,100 damage so high-HP packs give fewer rolls.
  const coverage=blades()&&bladePlan.late(i)
   ? value*Math.min(1,2300*names.length/hp)
   : mid?value*1100*names.length/hp:value;
  return {n,i,rank,rate,pressure,hit:hp/multiplier,loot,value:coverage,busy,baseDps:base};
 }
 function travel(a,b){
  if(!a||!b)return 0;
  const cfg=openingPlan.settings,from=point(a),to=point(b);
  const path=travelPlan.trip(from,to,cfg);
  if(path)return path.seconds;
  const underground=p=>p[0]>=4096;
  const projected=p=>[p[0]%4096,p[1]];
  const x=projected(from),y=projected(to);
  let seconds=distance(x,y)/cfg.speed;
  for(let j=1;j<=4;j++)for(let k=1;k<=4;k++){
   const d=Math.abs(j-k);
   seconds=Math.min(seconds,(distance(x,hubs[j])+distance(hubs[k],y))/cfg.speed+Math.min(d,4-d)*cfg.hop);
  }
  return seconds+(underground(from)!==underground(to)?cfg.hop:0);
 }
 function prepare(){
  pool=catalog.filter(x=>x.slot==='Weapon'?x.family===family.value&&x.w&&(!(axes()||swords()||blunts())||equipment.get(x.name)===x&&(x.lv>0||routeSources.fixed(x.name))):slotNames.includes(x.slot));
  stats=levels.map((l,i)=>i<3?null:profile(i));
  // Keep route-specific progression rules, maps and example gear in sync.
  for(let i=5;i<levels.length;i++){
   const w=stats[i].weapon?.[0]||'';
   for(const d of [castleDrops,fireDrops,iceDrops,poisonDrops,cryptDrops])d[i]=w;
  }
 }
 function plan(from=3){
  prepare();
  if(from===3)byStage=[];
  for(let i=from;i<levels.length;i++){
   let options=guided()||blades()?order(i):draftOrder(i<6?early[i]:area[i-2],i);
   // A developed loadout can move one stage ahead. Keep boss tiers on their
   // original schedules and check the full mixed spawn before adding a camp.
   if((guided()||blades())&&i>=5&&i+1<levels.length&&stats[i].items.length>=3){
    const gap=gearFirst()?40:30;
    const advance=order(i+1).filter(n=>pack(n).every(k=>mons[k].lv<=levels[i]+gap));
    options=options.concat(advance);
   }
   if(guided()&&i===4&&stats[i].weapon?.[0]==='Energy Trident')options.push('Storm Giant');
   if(i>=5)options=routeGoals.candidates(options,stats[i]);
   options=uniqueCamps(options.concat(travelPlan.candidates(levels[i],gearFirst(),i>=5&&routeGoals.assess(stats[i])?.ready)));
   const wanted=targets(i,stats[i]);
   const list=options.map((n,j)=>measure(n,i,j,stats[i],wanted));
   const maxRate=Math.max(...list.map(t=>t.rate));
   // Scale eligible rolls by personal throughput, including time lost to competition.
   if(blades()&&bladePlan.middle(i))for(const t of list)t.value*=t.rate/maxRate;
   if(blades()&&bladePlan.late(i))for(const t of list){
    // Keep the best eligible upgrades visible even on a slow, early gear push.
    t.value*=gearFirst() ? .8+.2*t.rate/maxRate : t.rate/maxRate;
   }
   const maxLoot=Math.max(1,...list.map(t=>t.value));
   for(const t of list){
    // The guide encodes map access, progression and boss readiness. Preserve
    // its preference while comparing pace, gear and the cost of moving.
    const confidence=stats[i].items.length?1:.5;
    const guide=blades()&&bladePlan.end(i)?bladePlan.endGuide(t.n,i):blades()&&bladePlan.late(i)?bladePlan.routeWeight(t.n,i)*(gearFirst()?22:14):blades()&&bladePlan.middle(i)?0:(t.rank===0?1:.36/t.rank)*(confidence===1?(stats[i].items.length>=3?9:17):35)+(t.rank===0&&i===levels.length-1?20:0);
    const crowd=t.busy?openingPlan.settings.lost*.65:0;
    const push=blades()&&(bladePlan.late(i)||bladePlan.end(i))&&gearFirst();
    t.base=guide+(blades()&&bladePlan.preference&&!t.busy?bladePlan.preference(t.n,i,stats[i]):0)+(i>=5&&!t.busy?routeGoals.preference(t.n,stats[i]):0)+(push?26:gearFirst()?42:76)*t.rate/maxRate+(push?52:gearFirst()?46:14)*t.value/maxLoot-crowd;
   }
   const pin=pins.get(lockKey(i));
   if(pin&&options.includes(pin))picks[i]=pin;else delete picks[i];
   byStage[i]=list;
  }
  // Backwards pass accounts for the journey to the following hunt.
  for(let i=levels.length-1;i>=from;i--){
   const following=byStage[i+1]?.filter(t=>!picks[i+1]||t.n===picks[i+1]);
   for(const t of byStage[i]){
    t.future=following?Math.max(...following.map(b=>b.base+b.future-cost(t.n,b.n,i+1))):0;
   }
  }
  for(let i=from;i<levels.length;i++){
   const last=picks[i-1]||rows[i-1][0];
   for(const t of byStage[i]){
    t.seconds=travel(last,t.n);
    t.score=t.base+t.future-cost(last,t.n,i);
   }
   byStage[i].sort((a,b)=>b.score-a.score);
   rows[i]=byStage[i].map(t=>t.n);
  }
  ready=true;
  summary();
 }
 function cost(a,b,i){
  const seconds=travel(a,b);
  const time=stageXP(i)/Math.max(...byStage[i].map(t=>t.rate));
  return Math.min(24,seconds*100/Math.max(600,time));
 }
 function draw(from=3){
  if(!ready)return;
  plan(from);
  for(let i=from;i<levels.length;i++)$('s'+i).innerHTML=card(i);
  if($('corridor'))$('corridor').innerHTML=corridor();
  if(frostRoute())spearPayoff();
 }
 function summary(){
  travelPlan.overview();
  const route=rows.slice(3).map((list,k)=>[k+3,picks[k+3]||list[0]]);
  $('huntPath').innerHTML=route.map(([i,n])=>'<a href="#s'+i+'"><b>'+levels[i]+'</b> '+escape(routeGoals.transition(i,n)?.label||camp(n))+(picks[i]?' · pinned':'')+'</a>').join('')+(abyss()?'<a href="#destinationStep"><b>'+keepStart()+'</b> Abyss Keep</a>':'');
  $('modeHint').hidden=true;
  renderEditor();
 }
 function note(n,i){
  const t=byStage[i]?.find(c=>c.n===n);if(!t)return '';
  const state=stats[i],list=byStage[i];
  const other=list.find(x=>x.n!==n);
  const reason=t.busy?'Contested':!other?'Only mapped option':t.rate===Math.max(...list.map(x=>x.rate))?'Best modelled pace':t.value===Math.max(...list.map(x=>x.value))&&t.value?'Best upgrade coverage':'Route fit';
  const chosen=n===(picks[i]||rows[i][0]);
  const pace=Math.round(100*t.rate/Math.max(...list.map(a=>a.rate)));
  const coverage=Math.round(100*t.value/Math.max(.01,...list.map(a=>a.value)));
  return '<div class="huntNote"><div class="row"><b class="'+(t.busy?'warn':'mint')+'">'+reason+'</b><button class="mini end" data-crowd="'+coords(n)+'">'+(t.busy?'Mark clear':'Mark contested')+'</button></div><p>'+pace+'% of best pace · '+coverage+'% of best upgrade score</p><p>'+escape(state.weapon?.[0]||'Estimated weapon')+' · ×'+t.hit.toFixed(2)+' damage · '+Math.round(t.pressure)+' incoming DPS before armour · '+(t.seconds?Math.ceil(t.seconds)+'s travel':'same location')+'</p><small>'+(t.loot.length?'Upgrade targets · '+t.loot.slice(0,4).map(t=>escape(t.name)).join(' · '):'No tracked upgrades at this camp')+'</small>'+(chosen?'<div class="row"><button class="mini" data-edit-stage="'+i+'">Edit gear from '+levels[i]+'</button>'+(picks[i]?'<button class="mini" data-unpin="'+i+'">Unpin camp</button>':'')+'</div>':'')+'</div>';
 }
 function selector(i){
  if(i<3)return '';
  const attr=blades()?'blade':i<5?'stage':castle()?'castle':fireRoute()?'fire-stage':frostRoute()?'ice-stage':toxic()?'toxic':necro()?'crypt':'stage';
  const w=stats[i].weapon;
  const names=pool.filter(a=>a.w&&(a.lv>=20||a.name==='Rune Sword')).map(a=>a.name);
  if(w&&!names.includes(w[0]))names.unshift(w[0]);
  return '<label class="branch">Usable weapon from '+levels[i]+'<select data-hunt-weapon="'+i+'" data-'+attr+'="'+i+'">'+opt('','Route estimate',w?'x':'')+names.map(t=>opt(t,t,w?.[0])).join('')+'</select></label>';
 }
 function renderEditor(){
  const i=activeIndex(),state=stats[i];
  active=levels[i];
  $('huntStage').innerHTML=levels.slice(3).map(l=>opt(l,'Level '+l,active)).join('');
  $('huntEditor').innerHTML=slotNames.map(slot=>{
   const rec=read(slot,active),now=state.items.find(t=>t.slot===slot);
   const selected=now?.name||'';
   const list=pool.filter(a=>a.slot===slot&&(slot==='Weapon'||a.req<=active)).sort((a,b)=>a.name.localeCompare(b.name));
   const title=slot==='Cosmetic'?'Trinket':slot;
   return '<div class="huntSlot"><label>'+title+'<select data-equip="'+slot+'">'+opt('',slot==='Weapon'?'Estimate':'Empty',selected)+list.map(t=>opt(t.name,t.name+(slot==='Weapon'?' · Skill '+t.req:''),selected)).join('')+'</select></label>'+
   (slot==='Cosmetic'?'<small>Innate perk only</small>':'<label>Applied perk<select data-roll="'+slot+'" '+(!now?'disabled':'')+'>'+opt('','None',rec.perk)+[...new Set([...known,...Object.keys(perks),rec.perk].filter(Boolean))].sort().map(p=>opt(p,p,rec.perk)).join('')+'</select></label><label>Tier<select data-tier="'+slot+'" '+(!rec.perk?'disabled':'')+'>'+[1,2,3].map(v=>opt(v,['I','II','III'][v-1],rec.tier)).join('')+'</select></label>')+
   '<small>'+(now?.perk?'Innate · '+escape(perkText(now.perk))+' ':'')+(rec.from?'From '+rec.from+' <button class="mini" data-undo="'+slot+'">Undo change</button>':'')+'</small></div>';
  }).join('');
  const activePerks=[...state.bonus].map(([n,a])=>escape(n)+' ×'+a.length+(a.length>3?' (3 active)':'')+(!known.includes(n)?' *':''));
  $('huntStats').innerHTML='<b>'+state.armour+' armour · '+escape(state.element||'Physical')+' · +'+state.xp+'% XP</b><div class="tagrow">'+el.map((e,j)=>tag(e+' '+state.resist[j]+'%',state.resist[j]>=60?'mint':'')).join('')+'</div><small>'+activePerks.join(' · ')+'</small>';
  const available=new Map();
  for(let k=3;k<levels.length;k++)for(const t of byStage[k])available.set(coords(t.n),camp(t.n));
  $('huntBusy').innerHTML=[...available].map(([p,name])=>'<label><input type="checkbox" data-busy-late="'+p+'" '+(blocked.has(p)?'checked':'')+'>'+escape(name)+' · '+p+'</label>').join('');
  $('huntCount').textContent=[...available.keys()].filter(p=>blocked.has(p)).length+' contested';
  $('huntImport').hidden=!imports.length;
  const changes=[...timeline].filter(([k])=>k.startsWith('all|')||k.startsWith(family.value+'|')).sort(([a],[b])=>+a.split('|')[2]-b.split('|')[2]);
  $('huntHistory').innerHTML=changes.map(([k,v])=>'<div class="row"><small>Level '+k.split('|')[2]+' · '+escape(v.name||'Clear '+k.split('|')[1])+(v.perk?' · '+escape(v.perk)+' '+v.tier:'')+'</small><button class="mini end" data-remove-change="'+k+'">Remove</button></div>').join('')||'No changes recorded.';
 }
 function edit(slot,l,name){
  const rec=read(slot,l);
  set(slot,l,{name,perk:rec.name===name?rec.perk:'',tier:rec.name===name?rec.tier:2});
 }
 $('huntBox').onchange=e=>{
  const f=e.target,d=f.dataset;
  if(f.id==='huntRace'&&blades()){renderPrep();$('bladeFinish').innerHTML=bladePlan.finish()}
  if(f.id==='huntStage'){active=+f.value;renderEditor();return}
  if(d.busyLate){blocked[f.checked?'add':'delete'](d.busyLate)}
  if(d.equip)edit(d.equip,active,f.value);
  if(d.roll||d.tier){
   const slot=d.roll||d.tier,r=read(slot,active);
   set(slot,active,{name:stats[activeIndex()].items.find(t=>t.slot===slot)?.name,perk:d.roll?f.value:r.perk,tier:d.tier?+f.value:r.tier});
  }
  draw(d.equip||d.roll||d.tier?activeIndex():3);
 };
 $('huntBox').onclick=e=>{
  const f=e.target,d=f.dataset;
  if(d.undo)timeline.delete(key(d.undo,read(d.undo,active).from));
  else if(d.removeChange)timeline.delete(d.removeChange);
  else if(f.id==='huntClearBusy')blocked.clear();
  else if(f.id==='huntRelease')pins.clear();
  else if(f.id==='huntImport'){
   let count=0;
   for(const t of imports){
    const a=equipment.get(t.name);
    if(!a||!slotNames.includes(a.slot)||(a.slot==='Weapon'?a.family!==family.value:a.req>active))continue;
    set(a.slot,active,{name:a.name,perk:t.perk,tier:t.tier});count++;
   }
   $('huntMessage').textContent=count+' equipped from '+active+'. '+(imports.length-count)+' skipped for level, family or unknown slot. Verify your base weapon skill.';
  }else return;
  draw(f.id==='huntImport'?activeIndex():3);
 };
 function onCard(e){
  const d=e.target.dataset;
  if(d.editStage){active=levels[+d.editStage];renderEditor();$('huntEdit').open=true;$('huntBox').scrollIntoView();return true}
  if(d.unpin)pins.delete(lockKey(+d.unpin));
  else if(d.crowd){if(blocked.has(d.crowd))blocked.delete(d.crowd);else blocked.add(d.crowd)}
  else if(d.pick&&+d.i>=3)pins.set(lockKey(+d.i),d.pick);
  else return false;
  draw();return true;
 }
 function changeWeapon(i,name){
  edit('Weapon',levels[i],name);draw(i);
  $('s'+i).querySelector('[data-hunt-weapon]').focus({preventScroll:true});
 }
 function imported(list,tasks){
  imports=list;needs=tasks;
  $('huntMessage').textContent='';
  draw();
 }
 return {plan,draw,summary,selector,note,onCard,changeWeapon,imported,clearPins:()=>pins.clear(),
  camps:i=>byStage[i],profileAt:i=>stats[i],weapon:i=>stats[i]?.weapon,element:i=>stats[i]?.element,
  hasGear:i=>!!stats[i]?.items.length,
  relevant:(i,label)=>!stats[i]||(!stats[i].items.some(a=>a.name===label)&&(!label.endsWith(' tatter')||(stats[i].bonus.get(label.slice(0,-7))?.length||0)<3))};
})();
