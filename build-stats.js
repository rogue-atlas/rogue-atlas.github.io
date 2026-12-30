function calculate(b){
 const race=pvp.races[b.race],warnings=[],perks=new Map(),keys=new Set(),handled=new Set();
 function add(name,tier){
  if(!name)return;
  const copies=perks.get(name)||[];
  copies.push(tier);copies.sort((a,b)=>b-a);perks.set(name,copies);
  if(copies.length===4)warnings.push(name+' only applies three times.');
 }
 function bonus(name,values){
  handled.add(name);
  return (perks.get(name)||[]).slice(0,3).reduce((s,t)=>s+values[t-1],0);
 }
 const raceTier=b.level>=100?3:b.level>=71?2:1;
 add(race[3],raceTier);
 let str=b.str+race[0],dex=b.dex+race[1],con=b.con+race[2],ac=0,hit=0,weight=0,dps=0,element='';
 const resist=pvp.elements.map(()=>0);
 b.gear.forEach((x,i)=>{
  if(!x)return;
  const a=pvp.items.get(x.code),s=a.stats,m=a.meta;
  if(a.req>(i?b.level:b.skill))warnings.push(a.name+' requires '+(i?'level ':'skill ')+a.req+'.');
  const innate=a.innate?.match(/^(.+) \(Tier (\d)\)$/);
  if(innate)add(innate[1],+innate[2]);
  add(x.perk,x.tier);
  if(x.key){
   if(keys.has(x.key))warnings.push(x.key+' only applies once.');
   keys.add(x.key);
  }
  str+=s[9]+x.str;dex+=s[10]+x.dex;con+=m[2]+x.con;
  hit+=m[3];weight+=m[4];ac+=[0,0,2,4,5][x.rarity];
  resist.forEach((_,j)=>resist[j]+=s[j+1]);
  if(i===0){
   dps=s[14]?(s[12]+s[13])*500/s[14]*(1+x.mastery/200):0;
   element=s[11]||'Physical';
   if(x.mastery===10)hit+=5;
  }else ac+=s[0]*(1+x.mastery/100)+(x.mastery===10?3:0);
 });
 const k=name=>Number(keys.has(name));
 const convert={Iceburst:'Cold','Flame Strike':'Fire',Shadowstrike:'Dark',Radiance:'Holy','Lightning Javelin':'Electric',Plague:'Disease',Sulfuric:'Acid',Toxicity:'Poison',Elementalist:'Variable'};
 const overrides=Object.keys(convert).filter(n=>perks.has(n));
 if(dps&&overrides.length)element=overrides.length===1?convert[overrides[0]]:'Variable';
 if(overrides.length>1)warnings.push('Multiple element overrides. Check the effective element in game.');
 const magic=bonus('Magic Shield',[2,3,4]);
 const shields=['Demon Blood','Frozen Heart','Lightning Field','Antacid','Tourniquet','Hazmat','Sanctified Guard','Nether Shield'];
 const res=resist.map((v,i)=>{
  const base=v+magic+bonus(shields[i],[8,10,12])+3*k(pvp.elements[i]+' Resistance');
  return Math.min(60,base+k('Elemental Defense')*Math.min(1,base/10));
 });
 const hp=(20+b.level*15+con*10+str*2+bonus('Vitality',[200,250,300]))*(1+.02*k('Vitality'));
 const regen=Math.floor(con/3)+5*k('Regeneration')+bonus('Rejuvenation',[10,15,20])+Math.floor(b.level/25)*bonus('Rejuvenation',[2,3,4]);
 ac+=2*k('Fortification')+bonus('Impenetrable',[4,5,6])+bonus('Spartan',[5,7,10]);
 hit+=5*k('Relentless')+bonus('Hawkeye',[8,10,12]);
 const crit=b.dex/2.5+5*k('Precision')+bonus('Hawkeye',[3,4,5])+bonus('Overpower',[3,4,5]);
 const critMult=1.35+.1*k('Brutality')+bonus('Overpower',[3,4,5])/100;
 const bleed=b.str>=100?str/10+5*k('Hemorrhaging')+bonus('Garrote',[4,5,6]):0;
 if(b.str<100&&(k('Hemorrhaging')||perks.has('Garrote')))warnings.push('Bleed needs 100 trained Strength.');
 const life=2*k('Vampiric')+bonus('Lifesteal',[6,8,10]);
 const prevent=[5*k('Antivenom')+bonus('Antitoxin',[20,25,30]),5*k('Immunity')+bonus('Immunization',[20,25,30])];
 const melee=1+b.skill/50+str/100+dex/200;
 const damage=bonus('Berserker',[6,8,10])+bonus('Desperation',[2,3,4])+(element==='Disease'?bonus('Epidemic',[3,4,5]):element==='Poison'?bonus('Lethal Toxins',[3,4,5]):0);
 const incoming=bonus('Berserker',[3,4,5]);
 const capacity=150+3*str+bonus('Bolstered Strength',[25,50,75]);
 if(weight>capacity)warnings.push('Equipment exceeds carrying capacity.');
 if(k('Venomous')&&element!=='Poison'&&!perks.has('Envenomation'))warnings.push('Venomous needs a poison source.');
 if(k('Infectious')&&element!=='Disease'&&!perks.has('Lycan'))warnings.push('Infectious needs a disease source.');
 const remaining=10+2*(b.level-1)-(b.str+b.dex+b.con-15);
 return {str,dex,con,hp,regen,ac,hit,dps,melee,output:dps*melee*(1+damage/100),element,crit,critMult,life,bleed,res,prevent,weight,capacity,remaining,raceTier,perks,keys,handled,warnings,incoming};
}
function renderStats(target,s){
 const fmt=n=>Math.round(n*100)/100;
 const grid=entries=>'<div class="stats">'+entries.map(([key,v])=>'<div><small>'+key+'</small><b>'+(typeof v==='number'?fmt(v):v)+'</b></div>').join('')+'</div>';
 target.innerHTML=grid([['Strength',s.str],['Dexterity',s.dex],['Constitution',s.con],['Max HP',s.hp],['Armour',s.ac],['HP / tick',s.regen],['Weapon DPS',s.dps],['Melee',fmt(s.melee)+'×'],['Est. DPS',s.output],['Crit chance',fmt(s.crit)+'%'],['Crit damage',fmt(s.critMult)+'×'],['To hit',s.hit],['PvP leech',s.life+'%'],['Bleed',fmt(s.bleed)+'%'],['Weight',s.weight+'/'+s.capacity]])+
 '<p>'+(s.element||'No weapon')+' · Before crits and target mitigation</p>'+
 '<h3>Resistances</h3><div class="resists">'+s.res.map((v,i)=>'<div><span>'+pvp.elements[i]+'<b>'+fmt(v)+'%</b></span><div class="track"><div style="width:'+v/60*100+'%"></div></div></div>').join('')+'</div>'+
 '<p>Prevention · Poison '+s.prevent[0]+'% · Disease '+s.prevent[1]+'%</p>'+
 (s.incoming?'<p class="warn">Berserker · +'+s.incoming+'% damage taken</p>':'')+
 s.warnings.map(w=>'<p class="warn">'+w+'</p>').join('')+
 (s.keys.size?'<p class="mint">'+[...s.keys].map(k=>({Venomous:'+5% poison if enabled',Infectious:'+5% disease if enabled','Elemental Offense':'Ignore 5% matching resistance'})[k]||k).join(' · ')+'</p>':'')+
 (s.perks.size?'<details><summary>Active perks · '+s.perks.size+'</summary>'+[...s.perks].map(([k,tiers])=>'<p>'+k+' · '+tiers.slice(0,3).join(' / ')+(s.handled.has(k)?'':' · excluded from totals')+'</p>').join('')+'</details>':'');
}
