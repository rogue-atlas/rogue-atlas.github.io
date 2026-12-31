// Read Codex share links locally. Never navigate to or fetch the pasted URL.
(() => {
const byId=id=>document.getElementById(id);
const data=buildData, base='https://traecneh.github.io/Project-Rogue-Codex/pages/General/build-planner.html';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=s=>String(s??'').trim().replace(/’/g,"'").toLowerCase();
const reject=()=>{throw Error('Paste the complete link from Share Build in the Codex planner.')};
// URI-safe LZ string stream, six bits per character. Bound both the input and expanded result.
function unpack(raw){
 if(raw.startsWith('{'))return raw;
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-';
 const bits=Array.from(raw.replace(/ /g,'+'),c=>alphabet.indexOf(c));
 if(bits.includes(-1))reject();
 let cursor=0,width=2,dict=[null,null,null],out='',last='';
 function read(n){
  let value=0;
  for(let j=0;j<n;j++,cursor++){
   if(cursor>=bits.length*6)reject();
   value|=((bits[Math.floor(cursor/6)]>>(5-cursor%6))&1)<<j;
  }
  return value;
 }
 while(out.length<65536){
  let code=read(width);
  if(code===2)return out;
  if(code<2){dict.push(String.fromCharCode(read(code?16:8)));code=dict.length-1}
  const word=code===dict.length&&last?last+last[0]:dict[code];
  if(!word)reject();
  if(last)dict.push(last+word[0]);
  if(dict.length>=2**width)width++;
  last=word;out+=word;
 }
 reject();
}
function decode(link){
 if(link.length>24000)reject();
 const url=new URL(link);
 if(url.origin!==new URL(base).origin||url.pathname.toLowerCase()!==new URL(base).pathname.toLowerCase())reject();
 const raw=url.searchParams.get('b')||url.searchParams.get('build');
 if(!raw)reject();
 const p=JSON.parse(unpack(raw.trim()));
 if(p.v>2)throw Error('This Codex link uses a newer format. Please check for an Atlas update.');
 const slots=p.s||p.slots;
 if(!Array.isArray(slots)||slots.length>20)reject();
 const entries=[];
 for(const x of slots){
  const [slot,kind,name,rarity,extra,tier,,,,id]=Array.isArray(x)?x:[x.slot,x.kind==='weapon'?1:2,x.name,x.rarityIndex,x.extraPerkName,x.extraPerkTier,0,0,0,x.id];
  if(!name)continue;
  if(typeof name!=='string'||name.length>120||typeof slot!=='string'||slot.length>40||extra&&(typeof extra!=='string'||extra.length>80))reject();
  const weapon=kind===1||slot==='Weapon';
  const choices=data.items.filter(a=>(a[2]==='Weapon')===weapon);
  const item=choices.find(a=>String(a[0])===String(id)&&key(a[1])===key(name))||choices.find(a=>key(a[1])===key(name));
  const r=Number(rarity)||0;
  entries.push({slot:item?.[2]==='Cosmetic'?'Trinket':slot,name:item?.[1]||name,item,extra:extra||'',tier:[1,2,3].includes(+tier)?+tier:1,rarity:['Common','Rare','Epic','Mythical','Ascendant'][p.v>=2?r:[0,1,1,2,2,3,4][r]]||''});
 }
 if(!entries.length)throw Error('This build has no equipment. Equip items in the Codex, then share again.');
 return entries;
}
const {named,materials,saved}=dropSources;
let build=[],owned=new Set(),applied=new Set(),familyNotice='';
const spots=Object.entries(data.spots).map(([names,point])=>({members:names.split('|'),point}));
const baseCount=spots.length;
function updateSpots(){
 spots.length=baseCount;
 for(const id of travelPlan.ids)spots.push({members:pack(id),point:point(id)});
}
updateSpots();
function approachPath(i,pt){
 const from=i?point(picks[i-1]||rows[i-1][0]):hubs[0];
 return travelPlan.trip(from,pt,openingPlan.settings);
}
function needs(){
 const targets=new Map();
 function add(label,names,amount=0,lv=0){
  if(!targets.has(label))targets.set(label,{label,names:saved.get(label)?.monsters??names,lv:saved.has(label)?0:lv,amount:0,copies:0});
  targets.get(label).amount+=amount;
  targets.get(label).copies++;
 }
 build.forEach(({name,item,extra},i)=>{
  if(!owned.has(i)){
   const recipe=item?.[7],lv=item?.[3]||0;
   if(saved.has(name))add(name,[]);
   else if(recipe&&(materials[recipe[0]]||saved.has(recipe[0])))add(recipe[0],materials[recipe[0]],recipe[1]);
   else if(Object.hasOwn(named,name))add(name,named[name]);
   else if(lv>0)add(name,Object.keys(data.monsters).filter(n=>Math.abs(data.monsters[n][0]-lv)<=5),0,lv);
   else add(name,[]);
  }
  if(extra&&!applied.has(i))add(extra+' tatters',Object.keys(data.monsters).filter(n=>data.monsters[n].slice(1).some(t=>t&&key(t)===key(extra)&&key(t)!=='none')),250);
 });
 return [...targets.values()].map(t=>({...t,text:(t.amount?t.amount+' × ':'')+t.label}));
}
// Compare core hunts separately from optional side trips. Counting every alternative
// as a core hunt would make the shared dragon and Rune detours dominate the choice.
const core={
 'Abyss Keep':'Floating Horror|Blightscale|Black Dragon|Duskwyrm|Voidmaw|Duskmaw|Abyssal Disciple|Abyssal Ravager|Obsidian Leviathan',
 Necropolis:'Floating Horror|Blightscale|Black Dragon|Lich|Undead Knight|Phantom|Death|Specter|Ilithid|Dusk Mage|Grimbark|Anubis',
 Toxicum:'Venomdrake|Wyrmling|Green Dragon|Hydra|Hivemind|Scorpotaur|Crawling Defiler|Toxincoil|Gas Spore|Toxic Skull|Toxic Bat|Nycadaemon',
 'Banished Knight Castle':'Sparkscale|Voltling|Blue Dragon|Blue Wisp|Banished Spirit|Banished Soldier|Banished Knight|Banished Warden',
 'Frostgrave Ruins':'Yeti|Frost Giant|Ice Golem|Frost Troll|Ice Dragon|Ice Devil|Greater Yeti|Risen Frost|Snow Terror|Icehand|Cryoblade Revenant|Master of Frost',
 Hell:'Minion|Imp|Horned Devil|Cinderdrake|Red Dragon|Phoenix|Demon|Hell Spawn|Balron|Rune Warrior|Orcus|Hells Warden',
 Badlands:'Minion|Horned Devil|Cinderdrake|Red Dragon|Phoenix|Hellfiend|Hellbinder|Infernal|Demon Lord|Lava Beast|Rune Warrior|Juggernaut'
};
// Only count sources the planner can actually send the player to.
const mappedMixes=[...Object.values(groups),...Object.keys(data.spots).map(k=>k.split('|'))];
const mappedMobs=new Set(mappedMixes.flat());
const routes=Object.entries(core).map(([name,list])=>{
 const mobs=new Set(list.split('|').filter(n=>mappedMobs.has(n)));
 const mixes=mappedMixes.map(group=>group.filter(n=>mobs.has(n))).filter(group=>group.length);
 return {name,mobs,mixes};
});
let recommendation=null;
function chooseRoute(tasks){
 const ranks=routes.map(route=>({...route,score:0,reasons:[]}));
 for(const t of tasks){
  const matches=ranks.filter(r=>t.names.some(n=>r.mobs.has(n)));
  if(!matches.length||matches.length===ranks.length)continue;
  // Weight flexible drops below specific sources. Duplicate scrolls raise cost
  // without requiring another trip to the same camp.
  const copies=t.copies;
  for(const r of matches){
   const sourceCount=t.names.filter(n=>r.mobs.has(n)).length;
   r.score+=t.lv ? 0.35 : 1+0.5*(copies-1)+0.1*(sourceCount-1)/t.names.length;
   if(!t.lv)r.reasons.push(t.label.replace(/ tatters$/,''));
  }
 }
 // Reward the largest set of distinct needs available together at one mapped
 // spawn, rather than treating several dispersed farms as a single stop.
 for(const r of ranks){
  const hits=r.mixes.map(mix=>tasks.filter(t=>mix.some(n=>t.names.includes(n))));
  const best=hits.sort((a,b)=>b.length-a.length)[0]||[];
  r.score+=0.5*Math.max(0,best.length-1);
  r.shared=best.length;
 }
 ranks.sort((a,b)=>b.score-a.score||Number(b.name===goal.value)-Number(a.name===goal.value));
 return ranks[0].reasons.length?ranks[0]:null;
}
function routeNote(){
 const el=byId('buildReason');
 if(!recommendation){el.textContent='No clear match from specific drops. Choose your destination above.';return}
 const {name,reasons,shared}=recommendation;
 el.textContent=name+' matches '+reasons.join(', ')+'. '+(shared>1?shared+' targets share one mapped spawn. ':'');
 if(goal.value===name)el.append('Change Destination above to override.');
 else{
  const btn=document.createElement('button');
  btn.className='mini';btn.textContent='Use '+name;
  btn.onclick=()=>{goal.value=name;rebuild()};
  el.append(btn);
 }
}
// Prefer existing stages, then their alternatives, then a cross-biome detour.
// A camp can cover several targets. Account for all members when comparing level gaps.
function itinerary(tasks){
 const stages=rows.map((row,i)=>row.map(n=>({members:pack(n),point:point(n),i,n,main:(picks[i]||row[0])===n})));
 const candidates=stages.flat().concat(spots.filter(({point:p})=>p[0]<4096||
  travelPlan.trip(hubs[0],p,openingPlan.settings)&&travelPlan.trip(p,hubs[0],openingPlan.settings)));
 const match=(c,t)=>c.members.filter(n=>t.names.includes(n));
 const lv=n=>data.monsters[n]?.[0]??mons[n]?.lv??100;
 const stops=[],missing=[];
 let open=tasks.slice();
 while(open.length){
  let best;
  for(const c of candidates){
   const hits=open.map(t=>({t,who:match(c,t)})).filter(h=>h.who.length);
   if(!hits.length)continue;
   const high=Math.max(...c.members.map(lv));
   const target=Math.max(...hits.map(h=>Math.min(...h.who.map(lv))));
   const aim=Math.max(1,Math.min(70,Math.max(target-(gearFirst()?35:20),high-(gearFirst()?50:30))));
   const i=c.i??Math.max(0,levels.findLastIndex(l=>l<=aim));
   const at=levels[i],end=stageLast(i);
   const gap=c.members.reduce((s,n)=>s+pen(lv(n),at),0)/c.members.length;
   const overlap=hits.reduce((s,h)=>s+h.who.length/c.members.length,0);
   const fit=hits.reduce((s,h)=>s+(h.t.lv?Math.min(...h.who.map(n=>Math.abs(lv(n)-h.t.lv))):0),0);
   const bossDetour=high>100&&target<=100?5:0;
   const path=approachPath(i,c.point);
   const travelCost=path?Math.min(1.5,path.seconds/600):c.point[0]>=4096?3:0.8;
   const score=hits.length*4-bossDetour-travelCost+overlap+(c.main?4:c.n?1.6:0)-Math.max(0,aim-end)*.32-Math.max(0,at-aim)*(gearFirst()?.16:.045)-gap*(gearFirst()?2:8)-fit*.09;
   if(!best||score>best.score)best={...c,score,hits,i,aim,high};
  }
  if(!best){missing.push(...open);break}
  stops.push(best);open=open.filter(t=>!best.hits.some(h=>h.t===t));
 }
 // Collect materials and tatters on earlier primary hunts before a harder mixed camp.
 for(const stop of [...stops]){
  for(const hit of [...stop.hits]){
   if(!hit.t.amount)continue;
   const earlier=stages.flat().find(c=>c.main&&c.i<stop.i&&match(c,hit.t).some(n=>lv(n)<=levels[c.i]+(gearFirst()?35:20)));
   if(!earlier)continue;
   let prior=stops.find(s=>s.i===earlier.i&&s.n===earlier.n);
   if(!prior){prior={...earlier,hits:[],aim:levels[earlier.i]};stops.push(prior)}
   prior.hits.push({t:hit.t,who:match(earlier,hit.t)});
   stop.hits=stop.hits.filter(h=>h!==hit);
  }
 }
 return {stops:stops.filter(s=>s.hits.length).sort((a,b)=>a.i-b.i||a.aim-b.aim),missing};
}
function itemHint(e){
 const a=e.item;
 if(!a)return 'Unrecognised item · check the Codex';
 const recipe=a[7],fixed=named[e.name];
 const material=recipe&&(materials[recipe[0]]||saved.has(recipe[0]));
 const custom=saved.get(e.name);
 const source=custom?[custom.monsters.join(' / '),custom.note].filter(Boolean).join(' · '):material?recipe[1]+' × '+recipe[0]:Array.isArray(fixed)?fixed.join(' / '):a[3]?'Item '+a[3]+' · enemies '+Math.max(1,a[3]-5)+'–'+(a[3]+5):'Source unconfirmed';
 return [source,a[4]?(a[2]==='Weapon'?'Skill ':'Wear at ')+a[4]:'',a[6]?'Innate '+perkText(a[6]):'',recipe&&!material?'Recipe option · '+recipe[1]+' × '+recipe[0]:''].filter(Boolean).join(' · ');
}
function perkWarnings(){
 const copies=new Map();
 function record(name,tier,label){
  if(!copies.has(name))copies.set(name,[]);
  copies.get(name).push({tier,label});
 }
 for(const e of build){
  const m=e.item?.[6]?.match(/^(.+) \(Tier (\d+)\)$/);
  if(m)record(m[1],Number(m[2]),e.name+' (innate)');
  if(e.extra)record(e.extra,e.tier,e.name+' (applied)');
 }
 return [...copies].filter(([,list])=>list.length>3).map(([name,list])=>{
  const saving=list.filter(x=>x.label.endsWith('(applied)')).length&&list.every(x=>x.tier===list[0].tier)?' You can skip one application and save 250 tatters.':'';
  return '<p class="warn">'+esc(name)+' appears '+list.length+' times on your gear. Only the highest three count. '+esc(list.map(x=>x.label).join(', '))+'.'+saving+' The checklist keeps the imported rolls.</p>';
 }).join('');
}
function checklist(){
 return build.map((e,i)=>'<div class="buildItem"><small>'+esc(e.slot)+' · '+esc(e.rarity)+'</small><label><input type="checkbox" data-owned="'+i+'" '+(owned.has(i)?'checked':'')+'><b>'+esc(e.name)+'</b></label><small>'+esc(itemHint(e))+'</small>'+(e.extra?'<label><input type="checkbox" data-applied="'+i+'" '+(applied.has(i)?'checked':'')+'><span>'+esc(e.extra)+' '+['','I','II','III'][e.tier]+' · applied</span></label>':'')+'</div>').join('');
}
function show(){
 document.querySelectorAll('.buildStop').forEach(el=>el.remove());
 byId('buildOutput').hidden=!build.length;
 byId('clearBuild').hidden=!build.length;
 if(!build.length){byId('buildProgress').textContent='';return}
 routeNote();
 const tasks=needs(),{stops,missing}=itinerary(tasks);
 const warn=familyNotice||((build.find(e=>e.item?.[5])?.item[5]||family.value)!==family.value?'Weapon family differs from your imported target.':'');
 byId('buildProgress').textContent=owned.size+' / '+build.length+' items acquired · '+applied.size+' / '+build.filter(e=>e.extra).length+' perks applied';
 const mats=tasks.filter(t=>t.amount);
 byId('buildCosts').innerHTML=mats.map(t=>tag(esc(t.text),'item')).join('')||'<small>No outstanding materials or tatters.</small>';
 byId('buildSummary').textContent=(warn?warn+' ':'')+(tasks.length?goal.value+' · '+(gearFirst()?'Gear first':'XP first')+' · '+stops.length+' suggested stops':'All items and applied perks checked off.');
 byId('buildStops').innerHTML=stops.map(s=>{
  const title=s.n?camp(s.n):[...new Set(s.hits.flatMap(h=>h.who))].join(' / ');
  const dragonTrip=goal.value==='Toxicum'&&s.members.includes('Black Dragon');
  const type=dragonTrip?'Detour':s.main?'On route':s.n?'Alternative':'Detour';
  const hit=s.hits.map(({t,who})=>'<div><b>'+esc(t.text)+'</b> · '+esc(t.label==='Ice Crystal'&&!saved.has(t.label)?'WWL area':who.join(', '))+'</div>').join('');
  const tripNote=dragonTrip?'<small>Return to Toxicum once you have '+esc(s.hits.map(h=>h.t.text).join(' and '))+'.'+(s.hits.some(h=>key(h.t.label)==='garrote tatters')?' Blue Dragons also drop Garrote tatters.':'')+'</small>':'';
  const access=s.point[0]>=4096?travelPlan.directions(approachPath(s.i,s.point),s.point):'';
  const line='<div class="cap">'+type+' · Level '+levels[s.i]+'–'+stageLast(s.i)+'</div><b class="gold">'+esc(title)+'</b> '+map(s.point,'')+hit+tripNote+access;
  const stage=byId('s'+s.i);
  stage.querySelector('.card .pad').insertAdjacentHTML('afterbegin','<div class="buildStop crystal"><small>Imported build</small>'+line+'</div>');
  return '<div class="alt">'+line+'<small>'+esc(s.members.map(n=>n+' '+(data.monsters[n]?.[0]||mons[n]?.lv||'')).join(' · '))+'</small><div class="row"><a href="#s'+s.i+'">View stage ↓</a>'+(s.n&&!s.main?'<button class="mini" data-use="'+s.i+'" data-row="'+rows[s.i].indexOf(s.n)+'">Use this camp</button>':'')+'</div></div>';
 }).join('')+missing.map(t=>'<p class="warn">'+esc(t.text)+' · '+esc(t.names.length?t.names.join(', ')+' (unmapped)':saved.get(t.label)?.note?'See source below':'No confirmed mapped source')+'</p>').join('')
 +tasks.filter(t=>saved.get(t.label)?.note).map(t=>'<p><b>'+esc(t.label)+'</b> · '+esc(saved.get(t.label).note)+'</p>').join('');
}
function syncHunts(){
 const items=build.flatMap((t,i)=>owned.has(i)?[{name:t.name,perk:applied.has(i)?t.extra:'',tier:t.tier}]:[]);
 huntPlan.imported(items,needs());
}
function load(character){
 try{
  const next=character?pvp.targets(character):decode(byId('buildLink').value.trim());
  const type=next.find(e=>e.item?.[2]==='Weapon')?.item[5];
  familyNotice='';
  if(character)setCharacter(character);
  if(type&&[...family.options].some(o=>o.value===type)){
   if(family.value!==type){family.value=type;loadFamily()}
  }else if(next.some(e=>e.slot==='Weapon'))familyNotice='No dedicated weapon route for this weapon. Using the selected family.';
  build=next;owned.clear();applied.clear();
  recommendation=chooseRoute(needs());
  if(recommendation&&goal.value!==recommendation.name){goal.value=recommendation.name;rebuild()}
  byId('buildItems').innerHTML=perkWarnings()+checklist();
  byId('buildError').textContent='';
  syncHunts();show();
 }catch(err){
  byId('buildError').textContent=err.message.startsWith('This build')||err.message.startsWith('This Codex')?err.message:'Paste a complete Codex Share Build link with equipment. Check that the URL includes ?b= or ?build=.';
 }
}
byId('buildForm').onsubmit=e=>{e.preventDefault();load()};
byId('buildItems').onchange=e=>{
 const {owned:o,applied:a}=e.target.dataset;
 const set=o===undefined?applied:owned;
 set[e.target.checked?'add':'delete'](Number(o??a));syncHunts();show();
};
byId('clearBuild').onclick=()=>{
 setCharacter(null);build=[];owned.clear();applied.clear();byId('buildLink').value='';byId('buildError').textContent='';byId('buildItems').innerHTML='';byId('buildStops').innerHTML='';syncHunts();show();
};
byId('buildStops').onclick=e=>{
 const {use,row}=e.target.dataset;
 if(use===undefined)return;
 const n=rows[use][row];
 const b=[...byId('s'+use).querySelectorAll('[data-pick]')].find(t=>t.dataset.pick===n);
 if(b)b.click();
};
function setCharacter(b){
 byId('buildLabel').textContent=b?'PvP · '+(b.name||'Untitled build'):'Import a Codex build';
 byId('codexHelp').hidden=!!b;byId('buildLink').hidden=!!b;
 byId('buildForm').querySelector('[type=submit]').hidden=!!b;
 byId('libraryLink').textContent=b?'Edit build':'Builds';
 byId('libraryLink').href=b?'builds.html'+pvp.encode(b):'library.html';
 if(!b&&location.hash.startsWith('#pvp1='))location.hash='';
}
let manualGoal=false;
goal.addEventListener("change",()=>{manualGoal=true});
let accessRow={revision:0,entrances:[]},accessLoading=false;
function applyAccess(){
 const restricted=accessRow.entrances.filter(e=>e.requirement);
 byId('restrictedBox').hidden=!restricted.length;
 byId('requirements').textContent=restricted.map(e=>e.name+' requires '+e.requirement).join(' · ');
 travelPlan.configure(accessRow.entrances,byId('allowRestricted').checked);
 openingPlan.refreshCamps();
 updateSpots();
 for(const [i,n] of Object.entries(picks))if(n.startsWith('cave')&&!travelPlan.cave(n))delete picks[i];
 refreshPlan();
}
async function refreshAccess(){
 if(accessLoading)return;
 accessLoading=true;
 let row;
 try{row=await atlasAccess.read()}
 catch{
  byId('accessWarning').textContent='Could not refresh underground entrances. Using '+(accessRow.revision?'previously loaded entrances.':'built-in routes.');
  byId('accessWarning').hidden=false;
  return;
 }finally{accessLoading=false}
 byId('accessWarning').hidden=true;
 if(row.revision===accessRow.revision)return;
 const changed=row.entrances.length||accessRow.entrances.length;
 accessRow=row;
 if(changed)applyAccess();
}
byId('allowRestricted').onchange=applyAccess;
let loading=false,signature='[]';
async function refreshSources(){
 if(loading)return;
 loading=true;
 try{await dropSources.read()}
 catch{
  byId('sourceWarning').textContent='Saved drop sources unavailable. Using '+(saved.size?'previously loaded sources.':'built-in data.');
  byId('sourceWarning').hidden=false;
  return;
 }finally{loading=false}
 byId('sourceWarning').hidden=true;
 const next=JSON.stringify([...saved].sort(([a],[b])=>a.localeCompare(b)));
 if(next===signature)return;
 routeSources.apply();
 signature=next;
 refreshPlan();
}
function refreshPlan(){
 if(build.length){
  recommendation=chooseRoute(needs());
  if(!manualGoal&&recommendation&&goal.value!==recommendation.name)goal.value=recommendation.name;
  byId('buildItems').innerHTML=perkWarnings()+checklist();
 }
 rebuild({sources:true});
 if(build.length){syncHunts();show()}
}
if(location.protocol!=='file:'){
 const refresh=()=>{refreshSources();refreshAccess()};
 refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
}
const character=pvp.decode(location.hash);
if(character?.gear.some(Boolean)){
 priorityMode.value=new URLSearchParams(location.search).get('priority')==='gear'?'gear':'xp';
 rebuild();load(character);
 byId('buildBox').open=true;
}
let pending=false;
new MutationObserver(records=>{
 if(!build.length||pending||!records.some(r=>r.target.id==='route'||r.target.classList.contains('stage')))return;
 pending=true;queueMicrotask(()=>{pending=false;show()});
}).observe(byId('route'),{subtree:true,childList:true});
})();
