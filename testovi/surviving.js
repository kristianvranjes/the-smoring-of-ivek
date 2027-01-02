/* Surviving Ivek: slike, petovi, Zmaj (vatra, pad, pobjeda), pod kafane, Pakao bez lave na startu, zvuk. */
const T='SURVIVING._test', bad=m=>{ console.log('BAD',m); errors.push(m); };
const run=async(map,pet)=>ev(`(()=>{const T=${T},M=T.getMeta(); M.sel.map='${map}'; M.sel.pet='${pet}'; M.sel.char='ivek'; if(!window._o){SURVIVING.open();window._o=1;} T.newRun(); T.start(); return 1;})()`);
const mirno="S.spawnT=S.eliteT=S.miniT=S.chestT=S.shrineT=S.formT=1e9; S.bossEvents=[]; S.purpleEvents=[]; S.enemies=[]; S.braziers=[]; S.stageItems=[];";
await run('kafana','macka'); await sleep(900);
/* stara spremljena igra bez jacine zvukova dobije zadanu vrijednost */
if(await ev(`${T}.getMeta().audio.sfx`)!==0.7) bad('zadana jacina zvukova');
const slike=JSON.parse(await ev(`(async()=>{const T=${T},n=[]; for(const k in T.PETS){n.push(T.PETS[k].spr,T.PETS[k].spr.replace('.png','_list.png'));} n.push('assets/surviving/boss_zmaj_list.png','assets/surviving/fx_vatra.png','assets/surviving/tlo_kafana.png','assets/surviving/rk_bina.png','assets/surviving/rk_bacva.png','assets/surviving/rk_sank0.png','assets/surviving/rk_sank1.png','assets/surviving/rk_stol0.png','assets/surviving/rk_stol1.png','assets/surviving/rk_stol2.png'); const r=await Promise.all(n.map(s=>new Promise(o=>{const i=new Image();i.onload=()=>o(null);i.onerror=()=>o(s);i.src=s;}))); return JSON.stringify(r.filter(Boolean));})()`));
if(slike.length) bad('slike se ne ucitavaju: '+slike);
await shot('surv-kafana-start.png');
/* svaki pet hoda i miruje, ostaje uz Iveka i napada */
const petovi=JSON.parse(await ev(`(()=>{const T=${T},o={}; for(const id in T.PETS){ T.getMeta().sel.pet=id; T.newRun(); const S=T.getState(); ${mirno} S.weapons={}; S.cds={}; let hoda=0,stoji=0,max=0,dmg=0,mod={}; for(let i=0;i<60*40;i++){ S.p.invuln=9; if(i===60*20)for(let k=0;k<8;k++){const e=T.spawnEnemy('zombi',false); e.x=S.p.x+200-k*50; e.y=S.p.y+150; e.hp=e.maxhp=1e6; e.shield=0;} T.update(1/60); S.paused=false; mod[S.pet.mode]=1; S.pet.hoda?hoda++:stoji++; max=Math.max(max,Math.hypot(S.pet.x-S.p.x,S.pet.y-S.p.y)); } S.enemies.forEach(e=>dmg+=e.maxhp-e.hp); o[id]={hoda:+(hoda/24).toFixed(0),stoji:+(stoji/24).toFixed(0),max:Math.round(max),dmg:Math.round(dmg),mod:Object.keys(mod).join('/')}; } return JSON.stringify(o);})()`));
for(const [k,v] of Object.entries(petovi)){ console.log(k.padEnd(7),JSON.stringify(v)); if(v.hoda<5||v.stoji<5) bad(k+' ne luta ili ne miruje'); if(v.max>720) bad(k+' predaleko'); if(!v.dmg) bad(k+' ne napada'); }
/* Zmaj: pije, bljuje, vatra boli samo u stoscu, padne, pa tek onda pobjeda */
const zmaj=JSON.parse(await ev(`(()=>{const T=${T}; T.getMeta().sel.pet='none'; T.newRun(); const S=T.getState(); ${mirno} S.weapons={}; S.p.hp=S.p.maxhp=1e6; const e=T.spawnEnemy('krampus',false,{spr:T.MAPS.kafana.boss,name:'ZMAJ',hp:1e6,dmg:38,spd:78,r:64,xp:1,final:true}); const o={st:[]};
 const korak=()=>{ e.chargeT=e.addT=9; S.eprojs=[]; S.rings=[]; e.shootT=e.slamT=9; T.update(1/60); S.paused=false; };
 e.x=S.p.x+200; e.y=S.p.y; let h=S.p.hp; for(let i=0;i<60*9;i++){ e.touchCd=9; korak(); if(o.st[o.st.length-1]!==e.state)o.st.push(e.state); if(e.state==='pije'&&!o.pije){o.pije=1;} } o.u=Math.round(h-S.p.hp);
 e.state='bljuje'; e.stateT=1.3; e.fa=Math.PI; S.p.x=e.x; S.p.y=e.y+200; S.p.invuln=0; h=S.p.hp; e.touchCd=9; for(let i=0;i<20;i++)korak(); o.izvan=Math.round(h-S.p.hp);
 e.hp=0.0001; T.killEnemy(e); e.hp=0; o.tijelo=S.tijela.length; o.odmah=!!document.getElementById('survNextFloor'); for(let i=0;i<60*2.2&&!document.getElementById('survNextFloor');i++){ S.paused=false; T.update(1/60); } o.poslije=!!document.getElementById('survNextFloor'); return JSON.stringify(o);})()`));
