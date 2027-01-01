/* Osnovna igra: predmeti se vide i mogu pokupiti, izazov stvara neprijatelje uz rub, lik ostaje vidljiv, rast snage. */
const ok=(n,c,x='')=>{ console.log(c?'ok  ':'BAD ',n,x); if(!c)errors.push('nije proslo: '+n); };
const J=async e=>JSON.parse(await ev('JSON.stringify('+e+')'));
await ev(`window.T={ start(seed){ CHAR='ivek'; startGame(seed||4242); state='playing'; showOverlay(null); enemies=[]; roomProps=[]; },
  step(s){ for(let t=0;t<s;t+=1/60){ state='playing'; player.hp=player.maxHp; update(1/60); } } }; 0`);
ok('u zalihi nema predmeta iz drugih modova',!(await J("POOL.filter(id=>id.startsWith('ws_')||!ITEMS[id])")).length);
const los=await J(`POOL.filter(id=>{ T.start(); pedestals=[{item:id,x:W/2,y:H/2,price:0,t:0}]; player.x=W/2; player.y=H/2; T.step(0.1); const im=FOODIMG[id]||ITEMIMG32[id]; return pedestals.length||!(has(id)||player.act===id)||!(im&&im.naturalWidth); })`);
ok('svaki predmet se pokupi i ima sliku',!los.length,los.join());
const spas=await J(`(()=>{ T.start(); const r=buildRunSave(); r.player.owned={cevapi:true,ws_bumerang:true}; r.itemPool=['ws_papuca','sarma','ws_lonac','grah']; r.poolIdx=2; r.roomItemAssign={'0:1,1':'ws_lonac','0:2,2':'grah'}; SaveSys.slot().run=r; resumeSavedRun(); return [Object.keys(player.owned),itemPool,poolIdx,roomItemAssign,state]; })()`);
ok('stara spremljena igra izgubi samo tudja oruzja',JSON.stringify(spas)===JSON.stringify([['cevapi'],['sarma','grah'],1,{'0:2,2':'grah'},'playing']),JSON.stringify(spas));
const iz=await J(`(()=>{ const o={}; for(const vel of ['',...Object.keys(SIZES37)]){ T.start(); size37({size:vel}); roomProps=[]; if(vel==='L')roomProps.push({kind:'block37',x:W-W*.19,y:H-H*.19,w:W*.38,h:H*.38,r:0}); let min=1e9,rub=0,zid=0,n=0;
  for(let i=0;i<450;i++){ player.x=[WALL+40,W/2,W-WALL-40][i%3]; player.y=[WALL+40,H/2,H-WALL-40][(i/3|0)%3]; if(propAt(player.x,player.y,5))continue; enemies=[]; wave37={n:0,t:0}; updateWave37(0.1); enemies.forEach(e=>{ n++; min=Math.min(min,dist(e.x,e.y,player.x,player.y)); if(Math.min(e.x-WALL,W-WALL-e.x,e.y-WALL,H-WALL-e.y)>40)rub++; if(propAt(e.x,e.y,10))zid++; }); }
  o[vel||'obicna']=[n,Math.round(min),rub,zid]; } wave37=null; enemies=[]; return o; })()`);
for(const k in iz)ok('izazov, soba '+k+': uz rub i daleko od igraca',iz[k][0]>100&&iz[k][1]>=150&&!iz[k][2]&&!iz[k][3],JSON.stringify(iz[k]));
const kos=await J(`(()=>{ T.start(); POOL.forEach(id=>{ if(!ACT34[id])player.owned[id]=true; }); player.growth=200; const c=costumes34(), n={}; c.forEach(o=>n[o.slot]=(n[o.slot]||0)+1); return [c.length,n.hat,stats().scale]; })()`);
ok('i sa svim predmetima lik ostaje vidljiv',kos[0]<=16&&kos[1]<=2&&kos[2]<=1.101,JSON.stringify(kos));
/* tri predmeta po katu i jedna hrana: boss mora trajati, a igrac ipak jacati */
const rast=await J(`(()=>{ const N=80,sum=Array.from({length:9},()=>[0,0]); for(let s=0;s<N;s++){ T.start(1000+s); for(let f=0;f<9;f++){ floorIdx=f; for(let k=0;k<3;k++){ const id=nextPoolItem(); if(id&&!ACT34[id])player.owned[id]=true; } const fd=FOODS[randomFoodId(true)]; ['dmg','spd','fire'].forEach(q=>player.foodStats[q]+=fd[q]||0); const st=stats(),d=st.dmg*1000/st.fireMs; sum[f][0]+=d/N; sum[f][1]+=HP34[f]/d/N; } } return sum.map(r=>r.map(v=>+v.toFixed(1))); })()`);
console.log('steta/s i sekunde do bossa po katu',JSON.stringify(rast)); ok('snaga raste, ali ne vise od 3.5 puta do 9. kata',rast[8][0]>rast[0][0]*1.8&&rast[8][0]<rast[0][0]*3.5,(rast[8][0]/rast[0][0]).toFixed(2));
await ev("T.start(); POOL.slice(0,40).forEach(id=>{ if(!ACT34[id])player.owned[id]=true; }); player.growth=40; Object.keys(FOODS).forEach(f=>player.foodsEaten[f]=1); player.x=W/2; player.y=H/2+40; renderItemBar(); updateHUD(); 0"); await sleep(500); await shot('osnovna-kostimi.png');
