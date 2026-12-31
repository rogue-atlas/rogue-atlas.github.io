// Visibility and writes are authorised by PostgreSQL row policies, not these controls.
const atlasAdmin=(()=>{
 const cfg=atlasConfig;
 const key='rogueAtlas.auth.v1';
 let session=null,admin=false,expiry;
 const validSlug=s=>typeof s==='string'&&s.length<=80&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
 function clear(){
  session=null;admin=false;clearTimeout(expiry);
  sessionStorage.removeItem(key);
 }
 async function request(path,method='GET',body,token=session?.access){
  const headers={apikey:cfg.key,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(method==='DELETE'||method==='PATCH'||path.startsWith('/rest/')&&method==='POST')headers.Prefer='return=representation';
  const response=await fetch(cfg.url+path,{method,headers,cache:'no-store',credentials:'omit',redirect:'error',
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
  if(!response.ok){
   if(response.status===409&&path.includes('atlas_sources'))throw Error('Source already added. Refresh before editing.');
   if(response.status===409)throw Error('This build name is already in use. Choose another name.');
   if(response.status===401||response.status===403)throw Error('Access denied. Sign in with an authorised admin account.');
   throw Error('Request failed ('+response.status+'). Check the library before retrying.');
  }
  return response.status===204?null:response.json();
 }
 async function verify(){
  if(!session?.access||session.until<=Date.now())return clear();
  const rows=await request('/rest/v1/atlas_admins?select=user_id&limit=1');
  if(!rows.length){clear();return}
  admin=true;
  sessionStorage.setItem(key,JSON.stringify(session));
  expiry=setTimeout(()=>{clear();if(document.getElementById('library'))location.reload();else draw()},session.until-Date.now());
 }
 const editSlug=document.getElementById('slots')&&new URLSearchParams(location.search).get('edit');
 let loaded=null;
 async function editBuild(){
  const main=document.querySelector('main'),status=document.getElementById('editStatus');
  main.hidden=true;
  status.hidden=false;
  if(!admin){status.textContent='Sign in as an admin to edit this build.';return}
  if(!validSlug(editSlug)){status.textContent='Invalid build address.';return}
  status.textContent='Loading build…';
  try{
   if(!loaded){
    const [row]=await request('/rest/v1/atlas_builds?select=slug,summary,build,published&slug=eq.'+editSlug);
    if(!admin)return;
    const original=row&&pvp.decode(pvp.encode(row.build));
    if(!original)throw Error('Build unavailable.');
    loaded=row;
    build=original;
    render();
    main.classList.add('editing');
    document.title='Edit '+build.name+' · Rogue Atlas';
    main.querySelector('h1').textContent='Edit build';
    main.querySelector('.kicker').textContent='Admin · '+(row.published?'Public':'Hidden')+' · '+editSlug;
    const back='library.html?build='+editSlug;
    const toolbar=main.querySelector('.toolbar');
    el('saved').closest('label').remove();
    el('save').remove();el('new').remove();el('share').remove();
    toolbar.insertAdjacentHTML('beforeend','<button class="gold" id="saveChanges">Save changes</button><a id="cancelEdit">Cancel</a>');
    el('cancelEdit').href=back;
    main.querySelector('.description').insertAdjacentHTML('beforebegin','<label class="description">Library summary<input id="editSummary" maxlength="200"></label>');
    el('editSummary').value=row.summary;
    el('editSummary').oninput=dirty;
    el('notice').textContent='Saving updates the existing build. Its link and visibility stay the same.';
    el('saveChanges').onclick=async()=>{
     const btn=el('saveChanges'),copy=pvp.decode(pvp.encode(build));
     copy.name=copy.name.trim();
     if(!copy.name||!copy.gear.some(Boolean)){el('notice').textContent='Enter a name and select equipment.';return}
     const summary=el('editSummary').value.trim()||copy.description.split('\n')[0].slice(0,180);
     btn.disabled=true;
     main.inert=true;
     el('notice').textContent='Saving changes…';
     try{
      const [latest]=await request('/rest/v1/atlas_builds?select=slug,summary,build,published&slug=eq.'+editSlug);
      if(!latest||latest.summary!==loaded.summary||latest.published!==loaded.published||JSON.stringify(latest.build)!==JSON.stringify(loaded.build))throw Error('This build changed elsewhere. Reload before saving.');
      await change(editSlug,{build:copy,summary});
      location.replace(back);
     }catch(err){el('notice').textContent=err.message;main.inert=false;btn.disabled=false}
    };
   }
   status.hidden=true;main.hidden=false;
  }catch(err){status.textContent=err.message}
 }
 function draw(){
  const bar=document.getElementById('adminBar');
  bar.replaceChildren();
  document.getElementById('account').innerHTML=admin?'<a href="sources.html">Drop sources</a> <button id="endSession">Sign out</button>':
   '<button id="signIn">Admin sign in</button>';
  if(admin){
   if(!document.getElementById('sourceDesk')){
    const nav=document.getElementById('adminBar');
    nav.insertAdjacentHTML('beforeend','<a href="access.html">Underground access</a>');
   }
   document.getElementById('endSession').onclick=async()=>{
    const access=session.access;
    clear();
    if(editSlug)document.querySelector('main').hidden=true;
    try{await request('/auth/v1/logout?scope=local','POST',null,access)}catch{}
    if(editSlug)location.replace('library.html');else if(document.getElementById('library'))location.reload();else draw();
   };
  }else document.getElementById('signIn').onclick=()=>document.getElementById('adminAuth').showModal();
  if(document.getElementById('sourceDesk'))document.dispatchEvent(new Event('atlas-access'));
  if(editSlug)return editBuild();
  if(document.getElementById('slots')&&admin){
   bar.insertAdjacentHTML('beforeend','<button class="gold" id="publishBuild">Publish build</button><span role="status"></span>');
   const btn=document.getElementById('publishBuild');
   btn.onclick=async()=>{
    const msg=bar.querySelector('[role=status]');
    const copy=pvp.decode(pvp.encode(build));
    copy.name=copy.name.trim();
    const slug=copy.name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    if(!validSlug(slug)||!copy.gear.some(Boolean)){msg.textContent='Add equipment and a name containing letters or numbers.';return}
    btn.disabled=true;
    try{
     const [existing]=await request('/rest/v1/atlas_builds?select=slug,published&slug=eq.'+slug);
     const action=existing?(existing.published?'Replace the public build':'Replace and make public the hidden build'):'Publish';
     if(!confirm(action+' “'+copy.name+'” at /library.html?build='+slug+'? Anyone will be able to read and copy it.'))return;
     const payload={build:copy,summary:copy.description.split('\n')[0].slice(0,180),published:true};
     if(existing)await change(slug,payload);
     else await request('/rest/v1/atlas_builds','POST',{slug,...payload});
     const link=document.createElement('a');
     link.href='library.html?build='+slug;link.textContent='View published build →';
     msg.replaceChildren(link);
    }catch(e){msg.textContent=e.message}
    finally{btn.disabled=false}
   };
  }
 }
 async function init(){
  if(!cfg)return;
  if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(cfg.url)||!cfg.key.startsWith('sb_publishable_'))throw Error('Invalid library configuration.');
  document.querySelector('nav').insertAdjacentHTML('beforeend','<div id="account"></div>');
  if(editSlug){
   document.querySelector('main').hidden=true;
   document.querySelector('main').insertAdjacentHTML('beforebegin','<p id="editStatus" role="status">Checking admin access…</p>');
  }
  document.querySelector('main').insertAdjacentHTML('afterbegin',
   '<div id="adminBar"></div><dialog id="adminAuth"><form><h2>Admin sign in</h2><label>Email<input autocomplete="username" required type="email"></label><label>Password<input autocomplete="current-password" required type="password"></label><p role="alert"></p><button class="gold">Sign in</button> <button type="button">Cancel</button></form></dialog>');
  const dialog=document.getElementById('adminAuth'),form=dialog.querySelector('form');
  document.body.append(dialog);
  form.querySelector('[type=button]').onclick=()=>dialog.close();
  dialog.onclose=()=>form.reset();
  form.onsubmit=async e=>{
   e.preventDefault();
   const button=form.querySelector('.gold');
   button.disabled=true;
   try{
    const auth=await request('/auth/v1/token?grant_type=password','POST',{email:form.elements[0].value.trim(),password:form.elements[1].value});
    if(!dialog.open)return;
    session={access:auth.access_token,until:Date.now()+auth.expires_in*1000};
    await verify();
    if(!admin)throw Error();
    dialog.close();
    if(document.getElementById('library'))location.reload();else draw();
   }catch{clear();form.querySelector('[role=alert]').textContent='Could not verify admin access. Check your credentials and connection.'}
   finally{button.disabled=false}
  };
  try{session=JSON.parse(sessionStorage.getItem(key));if(session)await verify()}catch{clear()}
  draw();
  window.addEventListener('pageshow',async e=>{
   if(!e.persisted)return;
   if(document.getElementById('library')){location.reload();return}
   clearTimeout(expiry);admin=false;
   try{session=JSON.parse(sessionStorage.getItem(key));if(session)await verify()}catch{clear()}
   draw();
  });
 }
 async function change(slug,patch){
  if(!admin||!validSlug(slug))throw Error('Admin sign-in required.');
  const rows=await request('/rest/v1/atlas_builds?slug=eq.'+slug,'PATCH',patch);
  if(rows.length!==1)throw Error('No change made. Check your admin access.');
 }
 async function list(){
  const rows=await request('/rest/v1/atlas_builds?select=slug,build,summary,published,created_at&order=created_at.asc,slug.asc');
  return rows.filter(row=>validSlug(row.slug)&&(admin||row.published)).map(row=>({...row,build:pvp.decode(pvp.encode(row.build))})).filter(row=>row.build);
 }
 function controls(entry,container){
  if(!admin)return;
  const btn=document.createElement('button');
  btn.textContent=entry.published?'Hide build':'Make public';
  btn.className='visibility';
  btn.onclick=async()=>{
   if(!confirm(entry.published?'Hide this build from the library and direct page? Existing shared copies will still work.':'Make this build public again?'))return;
   btn.disabled=true;
   try{await change(entry.slug,{published:!entry.published});location.reload()}
   catch(e){alert(e.message);btn.disabled=false}
  };
  const edit=document.createElement('a');
  edit.className='gold';edit.id='adminEdit';edit.textContent='Edit build';
  edit.href='builds.html?edit='+entry.slug;
  const remove=document.createElement('button');
  remove.id='adminDelete';remove.textContent='Delete build';
  const dialog=document.createElement('dialog');
  dialog.id='confirmDelete';
  dialog.setAttribute('aria-labelledby','deleteTitle');
  dialog.innerHTML='<h2 id="deleteTitle"></h2><p>This permanently removes the build from the library and its direct page. This cannot be undone. Use Hide build to keep a private version.</p><div class="actions"><button autofocus>Cancel</button><button class="danger">Delete permanently</button></div>';
  dialog.querySelector('h2').textContent='Delete “'+entry.build.name+'”?';
  document.body.append(dialog);
  remove.onclick=()=>dialog.showModal();
  dialog.querySelector('[autofocus]').onclick=()=>dialog.close();
  dialog.querySelector('.danger').onclick=async()=>{
   if(!dialog.open||!admin||!validSlug(entry.slug)||!entry.created_at)return;
   dialog.close();
   remove.disabled=btn.disabled=true;
   try{
    // Do not delete a replacement that reused the original slug.
    const filter=new URLSearchParams({slug:'eq.'+entry.slug,created_at:'eq.'+entry.created_at,select:'slug'});
    const rows=await request('/rest/v1/atlas_builds?'+filter,'DELETE');
    if(rows?.length!==1||rows[0].slug!==entry.slug)throw Error('No matching build was deleted. Refresh the library and check your access.');
    location.replace('library.html');
   }catch(e){alert(e.message);remove.disabled=btn.disabled=false}
  };
  container.append(edit,btn,remove);
 }
 const ready=init();
 async function saveSource(target,previous,values){
  if(!admin)throw Error('Admin sign-in required.');
  const filter=previous?'?'+new URLSearchParams({target:'eq.'+target,revision:'eq.'+previous.revision}):'';
  const rows=await request('/rest/v1/atlas_sources'+filter,!previous?'POST':values?'PATCH':'DELETE',
    !previous?{target,...values}:values?{...values,revision:previous.revision+1}:null);
  if(rows.length!==1)throw Error('Source changed elsewhere. Refresh before saving.');
  return rows[0];
 }
 async function saveAccess(revision,entrances){
  if(!admin||!Number.isInteger(revision))throw Error('Admin sign-in required.');
  const [row]=await request('/rest/v1/atlas_access?id=eq.1&revision=eq.'+revision,'PATCH',{revision:revision+1,entrances});
  if(!row)throw Error('Someone changed the entrance list. Reload before saving.');
  return row;
 }
 return {ready,list,controls,saveSource,saveAccess,get authorised(){return admin}};
})();
