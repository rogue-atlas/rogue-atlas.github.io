// Run from the site root with the map's grids, encounters, portals, caves and Codex monsters.json in the input folder.
const fs=require('fs'),{chromium}=require('playwright');
const path=require('path'),dir=process.argv[2];
const read=f=>fs.readFileSync(path.join(dir,f)),json=f=>JSON.parse(read(f+'.json'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const p=await browser.newPage();
 await p.route('**/terrain.js*',r=>r.fulfill({contentType:'text/javascript',body:'const terrain={links:[],walk:{},snap:{},camps:[],extra:{}};'}));
 await p.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
 const {points,mons,perks}=await p.evaluate(()=>({points:[...Object.keys(groups).map(k=>k.split(',').map(Number)),...hubs,...Object.values(buildData.spots)],mons,perks:buildData.monsters}));
 await browser.close();
 const areas=require('./access-pins.json');
 const links=[];
 for(const file of ['caves','portals'])for(const {name,entry:a,exit:b,dir} of json(file)){
  if(/Silvest|Guild Quest|Arena|Battlegrounds|Jail/.test(name))continue;
  links.push([name.replace(' <-> ',' – ').replace(' -> ',' → '),[a.x,a.y],[b.x,b.y],dir==='one'?1:0,file==='caves'?'Ladder':'Portal']);
 }
 const entries=links.flatMap(l=>l.slice(1,3)),walk={},snap={},camps=[],extra={};
 const mobs=json('monsters'),types={},elements={};
 for(const {name,fields:f} of mobs)if(mons[name]&&mons[name].hp===f.health){
  types[f.type]=mons[name].type;elements[f.elemental_attack]=mons[name].atk;
 }
 const jsonMap=json('encounters'),mixes=Object.entries(jsonMap).filter(([k])=>+k.split(',')[0]>=256);
 for(const n of new Set(mixes.flatMap(x=>x[1]))){
  if(mons[n])continue;
  const f=mobs.find(x=>x.name===n&&x.fields.level===perks[n]?.[0])?.fields;
  if(!f||!types[f.type]||!elements[f.elemental_attack]||!f.health||!f.attack_speed){console.log('Unknown',n,f?.type,f?.elemental_attack);continue}
  extra[n]={lv:f.level,hp:f.health,atk:elements[f.elemental_attack],type:types[f.type],perks:perks[n].slice(1).filter(x=>x&&x!=='None'),raw:500*(f.min_damage+f.max_damage)/f.attack_speed,pts:[]};
 }
 for(const underground of [true,false]){
  const bin=read(underground?'underground.bin':'overworld.bin'),W=4098,N=W*W,off=underground?4096:0;
  if(bin.readUInt32LE(0)!==0x314e5250||bin.readUInt32LE(4)!==4096||bin.readUInt32LE(8)!==4096)throw Error('Unexpected grid');
  const mask=new Uint8Array(N),edges=new Uint8Array(N),q=new Int32Array(N),dist=new Int32Array(N);
  const id=(x,y)=>(y+1)*W+x-off+1,xy=i=>[i%W+off-1,Math.floor(i/W)-1];
  for(let y=0;y<4096;y++)for(let r=bin.readUInt32LE(16+4*y);r<bin.readUInt32LE(20+4*y);r++){
   const pos=16+4097*4+8*r;
   mask.fill(1,id(off+bin.readUInt16LE(pos),y),id(off+bin.readUInt16LE(pos+2),y));
  }
  for(let i=W;i<N-W;i++)if(mask[i]){
   const a=mask[i-1],b=mask[i+1],c=mask[i-W],d=mask[i+W];
   edges[i]=a+2*b+4*c+8*d+16*a*c*mask[i-W-1]+32*b*c*mask[i-W+1]+64*a*d*mask[i+W-1]+128*b*d*mask[i+W+1];
  }
  // Compact walkability bitset for the admin-only entrance validator.
  const bits=Buffer.alloc(4096*512);
  for(let y=0;y<4096;y++)for(let x=0;x<4096;x++)if(edges[id(x+off,y)])bits[y*512+(x>>3)]|=1<<(x&7);
  fs.writeFileSync(underground?'below.mask':'surface.mask',require('zlib').gzipSync(bits,{level:9}));
  function bfs(start){
   dist.fill(-1);dist[start]=0;q[0]=start;
   let tail=1;
   for(let j=0;j<tail;j++){
    const i=q[j],e=edges[i],v=dist[i]+1;
    if((e&1)&&dist[i-1]<0){dist[i-1]=v;q[tail++]=i-1}
    if((e&2)&&dist[i+1]<0){dist[i+1]=v;q[tail++]=i+1}
    if((e&4)&&dist[i-W]<0){dist[i-W]=v;q[tail++]=i-W}
    if((e&8)&&dist[i+W]<0){dist[i+W]=v;q[tail++]=i+W}
    if((e&16)&&dist[i-W-1]<0){dist[i-W-1]=v;q[tail++]=i-W-1}
    if((e&32)&&dist[i-W+1]<0){dist[i-W+1]=v;q[tail++]=i-W+1}
    if((e&64)&&dist[i+W-1]<0){dist[i+W-1]=v;q[tail++]=i+W-1}
    if((e&128)&&dist[i+W+1]<0){dist[i+W+1]=v;q[tail++]=i+W+1}
   }
  }
  function nearest([x,y],radius,chunk=false){
   let best=Infinity,k;
   for(let a=-radius;a<=radius-(chunk?1:0);a++)for(let b=-radius;b<=radius-(chunk?1:0);b++){
    const i=id(x+a,y+b);
    if(a*a+b*b<best&&edges[i]){best=a*a+b*b;k=i}
   }
   return k;
  }
  const nodes=new Map(),floor=p=>(p[0]>=4096)===underground;
  function add(p,transport){
   if(nodes.has(String(p)))return;
   const i=nearest(p,transport?2:8,!transport);
   if(i===undefined){console.log('No access',p);return}
   nodes.set(String(p),i);if(String(xy(i))!==String(p))snap[p]=xy(i);
  }
  entries.filter(floor).forEach(p=>add(p,true));
  if(underground){
   const choices=new Map(),pins=mixes.map(([k,group])=>{
    const pt=k.split(',').map(v=>v*16+8);
    return {pt,group,i:nearest(pt,8,true)};
   });
   const reached=new Set();
   for(const [key,i] of nodes){
    bfs(i);
    for(const pin of pins){
     const {pt,group,i}=pin;
     if(i===undefined||dist[i]<0)continue;
     reached.add(String(pt));
     const name=group.slice().sort().join('|');
     if(group.some(n=>!mons[n]&&!extra[n]))continue;
     const prev=choices.get(name);
     if(!prev||prev.steps>dist[i])choices.set(name,{pt,group,steps:dist[i],key});
    }
   }
   console.log('Reached',reached.size,'of',pins.length,'mixes',choices.size);
   for(const {pt,group,key} of choices.values()){
    camps.push([pt,group,key]);add(pt,false);
   }
  }
  if(underground)for(const area of areas){
   area.mixes=area.mixes.map(pt=>{
    const group=jsonMap[pt.map(x=>x>>4).join(',')];
    if(!edges[id(...pt)]||!group||group.some(n=>!mons[n]&&!extra[n]))throw Error('Review access pin '+pt);
    add(pt,false);
    return [pt,group];
   });
  }
  points.filter(floor).forEach(p=>add(p,false));
  const list=[...nodes];
  for(let j=0;j<list.length;j++){
   const [name,i]=list[j];bfs(i);
   const row=walk[name]={};
   for(let k=j+1;k<list.length;k++)if(dist[list[k][1]]>=0)row[list[k][0]]=dist[list[k][1]];
  }
 }
 fs.writeFileSync('terrain.js','const terrain='+JSON.stringify({links,walk,snap,camps,extra,areas})+';\n');
})().catch(e=>{console.error(e);process.exit(1)});
