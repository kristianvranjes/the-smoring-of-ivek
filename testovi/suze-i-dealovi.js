/* Domet suza, trajanje otrova, sanse za deal i novi predmeti iz dealova. Korak igre ide bez crtanja. */
const ok=(n,c,x='')=>{ console.log(c?'ok  ':'BAD ',n,x); if(!c)errors.push('nije proslo: '+n); };
await ev(`window.T={
  start(ch,items){ CHAR=ch||'ivek'; startGame(4242); state='playing'; showOverlay(null); enemies=[]; roomProps=[]; (items||[]).forEach(i=>{player.owned[i]=true;}); player.x=W/2; player.y=H/2; },
  step(s,keep){ for(let t=0;t<s;t+=1/60){ if(state!=='playing')state='playing'; if(keep)player.hp=player.maxHp; update(1/60); } },
  foe(x,y){ const e=makeEnemy('bk',x,y); e.hp=e.maxHp=1e6; e.speed=0; enemies.push(e); return e; },
  tears(ch,items,foe){ T.start(ch,items); if(items.includes('tufahija'))player.y=WALL+40; /* da cijeli krug stane u sobu */ if(foe)T.foe(60,60).r=1; touchAim.x=1; touchAim.y=0; touchFiring=true; let n=0; for(let i=0;i<60;i++){ T.step(1/60,1); n=Math.max(n,bullets.length); } touchFiring=false; touchAim.x=touchAim.y=0; let t=0; while(bullets.length&&t<20){ T.step(1/60,1); t+=1/60; } return {n,t:+t.toFixed(2)}; } }; 0`);
const J=async e=>JSON.parse(await ev('JSON.stringify('+e+')'));
for(const [name,ch,items,foe] of [['obicne','ivek',[]],['kruzne','ivek',['tufahija']],['kruzne + odbijanje','ivek',['tufahija','grah','matijaFootball']],['kruzne + navodene','ivek',['tufahija','kajmak'],1],['navodene','ivek',['kajmak'],1],['cevapi koji puze','ivek',['carski','tufahija']],['laserski kolut','ivek',['kolut','tufahija']],['petarde','ivek',['petarda','tufahija']],['mafija','mafija',['tufahija']],['bozicni','bozicni',['tufahija','secernaTrska']]]){
  const r=await J(`T.tears('${ch}',${JSON.stringify(items)},${foe||0})`); ok('suze nestaju: '+name,r.n>0&&r.t<6,JSON.stringify(r)); }
const reach=(ch,items)=>J(`(()=>{ T.start('${ch}',${JSON.stringify(items)}); W=5000; player.x=300; const b=fireTear(0,stats()), x0=b.x; let x=x0; while(bullets.includes(b)){ x=b.x; T.step(1/60,1); } return Math.round(x-x0); })()`);
const base=await reach('ivek',[]), far=await reach('ivek',['dalekozor']); ok('obicna suza leti oko 360 px',Math.abs(base-360)<20,base); ok('dalekozor produljuje domet',far-base>150,far);
ok('Garfichev dah se pojavi i nestane',await ev("(()=>{ T.start('garfield',['tufahija','sarma','kajmak','grah','luk']); touchFiring=true; touchAim.x=1; touchAim.y=0; let m=0; for(let i=0;i<120;i++){ T.step(1/60,1); m=Math.max(m,breathFx.length); } touchFiring=false; touchAim.x=0; T.step(2); return m>0&&!breathFx.length; })()"));
ok('HUD prikazuje domet',await ev("T.start('ivek'); updateHUD(); el('hudRange').textContent")==='4.50');
ok('vise suza dijeli stetu',await ev("Math.abs(multiDmg34(1)-1)<1e-9&&Math.abs(multiDmg34(5)*5-3)<1e-9"));
const po=await J("(()=>{ T.start('ivek',['pecenje']); let n=0; const h=hurtPlayer; hurtPlayer=(d,s)=>{ if(s)n++; }; T.step(95); const sv=buildRunSave().player.poisonN; T.step(200); hurtPlayer=h; return {n,sv}; })()");
ok('otrov ubode 5 puta i prestane',po.n===5&&po.sv===3,JSON.stringify(po));
const d=await J("(()=>{ T.start('ivek'); floorIdx=3; dealState={devilBonus:0,angelBonus:0}; const f=(F,B)=>{ player.redF=F; player.redB=B; const c=dealChances34(); return +(c.devil+c.angel).toFixed(2); }; return [f(false,false),f(true,false),f(true,true)]; })()");
ok('sanse za deal 71 / 26 / 1 %',d.join()==='0.71,0.26,0.01',d.join());
const N=['krvavica','dalekozor','baklja','tamjan','svetaVodica','crkvenoZvono'];
ok('novi predmeti su u dealovima i imaju ikonu',await ev(`${JSON.stringify(N)}.every((id,i)=>(i<3?DEVIL_POOL:ANGEL_POOL).includes(id)&&!POOL.includes(id)&&ITEMIMG32[id].naturalWidth===48)`));
ok('krvavica lijeci na 15. ubijenom',await ev("T.start('ivek',['krvavica']); player.hp=2; for(let i=0;i<14;i++)onKill35({x:0,y:0}); const a=player.hp; onKill35({x:0,y:0}); a===2&&player.hp===3"));
ok('baklja skida cetvrtinu',await ev("T.start('ivek',['baklja']); var q=T.foe(100,100); player.room35=0; T.step(1/60); q.hp/q.maxHp===0.75"));
ok('tamjan brise metke u blizini',await ev("T.start('ivek',['tamjan']); player.tamT=6; ebullets=[{x:player.x+60,y:player.y,vx:0,vy:0,r:6,dmg:1},{x:player.x+300,y:player.y,vx:0,vy:0,r:6,dmg:1}]; T.step(1/60); ebullets.length===1"));
ok('sveta vodica lijeci na novom katu',await ev("T.start('ivek',['svetaVodica']); player.hp=1; onFloor35(); player.hp===player.maxHp"));
ok('zvono omami neprijatelje',await ev("T.start('ivek',['crkvenoZvono']); var q=T.foe(100,100); ebullets=[{x:99,y:99,vx:0,vy:0,r:6,dmg:1}]; player.invuln=0; still38=0; hurtPlayer(1); q.stunT>=2.5&&!ebullets.length"));
ok('spremljena igra pamti nove predmete',await ev("T.start('ivek',['krvavica','tamjan']); const o=buildRunSave().player.owned; !!(o.krvavica&&o.tamjan)"));
await ev("state='menu'; "+JSON.stringify(N)+".forEach(id=>player.owned[id]=true); openDex(); [...document.querySelectorAll('#ovDex .dexcell')].find(c=>c.textContent.includes('KRVAVICA')).scrollIntoView(); 0"); await sleep(500); await shot('dealovi-zbirka.png');
