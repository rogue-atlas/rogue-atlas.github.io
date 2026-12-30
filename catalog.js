// Shared, versioned PvP loadouts. URLs contain only data, never HTML.
const pvp=(()=>{
 const slots=['Weapon','Helmet','Chest','Gauntlets','Leggings','Shield','Trinket'];
 const elements=['Fire','Cold','Electric','Acid','Poison','Disease','Holy','Dark'];
 const keys=['Precision','Brutality','Relentless','Venomous','Infectious','Hemorrhaging','Vampiric','Regeneration','Vitality','Antivenom','Immunity','Fortification','Elemental Offense','Elemental Defense',...elements.map(x=>x+' Resistance')];
 const rarities=['Common','Rare','Epic','Mythical','Ascendant'],caps=[0,10,15,25,30];
 const races={'No race':[0,0,0,''],Human:[5,0,5,'Desperation'],Tundrian:[10,0,0,'Frozen Heart'],Brimlock:[0,0,5,'Demon Blood'],Komodan:[0,0,5,'Magic Shield'],Elf:[0,10,0,'Parry'],Orc:[0,0,10,'Hazmat'],Gnoll:[0,0,5,'Rejuvenation'],'Dark Elf':[0,5,0,'Alchemist']};
 const items=new Map();
 for(const item of buildData.items){
  const [id,name,type,lv,req,family,innate]=item,slot=type==='Cosmetic'?'Trinket':type;
  const code=(slot==='Weapon'?'w':'a')+id,meta=pvpData.items[code],stats=buildData.stats[code];
  if(meta&&stats&&slots.includes(slot))items.set(code,{code,item,name,slot,req,family,innate,stats,meta});
 }
 const blank=()=>({name:'',description:'',race:'Komodan',level:100,skill:110,str:5,dex:5,con:5,gear:slots.map(()=>null)});
 const number=(x,min,max)=>Math.min(max,Math.max(min,Math.trunc(Number(x)||0)));
 function normalize(i,x){
  const a=items.get(x?.code);
  if(!a||a.slot!==slots[i])return null;
  const rarity=number(x.rarity,a.meta[0],a.meta[1]),mastery=number(x.mastery,0,10);
  let left=caps[rarity];
  const stats=['str','dex','con'].map(k=>{const v=number(x[k],0,left);left-=v;return v});
  return {code:a.code,rarity,perk:rarity>=2&&pvpData.perks.includes(x.perk)?x.perk:'',tier:number(x.tier??2,1,3),
   mastery,key:mastery>=5&&keys.includes(x.key)?x.key:'',str:stats[0],dex:stats[1],con:stats[2]};
 }
 function encode(b){return '#pvp1='+encodeURIComponent(JSON.stringify(b))}
 function decode(hash){
  if(!hash.startsWith('#pvp1=')||hash.length>18000)return null;
  try{
   const b=JSON.parse(decodeURIComponent(hash.slice(6)));
   if(!Array.isArray(b.gear)||b.gear.length!==7)return null;
   const out=blank();
   out.name=typeof b.name==='string'?b.name.slice(0,64):'';
   out.description=typeof b.description==='string'?b.description.slice(0,1000):'';
   out.race=typeof b.race==='string'&&Object.hasOwn(races,b.race)?b.race:'No race';
   for(const k of ['level','skill','str','dex','con'])out[k]=number(b[k],k==='level'?1:k==='skill'?0:5,k==='skill'?110:200);
   out.gear=b.gear.map((x,i)=>normalize(i,x));
   return out;
  }catch{return null}
 }
 function targets(b){
  return b.gear.filter(Boolean).map(x=>{
   const {slot,item,name}=items.get(x.code);
   return {slot,item,name,extra:x.perk,tier:x.tier,rarity:rarities[x.rarity]};
  });
 }
 return {slots,elements,keys,rarities,caps,races,items,blank,normalize,number,encode,decode,targets};
})();
