const atlasAccess=(()=>{
 const {links,walk,areas}=terrain;
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<8192&&p[1]>=0&&p[1]<4096;
 async function read(){
  const response=await fetch(atlasConfig.url+'/rest/v1/atlas_access?id=eq.1&select=revision,entrances',{headers:{apikey:atlasConfig.key},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('Access data unavailable');
  const [row]=await response.json();
  if(!row||!Number.isInteger(row.revision)||!Array.isArray(row.entrances)||!row.entrances.every(e=>
    validPoint(e.a)&&validPoint(e.b)&&e.b[0]>=4096&&e.paths&&typeof e.name==='string'&&
    ['Ladder','Cave','Portal'].includes(e.type)&&['both','in','out'].includes(e.direction)&&areas.some(a=>a.title===e.area)))throw Error('Invalid access data');
  return row;
 }
 function network(entries=[],allowRestricted=false){
 const graph=new Map(),cache=new Map(),trips=new Map();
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

 const active=entries.filter(e=>allowRestricted||!e.requirement);
 const pins=new Set([...Object.keys(walk),...active.flatMap(e=>[String(e.a),String(e.b)])]);
 for(const {a,b,name,type,direction,note,requirement,paths} of active){
  for(const p of [a,b]){
   for(const [key,d] of Object.entries(paths[p]||{})){
    if(!pins.has(key)||!Number.isInteger(d)||d<0)continue;
    edge(String(p),key,d);edge(key,String(p),d);
   }
  }
  const connect=(a,b)=>edge(String(a),String(b),0,{a,b,type,name:escape(name),detail:escape([requirement,note].filter(Boolean).join(' · '))});
  if(direction!=='out')connect(a,b);
  if(direction!=='in')connect(b,a);
 }
 const defaults={speed:4,hop:8};
 const status=pt=>({in:!!trip([3608,3352],pt,defaults),out:!!trip(pt,[3608,3352],defaults)});
 return {trip,status};
 }
 return {read,network,validPoint};
})();
