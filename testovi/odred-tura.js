/* Tura u Descentu: pravila izvlacenja, zetoni, recke, ponuda za sankom i izgled ekrana. */
const T='ODRED._t',ok=(n,c)=>{ console.log(c?'ok  ':'BAD ',n); if(!c)errors.push('nije proslo: '+n); };
await ev("localStorage.setItem('smoring-lang','hr')"); /* provjere traže hrvatski tekst */
const size=(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<900});
const wide=()=>ev("(()=>{const o=document.querySelector('#odred'),r=[];if(o.scrollWidth>innerWidth+1)r.push('page '+o.scrollWidth);for(const e of o.querySelectorAll('button,.dish,.offer,li,h1,h2,p,.km')){const b=e.getBoundingClientRect();if(b.width&&(b.right>innerWidth+1||b.left<-1||(e.matches('button')&&e.scrollWidth>e.clientWidth+2)))r.push(e.className+' '+e.textContent.slice(0,25));}return r.join(' | ')})()");
await size(1366,768); await ev("localStorage.removeItem('smoringOdredV1');document.getElementById('descentBtn').click()"); await sleep(300);
/* rules, on plain data */
const r=await ev(`(()=>{const C=${T}.C,K=Object.keys(C.RAR),n={},cnt={};K.forEach(k=>n[k]=cnt[k]=0);C.HERO_IDS.forEach(i=>{const x=C.HEROES[i].rar;if(x){cnt[x]++;if(!C.QUOTE[i])cnt.bez=i}});
 for(let i=0;i<30000;i++)n[C.draw({pity:0,dup:0},()=>false).r]++;
 const all=[];let maxPity=0,maxDup=0;for(let k=0;k<1500;k++){const own={},s={pity:0,dup:0};let rec=0,t=0,since=0,leg=0,d;while(d=C.draw(s,i=>own[i])){t++;since=d.r==='legenda'?0:since+1;if(leg<4)maxPity=Math.max(maxPity,since);if(d.neu)own[d.id]=1;else rec+=d.rec;maxDup=Math.max(maxDup,s.dup);
   for(const q of K.slice().reverse()){const m=C.missing(i=>own[i]).filter(i=>C.HEROES[i].rar===q);if(m.length){if(rec>=C.RAR[q][4]){rec-=C.RAR[q][4];own[m[0]]=1}break}}
   leg=C.HERO_IDS.filter(i=>C.HEROES[i].rar==='legenda'&&own[i]).length;if(t>500)return{bad:1}}all.push(t)}
 all.sort((a,b)=>a-b);const o=C.offer(()=>false,3);return{cnt,n,maxPity,maxDup,med:all[750],max:all[1499],offer:new Set(o).size,few:C.offer(i=>i!=='duh',3).join(),none:C.draw({pity:0,dup:0},()=>true)}})()`);
