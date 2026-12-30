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
  if(method==='PATCH'||path.startsWith('/rest/')&&method==='POST')headers.Prefer='return=representation';
  const response=await fetch(cfg.url+path,{method,headers,cache:'no-store',credentials:'omit',redirect:'error',
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
  if(!response.ok){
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
 function draw(){
  const bar=document.getElementById('adminBar');
  bar.innerHTML=admin?'<span>Admin</span> <button id="endSession">Sign out</button>':
   '<button id="signIn">Admin sign in</button>';
  if(admin){
   document.getElementById('endSession').onclick=async()=>{
    const access=session.access;
    clear();
    try{await request('/auth/v1/logout?scope=local','POST',null,access)}catch{}
    if(document.getElementById('library'))location.reload();else draw();
   };
  }else document.getElementById('signIn').onclick=()=>document.getElementById('adminAuth').showModal();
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
  document.querySelector('main').insertAdjacentHTML('afterbegin',
   '<div id="adminBar"></div><dialog id="adminAuth"><form><h2>Admin sign in</h2><label>Email<input autocomplete="username" required type="email"></label><label>Password<input autocomplete="current-password" required type="password"></label><p role="alert"></p><button class="gold">Sign in</button> <button type="button">Cancel</button></form></dialog>');
  const dialog=document.getElementById('adminAuth'),form=dialog.querySelector('form');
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
  const rows=await request('/rest/v1/atlas_builds?select=slug,build,summary,published&order=created_at.asc,slug.asc');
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
  container.append(btn);
 }
 const ready=init();
 return {ready,list,controls};
})();
