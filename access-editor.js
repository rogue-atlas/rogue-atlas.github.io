(()=>{
 const $=id=>document.getElementById(id);
 let data,area,index,busy=false,net,full;
 const add=(parent,tag,text,cls='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
 };
 function link(parent,p){
  const a=add(parent,'a',p.join(', '));
  a.href='https://traecneh.github.io/Project-Rogue-Map/?floor='+(p[0]>=4096?'underground':'overworld')+'&x='+p[0]+'&y='+p[1];
  a.target='_blank';a.rel='noopener';
 }
 function parse(s){
  let p;
  if(/^https?:/i.test(s)){
   try{
    const url=new URL(s);
    if(!url.searchParams.has('x')||!url.searchParams.has('y'))return null;
    s=url.searchParams.get('x')+','+url.searchParams.get('y');
   }catch{return null}
  }
  if(!/^\s*\d+[\s,]+\d+\s*$/.test(s))return null;
  p=s.trim().split(/[\s,]+/).map(Number);
  return atlasAccess.validPoint(p)?p:null;
 }
 function state(item){
  const p=item.mixes[0][0],basic=net.status(p),access=full.status(p);
  if(basic.in&&basic.out)return 'Connected';
  if(access.in&&access.out)return 'Restricted';
  return access.in?'Needs a return route':access.out?'Exit only':'Missing';
 }
 function render(){
  const root=$('results'),filter=$('view').value,q=$('query').value.toLowerCase().replaceAll(' ','');
  root.replaceChildren();
  let connected=0;
  for(const a of terrain.areas){
   const rows=data.entrances.filter(e=>e.area===a.title);
   const status=state(a);
   if(status==='Connected')connected++;
   if(filter==='Saved'?!rows.length:filter!=='All areas'&&filter!==status)continue;
   if(!JSON.stringify([a,rows.map(({paths,...e})=>e)]).toLowerCase().replaceAll(' ','').includes(q))continue;
   const card=add(root,'article',''),head=add(card,'div','','entry'),left=add(head,'div','');
   add(left,'small',status+' · '+a.mixes.length+' spawn '+(a.mixes.length===1?'mix':'mixes'),status==='Connected'?'':'pending');
   add(add(left,'div',''),'b',a.title);
   add(head,'button','Add entrance').onclick=()=>open(a,-1);
   const details=add(card,'details','');
   add(details,'summary','View monsters and map pins');
   for(const [p,mix] of a.mixes){
    const line=add(details,'p','');link(line,p);line.append(' · '+mix.join(', '));
   }
   for(const row of rows){
    const block=add(card,'div','','saved'),info=add(block,'div','');
    add(info,'b',row.name+' · '+row.type);
    const route=add(info,'div','');link(route,row.a);route.append(row.direction==='both'?' ↔ ':row.direction==='in'?' → ':' ← ');link(route,row.b);
    if(row.requirement)add(info,'small','Requires '+row.requirement,'pending');
    if(row.note)add(info,'p',row.note);
    add(block,'button','Edit').onclick=()=>open(a,data.entrances.indexOf(row));
   }
  }
  $('total').textContent=connected+' of '+terrain.areas.length+' areas connected without restrictions · '+root.childElementCount+' shown';
  if(!root.childElementCount)add(root,'p','No matching areas.');
 }
 function update(row){
  data=row;net=atlasAccess.network(row.entrances);full=atlasAccess.network(row.entrances,true);render();
 }
 function preview(){
  $('preview').replaceChildren();
  for(const key of ['a','b']){
   const point=parse($(key).value);
   if(point){$('preview').append(key.toUpperCase()+' · ');link($('preview'),point);$('preview').append(' ')}
  }
 }
 function open(item,i){
  area=item;index=i;
  const row=data.entrances[i];
  $('kind').textContent=row?'Edit entrance':'Add entrance';
  $('target').textContent=area.title;
  $('crossing').reset();
  for(const k of ['name','type','direction','requirement','note','a','b'])if(row)$(k).value=Array.isArray(row[k])?row[k].join(', '):row[k];
  $('resetSource').hidden=!row;
  $('error').textContent='';preview();$('editor').showModal();
 }
 function compute(a,b,rest){
  const points=Object.keys(terrain.walk).map(k=>[k,terrain.snap[k]||k.split(',').map(Number)]);
  for(const p of rest.flatMap(e=>[e.a,e.b]))if(!terrain.walk[p])points.push([String(p),p]);
  return new Promise((resolve,reject)=>{
   const worker=new Worker('access-worker.js');
   const timer=setTimeout(()=>fail('Terrain check timed out. Please retry.'),60000);
   function end(){clearTimeout(timer);worker.terminate()}
   function fail(message){end();reject(Error(message))}
   worker.onerror=()=>fail('Terrain check failed. Refresh and retry.');
   worker.onmessage=({data})=>{
    if(data.error)return fail(data.error);
    end();resolve(data.paths);
   };
   worker.postMessage({a,b,points,pin:area.mixes[0][0]});
  });
 }
 async function save(remove=false){
  if(busy||!atlasAdmin.authorised)return;
  const old=data.entrances[index];
  if(remove&&(!old||!confirm('Remove '+old.name+' from public routes?')))return;
  busy=$('crossing').inert=true;
  const entries=data.entrances.filter((_,i)=>i!==index);
  try{
   let message='Entrance removed.';
   if(!remove){
    const a=parse($('a').value),b=parse($('b').value),name=$('name').value.trim();
    if(!name||!a||!b||b[0]<4096||String(a)===String(b))throw Error('Enter a name and two different tiles. Underground X runs from 4096 to 8191. Y runs from 0 to 4095.');
    if(entries.some(e=>String(e.a)===String(a)&&String(e.b)===String(b)))throw Error('This crossing is already saved. Edit the existing entry.');
    $('error').textContent='Checking walkable paths…';
    const paths=await compute(a,b,entries);
    entries.push({area:area.title,name,a,b,paths,type:$('type').value,direction:$('direction').value,requirement:$('requirement').value.trim(),note:$('note').value.trim()});
    const status=atlasAccess.network(entries,true).status(area.mixes[0][0]);
    message='Saved '+name+'. '+(status.in&&status.out?'A round trip is mapped.':'A route '+(!status.in?'into this area':'back to Jeel')+' is still missing. This area won’t rank yet.');
   }
   $('error').textContent='Saving…';
   const row=await atlasAdmin.saveAccess(data.revision,entries);
   if(!atlasAdmin.authorised)return;
   $('editor').close();update(row);$('status').textContent=message;
   $('status').scrollIntoView({block:'nearest'});
  }catch(e){$('error').textContent=e.message}
  finally{busy=$('crossing').inert=false}
 }
 $('a').oninput=$('b').oninput=preview;
 $('query').oninput=$('view').onchange=render;
 $('cancel').onclick=()=>$('editor').close();
 $('editor').oncancel=e=>{if(busy)e.preventDefault()};
 $('crossing').onsubmit=e=>{e.preventDefault();save()};
 $('resetSource').onclick=()=>save(true);
 async function init(){
  $('editor').close();$('desk').hidden=true;
  if(!atlasAdmin.authorised){$('status').textContent='Sign in as an admin to manage entrances.';return}
  $('status').textContent='Loading entrances…';
  try{
   const row=await atlasAccess.read();
   if(!atlasAdmin.authorised)return;
   update(row);$('status').textContent='';$('desk').hidden=false;
  }catch{$('status').textContent='Could not load entrances. Refresh to retry.'}
 }
 atlasAdmin.ready.then(()=>{document.addEventListener('atlas-access',init);init()});
})();