console.log('    pravila',JSON.stringify(r));
ok('14 + 10 + 8 + 6 + 4 heroes, everyone has a line',Object.values(r.cnt).join()==='14,10,8,6,4');
ok('odds 46/28/15/8/3',Object.values(r.n).every((v,i)=>Math.abs(v/300-[46,28,15,8,3][i])<1.5));
ok('legend by draw 20, never 3 duplicates in a row',r.maxPity===19&&r.maxDup===2);
ok('offer: 3 different, or only those missing; nothing to draw when complete',r.offer===3&&r.few==='duh'&&r.none===null);
/* the screen */
const m=x=>ev(T+'.meta().'+x);
ok('new game: 1 token, 3 at the bar',await m('tok')===1&&(await m('offer')).length===3);
const offer0=await m('offer.join()'); await ev("ODRED.close();ODRED.open()"); ok('reopening keeps the offer',await m('offer.join()')===offer0);
await ev(T+".act.tab('tura')"); await sleep(150); ok('5 for 5 tokens is locked',await ev("document.querySelector('[data-a=order][data-v=\"5\"]').disabled")); await shot('tura_sank.png'); let w=await wide(); ok('fits 1366 '+w,!w);
const before=await ev("Object.keys("+T+".meta().lv).length"); await ev("document.querySelector('[data-a=order][data-v=\"1\"]').click()");
const film=x=>ev(T+'.film()&&'+T+'.film().state().'+x),until=async(x,ms)=>{ for(let i=0;i<ms/50;i++){ if(await film(x))return true; await sleep(50); } return false; };
ok('paid and saved before the lid goes up',await ev("(()=>{const s=JSON.parse(localStorage.smoringOdredV1);return s.tok===0&&Object.keys(s.lv).length==="+(before+1)+"&&!!document.querySelector('.rvs')&&!document.querySelector('.rvi').textContent})()"));
await until("ph==='idle'",4000); ok('waits for a tap',await film('ph')==='idle'); await ev("document.querySelector('.tapz').click()"); ok('hero under the lid',await until('told',6000)&&await ev("document.querySelector('.rvi q').textContent.length>3")); await sleep(1700); await ev("document.querySelector('.tapz').click()"); ok('one draw goes back to the bar',await ev("!document.querySelector('.rvs')&&!!document.querySelector('[data-a=order]')"));
await ev(T+".act.tab('tura')"); ok('no tokens, no order',await ev("document.querySelector('[data-a=order]').disabled")); await ev(T+".act.order(1)"); ok('cannot order for free',await m('tok')===0&&!await ev("!!document.querySelector('.rvs,.dish')"));
/* five at once, every tier on the tray, one duplicate at the end of the phone run */
await ev(`(()=>{const C=${T}.C,q=[.9,.2,.01,.9,.9];const old=C.draw;let i=0;window.__draw=old;C.draw=(s,own)=>{const id=['lopov','doktor','mafija','garfield','zlatni'][i++%5],neu=!own(id),r=C.HEROES[id].rar;return{id,r,neu,rec:neu?0:C.RAR[r][3]}};const M=${T}.meta();M.lv.doktor=1;for(const x of ['lopov','mafija','garfield','zlatni'])delete M.lv[x];M.team=M.team.filter(x=>M.lv[x]);M.tok=6;M.rec=2;${T}.act.tab('tura');})()`);
await ev("document.querySelector('[data-a=order][data-v=\"5\"]').click()"); /* the whole reveal, tier by tier; the lid must not say the tier before it opens */
for(let k=1;k<=5;k++){ ok('lid '+k+' waits, tier hidden',await until("ph==='idle'",4000)&&await film('lvl')===0&&!await ev("document.querySelector('.rvi').textContent")); await ev("document.querySelector('.tapz').click()"); if(k===5){ await until("lvl===4",5000); await shot('tura_poklopac.png'); await until("ph==='dark'",3000); await sleep(700); await shot('tura_mrak.png'); }
 ok('tier '+k+' opens after '+k+' jumps',await until('told',9000)&&await film('lvl')===k&&await ev("!!document.querySelector('.rvi .t"+k+"')")); await sleep(k===5?1700:800); await shot('tura_razina'+k+'.png'); w=await wide(); ok('tier '+k+' fits '+w,!w); await ev("document.querySelector('.tapz').click()"); }
