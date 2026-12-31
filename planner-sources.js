// Align the standard route catalogue with the same overrides used by imported builds.
const routeSources=(()=>{
 const {saved,named,materials}=dropSources;
 const original=new Map(Object.entries(mons).map(([n,m])=>[n,m.perks.slice()]));
 const runes={...runeSources},special={...specialSources};
 const catalog=new Map(buildData.items.map(item=>[item[1],item]));
 const recipes=new Set(buildData.items.map(item=>item[7]?.[0]).filter(Boolean));
 function earlyBonus(members,end){
  // Count each relevant saved non-weapon once per eligible member of the pack.
  let value=0;
  const resist=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat',null,'Nether Shield'];
  const wanted=[area[0],...area[1].split(' / ').map(e=>resist[el.indexOf(e)])];
  for(const {name,from} of matches(members)){
   const item=catalog.get(name);
   if(item?.[2]==='Weapon'||item?.[4]>end)continue;
   const relevant=item?item[2]!=='Cosmetic'||wanted.some(p=>p&&item[6]?.startsWith(p+' '))||item[6]?.startsWith('Knowledge '):
    name.endsWith(' tatters')&&wanted.includes(name.slice(0,-8));
   if(relevant)value+=from.length/members.length;
  }
  return Math.min(1,value);
 }
 const valid=new Set([...catalog.keys(),...recipes,...pvpData.perks.map(p=>p+' tatters')]);
 function fixed(name){
  const direct=saved.get(name)?.monsters??named[name]??materials[name];
  if(direct)return direct;
  const ingredient=catalog.get(name)?.[7]?.[0];
  // An ingredient is a separate hunt, never a direct drop of the crafted item.
  if(ingredient&&saved.has(ingredient))return [];
 }
 function eligible(n,name,level){
  const list=fixed(name);
  return list?list.includes(n):level>0&&Math.abs(mons[n].lv-level)<=5;
 }
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 function description(name){
  const row=saved.get(name);
  return row?[row.monsters.join(', '),row.note].filter(Boolean).map(escape).join(' · '):'';
 }
 function matches(members){
  const hits=[];
  for(const [name,row] of saved){
   const item=catalog.get(name);
   if(item?.[2]==='Weapon'&&item[5]!==family.value)continue;
   const from=members.filter(n=>row.monsters.includes(n));
   if(from.length)hits.push({name,from,note:row.note});
  }
  return hits;
 }
 function details(members){
  const hits=matches(members);
  return hits.length?'<div class="crystal"><div class="cap">Confirmed drops</div>'+hits.map(({name,from,note})=>
   '<div><b>'+escape(name)+'</b> · '+escape(from.join(', '))+(note?' · '+escape(note):'')+'</div>').join('')+'</div>':'';
 }
 function apply(){
  for(const [name,row] of saved){
   if(!valid.has(name)){saved.delete(name);continue}
   row.monsters=row.monsters.filter(n=>Object.hasOwn(buildData.monsters,n));
  }
  // Restore defaults before applying edits so resetting a source removes its old effects.
  for(const name of Object.keys(specialSources))delete specialSources[name];
  Object.assign(specialSources,special);
  Object.assign(runeSources,runes);
  for(const [n,base] of original)mons[n].perks=base.filter(p=>!saved.has(p+' tatters'));
  for(const [name,{monsters}] of saved){
   if(name.endsWith(' tatters')){
    for(const n of monsters)if(mons[n])mons[n].perks.push(name.slice(0,-8));
   }else if(Object.hasOwn(runes,name))runeSources[name]=monsters;
   else if(catalog.get(name)?.[2]==='Cosmetic')specialSources[name]=monsters;
  }
  const panel=document.getElementById('sourceReference');
  panel.hidden=!saved.size;
  panel.innerHTML='<summary>Saved drop sources · '+saved.size+'</summary><div class="pad">'+[...saved.keys()].sort().map(name=>
   '<p><b>'+escape(name)+'</b> · '+description(name)+'</p>').join('')+'</div>';
 }
 return {earlyBonus,fixed,eligible,apply,details,description,matches};
})();
