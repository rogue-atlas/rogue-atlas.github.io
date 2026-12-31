const el=id=>document.getElementById(id);
let build=pvp.decode(location.hash)||pvp.blank();

const opts=(list,v)=>list.map(entry=>{
 const [id,label]=Array.isArray(entry)?entry:[entry,entry];
 return '<option value="'+id+'" '+(v===id?'selected':'')+'>'+label+'</option>';
}).join('');
const select=(field,label,options,value)=>'<label>'+label+'<select data-k="'+field+'">'+opts(options,value)+'</select></label>';
const num=(field,label,value,min,max)=>'<label>'+label+'<input type="number" min="'+min+'" max="'+max+'" data-k="'+field+'" value="'+value+'"></label>';
const catalogue=pvp.slots.map(slot=>[...pvp.items.values()].filter(a=>a.slot===slot).sort((a,b)=>a.name.localeCompare(b.name)).map(a=>[a.code,a.name+(a.req?' · '+(a.family?'Skill ':'Lvl ')+a.req:'')]));
const keyEffects={Precision:'+5% crit chance',Brutality:'+10% crit damage',Relentless:'+5 to hit',Venomous:'+5% poison chance with a poison source',Infectious:'+5% disease chance with a disease source',Hemorrhaging:'+5% bleed chance at 100 trained STR',Vampiric:'+2% lifesteal',Regeneration:'+5 HP per tick',Vitality:'+2% max HP',Antivenom:'+5% poison prevention',Immunity:'+5% disease prevention',Fortification:'+2 AC','Elemental Offense':'Ignore 5% of matching resistance','Elemental Defense':'+10% to each positive resistance, up to +1 each'};
function drawSlot(i){
 const x=build.gear[i],a=pvp.items.get(x?.code),slot=pvp.slots[i];
 const row=el('slot'+i);
 row.innerHTML='<div class="head"><b>'+slot+'</b><select data-k="code" aria-label="'+slot+'">'+opts([['','Select item'],...catalogue[i]],x?.code||'')+'</select>'+
 (x?'<select data-k="rarity" aria-label="'+slot+' rarity">'+opts(pvp.rarities.map((n,j)=>[j,n]).filter(([j])=>j>=a.meta[0]&&j<=a.meta[1]),x.rarity)+'</select>':'')+'</div>';
 if(!x)return;
 const levels=Array.from({length:11},(_,j)=>j);
 const base=(i?a.stats[0]+' AC':a.family+' · '+(a.stats[11]||'Physical')+' · '+a.stats[12]+'–'+a.stats[13]+' damage')+(a.req?' · '+(i?'Level ':'Skill ')+a.req:'');
 row.innerHTML+='<p>'+base+(a.innate?' · Innate '+a.innate:'')+'</p><div class="row">'+
 (x.rarity>=2?select('perk','Applied perk',[['','None'],...pvpData.perks],x.perk)+select('tier','Tier',[[1,'I'],[2,'II'],[3,'III']],x.tier):'<small>Perk locked</small><span></span>')+
 select('mastery','Mastery',levels,x.mastery)+(x.mastery>=5?select('key','Keystone',[['','None'],...pvp.keys],x.key):'<small>Keystone at 5</small>')+'</div>'+
 (x.key?'<small class="mint">'+(keyEffects[x.key]||'+3 '+x.key)+'</small>':'')+
 (x.rarity?'<div class="row rolls">'+['str','dex','con'].map(k=>num(k,'Bonus '+k,x[k],0,pvp.caps[x.rarity])).join('')+'<small id="roll'+i+'"></small></div>':'');
}
function refresh(){
 const s=calculate(build);
 el('points').textContent=Math.abs(s.remaining)+(s.remaining<0?' points over':' points left');
 el('points').className=s.remaining<0?'warn':'';
 const race=pvp.races[build.race];
 el('racial').textContent=race[3]?build.race+' · '+race.slice(0,3).map((n,i)=>n?'+'+n+' '+['STR','DEX','CON'][i]:'').filter(Boolean).join(' · ')+' · '+race[3]+' '+['','I','II','III'][s.raceTier]:'No racial bonuses';
 build.gear.forEach((x,i)=>{if(x?.rarity)el('roll'+i).textContent=(x.str+x.dex+x.con)+' / '+pvp.caps[x.rarity]+' roll points'});
 renderStats(el('stats'),s);
 if(build.gear.some(Boolean))el('plan').href='index.html?priority='+el('priority').value+pvp.encode(build);
 else el('plan').removeAttribute('href');
}
function render(){
 el('name').value=build.name;el('description').value=build.description;
 el('character').innerHTML=select('race','Race',Object.keys(pvp.races),build.race)+['level','skill','str','dex','con'].map(k=>num(k,k==='skill'?'Base skill':k,build[k],k==='level'?1:k==='skill'?0:5,k==='skill'?110:200)).join('');
 el('slots').innerHTML=pvp.slots.map((_,i)=>'<article id="slot'+i+'" data-i="'+i+'"></article>').join('');
 pvp.slots.forEach((_,i)=>drawSlot(i));refresh();
}
function dirty(){
 el('notice').textContent=document.querySelector('main.editing')?'Unsaved changes · Save to update the existing build.':'Unsaved changes · Save by name or copy a link.';
 el('link').hidden=true;
 refresh();
}
el('description').oninput=e=>{build.description=e.target.value;dirty()};
el('name').oninput=e=>{build.name=e.target.value;dirty()};
el('priority').onchange=refresh;
el('character').oninput=e=>{
 const t=e.target,k=t.dataset.k;
 build[k]=k==='race'?t.value:pvp.number(t.value,+t.min,+t.max);dirty();
};
el('character').onchange=e=>{e.target.value=build[e.target.dataset.k]};
el('slots').oninput=e=>{
 const t=e.target,i=+t.closest('article').dataset.i,k=t.dataset.k;
 let x=build.gear[i];
 if(k==='code'){
  const a=pvp.items.get(t.value);
  x=a?{code:a.code,rarity:Math.min(2,a.meta[1]),tier:2}:null;
 }else if(['str','dex','con'].includes(k)){
  const cap=pvp.caps[x.rarity]-x.str-x.dex-x.con+x[k];
  x[k]=pvp.number(t.value,0,cap);
  if(+t.value>cap)t.value=x[k];
 }else x[k]=t.value;
 build.gear[i]=pvp.normalize(i,x);
 if(t.tagName==='SELECT'){
  drawSlot(i);
  el('slot'+i).querySelector('[data-k="'+k+'"]')?.focus({preventScroll:true});
 }
 dirty();
};
el('slots').onchange=e=>{
 const t=e.target;
 if(t.type==='number')t.value=build.gear[+t.closest('article').dataset.i][t.dataset.k];
};
el('max').onclick=()=>{build.gear.forEach((x,i)=>{if(x){x.mastery=10;drawSlot(i)}});dirty()};
const storageKey='rogueAtlas.pvp.1';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(storageKey)||'[]').map(pvp.decode).filter(Boolean)}catch{}
function library(){
 el('saved').replaceChildren(new Option('Open saved build…',''));
 saved.forEach((b,i)=>el('saved').add(new Option(b.name,i)));
}
el('save').onclick=()=>{
 const name=build.name.trim();
 if(!name){el('notice').textContent='Give the build a name to save it.';el('name').focus();return}
 build.name=el('name').value=name;
 const list=saved.filter(b=>b.name!==name);
 if(list.length<saved.length&&!confirm('Replace the saved build “'+name+'”?'))return;
 list.unshift(structuredClone(build));
 try{localStorage.setItem(storageKey,JSON.stringify(list.map(pvp.encode)))}
 catch{el('notice').textContent='Browser storage unavailable. Copy a link to keep this build.';return}
 saved=list;library();el('notice').textContent='Saved in this browser. Change the name to save a separate copy.';
};
function openBuild(b){
 if(el('notice').textContent.startsWith('Unsaved')&&!confirm('Discard unsaved changes?'))return;
 build=structuredClone(b);el('link').hidden=true;render();
 el('notice').textContent=b.name?'Editing '+b.name:'New build';
}
el('saved').onchange=e=>{if(e.target.value!=='')openBuild(saved[+e.target.value]);e.target.value=''};
el('new').onclick=()=>openBuild(pvp.blank());
el('share').onclick=async()=>{
 const url=new URL('builds.html',location.protocol==='file:'?'https://rogue-atlas.github.io/':location.href);url.hash=pvp.encode(build);
 el('link').value=url.href;
 try{await navigator.clipboard.writeText(url.href);el('share').textContent='Copied';setTimeout(()=>el('share').textContent='Copy link',1800)}
 catch{el('link').hidden=false;el('link').select()}
};
// Scroll without replacing the shared build in the URL fragment.
document.querySelectorAll('.jump,.return').forEach(a=>a.onclick=e=>{
 e.preventDefault();document.querySelector(a.hash).scrollIntoView();
});
new IntersectionObserver(([entry])=>document.querySelector('.jump').hidden=entry.isIntersecting).observe(el('preview'));
library();render();
