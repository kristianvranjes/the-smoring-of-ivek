/* Igra cijela poglavlja Descenta s nasumicnim odredima i trazi odrezan tekst.
   Varijable okoline: W, H (velicina ekrana), CH (poglavlja 0-6, npr. "[0,4]"), TAG (ime slika). */
const E=process.env,W=+(E.W||1280),H=+(E.H||720),CHS=JSON.parse(E.CH||'[0,4,6]'),TAG=E.TAG||'odred',T='ODRED._t';
await ev("localStorage.setItem('smoring-lang','hr')"); /* provjere traže hrvatski tekst */
await cmd('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:W<900});
await ev("localStorage.removeItem('smoringOdredV1');document.getElementById('descentBtn').click()"); await sleep(200);
await ev(T+".speed(60)"); const out=[]; const seen={};
/* clipped or overflowing text on the current screen */
const clip=()=>ev(`(()=>{const r=[];const o=document.querySelector('#odred');if(o.scrollWidth>innerWidth+(o.querySelector('.scene')?8:1))/* udarac trese scenu do 7 px */r.push('page wide '+o.scrollWidth);for(const e of o.querySelectorAll('button:not(.ub),.vd,.srow,.col,.plate,.ins,.sheet,p,h1,h2')){const b=e.getBoundingClientRect();if(!b.width||e.closest('.mapb,.float,#od-clash'))continue;if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&!e.matches('p,h1,h2'))r.push(e.className+' "'+e.textContent.slice(0,22)+'" '+e.scrollWidth+'>'+e.clientWidth);if(b.right>innerWidth+1||b.left<-1)r.push('off '+e.className+' '+e.textContent.slice(0,20)+' '+Math.round(b.left)+'..'+Math.round(b.right));}return [...new Set(r)].slice(0,8)})()`);
const check=async n=>{ if(seen[n])return; seen[n]=1; await sleep(60); const c=await clip(); if(c.length)out.push(n+': '+c.join(' | ')); };
await ev("document.fonts.ready");for(const t of ['grad','put','odred','tura','knjiga']){ await ev(T+".act.tab('"+t+"')"); await check(t); }
const t0=Date.now(); let bad=0;
for(const ci of CHS){ await ev(`(()=>{const m=${T}.meta();m.run=null;m.C=0;m.km=60;for(const c of ${T}.C.CHAPTERS.slice(0,${ci}))m.done[c.id]=true;const lv=${T}.C.CHAPTERS[${ci}].lv+3;const H=[...${T}.C.HERO_IDS].sort(()=>Math.random()-.5);window.__h=(window.__h||H);m.team=window.__h.splice(0,4);${T}.C.HERO_IDS.forEach(i=>m.lv[i]=lv);for(const k in m.build)m.build[k]=${CHS.indexOf(ci)%2?3:1};m.hard=0;${T}.act.start(${ci});})()`); let steps=0,res='';
 while(steps++<900&&Date.now()-t0<62000){
  const st=await ev(`(()=>{const o=document.querySelector('#odred'),b=${T}.battle();if(b)return ${T}.busy()?'busy':'battle';if(o.querySelector('.end'))return 'end:'+o.querySelector('h2').textContent;if(o.querySelector('.node.can'))return 'map';if(o.querySelector('.sheet'))return 'room:'+o.querySelector('.sheet h2').textContent;return 'none'})()`);
  if(st==='busy'){ await sleep(12); continue; }
  if(st.startsWith('end')){ await check('end'); if(!seen['s'+st]){ seen['s'+st]=1; await shot('od_'+TAG+'_end.png'); } res=st; break; }
  if(st==="none"||errors.length){ bad++; await shot('od_'+TAG+'_none.png'); out.push('no state'); break; }
  if(st==='map'){ const before=await ev(T+'.meta().run.col'); if(!seen.map){ seen.map=1; await check('map'); } await ev("(()=>{const n=[...document.querySelectorAll('.node.can')];n[Math.floor(Math.random()*n.length)].click()})()"); continue; }
  if(st.startsWith('room')){ await check(st); if(!seen['r'+st]&&Object.keys(seen).filter(k=>k[0]==='r').length<3){ seen['r'+st]=1; await shot('od_'+TAG+'_room'+Object.keys(seen).filter(k=>k[0]==='r').length+'.png'); }
    /* leave to town and come back: same room must still be there */
    const again=await ev(`(()=>{const h=document.querySelector('.sheet h2').textContent,c=${T}.meta().run.col,g=[...document.querySelectorAll('.gift')].map(x=>x.dataset.v).join();${T}.act.tab('grad');ODRED.close();ODRED.open();${T}.speed(60);const s=document.querySelector('.sheet h2'),ok=s&&s.textContent===h&&${T}.meta().run.col===c&&[...document.querySelectorAll('.gift')].map(x=>x.dataset.v).join()===g;return ok||!document.querySelector('.sheet .gift, .sheet .wood')&&'moved'})()`); if(!again)out.push('room not restored: '+st);
    await ev("(()=>{const b=[...document.querySelectorAll('.sheet button:not(:disabled)')];if(b.length)b[Math.floor(Math.random()*b.length)].click()})()"); continue; }
  if(st==='battle'){ const boss=await ev(T+".battle().type+':'+"+T+".battle().turn"); await ev(T+".act.tutskip()"); await ev(Math.random()<.85?"document.querySelector('[data-a=suggest]').click()":"[...document.querySelectorAll('.card:not(:disabled)')].forEach((c,i)=>i%2&&document.querySelectorAll('.card')[i]&&document.querySelectorAll('.card')[i].click())");
    if(boss==='boss:3'||boss==='borba:2')await check('battle '+boss+' ch'+ci); if(boss==='boss:3'&&!seen['b'+ci]){ seen['b'+ci]=1; await sleep(350); await shot('od_'+TAG+'_boss'+ci+'.png'); }
    await ev("document.querySelector('[data-a=go]').click()"); }
 }
 const m=await ev(`JSON.stringify({km:${T}.meta().km,run:!!${T}.meta().run})`); console.log(TAG,'ch',ci,res||(errors.push('poglavlje '+ci+' nije zavrseno'),'UNFINISHED'),m,'t',Math.round((Date.now()-t0)/1000)); }
if(out.length||bad)errors.push('nadeni problemi: '+out.length); console.log(TAG,'layout issues:',out.length); out.forEach(x=>console.log('  ',x));
