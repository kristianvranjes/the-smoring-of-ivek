/* Ujednacen stil: piksel-sloj vraca platno, sve se slike ucitaju, likovi u sobama i ikone su nacrtani. */
const ok=(n,c,d)=>{ if(d!==undefined){ if(c!==d)console.log('   ',c); c=c===d; } console.log(c?'ok  ':'BAD ',n); if(!c)errors.push('nije proslo: '+n); };
await cmd('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false}); await sleep(900);
ok('ikone izbornika i HUD-a',await ev(`(()=>{const l=[...document.querySelectorAll('img.px')], m=[...document.querySelectorAll('img[src*="menu-icons/"]')]; return l.length>=10&&l.every(i=>i.complete&&i.naturalWidth===16)&&m.length>5&&m.every(i=>i.complete&&i.naturalWidth);})()`)); await shot('stil-izbornik.png');
await ev(`CHAR='ivek';startGame(4242);state='playing';showOverlay(null)`); await sleep(300);
ok('platno je vraceno i nakon greske u crtanju',await ev(`(()=>{const c=ctx; render(); let a=ctx===c; try{PIX(()=>{throw 1;});}catch(e){} return a&&ctx===c;})()`));
/* oblik iz koda sjeda u mrezu 2x2, slika i tekst idu izravno i ostaju iznad njega */
ok('mreza 2 px i redoslijed',await ev(`(()=>{ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,720,540); const s=document.createElement('canvas'); s.width=s.height=3; s.getContext('2d').fillRect(0,0,3,3);
  PIX(()=>{ctx.fillStyle='#f00';ctx.beginPath();ctx.arc(60,60,21,0,7);ctx.fill();ctx.drawImage(s,59,59);}); ctx.restore(); const d=ctx.getImageData(30,30,60,60).data,p=(x,y)=>d.slice((y*60+x)*4,(y*60+x)*4+4).join(); let m=true; for(let y=0;y<60;y+=2)for(let x=0;x<60;x+=2){ if(x>26&&x<34&&y>26&&y<34)continue; if(p(x,y)!==p(x+1,y)||p(x,y)!==p(x,y+1))m=false; } return m&&p(30,30)==='0,0,0,255'&&p(20,20)==='255,0,0,255';})()`));
await ev(`animImg('pesek');['baba','ina','baker','tisak'].forEach(k=>animImg('npc_'+k));render()`); await sleep(300);
ok('likovi u sobama i pesek',await ev(`animImg('pesek').naturalWidth===672&&['baba','ina','baker','tisak'].every(k=>animImg('npc_'+k).naturalWidth===176)`));
ok('rekviziti soba',await ev(`Object.keys(ROOMIMG).filter(k=>!rOk(k)).join()`)==='');
const sobe=JSON.parse(await ev(`(()=>{const o={}; FLOORS.forEach((f,i)=>Object.keys(f.rooms).forEach(k=>{const t=f.rooms[k].t; if(!o[t])o[t]=[i,k];})); return JSON.stringify(o);})()`));
for(const t of ['combat','shop','cellar','treasure','boss']){ const [i,k]=sobe[t],[a,b]=k.split(',').map(Number); await ev(`(()=>{floorIdx=${i}; enterRoom(${a},${b},'n'); state='playing'; showOverlay(null); player.y=H-120; if('${t}'==='combat')enemies.push(makeEnemy('pas',360,300)); render();})()`); await sleep(120); await shot('stil-'+t+'.png'); }
/* arene s posebnim crtezima ne smiju srusiti crtanje */
ok('arene bossova',await ev(`(()=>{try{for(let i=0;i<FLOORS.length;i++){floorIdx=i;const k=Object.keys(curFloor().rooms).find(k=>curFloor().rooms[k].t==='boss').split(',').map(Number);enterRoom(k[0],k[1],'n');state='playing';render();}return '';}catch(e){return floorIdx+' '+e.stack.slice(0,300);}})()`),'');
/* Descent: popis likova zauzima stupac, a ne uski okvir iz borbe */
await sleep(150); await shot('stil-deda.png');
await ev(`ODRED.open();ODRED._t.meta().tut=true;ODRED._t.act.tab('odred')`); await sleep(400); await shot('stil-odred.png'); ok('popis likova u Descentu je sirok',await ev(`document.querySelector('.sqv .roster').getBoundingClientRect().width`)>300);
/* stepCircles: krug u drugim modovima ima samo vodoravne i okomite rubove, a kut ostaje kut */
const kr=JSON.parse(await ev(`(()=>{ const c=stepCircles(document.createElement('canvas').getContext('2d')); const t=[]; c.lineTo=(x,y)=>t.push([x,y]); c.arc(50,50,20,0,6.29); let koso=0; for(let i=1;i<t.length;i++)if(t[i][0]!==t[i-1][0]&&t[i][1]!==t[i-1][1])koso++; const xs=t.map(p=>p[0]); return JSON.stringify([koso,Math.min(...xs),Math.max(...xs),t.length]); })()`));
if(kr[0]||kr[1]!==30||kr[2]!==70||kr[3]>90){ console.log('BAD stepCircles',kr); errors.push('stepCircles'); } else console.log('ok   stepCircles',kr.join());
{ const b=await ev("Promise.all(Object.keys(V31ENEMY).map(k=>new Promise(r=>{const i=new Image();i.onload=()=>r('');i.onerror=()=>r(k);i.src='assets/anim-campaign/e_'+k+'.png'}))).then(a=>a.filter(Boolean).join())"); console.log(b?'BAD ':'ok  ','svaki neprijatelj ima list pokreta',b); if(b)errors.push('bez lista pokreta: '+b); }