ok('after the fifth comes the tray',await ev("!document.querySelector('.rvs')&&document.querySelectorAll('.dish').length===5")); await ev(T+".C.draw=window.__draw"); await shot('tura_pet.png'); w=await wide(); ok('tray fits '+w,!w);
ok('5 draws: 5 tokens, 4 new, 1 recka',await m('tok')===1&&await m('rec')===4&&await ev(T+".meta().lv.zlatni>0&&!document.querySelector('.rvs')"));
/* recke and the bar */
await ev(T+".meta().rec=4;delete "+T+".meta().lv.farmer;"+T+".meta().offer=['kralj'];"+T+".act.hero('farmer')"); ok('outside the offer there is no KM button',!await ev("!!document.querySelector('[data-a=buy]')")); await ev(T+".meta().km=999;"+T+".act.buy('farmer')"); ok('KM cannot buy who is not at the bar',!await m('lv.farmer')); await shot('tura_odred.png');
await ev("document.querySelector('[data-a=recke]').click()"); ok('chosen hero for 4 recke',await m('lv.farmer')>0&&await m('rec')===0);
await ev("delete "+T+".meta().lv.kralj;"+T+".act.tab('tura');document.querySelector('.offer [data-a=buy]').click()"); ok('hero at the bar for KM',await m('lv.kralj')>0&&await ev("!document.querySelector('.offer')"));
/* expedition pays tokens and changes the bar; giving up does not */
await ev(`(()=>{const M=${T}.meta();M.offer=['duh'];M.tok=0;${T}.act.start(0);})()`); await ev(T+".act.quit();"+T+".act.askyes()"); ok('giving up keeps the bar',await m('offer.join()')==='duh');
for(const [type,win,tok] of [['elita',true,1],['boss',true,6],['boss',true,8],['borba',false,8]]){ await ev(`(()=>{const M=${T}.meta();if(!M.run)${T}.act.start(0);M.run.room=null;window.__f(${JSON.stringify(type)})})()`.replace('window.__f','((t)=>{const M='+T+'.meta(),R=M.run;R.cur=0;R.map[R.col=t==="boss"?7:t==="elita"?3:0][0].t=t;'+T+'.act.tab("put");R.at=0;R.path=[];'+T+'.enter(0);const B='+T+'.battle();'+(win?'B.units?0:0;B.over="win"':'B.over="lose"')+';'+T+'.finish()})'));
 ok(type+(win?' won':' lost')+': '+tok+' tokens',await m('tok')===tok); if(type==='boss'){ await sleep(100); await shot('tura_kraj.png'); await ev(T+".act.tab('grad')"); } }
ok('bar changed after the expedition',(await m('offer')).length===3);
/* full collection */
await ev(T+".C.HERO_IDS.forEach(i=>"+T+".meta().lv[i]=3);"+T+".meta().tok=9;"+T+".meta().run=null;"+T+".act.tab('tura')"); ok('complete collection',await ev("/Svi su već/.test(document.querySelector('.tl').textContent)&&!document.querySelector('[data-a=order]')")); await ev(T+".act.order(1)"); ok('tokens are kept',await m('tok')===9);
/* phones */
await ev(`(()=>{const M=${T}.meta();for(const i of ['duh','kralj','lopov','garfield','svirac','boksac','miner'])delete M.lv[i];M.team=M.team.filter(x=>M.lv[x]);M.offer=['duh','garfield','miner'];M.tok=12;})()`);
for(const [x,y,n] of [[390,844,'mob'],[844,390,'polozeno']]){ await size(x,y); await ev(T+".act.tab('tura')"); await sleep(200); w=await wide(); ok(n+' fits '+w,!w); await shot('tura_'+n+'.png'); await ev(T+".act.order(5);"+T+".film().skip()"); await sleep(300); w=await wide(); ok(n+' tray fits '+w,!w); await shot('tura_'+n+'_pet.png');
 await ev(T+".meta().tok=12;"+T+".meta().lv={ivek:1,pivek:1,filip:1,baba:1};"+T+".C.draw=((i)=>()=>({id:['zlatni','stranac'][i%2],r:['legenda','meraklija'][i++%2],neu:true,rec:0}))(0);"+T+".act.tab('tura');"+T+".act.order(1)"); await until("ph==='idle'",4000); await shot('tura_'+n+'_ceka.png'); await ev(T+".film().skip()"); await sleep(1900); w=await wide(); ok(n+' legend fits '+w,!w); await shot('tura_'+n+'_legenda.png'); await ev(T+".film().skip();"+T+".C.draw=window.__draw"); }
await ev("localStorage.setItem('smoring-lang','en')"); await sleep(600); await cmd('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true}); await ev(T+".act.tab('grad')"); await sleep(200); { const w=await wide(); ok('English tabs fit on a phone held sideways '+w,!w); }
