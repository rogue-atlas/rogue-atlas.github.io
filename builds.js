function calculate(b){
 const race=pvp.races[b.race],warnings=[],perks=new Map(),keys=new Set(),handled=new Set();
 function add(name,tier){
  if(!name)return;
  const copies=perks.get(name)||[];
  copies.push(tier);copies.sort((a,b)=>b-a);perks.set(name,copies);
  if(copies.length===4)warnings.push(name+' only applies three times.');
 }
 function bonus(name,values){
  handled.add(name);
  return (perks.get(name)||[]).slice(0,3).reduce((s,t)=>s+values[t-1],0);
 }
 const raceTier=b.level>=100?3:b.level>=71?2:1;
 add(race[3],raceTier);
 let str=b.str+race[0],dex=b.dex+race[1],con=b.con+race[2],ac=0,hit=0,weight=0,dps=0,element='';
 const resist=pvp.elements.map(()=>0);
 b.gear.forEach((x,i)=>{
  if(!x)return;
  const a=pvp.items.get(x.code),s=a.stats,m=a.meta;
  if(a.req>(i?b.level:b.skill))warnings.push(a.name+' requires '+(i?'level ':'skill ')+a.req+'.');
  const innate=a.innate?.match(/^(.+) \(Tier (\d)\)$/);
  if(innate)add(innate[1],+innate[2]);
  add(x.perk,x.tier);
  if(x.key){
   if(keys.has(x.key))warnings.push(x.key+' only applies once.');
   keys.add(x.key);
  }
  str+=s[9]+x.str;dex+=s[10]+x.dex;con+=m[2]+x.con;
  hit+=m[3];weight+=m[4];ac+=[0,0,2,4,5][x.rarity];
  resist.forEach((_,j)=>resist[j]+=s[j+1]);
  if(i===0){
   dps=s[14]?(s[12]+s[13])*500/s[14]*(1+x.mastery/200):0;
   element=s[11]||'Physical';
   if(x.mastery===10)hit+=5;
  }else ac+=s[0]*(1+x.mastery/100)+(x.mastery===10?3:0);
 });
 const k=name=>Number(keys.has(name));
 const convert={Iceburst:'Cold','Flame Strike':'Fire',Shadowstrike:'Dark',Radiance:'Holy','Lightning Javelin':'Electric',Plague:'Disease',Sulfuric:'Acid',Toxicity:'Poison',Elementalist:'Variable'};
 const overrides=Object.keys(convert).filter(n=>perks.has(n));
 if(dps&&overrides.length)element=overrides.length===1?convert[overrides[0]]:'Variable';
 if(overrides.length>1)warnings.push('Multiple element overrides. Check the effective element in game.');
 const magic=bonus('Magic Shield',[2,3,4]);
 const shields=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat','Sanctified Guard','Nether Shield'];
 const res=resist.map((v,i)=>{
  const base=v+magic+bonus(shields[i],[8,10,12])+3*k(pvp.elements[i]+' Resistance');
  return Math.min(60,base+k('Elemental Defense')*Math.min(1,base/10));
 });
 const hp=(20+b.level*15+con*10+str*2+bonus('Vitality',[200,250,300]))*(1+.02*k('Vitality'));
 const regen=Math.floor(con/3)+5*k('Regeneration')+bonus('Rejuvenation',[10,15,20])+Math.floor(b.level/25)*bonus('Rejuvenation',[2,3,4]);
 ac+=2*k('Fortification')+bonus('Impenetrable',[4,5,6])+bonus('Spartan',[5,7,10]);
 hit+=5*k('Relentless')+bonus('Hawkeye',[8,10,12]);
 const crit=b.dex/2.5+5*k('Precision')+bonus('Hawkeye',[3,4,5])+bonus('Overpower',[3,4,5]);
 const critMult=1.35+.1*k('Brutality')+bonus('Overpower',[3,4,5])/100;
 const bleed=b.str>=100?str/10+5*k('Hemorrhaging')+bonus('Garrote',[4,5,6]):0;
 if(b.str<100&&(k('Hemorrhaging')||perks.has('Garrote')))warnings.push('Bleed needs 100 trained Strength.');
 const life=2*k('Vampiric')+bonus('Lifesteal',[6,8,10]);
 const prevent=[5*k('Antivenom')+bonus('Antitoxin',[20,25,30]),5*k('Immunity')+bonus('Immunization',[20,25,30])];
 const melee=1+b.skill/50+str/100+dex/200;
 const damage=bonus('Berserker',[6,8,10])+bonus('Desperation',[2,3,4])+(element==='Disease'?bonus('Epidemic',[3,4,5]):element==='Poison'?bonus('Lethal Toxins',[3,4,5]):0);
 const incoming=bonus('Berserker',[3,4,5]);
 const capacity=150+3*str+bonus('Bolstered Strength',[25,50,75]);
 if(weight>capacity)warnings.push('Equipment exceeds carrying capacity.');
 if(k('Venomous')&&element!=='Poison'&&!perks.has('Envenomation'))warnings.push('Venomous needs a poison source.');
 if(k('Infectious')&&element!=='Disease'&&!perks.has('Lycan'))warnings.push('Infectious needs a disease source.');
 const remaining=10+2*(b.level-1)-(b.str+b.dex+b.con-15);
 return {str,dex,con,hp,regen,ac,hit,dps,melee,output:dps*melee*(1+damage/100),element,crit,critMult,life,bleed,res,prevent,weight,capacity,remaining,raceTier,perks,keys,handled,warnings,incoming};
}
const el=id=>document.getElementById(id);
let build=pvp.decode(location.hash)||pvp.blank();
const fmt=n=>Math.round(n*100)/100;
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
 const grid=entries=>'<div class="stats">'+entries.map(([key,v])=>'<div><small>'+key+'</small><b>'+(typeof v==='number'?fmt(v):v)+'</b></div>').join('')+'</div>';
 el('stats').innerHTML=grid([['Strength',s.str],['Dexterity',s.dex],['Constitution',s.con],['Max HP',s.hp],['Armour',s.ac],['HP / tick',s.regen],['Weapon DPS',s.dps],['Melee',fmt(s.melee)+'×'],['Est. DPS',s.output],['Crit chance',fmt(s.crit)+'%'],['Crit damage',fmt(s.critMult)+'×'],['To hit',s.hit],['PvP leech',s.life+'%'],['Bleed',fmt(s.bleed)+'%'],['Weight',s.weight+'/'+s.capacity]])+
 '<p>'+(s.element||'No weapon')+' · Before crits and target mitigation</p>'+
 '<h3>Resistances</h3><div class="resists">'+s.res.map((v,i)=>'<div><span>'+pvp.elements[i]+'<b>'+fmt(v)+'%</b></span><div class="track"><div style="width:'+v/60*100+'%"></div></div></div>').join('')+'</div>'+
 '<p>Prevention · Poison '+s.prevent[0]+'% · Disease '+s.prevent[1]+'%</p>'+
 (s.incoming?'<p class="warn">Berserker · +'+s.incoming+'% damage taken</p>':'')+
 s.warnings.map(w=>'<p class="warn">'+w+'</p>').join('')+
 (s.keys.size?'<p class="mint">'+[...s.keys].map(k=>({Venomous:'+5% poison if enabled',Infectious:'+5% disease if enabled','Elemental Offense':'Ignore 5% matching resistance'})[k]||k).join(' · ')+'</p>':'')+
 (s.perks.size?'<details><summary>Active perks · '+s.perks.size+'</summary>'+[...s.perks].map(([k,tiers])=>'<p>'+k+' · '+tiers.slice(0,3).join(' / ')+(s.handled.has(k)?'':' · excluded from totals')+'</p>').join('')+'</details>':'');
 if(build.gear.some(Boolean))el('plan').href='index.html?priority='+el('priority').value+pvp.encode(build);
 else el('plan').removeAttribute('href');
}
function render(){
 el('name').value=build.name;
 el('character').innerHTML=select('race','Race',Object.keys(pvp.races),build.race)+['level','skill','str','dex','con'].map(k=>num(k,k,build[k],k==='level'?1:k==='skill'?0:5,200)).join('');
 el('slots').innerHTML=pvp.slots.map((_,i)=>'<article id="slot'+i+'" data-i="'+i+'"></article>').join('');
 pvp.slots.forEach((_,i)=>drawSlot(i));refresh();
}
function dirty(){
 el('notice').textContent='Unsaved changes · Save by name or copy a link.';
 el('link').hidden=true;
 refresh();
}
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
