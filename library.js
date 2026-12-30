// Public entries are reviewed and committed here. Browser saves remain private.
const collection=[{
 slug:'venombleeder',
 summary:'Twinfang combines poison and bleed with an overshield from Toxic Shell.',
 build:{
  name:'VenomBleeder',race:'Komodan',level:100,skill:110,str:100,dex:93,con:30,
  description:'Twinfang deals poison damage, and Toxic Shell turns that damage into an overshield. Lethal Toxins boosts poison damage and the chance to inflict poison.\n\nKeep 100 trained Strength to unlock bleed. Three copies of Garrote and the Hemorrhaging keystone increase bleed chance, giving you a second source of damage against opponents who resist poison. Reducing your poison damage also reduces the shield you generate.',
  gear:[
   ['w842','Lethal Toxins','Hemorrhaging'],
   ['a238','Toxic Shell','Precision'],
   ['a41','Garrote','Venomous'],
   ['a828','Toxic Shell','Elemental Offense'],
   ['a625','Toxic Shell','Brutality'],
   ['a447','Lethal Toxins','Relentless'],
   ['a1033','','Elemental Defense']
  ].map(([code,perk,key])=>({code,rarity:2,perk,tier:2,mastery:5,key,str:5,dex:5,con:5}))
 }
}];
const root=document.getElementById('library');
const slug=new URLSearchParams(location.search).get('build');
const entry=collection.find(e=>e.slug===slug);
function heading(b){
 const weapon=pvp.items.get(b.gear[0].code);
 return '<div class="kicker">'+b.race+' &nbsp; · &nbsp; Level '+b.level+' &nbsp; · &nbsp; '+weapon.name+' &nbsp; · &nbsp; '+weapon.stats[11]+'</div>';
}
if(!entry){
 root.innerHTML='<div class="kicker">Rogue Atlas &nbsp; / &nbsp; Curated PvP builds</div><div class="title"><h1>Public builds</h1><a class="gold" href="builds.html">Create a build</a></div>'+
 (slug?'<p>Build unavailable. Browse the collection below.</p>':'')+
 collection.map(({slug,summary,build:b})=>'<a class="feature" href="library.html?build='+slug+'"><div>'+heading(b)+'<h2>'+b.name+'</h2><p>'+summary+'</p><small>STR '+b.str+' &nbsp; · &nbsp; DEX '+b.dex+' &nbsp; · &nbsp; CON '+b.con+'</small></div><span>View build →</span></a>').join('')+
 '<p>These builds are curated by Rogue Atlas. Builds you save in the <a class="browse" href="builds.html">creator</a> stay in your browser.</p>';
}else{
 const b=entry.build;
 document.title=b.name+' · PvP builds · Rogue Atlas';
 root.innerHTML='<a class="browse" href="library.html">← Public builds</a><div class="title"><h1></h1><a class="gold" id="edit">Edit a copy</a></div>'+
 '<div class="layout"><div><section class="intro">'+heading(b)+'<p id="summary"></p><div class="trained">Base stats &nbsp; · &nbsp; STR '+b.str+' &nbsp; DEX '+b.dex+' &nbsp; CON '+b.con+' &nbsp; Trained skill '+b.skill+'</div></section>'+
 '<section><h2>Equipment</h2>'+b.gear.map(x=>{
  const item=pvp.items.get(x.code);
  return '<article class="piece"><small>'+item.slot+' · '+pvp.rarities[x.rarity]+'</small><h3>'+item.name+'</h3>'+
  '<p class="mint">'+[item.innate?'Innate '+item.innate:'',x.perk?'Applied '+x.perk+' (Tier '+x.tier+')':''].filter(Boolean).join(' · ')+'</p>'+
  '<p>Mastery '+x.mastery+' · '+x.key+'</p><small>+'+x.str+' STR &nbsp; +'+x.dex+' DEX &nbsp; +'+x.con+' CON</small></article>';
 }).join('')+'</section></div>'+
 '<aside><section><h2>Character stats</h2><div id="stats"></div><div class="actions"><select id="priority" aria-label="Route priority"><option value="xp">XP first</option><option value="gear">Gear first</option></select><a class="gold" id="plan">Plan route →</a></div><p>Find equipment and perk tatters. Rarity rolls and mastery are shown for reference.</p></section></aside></div>';
 root.querySelector('h1').textContent=b.name;
 document.getElementById('summary').textContent=b.description;
 renderStats(document.getElementById('stats'),calculate(b));
 document.getElementById('edit').href='builds.html'+pvp.encode(b);
 const priority=document.getElementById('priority');
 priority.onchange=()=>document.getElementById('plan').href='index.html?priority='+priority.value+pvp.encode(b);
 priority.onchange();
}
