const escapeText=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const root=document.getElementById('library');
async function showLibrary(){
 await atlasAdmin.ready;
 const collection=await atlasAdmin.list();
const slug=new URLSearchParams(location.search).get('build');
const entry=collection.find(e=>e.slug===slug);
function heading(b){
 const weapon=pvp.items.get(b.gear[0]?.code);
 return '<div class="kicker">'+b.race+' &nbsp; · &nbsp; Level '+b.level+' &nbsp; · &nbsp; '+(weapon?weapon.name+' &nbsp; · &nbsp; '+(weapon.stats[11]||'Physical'):'No weapon')+'</div>';
}
if(!entry){
 root.innerHTML='<div class="kicker">Rogue Atlas &nbsp; / &nbsp; Curated PvP builds</div><div class="title"><h1>Public builds</h1><a class="gold" href="builds.html">Create a build</a></div>'+
 (slug?'<p>Build unavailable. Browse the collection below.</p>':'')+
 (!collection.length?'<p>No public builds are available yet.</p>':'')+
 collection.map(({slug,summary,published,build:b})=>'<a class="feature" href="library.html?build='+slug+'"><div>'+(published===false?'<b class="warn">Hidden · Admin only</b>':'')+heading(b)+'<h2>'+escapeText(b.name)+'</h2><p>'+escapeText(summary)+'</p><small>STR '+b.str+' &nbsp; · &nbsp; DEX '+b.dex+' &nbsp; · &nbsp; CON '+b.con+'</small></div><span>View build →</span></a>').join('')+
 '<p>These builds are curated by Rogue Atlas. Builds you save in the <a class="browse" href="builds.html">creator</a> stay in your browser.</p>';
}else{
 const b=entry.build;
 document.title=b.name+' · PvP builds · Rogue Atlas';
 root.innerHTML='<a class="browse" href="library.html">← Public builds</a><div class="title"><h1></h1><a class="gold" id="edit">Edit a copy</a></div>'+
 '<div class="layout"><div><section class="intro">'+heading(b)+'<p id="summary"></p><div class="trained">Base stats &nbsp; · &nbsp; STR '+b.str+' &nbsp; DEX '+b.dex+' &nbsp; CON '+b.con+' &nbsp; Trained skill '+b.skill+'</div></section>'+
 '<section><h2>Equipment</h2>'+b.gear.filter(Boolean).map(x=>{
  const item=pvp.items.get(x.code);
  return '<article class="piece"><small>'+item.slot+' · '+pvp.rarities[x.rarity]+'</small><h3>'+item.name+'</h3>'+
  '<p class="mint">'+[item.innate?'Innate '+item.innate:'',x.perk?'Applied '+x.perk+' (Tier '+x.tier+')':''].filter(Boolean).join(' · ')+'</p>'+
  '<p>Mastery '+x.mastery+(x.key?' · '+x.key:'')+'</p><small>+'+x.str+' STR &nbsp; +'+x.dex+' DEX &nbsp; +'+x.con+' CON</small></article>';
 }).join('')+'</section></div>'+
 '<aside><section><h2>Character stats</h2><div id="stats"></div><div class="actions"><select id="priority" aria-label="Route priority"><option value="xp">XP first</option><option value="gear">Gear first</option></select><a class="gold" id="plan">Plan route →</a></div><p>Find equipment and perk tatters. Rarity rolls and mastery are shown for reference.</p></section></aside></div>';
 root.querySelector('h1').textContent=b.name;
 document.getElementById('summary').textContent=b.description;
 renderStats(document.getElementById('stats'),calculate(b));
 if(entry.published===false)root.querySelector('h1').append(' · Hidden');
 atlasAdmin.controls(entry,root.querySelector('.title'));
 document.getElementById('edit').href='builds.html'+pvp.encode(b);
 const priority=document.getElementById('priority');
 priority.onchange=()=>document.getElementById('plan').href='index.html?priority='+priority.value+pvp.encode(b);
 priority.onchange();
}
}
showLibrary().catch(()=>{root.textContent='The build library could not be loaded. Please try again.'});
