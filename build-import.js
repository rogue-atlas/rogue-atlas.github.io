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
const materials={
 'Blue Dragon Scale':['Sparkscale','Blue Dragon'],'Red Dragon Scale':['Red Dragon'],
 'Black Dragon Scale':['Blightscale','Black Dragon'],'Green Dragon Scale':['Green Dragon'],
 'Ice Crystal':['Ice Dragon','Ice Devil','Greater Yeti','Frost Giant','Risen Frost','Ice Golem','Frost Troll','Snow Terror']
};
const named={...runeSources,...specialSources};
let build=[],owned=new Set(),applied=new Set(),familyNotice='';
const spots=Object.entries(data.spots).map(([names,point])=>({members:names.split('|'),point}));
function needs(){
 const targets=new Map();
 function add(label,names,amount=0,lv=0){
  if(!targets.has(label))targets.set(label,{label,names,lv,amount:0});
  targets.get(label).amount+=amount;
 }
 build.forEach(({name,item,extra},i)=>{
  if(!owned.has(i)){
   const recipe=item?.[7],lv=item?.[3]||0;
   if(recipe&&materials[recipe[0]])add(recipe[0],materials[recipe[0]],recipe[1]);
   else if(/^Banished (Helmet|Leggings|Shield|Gauntlets|Platemail)$/.test(name))add('Banished armour',['Banished Soldier'],1);
   else if(Object.hasOwn(named,name))add(name,named[name]);
   else if(lv>0)add(name,Object.keys(data.monsters).filter(n=>Math.abs(data.monsters[n][0]-lv)<=5),0,lv);
   else add(name,[]);
  }
  if(extra&&!applied.has(i))add(extra+' tatters',Object.keys(data.monsters).filter(n=>data.monsters[n].slice(1).some(t=>t&&key(t)===key(extra)&&key(t)!=='none')),250);
 });
 return [...targets.values()].map(t=>({...t,text:(t.amount?t.amount+' × ':'')+t.label}));
}
// Prefer existing stages, then their alternatives, then a cross-biome detour.
// A camp can cover several targets. Account for all members when comparing level gaps.
function itinerary(tasks){
 const stages=rows.map((row,i)=>row.map(n=>({members:pack(n),point:point(n),i,n,main:(picks[i]||row[0])===n})));
 const candidates=stages.flat().concat(spots);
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
   const at=levels[i],end=(levels[i+1]||71)-1;
   const gap=c.members.reduce((s,n)=>s+pen(lv(n),at),0)/c.members.length;
   const overlap=hits.reduce((s,h)=>s+h.who.length/c.members.length,0);
   const fit=hits.reduce((s,h)=>s+(h.t.lv?Math.min(...h.who.map(n=>Math.abs(lv(n)-h.t.lv))):0),0);
   const bossDetour=high>100&&target<=100?5:0;
   const score=hits.length*4-bossDetour+overlap+(c.main?4:c.n?1.6:0)-Math.max(0,aim-end)*.32-Math.max(0,at-aim)*(gearFirst()?.16:.045)-gap*(gearFirst()?2:8)-fit*.09;
   if(!best||score>best.score)best={...c,score,hits,i,aim,high};
  }
  if(!best){missing.push(...open);break}
  stops.push(best);open=open.filter(t=>!best.hits.some(h=>h.t===t));
 }
 return {stops:stops.sort((a,b)=>a.i-b.i||a.aim-b.aim),missing};
}
function itemHint(e){
 const a=e.item;
 if(!a)return 'Unrecognised item · check the Codex';
 const recipe=a[7],fixed=named[e.name];
 const source=recipe&&Object.hasOwn(materials,recipe[0])?recipe[1]+' × '+recipe[0]:Array.isArray(fixed)?fixed.join(' / '):/^Banished (Helmet|Leggings|Shield|Gauntlets|Platemail)$/.test(e.name)?'Castle mobs':a[3]?'Item '+a[3]+' · enemies '+Math.max(1,a[3]-5)+'–'+(a[3]+5):'Source unconfirmed';
 return [source,a[4]?(a[2]==='Weapon'?'Skill ':'Wear at ')+a[4]:'',a[6]?'Innate '+perkText(a[6]):'',recipe&&!Object.hasOwn(materials,recipe[0])?'Recipe option · '+recipe[1]+' × '+recipe[0]:''].filter(Boolean).join(' · ');
}
function checklist(){
 return build.map((e,i)=>'<div class="buildItem"><small>'+esc(e.slot)+' · '+esc(e.rarity)+'</small><label><input type="checkbox" data-owned="'+i+'" '+(owned.has(i)?'checked':'')+'><b>'+esc(e.name)+'</b></label><small>'+esc(itemHint(e))+'</small>'+(e.extra?'<label><input type="checkbox" data-applied="'+i+'" '+(applied.has(i)?'checked':'')+'><span>'+esc(e.extra)+' '+['','I','II','III'][e.tier]+' · applied</span></label>':'')+'</div>').join('');
}
function show(){
 document.querySelectorAll('.buildStop').forEach(el=>el.remove());
 byId('buildOutput').hidden=!build.length;
 byId('clearBuild').hidden=!build.length;
 if(!build.length){byId('buildProgress').textContent='';return}
 const tasks=needs(),{stops,missing}=itinerary(tasks);
 const warn=familyNotice||((build.find(e=>e.item?.[5])?.item[5]||family.value)!==family.value?'Weapon family differs from your imported target.':'');
 byId('buildProgress').textContent=owned.size+' / '+build.length+' items acquired · '+applied.size+' / '+build.filter(e=>e.extra).length+' perks applied';
 const mats=tasks.filter(t=>t.amount&&t.label!=='Banished armour');
 byId('buildCosts').innerHTML=mats.map(t=>tag(esc(t.text),'item')).join('')||'<small>No outstanding scale, crystal or tatter requirements.</small>';
 byId('buildSummary').textContent=(warn?warn+' ':'')+(tasks.length?goal.value+' · '+(gearFirst()?'Gear first':'XP first')+' · '+stops.length+' suggested stops':'All items and applied perks checked off.');
 byId('buildStops').innerHTML=stops.map(s=>{
  const title=s.n?camp(s.n):[...new Set(s.hits.flatMap(h=>h.who))].join(' / ');
  const type=s.main?'On route':s.n?'Alternative':'Detour';
  const hit=s.hits.map(({t,who})=>'<div><b>'+esc(t.text)+'</b> · '+esc(t.label==='Banished armour'?'Castle mobs':t.label==='Ice Crystal'?'WWL area':who.join(', '))+'</div>').join('');
  const line='<div class="cap">'+type+' · Level '+levels[s.i]+'–'+((levels[s.i+1]||71)-1)+'</div><b class="gold">'+esc(title)+'</b> '+map(s.point,'')+hit;
  const stage=byId('s'+s.i);
  stage.querySelector('.card .pad').insertAdjacentHTML('afterbegin','<div class="buildStop crystal"><small>Imported build</small>'+line+'</div>');
  return '<div class="alt">'+line+'<small>'+esc(s.members.map(n=>n+' '+(data.monsters[n]?.[0]||mons[n]?.lv||'')).join(' · '))+'</small><div class="row"><a href="#s'+s.i+'">View stage ↓</a>'+(s.n&&!s.main?'<button class="mini" data-use="'+s.i+'" data-row="'+rows[s.i].indexOf(s.n)+'">Use this camp</button>':'')+'</div></div>';
 }).join('')+(missing.length?'<p class="warn">No confirmed mapped source · '+missing.map(t=>esc(t.text)).join(', ')+'</p>':'');
}
function load(){
 try{
  const next=decode(byId('buildLink').value.trim());
  const type=next.find(e=>e.item?.[2]==='Weapon')?.item[5];
  familyNotice='';
  if(type&&[...family.options].some(o=>o.value===type)){
   if(family.value!==type){family.value=type;loadFamily()}
  }else if(next.some(e=>e.slot==='Weapon'))familyNotice='No dedicated weapon route for this weapon. Using the selected family.';
  build=next;owned.clear();applied.clear();
  byId('buildItems').innerHTML=checklist();
  byId('buildError').textContent='';
  show();
 }catch(err){
  byId('buildError').textContent=err.message.startsWith('This build')||err.message.startsWith('This Codex')?err.message:'Paste a complete Codex Share Build link with equipment. Check that the URL includes ?b= or ?build=.';
 }
}
byId('buildForm').onsubmit=e=>{e.preventDefault();load()};
byId('buildItems').onchange=e=>{
 const {owned:o,applied:a}=e.target.dataset;
 const set=o===undefined?applied:owned;
 set[e.target.checked?'add':'delete'](Number(o??a));show();
};
byId('clearBuild').onclick=()=>{
 build=[];owned.clear();applied.clear();byId('buildLink').value='';byId('buildError').textContent='';byId('buildItems').innerHTML='';byId('buildStops').innerHTML='';show();
};
byId('buildStops').onclick=e=>{
 const {use,row}=e.target.dataset;
 if(use===undefined)return;
 const n=rows[use][row];
 const b=[...byId('s'+use).querySelectorAll('[data-pick]')].find(t=>t.dataset.pick===n);
 if(b)b.click();
};
let pending=false;
new MutationObserver(records=>{
 if(!build.length||pending||!records.some(r=>r.target.id==='route'||r.target.classList.contains('stage')))return;
 pending=true;queueMicrotask(()=>{pending=false;show()});
}).observe(byId('route'),{subtree:true,childList:true});
})();
