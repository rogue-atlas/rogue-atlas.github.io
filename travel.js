// The terrain matrix contains shortest walkable tile counts within each floor.
// Reprice transit links whenever the player changes walking speed or transition time.
const travelPlan=(()=>{
 const {links,walk,snap,camps,extra}=terrain;
 Object.assign(mons,extra);
 const graph=new Map(),cache=new Map(),trips=new Map(),ids=new Set();
 const edge=(a,b,tiles,step)=>{
  if(!graph.has(a))graph.set(a,[]);
  graph.get(a).push({to:b,tiles,step});
 };
 for(const [a,row] of Object.entries(walk)){
  if(!graph.has(a))graph.set(a,[]);
  for(const [b,d] of Object.entries(row)){edge(a,b,d);edge(b,a,d)}
 }
 for(const [name,a,b,one,type] of links){
  if(!walk[a]||!walk[b])continue;
  edge(String(a),String(b),0,{name,a,b,type});
  if(!one)edge(String(b),String(a),0,{name,a:b,b:a,type});
 }
 let last='';
 function trip(from,to,cfg){
  const stamp=cfg.speed+'|'+cfg.hop;
  if(stamp!==last){last=stamp;cache.clear();trips.clear()}
  const a=String(from),b=String(to),key=a+'>'+b;
  if(!graph.has(a)||!graph.has(b))return null;
  if(trips.has(key))return trips.get(key);
  if(!cache.has(a)){
   const best=new Map([[a,{cost:0,tiles:0,steps:[]}]]),pending=new Set([a]);
   while(pending.size){
    let k,cost=Infinity;
    for(const n of pending)if(best.get(n).cost<cost){k=n;cost=best.get(n).cost}
    pending.delete(k);
    const prev=best.get(k);
    for(const {to,tiles,step} of graph.get(k)){
     const next=cost+tiles+(step?cfg.hop*cfg.speed:0);
     if(next>=(best.get(to)?.cost??Infinity))continue;
     best.set(to,{cost:next,tiles:prev.tiles+tiles,steps:step?[...prev.steps,step]:prev.steps});
     pending.add(to);
    }
   }
   cache.set(a,best);
  }
  const path=cache.get(a).get(b);
  if(!path)return null;
  const result={tiles:path.tiles,steps:path.steps,portals:path.steps.length,seconds:path.cost/cfg.speed};
  trips.set(key,result);
  return result;
 }
 const defaults={speed:4,hop:8};
 const direct=p=>trip(hubs[0],p,defaults);
 for(const [pt,mix] of camps){
  const access=direct(pt);
  if(!access||!trip(pt,hubs[0],defaults))continue;
  const id='cave'+pt.join('_');
  const name=access.steps.find(s=>s.a[0]<4096&&s.b[0]>=4096)?.name||'Underground';
  const focus=mix.slice().sort((a,b)=>mons[b].lv-mons[a].lv).slice(0,2).join(' & ');
  ids.add(id);
  starts[id]=[pt,'Underground · '+focus,1,'Via '+name];
  groups[pt]=mix;
  const high=Math.max(...mix.map(n=>mons[n].lv));
  if(high<=35){
   tenCamps[id]=[pt,starts[id][1],'Via '+name];
   nearest[id]={...(name==='NE NK'?nearest.northFire||nearest.earlyPirate:nearest.ethera)};
  }
 }
 const cave=n=>ids.has(n);
 function candidates(level,gear){
  return [...ids].filter(id=>{
   const mix=pack(id),high=Math.max(...mix.map(n=>mons[n].lv));
   // Keep bosses behind the existing destination readiness checks.
   if(high>100)return false;
   if(level===10)return high<=35;
   if(level===5)return high<=30;
   if(level<5)return false;
   return high>=level+5&&high<=level+(gear?35:25);
  });
 }
 function leg(n,i){
  const prev=i?(picks[i-1]||rows[i-1][0]):null;
  return trip(prev?point(prev):hubs[0],point(n),openingPlan.settings);
 }
 function directions(path,pt,compact=false){
  if(!path)return '<small class="warn">No verified walking route to this pin. Travel time is estimated.</small>';
  const stop=snap[pt]||pt;
  const seconds=Math.ceil(path.seconds);
  const summary=path.tiles.toLocaleString('en-GB')+' tiles · '+(seconds>=60?Math.floor(seconds/60)+'m ':'')+seconds%60+'s';
  const steps=path.steps.map(({name,a,b,type})=>'<div><b>'+type+' · '+name+'</b> '+map(a,'')+' → '+map(b,'')+'</div>').join('');
  const via=path.steps.find(s=>s.a[0]<4096&&s.b[0]>=4096);
  const label=via?'Enter via '+via.name+' · '+via.a.join(', '):path.steps.some(s=>s.a[0]>=4096&&s.b[0]<4096)?'Exit via '+path.steps.find(s=>s.a[0]>=4096&&s.b[0]<4096).name:pt[0]>=4096?'Continue underground':'Travel';
  const body=steps+'<div>Walk to '+map(stop,'')+(snap[pt]?' · walkable tile in the camp':'')+'</div>';
  return '<details class="directions"'+(!compact&&via?' open':'')+'><summary>'+label+' · '+summary+'</summary><div class="pad">'+body+'</div></details>';
 }
 function show(n,i,compact=false){
  const path=leg(n,i);
  if(compact&&point(n)[0]<4096&&!path?.steps.some(s=>s.b[0]>=4096||s.a[0]>=4096))return '';
  if(!path&&point(n)[0]>=4096){
   const fallback=trip(hubs[0],point(n),openingPlan.settings);
   if(fallback)return '<div class="directions"><small class="warn">No verified path from the previous camp. Directions from Jeel</small>'+directions(fallback,point(n),compact)+'</div>';
  }
  return directions(path,point(n),compact);
 }
 function overview(){
  const root=$('caveOptions');
  const index=Number(root.querySelector('select')?.value??2);
  const available=rows.map((r,i)=>r.some(n=>point(n)[0]>=4096)?i:-1).filter(i=>i>=0);
  root.hidden=!available.length;
  const i=available.includes(index)?index:available[0];
  if(i===undefined)return;
  root.innerHTML='<label>Level range<select aria-label="Underground level range">'+available.map(j=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+levels[j]+'–'+stageLast(j)+'</option>').join('')+'</select></label>'+
   '<p>Ranks include surface camps. Travel starts at '+camp(picks[i-1]||rows[i-1][0])+'. Expand the directions for every crossing.</p>'+
   rows[i].map((n,j)=>{
    if(point(n)[0]<4096)return '';
    const current=n===(picks[i]||rows[i][0]);
    const targets=huntPlan.camps(i)?.find(t=>t.n===n)?.loot.slice(0,3).map(x=>x.name)??info(n,i).items.slice(0,3);
    return '<div class="alt"><div class="row"><b class="gold">#'+(j+1)+' · '+camp(n)+'</b> '+map(point(n),'')+
      (current?'<span class="mint end">Selected</span>':'<button class="mini end" data-choice="'+n+'">Use camp</button>')+
      '</div><small>'+pack(n).map(k=>k+' '+mons[k].lv).join(' · ')+'</small>'+show(n,i,true)+(targets.length?'<p>'+targets.join(' · ')+'</p>':'')+'</div>';
   }).join('');
  root.querySelector('select').onchange=overview;
  root.onclick=e=>{
   const n=e.target.dataset.choice;
   if(!n)return;
   const btn=Array.from($('s'+i).querySelectorAll('[data-pick]')).find(b=>b.dataset.pick===n);
   if(btn){btn.click();$('s'+i).scrollIntoView({block:'nearest'})}
  };
 }
 return {overview,trip,cave,candidates,leg,directions,show,ids};
})();