console.log('zmaj',JSON.stringify(zmaj)); if(!/chase,pije,bljuje,chase/.test(zmaj.st.join())) bad('Zmaj ne bljuje redom'); if(!zmaj.u) bad('vatra ne boli'); if(zmaj.izvan) bad('vatra boli izvan stosca'); if(!zmaj.tijelo||zmaj.odmah||!zmaj.poslije) bad('pad Zmaja i pobjeda');
await ev(`document.getElementById('survNextFloor').click()`); if(await ev(`${T}.getState().floor`)!==2) bad('sljedeci floor');
/* sve mape: start nije u opasnosti ni u predmetu */
for(const m of ['kafana','bozic','kuhinja','sava','pakao','svemir']){ const h=await ev(`(()=>{const T=${T}; T.getMeta().sel.map='${m}'; T.newRun(); const S=T.getState(); ${mirno} const h=S.p.hp; for(let i=0;i<60;i++)T.update(1/60); T.draw(); return h-S.p.hp;})()`); if(h) bad(m+': steta odmah na startu '+h); }
/* svaka mapa: slike postoje, finalni boss zamahne pa napadne, pogodi onoga tko stoji, umre kako treba */
for(const m of ['kafana','bozic','kuhinja','sava','pakao','svemir']) for(const faza of [1,3]){
  const b=JSON.parse(await ev(`(async()=>{const T=${T}; T.getMeta().sel.map='${m}'; T.getMeta().sel.pet='none'; T.newRun(); const S=T.getState(); ${mirno} S.weapons={}; S.p.hp=S.p.maxhp=1e6; const o={st:[],lose:[]}, B=T.BOSS_LIST[T.MAPS['${m}'].boss];
   const url=[B.src,'assets/surviving/tlo_${m}.png'].concat(Object.values(T.TLO['${m}'].props).flatMap(p=>p[1]>1?Array.from({length:p[1]},(_,i)=>'assets/surviving/'+p[0]+i+'.png'):['assets/surviving/'+p[0]+'.png']),['fx_satara','fx_val','fx_rupa','rk_lava','rk_ploca','rk_poklon2'].map(x=>'assets/surviving/'+x+'.png'));
   await Promise.all(url.map(u=>new Promise(r=>{const i=new Image(); i.onload=r; i.onerror=()=>{o.lose.push(u); r();}; i.src=u;})));
   const e=T.spawnEnemy('krampus',false,{spr:T.MAPS['${m}'].boss,name:'BOSS',hp:1e6,dmg:38,spd:78,r:64,xp:1,final:true}); e.phase=${faza}; if(${faza}===3)e.hp=2.5e5; e.x=S.p.x+230; e.y=S.p.y+10; e.fireT=0; const h=S.p.hp;
   for(let i=0;i<60*5;i++){ e.touchCd=e.chargeT=e.addT=e.shootT=e.slamT=9; if(e.state==='chase'&&o.st.length>2)e.fireT=9; S.floorTime=1; T.update(1/60); S.paused=false; if(i%20===0)T.draw(); if(o.st[o.st.length-1]!==e.state)o.st.push(e.state); }
   o.steta=Math.round(h-S.p.hp); o.ostalo=S.eprojs.length+S.rings.length; o.nan=!isFinite(S.p.x+S.p.y+S.p.hp+e.x+e.y); T.killEnemy(e); e.hp=0; for(let i=0;i<60;i++){T.update(1/60);} T.draw(); o.tijelo=S.tijela.length; return JSON.stringify(o);})()`));
  console.log('boss',m.padEnd(8),faza,JSON.stringify(b)); if(b.lose.length) bad(m+': nema slike '+b.lose); if(!/pije,bljuje,chase$/.test(b.st.join())) bad(m+': napad ne ide redom'); if(!b.steta) bad(m+': napad ne boli onoga tko stoji'); if(b.nan||b.ostalo||b.tijelo!==1) bad(m+': ostaci nakon napada ili pada'); }
/* zvuk: svaka uloga ima pjesmu, klizac se sprema */
await ev(`SURVIVING._test.showIntro()`); await ev(`(()=>{const i=document.querySelector('[data-vol=vol]'); i.value=0.2; i.dispatchEvent(new Event('input',{bubbles:true}));})()`);
if(await ev(`JSON.parse(localStorage.getItem('smoring-surviving-meta')).audio.vol`)!==0.2) bad('klizac glazbe se ne sprema');
await shot('surv-izbornik.png');
