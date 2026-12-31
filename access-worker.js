// Compute shortest eight-way walking distances once when an admin saves a crossing.
const W=4098,N=W*W,grids=[];
async function grid(floor){
 if(grids[floor])return grids[floor];
 const response=await fetch(floor?'below.mask':'surface.mask');
 if(!response.ok)throw Error('Could not load walkable tiles. Please retry.');
 const bits=new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 if(bits.length!==4096*512)throw Error('Unexpected terrain size.');
 const cells=new Uint8Array(N);
 for(let i=0;i<bits.length;i++)if(bits[i]){
  const start=(1+(i>>9))*W+1+(i%512)*8;
  for(let b=0;b<8;b++)cells[start+b]=(bits[i]>>b)&1;
 }
 grids[floor]=cells;return cells;
}
const idx=([x,y])=>(y+1)*W+(x%4096)+1;
const offsets=[-1,1,-W,W,-W-1,-W+1,W-1,W+1];
function distances(mask,start,targets){
 const d=new Int32Array(N),queue=new Int32Array(8000000);
 d[start]=1;queue[0]=start;let end=1;
 for(let j=0;j<end;j++){
  const i=queue[j];
  for(let k=0;k<8;k++){
   const a=i+offsets[k];
   if(!mask[a]||d[a]||k>=4&&(!mask[i+offsets[k%2]]||!mask[i+offsets[k<6?2:3]]))continue;
   d[a]=d[i]+1;queue[end++]=a;
  }
 }
 return Object.fromEntries(targets.filter(([,p])=>d[idx(p)]).map(([key,p])=>[key,d[idx(p)]-1]));
}
onmessage=async({data:{a,b,points,pin}})=>{
 try{
  const paths={};
  for(const p of [b,a]){
   const floor=+(p[0]>=4096),mask=await grid(floor);
   if(!mask[idx(p)]){
    const options=[];
    for(let r=1;r<=3&&!options.length;r++)for(let x=p[0]-r;x<=p[0]+r;x++)for(let y=p[1]-r;y<=p[1]+r;y++)
     if(x>=floor*4096&&x<(floor+1)*4096&&mask[idx([x,y])])options.push(x+', '+y);
    throw Error('Tile '+p.join(', ')+' is blocked.'+(options.length?' Check a nearby walkable tile such as '+options[0]+'.':''));
   }
   paths[p]=distances(mask,idx(p),points.filter(([,pt])=>+(pt[0]>=4096)===floor));
   if(p===b&&paths[p][pin]===undefined)throw Error('That underground tile does not connect to the selected area. Check the arrival coordinates.');
  }
  postMessage({paths});
 }catch(e){postMessage({error:e.message})}
};
