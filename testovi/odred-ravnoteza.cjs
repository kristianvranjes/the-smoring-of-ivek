const O=require('../The-Smoring-of-Ivek-v29/assets/data/odred-core.js'); const N=+process.argv[2]||60;
function exped(ci,team,lv,smart=true,build={}){ const ch=O.CHAPTERS[ci]; const st=team.map(id=>({id,lv,hp:1,nerv:0})); let gifts=[],km=0,turns=0; let nazar=true,fights=0;
  const map=O.makeMap(); let i=0;
  for(let c=0;c<map.length;c++){ const n=map[c][i]; const t=n.t;
    if('borba elita boss'.includes(t)){ const alive=st.filter(s=>s.hp>0); const B=new O.Battle({team:alive,waves:O.waves(ch,t,c),elv:ch.lv+(t==='boss'?1:0),epow:ch.pow,ehp:ch.hp,gifts,dmg:1+.05*(build.k||0),nazar:nazar&&gifts.includes('nazar')}); fights++; let g=0;
      while(!B.over&&g++<60){ B.startTurn(); if(smart)B.suggest(); else B.alive('h').forEach(h=>{ if(!h.stag){ const T=B.targets(); const q=T[Math.floor(Math.random()*T.length)]; B.order({h:h.id,k:'sk',i:0,u:q.u,s:q.s}); } }); const ev=B.run(); turns++; for(const e of ev)for(const k in e.snap){ const s=e.snap[k]; if(!isFinite(s.hp)||s.hp<0||!isFinite(s.nerv))throw Error('bad snap '+JSON.stringify(e).slice(0,200)); } }
      if(B.over!=='win')return {win:false,at:c,km,turns,t};
      nazar=nazar&&B.nazar!==false; B.heroes.forEach(h=>{ const s=st.find(x=>x.id===h.id); s.hp=h.dead?0:Math.min(1,h.hp/h.max+(gifts.includes('krunica')?.1:0)+.04*(build.a||0)); s.nerv=Math.round(h.nerv/2); }); km+=O.reward(ci,t); if(t!=='boss')gifts.push(O.giftChoices(gifts,1)[0]); }
    else if(t==='blago')gifts.push(O.giftChoices(gifts,1)[0]); else if(t==='kafana')st.forEach(s=>s.hp=s.hp?Math.min(1,s.hp+.4):.4);
    if(n.to)i=n.to[Math.floor(Math.random()*n.to.length)]; }
  return {win:true,km,turns,hp:st.reduce((a,s)=>a+s.hp,0)/4}; }
const base=['ivek','pivek','filip','baba'], strong=['garfield','boksac','doktor','svirac'];
const CS=process.argv[3]==='fajront'?[]:process.argv[3]?process.argv[3].split(',').map(Number):O.CHAPTERS.map((c,i)=>i);
for(const ci of CS){ const ch=O.CHAPTERS[ci]; const row=[]; for(const [nm,tm,lv,sm] of [['base lv',base,ch.lv,true],['base lv-2',base,Math.max(1,ch.lv-2),true],['strong lv',strong,ch.lv,true],['random play',base,ch.lv,false]]){ let w=0,km=0,t=0,hp=0,b=0; for(let k=0;k<N;k++){ const r=exped(ci,tm,lv,sm); w+=r.win; km+=r.km; t+=r.turns; hp+=r.hp||0; if(!r.win&&r.t==='boss')b++; } row.push(`${nm} ${(w/N*100).toFixed(0)}% (boss ${b}) km ${Math.round(km/N)} t ${(t/N).toFixed(0)} hp ${(hp/Math.max(1,w)).toFixed(2)}`); } console.log(ch.id.padEnd(7),row.join(' | ')); }
/* Bez fajronta: koliko bossova padne prije odreda. Nakon svakog suvenir, a kad je zivota malo marenda. */
function fajront(rec,team,lv){ const st=team.map(id=>({id,lv,hp:1,nerv:0})),pool=Object.keys(O.HOME).filter(b=>O.CHAPTERS[O.HOME[b]].lv<=rec); let gifts=[],n=0,turns=0,last='';
  while(n<60){ let id; do id=pool[Math.floor(Math.random()*pool.length)]; while(id===last); last=id; const B=new O.Battle({team:st.filter(s=>s.hp>0),waves:[[id]],gifts,...O.fajront(id,O.fajStart(rec)+n)}); let g=0; while(!B.over&&g++<60){ B.startTurn(); B.suggest(); B.run(); turns++; }
    if(B.over!=='win')break; n++; B.heroes.forEach(h=>{ const s=st.find(x=>x.id===h.id); s.hp=h.dead?0:h.hp/h.max; s.nerv=Math.round(h.nerv/2); });
    if(st.reduce((a,s)=>a+s.hp,0)/4<.7)st.forEach(s=>s.hp=s.hp?Math.min(1,s.hp+.4):.4); else gifts.push(...O.giftChoices(gifts,1)); }
  return {n,turns}; }
if(!process.argv[3]||process.argv[3]==='fajront')for(const rec of [4,7,11,15,20])for(const [nm,tm] of [['base',base],['strong',strong]]){ const r=[]; for(let k=0;k<N;k++)r.push(fajront(rec,tm,Math.min(20,rec+1))); r.sort((a,b)=>a.n-b.n); console.log('fajront do lv',rec,nm,'bossova medijan',r[N>>1].n,'od',r[0].n,'do',r[N-1].n,'poteza',Math.round(r.reduce((a,x)=>a+x.turns,0)/N)); }
for(let k=0;k<3000;k++){ const m=O.makeMap(); const seen=[new Set([0])]; for(let c=0;c<m.length-1;c++){ seen[c+1]=new Set(); m[c].forEach((n,i)=>{ if(!n.to.length)throw Error('dead end'); n.to.forEach(j=>seen[c+1].add(j)); }); if(seen[c+1].size<m[c+1].length)throw Error('unreachable'); } }
console.log('3000 maps ok');
