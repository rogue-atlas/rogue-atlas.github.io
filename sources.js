const dropSources=(()=>{
const materials={
 'Blue Dragon Scale':['Sparkscale','Blue Dragon'],'Red Dragon Scale':['Red Dragon'],
 'Black Dragon Scale':['Blightscale','Black Dragon'],'Green Dragon Scale':['Green Dragon'],
 'Ice Crystal':['Ice Dragon','Ice Devil','Greater Yeti','Frost Giant','Risen Frost','Ice Golem','Frost Troll','Snow Terror']
};
 const named={...specialSources,...runeSources,
  'Mystic Robe':['Dark Monk'],'Rune Sword':['Rune Warrior','Balron','Demon Lord'],
  'Vengeance Hammer':['Banished Knight','Banished Warden'],
  'Banished Gauntlets':['Banished Spirit'],'Banished Shield':['Banished Spirit','Banished Soldier'],
  'Banished Platemail':['Banished Knight'],'Banished Helmet':['Banished Knight'],'Banished Leggings':['Banished Soldier']
 };
 const saved=new Map();
 const mapped=new Set(Object.keys(buildData.spots).flatMap(s=>s.split('|')));
 function perkDrops(name){
  return Object.entries(buildData.monsters).filter(([,v])=>v.slice(1).some(p=>p&&p.toLowerCase()===name.toLowerCase())).map(([n])=>n);
 }
 async function read(){
  const response=await fetch(atlasConfig.url+'/rest/v1/atlas_sources?select=target,monsters,note,revision',
   {headers:{apikey:atlasConfig.key},cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('Unable to load saved sources.');
  const rows=await response.json();
  saved.clear();
  for(const row of rows)saved.set(row.target,row);
 }
 return {named,materials,saved,mapped,perkDrops,read};
})();
