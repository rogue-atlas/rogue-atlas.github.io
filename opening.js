// Early route optimiser. Travel is priced between consecutive pins, not from a
// town centre at each stage. XP is always personal damage.
const openingPlan=(()=>{
 const add=(id,xy,title,hub,note,mix)=>{
  starts[id]=middle[id]=[xy,title,hub,note];groups[xy]=mix;
 };
 add('northBand',[3656,2344],'North Krythan · Bandits',4,'Thieves and Fighters near the northern Hounds. Both can drop item 20 weapons.',['Thief','Fighter']);
 add('shoreBand',[536,1192],'West Parian · Bandits',1,'Bandits on the approach to the western Beholders. Fighters also reach item 25.',['Thief','Fighter']);
 add('jeelBand',[3272,3544],'West of Jeel · Bandits',0,'A direct Bandit start. Neither enemy can drop an item 5 starter upgrade.',['Thief','Fighter']);
 add('northPair',[3672,2264],'North Krythan · Hounds & Imps',4,'An early shot at elemental gear with a 12.5% penalty at level 5.',['Hell Hound','Imp']);
 add('westPair',[408,984],'West of Parian · Beholders',1,'Early elemental drops. The level penalty falls from 12.5% at 5 to zero at 10.',['Beholder']);
 starts.northFire=tenCamps.northFire=[[3672,2264],'North Krythan · Hounds & Imps','Stay on Krythan for item 25–35 drops. Pirates are the local poison follow-up. Use the portal for Death Tyrants or Cyclops.'];
 nearest.northFire={...nearest.earlyPirate,Pirate:[3464,2872]};
 const first=['jeel','local','animals','nk','parian','west','garnea','zon','jeelBand','kband','northBand','east','shoreBand'];
 const mid=[...new Set([...Object.keys(middle),...first,...travelPlan.candidates(5,false)])],last=Object.keys(tenCamps);
 const stages=[first,mid,last],busy=new Set(),locks={},aliases={hellpair:'southFire',earlyeye:'ethera',northPair:'northFire',westPair:'westEye'};
 const surface=stages.map(list=>list.filter(n=>!travelPlan.cave(n)));
 function refreshCamps(){
  for(const [i,list] of stages.entries()){
   list.splice(0,list.length,...surface[i],...travelPlan.candidates([1,5,10][i],false));
   if(locks[i]&&!list.includes(locks[i]))delete locks[i];
  }
  for(const key of busy)if(key.startsWith('cave')&&!travelPlan.cave(key))busy.delete(key);
 }
 const pin=n=>aliases[n]||n;
 const region=n=>!n?4:tenCamps[n]?(['northFire','earlyPirate','cave7944_2520'].includes(n)?4:1):starts[n][2]||4;
 const settings={speed:4,hop:8,swap:1.5,lost:40};
 let drop5='',drop10='',familyId='',ranked=[],selected,examples=[],metrics=[],ordered,weaponAt=[];
 const number=x=>Math.round(x).toLocaleString('en-GB');
 const minutes=s=>Math.round(s)<60?number(s)+'s':Math.floor(Math.round(s)/60)+'m '+Math.round(s)%60+'s';
 function trip(a,b,to=point(b),v=region(b)){
  const from=a?point(a):hubs[0],u=region(a);
  const path=travelPlan.trip(from,to,settings);
  if(path)return path;
  const portals=u===v?0:Math.min(Math.abs(u-v),4-Math.abs(u-v));
  const tiles=portals?distance(from,hubs[u])+distance(hubs[v],to):distance(from,to);
  return {tiles,portals,seconds:tiles/settings.speed+portals*settings.hop,estimated:true};
 }
 function nextLeg(n){
  if(!guided()&&!blades())return null;
  const w=weaponAt[2]?.[0],kry=region(n)===4;
  const name=blades()&&bladePlan.next?bladePlan.next(w,kry):blades()?(w==='Poison Dagger'||w==='Twisted Dagger'?(kry?'Pirate':'Glutton'):['Demon Claws','Magic Crystal Dagger','Dagger of Dread'].includes(w)?'Death Tyrant':w?'Cyclops':null):w==='Energy Trident'?'Cyclops':w==='Poison Trident'?(kry?'Pirate':'Glutton'):w==='Diseased Spear'?(['southFire','earlyGlut'].includes(n)?'Glutton':n==='earlyPirate'?'Pirate':'Death Tyrant'):null;
  if(!name)return null;
  return {...trip(n,null,nearest[n][name],kry&&name==='Pirate'?4:1),name};
 }
 const partyCount=()=>[1,2,4,6][party.selectedIndex]||1;
 function evaluate(n,i){
  const enemies=pack(n).map(t=>mons[t]),hp=enemies.reduce((a,m)=>a+m.hp,0)/enemies.length;
  const w=weaponAt[i],level=levels[i],xp=stageXP(i);
  const base=w?dps(w):[6,16,30][i];
  const skillFactor=[1.4,1.8,2.4][i];
  let fight=0,raw=0;
  for(const m of enemies){
   const gap=pen(m.lv,level),share=m.hp/(hp*enemies.length);
   fight+=share/(mult(m,w?.[4])*(1-gap));raw+=share*m.raw*(1+gap);
  }
  const players=partyCount(),kills=xp/hp;
  const combat=xp* fight/(base*skillFactor);
  // A pack with little HP needs more target changes as party throughput rises.
  const switches=kills*settings.swap*players;
  const pressure=Math.max(0,raw/[40,46,63][i]-1)*.32/Math.sqrt(players);
  const wait=busy.has(pin(n))?settings.lost/100:0;
  const time=(combat*(1+pressure)+switches)/(1-wait);
  // Count opportunities for better weapons. One eligible enemy is one
  // opportunity per target tier, regardless of how many weapons share it.
  const tiers=[[5,10,15],[15,20,25,30],[25,30,35,40,45]][i];
  const targets=tiers.filter(l=>weapons.some(x=>x[2]===l&&dps(x)>base+.01));
  const chances=targets.map(l=>({l,count:kills*pack(n).filter(k=>weapons.some(x=>x[2]===l&&dps(x)>base+.01&&routeSources.eligible(k,x[0],l))).length/enemies.length}));
  const cap=2*xp/[230,258,550][i];
  const gearBonus=routeSources.earlyBonus(pack(n),levels[i+1]);
  const upgrade=chances.reduce((a,c)=>a+Math.min(c.count,cap),0)+.5*cap*gearBonus;
  return {n,i,hp,raw,chances,kills,time,upgrade,wait,base};
 }
 function calculate(){
  if(familyId!==family.value){familyId=family.value;drop5='';drop10=''}
  if(guided()&&tenState==='Planning ahead'&&(drop10||drop5)&&!drops[3])syncDrop(drop10||drop5);
  const find=name=>weapons.find(w=>w[0]===name);
  const explicit=tenState==='Both elemental weapons'?'Diseased Spear':tenState;
  const start=current,midW=find(drop5)||start;
  weaponAt=[start,midW,tenState==='No usable elemental weapon'?null:find(drop10)||find(explicit)||midW];
  metrics=stages.map((list,i)=>{
   const all=list.map(n=>evaluate(n,i)),peak=Math.max(...all.map(c=>c.upgrade));
   for(const c of all){
    c.coverage=peak?c.upgrade/peak:1;
    c.cost=c.time*(1+(gearFirst() ? .55 : .055)*(1-c.coverage));
   }
   return Object.fromEntries(all.map(c=>[c.n,c]));
  });
  const travel=new Map(),exits=Object.fromEntries(last.map(n=>[n,nextLeg(n)]));
  function leg(a,b){const k=a+'>'+b;if(!travel.has(k))travel.set(k,trip(a,b));return travel.get(k)}
  ranked=[];
  for(const a of first)for(const b of mid)for(const c of last){
   const ids=[a,b,c],legs=[leg(null,a),leg(a,b),leg(b,c)],camps=ids.map((n,i)=>metrics[i][n]);
   const exit=exits[c],seconds=legs.reduce((sum,t)=>sum+t.seconds,exit?.seconds||0);
   const cost=seconds+camps.reduce((sum,t)=>sum+t.cost,0);
   ranked.push({ids,legs,camps,seconds,cost,exit});
  }
  ranked.sort((a,b)=>a.cost-b.cost);
  const allowed=(r,skip)=>r.ids.every((id,i)=>i===skip||!locks[i]||locks[i]===id);
  const valid=ranked.filter(r=>allowed(r));
  selected=valid[0];ordered=stages.map((_,i)=>[...new Set(ranked.filter(r=>allowed(r,i)).map(r=>r.ids[i]))]);
  examples=[];
  for(const [index,r] of valid.entries()){
   r.rank=index+1;
   if(examples.length>=5)break;
   if(!examples.length||examples.every(x=>x.ids[2]!==r.ids[2]||x.ids[0]!==r.ids[0]&&x.ids[1]!==r.ids[1]))examples.push(r);
  }
  for(let i=0;i<3;i++){
   if(locks[i])picks[i]=locks[i];else delete picks[i];
  }
  render();
  return ordered;
 }
 function note(i,n){
  const c=metrics[i][n],leg=trip(i?selected.ids[i-1]:null,n);
  return '<div class="openNote"><b>'+(leg.tiles?(leg.estimated?'Estimated ':'')+minutes(leg.seconds)+' travel · '+leg.tiles+' tiles'+(leg.portals?' · '+leg.portals+' transitions':''):'Stay at this spawn')+'</b>'+(c.wait?' <span class="warn">Contested · '+settings.lost+'% downtime</span>':'')+'<br><small>'+number(c.hp)+' average HP · '+c.raw.toFixed(1)+' raw incoming DPS · '+(c.chances.length?c.chances.map(x=>'Item '+x.l+' ≈ '+number(x.count)).join(' / ')+' eligible kills':'No higher base DPS target in this tier')+'</small></div>';
 }
 function itineraryLine(r){
  return r.ids.map((n,i)=>'<div><small>Level '+['1–4','5–9','10–19'][i]+'</small><b>'+camp(n)+'</b><small>'+ (r.legs[i].tiles?minutes(r.legs[i].seconds)+' travel':'Stay here')+(busy.has(pin(n))?' · contested':'')+(locks[i]===n?' · pinned':'')+'</small></div>').join('');
 }
 function render(){
  const locked=Object.keys(locks).length;
  $('openNext').textContent=selected.exit?'Includes '+minutes(selected.exit.seconds)+' onwards to '+selected.exit.name+' at level 20.':'Travel ends at the level 10 camp until a follow-up weapon is selected.';
  $('openLine').innerHTML=itineraryLine(selected);
  $('openMeta').textContent=(gearFirst()?'Gear first':'XP first')+' · '+party.options[party.selectedIndex].text+' · '+minutes(selected.seconds)+' travel'+(locked?' · '+locked+' pinned':'')+(busy.size?' · '+busy.size+' contested':'');
  $('openFree').hidden=!locked;
  $('openCompare').innerHTML=examples.map((r,i)=>'<div class="alt"><div class="row"><b class="gold">'+(i?'#'+r.rank:locked?'With pinned camps':'Top route')+' · '+minutes(r.seconds)+' travel</b>'+(i?'<button class="mini end" data-example="'+i+'">Use route</button>':'')+'</div><div class="openLine">'+itineraryLine(r)+'</div><small>'+r.camps.map(c=>number(c.kills)+' kills').join(' → ')+' · '+number(r.camps.reduce((a,c)=>a+c.upgrade,0))+' weighted opportunities across tiers'+(r.exit?' · onward to '+r.exit.name:'')+' · '+(100*selected.cost/r.cost).toFixed(1)+' / 100</small></div>').join('');
  const options=(i,names,value)=>'<option value="">'+'Automatic · '+names+'</option>'+weapons.filter(w=>w[2]<= (i===1?30:45)).map(w=>'<option '+(value===w[0]?'selected':'')+' value="'+w[0]+'">'+w[0]+' · '+dps(w).toFixed(1)+' DPS</option>').join('');
  $('earlyFive').innerHTML=options(1,current?.[0]||'Estimate · 16 base DPS',drop5);
  $('earlyTen').innerHTML=options(2,weaponAt[2]?.[0]||'Estimate · 30 base DPS',drop10);
  $('openBusy').innerHTML=[...new Set(stages.flat().map(pin))].map(n=>'<label><input type="checkbox" data-busy="'+n+'" '+(busy.has(n)?'checked':'')+'>'+camp(n)+'</label>').join('');
  $('openPins').innerHTML=ordered.map((list,i)=>'<label>Level '+['1–4','5–9','10–19'][i]+'<select data-lock="'+i+'"><option value="">Automatic</option>'+list.map(n=>'<option value="'+n+'" '+(locks[i]===n?'selected':'')+'>'+camp(n)+'</option>').join('')+'</select></label>').join('');
  $('openCount').textContent=busy.size?' · '+busy.size+' marked':'';
  $('openPlayers').textContent=partyCount()+' player'+(partyCount()>1?'s':'')+' in the model';
 }
 function update(){
  const orig=document.activeElement,focus=orig?.dataset?.busy,lock=orig?.dataset?.lock;
  const lists=calculate();
  for(let i=0;i<3;i++)rows[i]=lists[i];
  for(let i=0;i<3;i++)$('s'+i).innerHTML=card(i);
  huntPlan.draw();
  refreshMix();compareRates();
  if(lock!==undefined)$('openPins').querySelector('[data-lock="'+lock+'"]')?.focus({preventScroll:true});
  if(focus)$('openBusy').querySelector('[data-busy="'+focus+'"]')?.focus({preventScroll:true});
 }
 function unlock(){for(const i of Object.keys(locks))delete locks[i]}
 function pinCamp(i,n){locks[i]=n;update()}
 function syncDrop(name){
  if(!guided())return;
  tenState=paths.slice(0,3).includes(name)?name:'Planning ahead';
  for(let j=3;j<=5;j++){if(tenState==='Planning ahead'){if(name)drops[j]=name==='Magic Crystal Spear'?name:paths[3];else delete drops[j]}else drops[j]=tenState;delete picks[j]}
 }
 function available(name){
  drop10=name==='Both elemental weapons'?'Diseased Spear':weapons.some(w=>w[0]===name)?name:'';
  syncDrop(drop10);tenState=name;
  if(name==='No usable elemental weapon')for(let j=3;j<=5;j++)drops[j]=paths[3];
  update();
 }
 $('openBox').onchange=e=>{
  const f=e.target,k=f.dataset.setting;
  if(f.dataset.lock!==undefined){if(f.value)locks[f.dataset.lock]=f.value;else delete locks[f.dataset.lock]}
  else if(f.dataset.busy){busy[f.checked?'add':'delete'](f.dataset.busy)}
  else if(k){if(!f.value||!f.validity.valid){f.value=settings[k];return}settings[k]=+f.value}
  else if(f.id==='earlyFive'){drop5=f.value;if(!drop10)syncDrop(drop5)}
  else if(f.id==='earlyTen'){drop10=f.value;syncDrop(drop10||drop5||current?.[0])}
  else return;
  update();
 };
 $('openBox').onclick=e=>{
  const f=e.target;
  if(f.id==='openFree')unlock();
  else if(f.id==='clearBusy')busy.clear();
  else if(f.dataset.example!==undefined)examples[+f.dataset.example].ids.forEach((n,i)=>locks[i]=n);
  else return;
  update();
 };
 return {refreshCamps,settings,players:partyCount,calculate,unlock,pinCamp,note,available,
  chosen:i=>selected?.ids[i],weapon:i=>weaponAt[i],resetWeapon(){drop5='';drop10=''}};
})();
