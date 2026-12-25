/* Bozicni mod: krece od pocetne sobe, neprijatelji su slabiji, ponovni pokusaj ostaje u modu.
   Na kraju bot (bira najsigurniji od 9 smjerova i puca u najblizeg) igra borbene sobe i bossa. */
const ok=(n,c,x='')=>{ console.log(c?'ok  ':'BAD ',n,x); if(!c)errors.push('nije proslo: '+n); };
await ev("document.getElementById('christmasBtn').click()"); await sleep(300);
const info=()=>ev("JSON.stringify({f:floorIdx,t:roomDef(room.c,room.r).t,boss:!!boss,en:enemies.length,state,hp:player.hp,max:player.maxHp,x:!!run37.xmas,ch:CHAR,dmg:stats().dmg})").then(JSON.parse);
let s=await info(); ok('pocetna soba na Katu 16',s.f===15&&s.t==='start'&&!s.boss&&!s.en&&s.state==='playing',JSON.stringify(s)); await shot('bozicni-start.png');
ok('ima put do bossa',await ev("Object.values(curFloor().rooms).filter(r=>r.t==='boss').length===1&&Object.values(curFloor().rooms).filter(r=>r.t==='combat').length>=5"));
await ev("window.__r=0; window.__g=k=>{const p=k.split(',').map(Number); enterRoom(p[0],p[1],'s');}; window.__k=t=>Object.keys(curFloor().rooms).filter(k=>curFloor().rooms[k].t===t)");
ok('najvise 3 neprijatelja, slabiji',await ev("__k('combat').every(k=>{__g(k); return enemies.length<=3&&enemies.every(e=>e.maxHp<60);})"),await ev("enemies.map(e=>e.type+' '+Math.round(e.hp)).join(', ')")); await shot('bozicni-soba.png');
ok('spremanje pamti mod',await ev("(()=>{const r=buildRunSave(); return r.run37.xmas===true&&load37(r.run37).xmas===true;})()"));
await ev("state='gameover'; document.getElementById('retryBtn').click()"); s=await info(); ok('ponovni pokusaj ostaje u modu',s.f===15&&s.t==='start'&&s.x&&s.ch==='bozicni');
/* bot: korak igre bez crtanja */
const bot=JSON.parse(await ev(`(()=>{
  function step(stale){ if(Math.random()<0.15)window.__r=Math.floor(Math.random()*8); /* svakih 0.1 s bira smjer s najmanje opasnosti 0.35 s unaprijed */
    const e=enemies.slice().sort((p,q)=>dist(p.x,p.y,player.x,player.y)-dist(q.x,q.y,player.x,player.y))[0]||boss;
    let best=1e9, bx=0, by=0; const solid=roomProps.filter(p=>p.r>0);
    for(let i=0;i<9;i++){ const dx=i<8?Math.round(Math.cos(i*Math.PI/4)):0, dy=i<8?Math.round(Math.sin(i*Math.PI/4)):0, n=Math.hypot(dx,dy)||1; let c=0;
      for(const s of [30,80]){ const x=player.x+dx/n*s, y=player.y+dy/n*s; const near=(px,py,r,k)=>{ const d=dist(px,py,x,y); if(d<r)c+=k*(r-d)/r; };
        if(x<WALL+22||x>W-WALL-22||y<WALL+22||y>H-WALL-22)c+=5; if(i<8)solid.forEach(p=>{ if(dist(p.x,p.y,x,y)<p.r+18)c+=4; });
        near(W/2,H/2,1,0); c+=dist(W/2,H/2,x,y)/500;
        enemies.forEach(q=>near(q.x+(q.vx||0)*0.2,q.y+(q.vy||0)*0.2,150,5)); ebullets.forEach(q=>near(q.x+q.vx*s/230,q.y+q.vy*s/230,45,6)); gifts39.forEach(g=>near(g.x,g.y,100,8));
        if(boss){ near(boss.x,boss.y,190,9); if(boss.state==='slamAir')near(boss.slamX39,boss.slamY39,150,14); }
        if(e){ const L=dist(x,y,e.x,e.y), ux=(e.x-x)/L, uy=(e.y-y)/L; if(solid.some(p=>{ const t=(p.x-x)*ux+(p.y-y)*uy; return t>0&&t<L&&Math.abs((p.x-x)*uy-(p.y-y)*ux)<p.r; }))c+=1.2; } }
      if(stale)c=(i+window.__r)%8; /* zapeo iza kamena: nasumicno se izvuci */
      if(c<best){ best=c; bx=dx; by=dy; } }
    keys={d:bx>0,a:bx<0,s:by>0,w:by<0};
    if(e){ const a=Math.atan2(e.y-player.y,e.x-player.x); touchAim.x=Math.cos(a); touchAim.y=Math.sin(a); touchFiring=true; } }
  function fight(max){ let t=0, lost=0; while(t<max&&(enemies.length||boss)&&state!=='win'){ if(state==='bossintro'){ state='playing'; showOverlay(null); }
      if(Math.round(t*60)%6===0)step(!boss&&t>25); player.hp=player.maxHp; update(1/60); lost+=player.maxHp-player.hp; t+=1/60; }
    keys={}; touchFiring=false; return {t,lost:lost/2,left:boss||state!=='win'&&enemies.length?enemies.map(e=>e.type).join('+')||'boss':''}; }
  const rooms=[], bosses=[];
  for(let r=0;r<6;r++){ startChristmas39(); if(__k)__k('combat').slice(0,5).forEach(k=>{ __g(k); rooms.push(fight(90)); }); __g(__k('boss')[0]); bosses.push(fight(240)); }
  return JSON.stringify({rooms,bosses}); })()`));
const avg=(a,f)=>(a.reduce((s,x)=>s+f(x),0)/a.length).toFixed(1), line=(n,a)=>console.log('bot',n,'prosjek',avg(a,x=>x.t)+' s, izgubljenih srca',avg(a,x=>x.lost),'najvise',Math.max(...a.map(x=>x.lost)),a.filter(x=>x.left).map(x=>'ostalo '+x.left).join(', '));
line('sobe',bot.rooms); line('boss',bot.bosses);
ok('bot prode sve borbe',!bot.rooms.concat(bot.bosses).some(x=>x.left));
ok('tezina: soba u prosjeku do 1 srca, boss do 5',+avg(bot.rooms,x=>x.lost)<=1&&+avg(bot.bosses,x=>x.lost)<=5);
