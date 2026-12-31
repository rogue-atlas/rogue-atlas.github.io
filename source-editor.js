(()=>{
 const $=id=>document.getElementById(id);
 const {saved,mapped,materials,named,perkDrops}=dropSources;
 const monsters=Object.keys(buildData.monsters).sort();
 const entries=[],recipes=new Map();
 for(const {item,name,slot,innate} of pvp.items.values()){
  const recipe=item[7]?.[0];
  if(recipe){
   recipes.set(recipe,(recipes.get(recipe)||0)+1);
   if(materials[recipe])continue;
  }
  entries.push({name,category:slot,info:innate||'',base:named[name]||[],level:item[3]});
 }
 for(const [name,n] of recipes)entries.push({name,category:'Material',info:n+' recipes',base:materials[name]||[]});
 for(const perk of pvpData.perks)entries.push({name:perk+' tatters',category:'Perk',info:'250 per application',base:perkDrops(perk)});
 const categories=['Trinket','Weapon','Helmet','Chest','Gauntlets','Shield','Leggings','Material','Perk'];
 for(const category of categories)$('category').add(new Option(category));
 entries.sort((a,b)=>categories.indexOf(a.category)-categories.indexOf(b.category)||a.name.localeCompare(b.name));
 const state=e=>saved.has(e.name)?'Saved':e.base.some(n=>mapped.has(n))?'Known':e.level?'Level estimates':'Missing';
 function append(parent,tag,text){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 function button(parent,text,click){
  const b=append(parent,'button',text);b.type='button';b.onclick=click;
 }
 function render(){
  const results=$('results'),q=$('query').value.trim().toLowerCase();
  results.replaceChildren();
  for(const e of entries){
   const row=saved.get(e.name),status=state(e);
   if($('view').value!=='All'&&$('view').value!==status||$('category').selectedIndex&&$('category').value!==e.category)continue;
   const detail=[(row?.monsters??e.base).join(', '),row?.note,status==='Level estimates'?'Item level '+e.level:''].filter(Boolean).join(' · ');
   if(![e.name,e.info,detail].join(' ').toLowerCase().includes(q))continue;
   const line=append(results,'div','');line.className='entry';
   const left=append(line,'div','');
   append(left,'small',[e.category,e.info,status].filter(Boolean).join(' · '));
   append(left,'div',e.name).style.fontWeight='600';
   if(detail)append(left,'p',detail);
   button(line,status==='Missing'?'Add source':'Edit',()=>open(e,row));
  }
  $('total').textContent=results.childElementCount+' shown · '+entries.filter(e=>state(e)==='Missing').length+' missing across all categories';
  if(!results.childElementCount)append(results,'p','No matching entries. Try another category or filter.');
 }
 let current,previous,selected,busy=false;
 function choices(){
  const q=$('find').value.toLowerCase().trim();
  $('choices').replaceChildren();$('chips').replaceChildren();
  for(const n of selected)button($('chips'),n+' ×',()=>{selected.delete(n);choices()});
  for(const n of monsters.filter(n=>!selected.has(n)&&n.toLowerCase().includes(q))){
   button($('choices'),n+' · Lv '+buildData.monsters[n][0]+(mapped.has(n)?'':' · Unmapped'),()=>{
    selected.add(n);$('find').value='';choices();$('find').focus();
   });
  }
  $('choices').scrollTop=0;
  if(!$('choices').childElementCount)append($('choices'),'p','No match. Enter an unmapped source in the notes.');
 }
 function open(e,row){
  current=e;previous=row;selected=new Set(row?.monsters??e.base);
  $('target').textContent=e.name;$('kind').textContent=e.category;$('hint').textContent=e.info;
  $('note').value=row?.note||'';$('find').value='';$('error').textContent='';
  $('resetSource').hidden=!row;choices();$('editor').showModal();
 }
 async function save(reset){
  if(busy||!atlasAdmin.authorised)return;
  const note=$('note').value.trim();
  if(reset){
   if(!previous||!confirm('Remove the saved source for '+current.name+' and restore the original data?'))return;
  }else{
   if($('find').value.trim()){$('error').textContent='Select a monster from the list or clear the search.';return}
   if(!selected.size&&!note){$('error').textContent='Choose a monster or enter a source.';return}
  }
  busy=$('sourceForm').inert=true;
  try{
   const row=await atlasAdmin.saveSource(current.name,previous,reset?null:{monsters:[...selected],note});
   if(reset)saved.delete(current.name);else saved.set(current.name,row);
   $('editor').close();render();$('status').textContent=(reset?'Reset ':'Saved ')+current.name+'.';
  }catch(e){$('error').textContent=e.message}
  finally{busy=$('sourceForm').inert=false}
 }
 $('query').oninput=$('category').onchange=$('view').onchange=render;
 $('find').oninput=choices;
 $('find').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(e.target.value.trim())$('choices').querySelector('button')?.click()}};
 $('cancel').onclick=()=>$('editor').close();
 $('editor').oncancel=e=>{if(busy)e.preventDefault()};
 $('sourceForm').onsubmit=e=>{e.preventDefault();save(false)};
 $('resetSource').onclick=()=>save(true);
 async function init(){
  $('editor').close();$('desk').hidden=true;
  if(!atlasAdmin.authorised){$('status').textContent='Sign in as an admin to manage drop sources.';return}
  $('status').textContent='Loading sources…';
  try{
   await dropSources.read();
   if(!atlasAdmin.authorised)return;
   $('status').textContent='';$('desk').hidden=false;render();
  }catch{$('status').textContent='Could not load sources. Refresh to retry.'}
 }
 atlasAdmin.ready.then(()=>{document.addEventListener('atlas-access',init);init()});
})();
