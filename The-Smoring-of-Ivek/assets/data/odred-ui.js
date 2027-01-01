/* THE DESCENT squad mode: screens. Rules live in odred-core.js. */
(function(){
'use strict';
var C=window.ODRED_CORE,KEY='smoringOdredV1',A='assets/',root=null,shown=false,meta=null,tab='grad',B=null,busy=false,active=null,speed=1,infoB='',selCh=null,selH='ivek',pend=null,tutAt=-1,tipT=0;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s){ return root.querySelector(s); }
function $$(s){ return Array.prototype.slice.call(root.querySelectorAll(s)); }
function sfx(n){ try{ if(window.ac)ac(); SFX[n](); }catch(e){} }
function fresh(){ return {v:1,km:40,lv:{ivek:1,pivek:1,filip:1,baba:1},team:['ivek','pivek','filip','baba'],build:{},known:{},hard:0,done:{},wins:0,fights:0,tut:false,run:null,speed:1,tok:1,rec:0,pity:0,dup:0,offer:null,rek:0,seen:{},vil:null,blueprints:0,districts:{}}; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(meta)); }catch(e){} }
function load(){ meta=fresh(); try{ var m=JSON.parse(localStorage.getItem(KEY)); if(m&&m.v===1){ for(var k in m)meta[k]=m[k]; meta.team=meta.team.filter(function(id){ return C.HEROES[id]&&meta.lv[id]; }); Object.keys(meta.lv).forEach(function(id){ if(!C.HEROES[id])delete meta.lv[id]; }); if(meta.offer)meta.offer=meta.offer.filter(function(id){ return C.HEROES[id]; }); if(meta.run&&meta.run.st)meta.run.st=meta.run.st.filter(function(t){ return C.HEROES[t.id]; }); if(!meta.team.length)meta.team=['ivek','pivek','filip','baba'].filter(function(id){ return meta.lv[id]; }); if(!meta.team.length){meta.lv.ivek=1;meta.team=['ivek'];} if(m.tok===undefined)meta.tok+=3*Object.keys(meta.done).length; } }catch(e){} for(var b in C.BUILD)meta.build[b]=meta.build[b]||0; if(!meta.seen)meta.seen={}; if(!meta.districts)meta.districts={}; meta.blueprints=meta.blueprints||0; speed=meta.speed||1; if(!meta.offer){ newOffer(); save(); } } /* saved at once, or reopening would reroll the offer */

/* ---------- mega pass: mastery, stats, accessibility, recap, juice ---------- */
var lastRecap=null;
function opts(){ return (window.SMORING_MASTERY&&SMORING_MASTERY.opts())||{assist:false,bigText:false,lessShake:false}; }
function optCls(){ var o=opts(); return (o.bigText?' od-bigtext':'')+(o.lessShake?' od-lessshake':'')+(o.assist?' od-assist':''); }
function mastery(pts,charId,label){ try{ if(window.SMORING_MASTERY)SMORING_MASTERY.record('descent',pts,charId||null,label||null); }catch(e){} }
function statBump(fn){ try{ var s={}; try{ s=JSON.parse(localStorage.getItem('smoring-stats')||'{}')||{}; }catch(e){}
  if(!s.descent)s.descent={runs:0,wins:0,fightWins:0,deaths:0,quits:0,bosses:0,elites:0,events:0,risks:0,gifts:0,fajrontRuns:0,fajrontBest:0};
  fn(s.descent,s); s.descent.updated=Date.now(); localStorage.setItem('smoring-stats',JSON.stringify(s)); return s.descent; }catch(e){ return null; } }
function statLine(){ try{ var s=JSON.parse(localStorage.getItem('smoring-stats')||'{}'),d=s.descent; if(!d||!d.runs)return '';
  return 'Ekspedicija: '+d.runs+' · prijeđenih poglavlja: '+d.wins+' · pobjeda u borbi: '+d.fightWins+(d.fajrontBest?' · Bez fajronta rekord: '+d.fajrontBest:''); }catch(e){ return ''; } }
function megaBar(){ var m=window.SMORING_MASTERY?SMORING_MASTERY.line():'',sl=statLine();
  return '<section class="megaBar" aria-label="Mastery i pristupačnost">'+(m?'<p class="megaMastery">'+m+'</p>':'')
    +(sl?'<p class="megaStats">'+sl+'</p>':'')
    +(window.SMORING_MASTERY?SMORING_MASTERY.optsHtml():'')+'</section>'; }
function bindMega(after){ if(window.SMORING_MASTERY)SMORING_MASTERY.bindOpts(root,after||function(){ show(); }); }
function seenHint(key,html){ if(meta.seen[key])return ''; meta.seen[key]=1; save();
  return '<p class="hint1" role="note">'+html+'</p>'; }
function banner(txt,cls){ if(!root)return; var host=$('.scene')||root,old=host.querySelector('.odBanner'); if(old)old.remove();
  var d=document.createElement('div'); d.className='odBanner '+(cls||''); d.setAttribute('role','status'); d.textContent=txt;
  host.appendChild(d); setTimeout(function(){ d.classList.add('on'); },20);
  setTimeout(function(){ d.classList.remove('on'); setTimeout(function(){ d.remove(); },350); },opts().lessShake||calm?900:1500); }
function shakeScene(big){ if(calm||opts().lessShake||!root)return; var sc=$('.scene'); if(!sc)return;
  sc.classList.remove('odShake','odShakeBig'); void sc.offsetWidth; sc.classList.add(big?'odShakeBig':'odShake');
  setTimeout(function(){ sc.classList.remove('odShake','odShakeBig'); },big?420:260); }
var ambT=0;
function ambience(host,kind){ if(!host||calm||opts().lessShake)return; var box=document.createElement('div'); box.className='amb amb-'+kind; box.setAttribute('aria-hidden','true');
  box.innerHTML='<i class="amb-lamp" style="left:1%"></i><i class="amb-lamp" style="left:94%"></i><i class="amb-flag" style="left:1%"></i><i class="amb-flag f2" style="left:93%"></i><i class="amb-smoke" style="left:24%"></i><i class="amb-smoke s2" style="left:62%"></i><i class="amb-bird b1"></i><i class="amb-bird b2"></i>';
  host.appendChild(box); clearInterval(ambT);
  ambT=setInterval(function(){ if(!box.isConnected){ clearInterval(ambT); return; } if(document.hidden||box.childElementCount>26)return;
    var d=document.createElement('i'); d.className='amb-dust'; d.style.left=(4+Math.random()*92)+'%'; d.style.top=(55+Math.random()*40)+'%';
    d.style.animationDuration=(2.6+Math.random()*2.4)+'s'; box.appendChild(d); setTimeout(function(){ d.remove(); },5200); },420); }
/* VFX stilova napada (art_attack_vfx.py): skill -> stil; custom lik nosi svoj */
/* Identitet borbe po liku: svaki heroj ima svoj stil kontakta,
   skill ga samo nijansira (vatra/krv/pijan/heal/stit), ne brise. */
var HERO_FX={ivek:'vatreni',bozicni:'vatreni',pijani:'divlji',pivek:'otrovni',
 filip:'teski',baba:'sveti',mafija:'brzi',garfield:'divlji',konobar:'boksacki',
 vojnik:'brzi',boksac:'boksacki',doktor:'sveti',svirac:'magijski',gazda:'teski',
 lovac:'brzi',vitez:'macevacki',trgovac:'boksacki',znanstvenik:'otrovni',
 izbacivac:'teski',vatrogasac:'teski',snjegolovac:'brzi',grobar:'divlji',
 lopov:'brzi',svecenik:'sveti',strazar:'macevacki',miner:'vatreni',
 kockar:'magijski',segrt:'teski',stranac:'magijski',bajker:'divlji',
 poslovni:'boksacki',farmer:'sveti',kauboj:'brzi'};
function atkStyleFor(aId,sk){
  var h=C.HEROES[aId];
  if(h&&h.attack)return h.attack;
  if(sk&&sk.fx&&sk.fx.vatra&&aId!=='garfield')return 'vatreni';
  if(HERO_FX[aId])return HERO_FX[aId];
  if(sk){
    if(sk.fx&&sk.fx.vatra)return 'vatreni';
    if(sk.fx&&sk.fx.krv)return 'divlji';
    if(sk.fx&&sk.fx.pijan)return 'otrovni';
    if((sk.team&&sk.team.hp)||(sk.own&&sk.own.hp))return 'sveti';
    if((sk.own&&sk.own.stit)||(sk.team&&sk.team.stit))return 'teski';
    if(sk.aoe)return 'magijski';
    if(sk.t==='rez')return 'macevacki';
    if(sk.t==='ubod')return 'brzi';
  }
  return 'boksacki';
}
function atkFxAt(id,style,big,fromId){
  if(!root||!id)return;
  var u=$('#u-'+id); if(!u)return;
  var live=root.querySelectorAll('.od-atkfx');
  if(live.length>=6)live[0].remove(); /* cap */
  var d=document.createElement('span');
  d.className='od-atkfx'+(big?' big':'')+(calm?' calm':'');
  d.setAttribute('aria-hidden','true');
  d.style.backgroundImage='url(assets/anim-surviving/atk_'+style+'.png)';
  var fu=fromId&&$('#u-'+fromId); if(fu&&fu.getBoundingClientRect().left>u.getBoundingClientRect().left)d.style.transform='scaleX(-1)'; /* smjer napada */
  u.appendChild(d);
  setTimeout(function(){ d.remove(); },calm?360:540);
}
/* VFX MEGAPACK stripovi (art_vfx_megapack.py): isti 8-okvirni format */
function megaFxAt(id,name,big){
  if(!root||!id)return;
  var u=$('#u-'+id); if(!u)return;
  var live=root.querySelectorAll('.od-atkfx');
  if(live.length>=6)live[0].remove();
  var d=document.createElement('span');
  d.className='od-atkfx'+(big?' big':'')+(calm?' calm':'');
  d.setAttribute('aria-hidden','true');
  d.style.backgroundImage='url(assets/anim-surviving/'+name+'.png)';
  u.appendChild(d);
  setTimeout(function(){ d.remove(); },calm?360:540);
}
function burstAt(el,n,cls){ if(!el||calm||opts().lessShake)return; for(var i=0;i<(n||10);i++){ var d=document.createElement('i'); d.className='burst '+(cls||'');
  var _a=i*2.39996; d.style.setProperty('--dx',Math.round(Math.cos(_a)*72)+'px'); d.style.setProperty('--dy',Math.round(-46+Math.sin(_a)*44)+'px');
  d.style.animationDelay=(i*0.012)+'s'; el.appendChild(d); (function(x){ setTimeout(function(){ x.remove(); },950); })(d); } }
function captureRecap(win,cause){ var R=meta.run; if(!R)return;
  lastRecap={win:!!win,cause:cause||'',chapter:R.fa?'Bez fajronta':C.CHAPTERS[R.ci].n,
    room:R.fa?(R.fa.n+' bossova srušeno'):('Soba '+(Math.min(R.col+1,8))+' od 8'),km:R.km||0,tok:R.tok||0,
    gifts:(R.gifts||[]).map(function(g){ return C.GIFTS[g][0]; }),
    team:R.st.map(function(s){ return {id:s.id,n:C.HEROES[s.id].n,hp:Math.round((s.hp||0)*100)}; })}; }
function recapHtml(){ if(!lastRecap)return ''; var r=lastRecap;
  return '<div class="recap" aria-label="Sažetak ekspedicije"><h3>'+(r.win?'Sažetak pobjede':'Sažetak pada')+'</h3>'
   +'<dl><div><dt>Gdje</dt><dd>'+r.chapter+' · '+r.room+'</dd></div>'
   +'<div><dt>Zarada</dt><dd>'+r.km+' KM'+(r.tok?' · '+zet(r.tok):'')+'</dd></div>'
   +(r.cause?'<div><dt>Uzrok</dt><dd>'+r.cause+'</dd></div>':'')
   +'<div><dt>Suveniri</dt><dd>'+(r.gifts.length?r.gifts.join(', '):'nijedan')+'</dd></div></dl>'
   +'<ul class="recapTeam">'+r.team.map(function(s){ return '<li class="'+(s.hp?'':'dead')+'">'+face(s.id)+'<span><b>'+s.n+'</b><small>'+(s.hp?s.hp+' % života':'pao')+'</small></span></li>'; }).join('')+'</ul>'
   +(window.SMORING_MASTERY?'<p class="megaMastery">'+SMORING_MASTERY.line()+'</p>':'')
   +(statLine()?'<p class="megaStats">'+statLine()+'</p>':'')+'</div>'; }

/* ---------- small pieces ---------- */
var NAMES={vatra:'vatra',krv:'krvarenje',pijan:'pijanstvo',snaga:'snaga',stit:'štit',hp:'život',nerv:'živci'},ICON={hp:'zivot',nerv:'nervi'};
var TIPS={
 dim:['Dim','Jedan od pet poroka. Skupljaš ga kartama, trošiš na specijale.'],rakija:['Rakija','Jedan od pet poroka. Skupljaš ga kartama, trošiš na specijale.'],inat:['Inat','Jedan od pet poroka. Skupljaš ga kartama, trošiš na specijale.'],merak:['Merak','Jedan od pet poroka. Skupljaš ga kartama, trošiš na specijale.'],sevdah:['Sevdah','Jedan od pet poroka. Skupljaš ga kartama, trošiš na specijale.'],
 udarac:['Udarac','Vrsta napada. Dobar protiv krhkih i koščatih neprijatelja.'],rez:['Rez','Vrsta napada. Dobar protiv mekih neprijatelja.'],ubod:['Ubod','Vrsta napada. Dobar protiv debele kože.'],
 brzina:['Brzina','Baca se svaki potez. Brži napada prije i može preuzeti napad koji gađa nekog drugog.'],zivot:['Život','Kad padne na nulu, lik je izvan borbe. Kafana ga može vratiti.'],
 nervi:['Živci','Od -30 do +30. Svaki bod mijenja šansu za glavu za 1 %. Na -30 hvata panika i lik preskače potez.'],
 glava:['Kovanica','Za svaku glavu dodaje se snaga iza znaka +. Tko izgubi rundu sudara, gubi jednu kovanicu.'],
 km:['KM','Novac. Trošiš ga na razine, zgrade, likove za šankom i u trgovinama. Ostaje ti i nakon poraza.'],
 zeton:['Žeton','Za žeton naručuješ turu i dobiješ nasumičnog lika. Elita nosi 1, prijeđeno poglavlje 2, a prvi put još 3.'],
 recka:['Recka','Dobiješ je kad ti u turi dođe lik kojeg već imaš. Za recke sam biraš novog lika.'],
 osamucen:['Ošamućen','Ne može igrati i prima 60 % više štete do kraja sljedećeg poteza.'],
 gard:['Obrana','Štit od 9 do 17 za ovaj potez, više s razinom, i +5 živaca. Karte ostaju u ruci.'],
 sloga:['Sloga','Karte istog poroka u istom potezu jačaju jedna drugu: 2 iste +1 snage, 3 iste +2, 4 iste +4.']};
for(var sk0 in C.STATUS)TIPS[sk0]=C.STATUS[sk0];
function ic(n,cls,tip){ return '<img class="ic '+(cls||'')+'" src="'+A+'odred/i_'+n+'.png" alt="'+(TIPS[n]?TIPS[n][0]:'')+'"'+(tip===false?'':' data-tip="'+n+'"')+'>'; }
function km(n){ return '<span class="km novac">'+ic('km')+n+'</span>'; }
function tk(n){ return '<span class="km tk">'+ic('zeton')+n+'</span>'; }
function spr(img,f,cls){ return '<span class="spr '+(cls||'')+'" style="background-image:url('+A+img+'.png);background-size:'+f*100+'% 100%;--p1:'+(f>1?100/(f-1):0)+'%"></span>'; }
function heroSpr(id,cls){
  if(String(id).indexOf('custom_')===0&&window.SMORING_EXPANSION&&SMORING_EXPANSION.customImg){
    var u=SMORING_EXPANSION.customImg(id,'anim');
    if(u)return '<span class="spr '+(cls||'')+'" style="background-image:url('+u+');background-size:600% 100%;--p1:20%"></span>';
  }
  return spr('anim-descent/hero_'+id,6,cls);
}
function face(id,cls){
  if(String(id).indexOf('custom_')===0&&window.SMORING_EXPANSION&&SMORING_EXPANSION.customImg){
    var u=SMORING_EXPANSION.customImg(id,'port');
    if(u)return '<img class="face '+(cls||'')+'" src="'+u+'" alt="">';
  }
  return '<img class="face '+(cls||'')+'" src="'+A+'odred/p_'+id+'.png" alt="">';
}
function foeSpr(e,cls){ var base=e.spr.split('/').pop(); return spr('anim-descent/'+(e.boss?base:'foe_'+base),6,(e.boss?'bos ':'')+(cls||'')); }
function coins(k){ var s=''; for(var i=0;i<k;i++)s+=ic('glava','coin'); return s; }
function list(o){ return Object.keys(o).map(function(k){ return NAMES[k]+' '+(o[k]>0?'+':'')+o[k]; }).join(', '); }
function fxText(sk){ var t=[]; if(sk.fx)t.push('Meta: '+list(sk.fx)+'.'); if(sk.own)t.push('Sebi: '+list(sk.own)+'.'); if(sk.team)t.push('Cijelom odredu: '+list(sk.team)+'.'); if(sk.aoe)t.push('Pogađa i sve ostale, s pola štete.'); if(sk.vs)t.push('Snaga +'+sk.vs[1]+' ako meta ima '+({vatra:'vatru',krv:'krvarenje',pijan:'pijanstvo'})[sk.vs[0]]+'.'); return t.join(' ')||'Bez dodatnog učinka.'; }
function fxIcons(sk){ var s=''; [sk.fx,sk.own,sk.team].forEach(function(o){ if(o)for(var k in o)s+='<span class="fx">'+ic(ICON[k]||k)+o[k]+'</span>'; }); if(sk.aoe)s+='<span class="fx">SVI</span>'; return s; }
function cost(sk){ return Object.keys(sk.cost).map(function(v){ return '<span class="fx">'+ic(v)+sk.cost[v]+'</span>'; }).join(''); }
function pw(sk,lv,add){ return '<span class="pw">'+ic(sk.t)+'<b>'+(sk.b+(lv?C.lvPow(lv):0)+(add||0))+'</b><i>+'+sk.c+'</i></span><span class="coins">'+coins(sk.k)+'</span>'; }
function skillRow(sk,lv,note){ return '<div class="srow v-'+sk.v+'"><div class="shead">'+ic(sk.v)+'<b>'+sk.n+'</b>'+(note?'<span class="note">'+note+'</span>':'')+'</div><div class="snum">'+pw(sk,lv)+(sk.cost?'<span class="cost">Cijena '+cost(sk)+'</span>':'')+'</div><p>'+fxText(sk)+'</p></div>'; }
function weak(e){ return Object.keys(e.res).map(function(t){ var w=e.res[t]>1; return '<span class="res '+(w?'weak':'tough')+'">'+ic(t)+(w?'slab':'otporan')+'</span>'; }).join(''); }
function btn(a,v,txt,cls,dis){ return '<button type="button" class="btn '+(cls||'')+'" data-a="'+a+'" data-v="'+(v===undefined?'':v)+'"'+(dis?' disabled':'')+'>'+txt+'</button>'; }
function price(id){ return Math.round(C.HEROES[id].price*(1-.1*meta.build.kafana)); }
function maxHp(id){ return Math.round(C.HEROES[id].hp*C.lvHp(meta.lv[id]||1)*C.hpMul(meta.build,meta.run?meta.run.gifts:[])); }
function bcost(k){ var c=C.BUILD[k][3][meta.build[k]]; return c?Math.round(c*(1-.08*meta.build.opcina)):0; }
function distTown(){ var t=Object.assign({},meta.build); for(var k in C.DISTRICTS)if(meta.districts[k])t[k]=1; return t; }
function districtHtml(){ var done=Object.keys(meta.done).length;
  return '<section class="districts" aria-label="Četvrti"><h2>🏛 Četvrti <small>kasna gradnja</small></h2>'
  +'<p>Velike četvrti grade se jednom i zauvijek: treba <b>1 nacrt</b> (pada s bossova, ponekad i s elite) i puno KM. '
  +'Imaš nacrta: <b class="bpCount">'+meta.blueprints+'</b>'+(done?'':' · prvo prijeđi jedno poglavlje.')+'</p>'
  +'<div class="distGrid">'+Object.keys(C.DISTRICTS).map(function(k){ var d=C.DISTRICTS[k],built=meta.districts[k],can=!built&&done>0&&meta.blueprints>0&&meta.km>=d[2];
    return '<article class="distCard'+(built?' built':'')+'"><h3>'+d[0]+(built?' ✓':'')+'</h3><p>'+d[1]+'</p><p class="quote">„'+d[3]+'“</p>'
    +(built?'<span class="distDone">Izgrađeno</span>':btn('district',k,'Gradi · 1 nacrt + '+km(d[2]),'gold',!can)
      +'<small class="miss">'+(done<1?'Treba prijeći poglavlje.':meta.blueprints<1?'Fali nacrt — sruši bossa.':meta.km<d[2]?'Fali još '+(d[2]-meta.km)+' KM.':'')+'</small>')
    +'</article>'; }).join('')+'</div></section>'; }
function teamPas(k){ return meta.team.reduce(function(s,id){ return s+(C.HEROES[id].pas[k]||0); },0); }
function shopPrice(p){ return Math.round(p*Math.max(.4,1-.1*meta.build.trznica-teamPas('shop'))); }
function newLv(){ return Math.min(C.MAXLV,Math.max(1,avgLv()-1)+meta.build.regruti); }
function open(ci){ return ci===0||meta.done[C.CHAPTERS[ci-1].id]; }
function beaten(){ return Object.keys(C.HOME).filter(function(b){ return meta.known[b]||(meta.done[C.CHAPTERS[C.HOME[b]].id]&&C.CHAPTERS[C.HOME[b]].boss===b); }); }
function pada(n){ return pl(n,'boss','bossa','bossova'); }
function nextCh(){ for(var i=0;i<C.CHAPTERS.length;i++)if(!meta.done[C.CHAPTERS[i].id])return i; return C.CHAPTERS.length-1; }
function avgLv(){ return Math.round(meta.team.reduce(function(s,id){ return s+meta.lv[id]; },0)/meta.team.length); }
function tipLine(){ return '<p class="tipline">'+ic('pomoc','',false)+'<span><b>Savjet.</b> '+C.util.pick(C.TIPS)+'</span></p>'; }

/* ---------- shell ---------- */
function build(){ root=document.createElement('div'); root.id='odred'; root.setAttribute('role','dialog'); root.setAttribute('aria-label','The Descent'); document.body.appendChild(root);
  root.addEventListener('click',function(e){ var b=e.target.closest('[data-a]'); if(!b||b.disabled)return; hideTip(); var f=ACT[b.dataset.a]; if(f)f(b.dataset.v,b); });
  root.addEventListener('mouseover',function(e){ over(e.target); }); root.addEventListener('focusin',function(e){ over(e.target); });
  root.addEventListener('mouseout',function(e){ if(e.target.closest('[data-tip]'))hideTip(); });
  root.addEventListener('touchstart',function(e){ var t=e.target; clearTimeout(tipT); tipT=setTimeout(function(){ over(t); },380); },{passive:true});
  root.addEventListener('touchend',function(){ clearTimeout(tipT); setTimeout(hideTip,1800); },{passive:true});
  window.addEventListener('resize',function(){ if(shown&&B)lines(); });
  /* the game behind must not hear our keys */
  window.addEventListener('keydown',function(e){ if(!shown)return; e.stopImmediatePropagation(); keys(e); },true);
  window.addEventListener('keyup',function(e){ if(VIL)VIL.keys[e.key.toLowerCase()]=false; },true); }
function hideTip(){ var t=root&&$('.tip'); if(t)t.remove(); }
function over(t){ if(!t.closest)return; var d=t.closest('[data-tip]'); if(d&&TIPS[d.dataset.tip]){ hideTip(); var x=TIPS[d.dataset.tip],el=document.createElement('div'); el.className='tip'; el.innerHTML='<b>'+x[0]+'</b>'+x[1]; root.appendChild(el); var r=d.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight; el.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'; el.style.top=(r.top-h-8>4?r.top-h-8:r.bottom+8)+'px'; }
  var n=t.closest('[data-ins]'); if(n)inspect(n.dataset.ins); }
var bilo=''; /* isti ekran ostaje na istoj visini kad se osvjezi */
function shell(body,cls){ stopVillage(); B=null; var m0=$('main'),ovo=tab+'|'+(cls||'')+'|'+!!meta.run,y=m0&&bilo===ovo?m0.scrollTop:0; bilo=ovo; var t=[['grad','Utvrda','gradi'],['put','Put','ekspedicije'],['odred','Odred','likovi'],['tura','Tura','novi lik'],['knjiga','Pomoć','pravila']];
  root.className='od '+(cls||'')+optCls(); root.innerHTML='<header class="top"><h1>The Descent</h1><nav aria-label="The Descent izbornik">'+t.map(function(x){ return '<button type="button" class="tab" data-a="tab" data-v="'+x[0]+'"'+(tab===x[0]?' aria-current="page"':'')+'>'+ic(x[0],'',false)+'<span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></button>'; }).join('')+'</nav>'+tk(meta.tok)+km(meta.km)+'<button type="button" class="x" data-a="exit" aria-label="Natrag u glavni izbornik" title="Natrag u glavni izbornik">'+ic('izlaz','',false)+'</button></header><main>'+body+'</main>'; if(y)$('main').scrollTop=y; }
function show(t){ if(t)tab=t; ({grad:hub,put:meta.run?map:chapters,odred:squad,tura:tura,knjiga:book})[tab](); }

/* ---------- town: top-down walkable village ---------- */
var dist='trg',flt='svi',grp='kafana';
var VIL=null,vilPos={x:630,y:673};
var VIL_HOUSES=[ /* [key, slotLeft, slotTop] door = left+75, top+118; cetvrti: sjever civic, sredina kafana, zapad obrt, istok trgovina, jug farma; redoslijed = save assign */
 ['put',483,172],['kafana',468,352],['regruti',672,345],['odred',665,180],
 ['opcina',285,168],['zbirka',1015,178],['trofeji',95,185],['stozer',855,175],
 ['kovac',95,525],['radionica',285,518],['alkemicar',102,692],['pivovara',278,685],
 ['trznica',848,518],['riznica',1015,528],['skladiste',1015,692],['ambulanta',848,350],
 ['farma',95,862],['staja',285,855],['straza',102,360],['ceh',292,358],
 ['groblje',102,1032],['zmajevi',1015,1025]];
/* svaka zgrada: [sirina,visina,krov,zid,oblik] */
var VIL_SPEC={
 put:[132,126,'#5a2d20','#3d2c22','board'],kafana:[168,122,'#6e2f1d','#4a3423','kafana'],regruti:[158,132,'#31465e','#3c3a34','hall'],odred:[164,118,'#4b3566','#38303e','arena'],
 opcina:[138,152,'#7a5a1e','#4c4030','tower'],zbirka:[122,146,'#3f5233','#3a382c','narrow'],trofeji:[146,126,'#5e2f45','#40323a','trophy'],stozer:[156,140,'#2e3a4a','#343a42','fort'],
 kovac:[150,124,'#4a241c','#3a2c28','forge'],radionica:[162,112,'#3d4f57','#3d3830','shed'],alkemicar:[126,142,'#27543e','#2f3d33','crooked'],pivovara:[154,128,'#7a4d16','#463522','brew'],
 trznica:[168,110,'#7c3a28','#4a3826','market'],riznica:[140,134,'#6e5c1c','#45402c','vault'],skladiste:[172,108,'#54452f','#3f382e','warehouse'],ambulanta:[142,122,'#6e6258','#55504a','clinic'],
 farma:[164,124,'#5c6e2a','#463a26','barn'],staja:[158,116,'#6b4423','#42301f','stable'],straza:[118,158,'#34465e','#363c44','watch'],ceh:[150,132,'#63303f','#403038','guild'],
 groblje:[144,128,'#3c4148','#33363c','tomb'],zmajevi:[148,150,'#5e2233','#382a30','nest']};
function vilState(){
  if(!meta.vil||!Array.isArray(meta.vil.assign))meta.vil={assign:VIL_HOUSES.map(function(h){ return (h[0]==='put'||h[0]==='odred'||meta.build[h[0]]>0)?h[0]:''; }),timer:{}};
  if(!meta.vil.timer)meta.vil.timer={};
  var now=Date.now(),changed=false;
  for(var k in meta.vil.timer){ if(meta.vil.timer[k].end<=now){ meta.build[k]=Math.max(meta.build[k]||0,meta.vil.timer[k].lv); delete meta.vil.timer[k]; changed=true; } }
  if(changed)save();
  return meta.vil;
}
function vilTime(lv){ return [0,20,45,90][lv]||20; }
function vilFmt(ms){ var sec=Math.max(0,Math.ceil(ms/1000)); return sec>=60?Math.floor(sec/60)+'m '+(sec%60)+'s':sec+'s'; }
var VIL_NPCS=[ /* home = staza/trg ispred vrata, nikad na parceli; wander ostaje blizu doma */
 ['konobar','Željko','Jedan za put? Uvijek jedan za put.',585,512],['baba','Baba Mara','Jesi li jeo? Nisi. Vidim ja.',790,492],
 ['seljak','Seljak','Sarma raste dobro ove godine.',455,1005],['trgovac','Trgovac','Samo danas: sve po duploj cijeni!',790,655],
 ['filip','Filip','Grah se ne žuri. Ni mi nećemo.',585,845],['pivek','Pivek','Jesi vidio kokoš? Opet je pobjegla.',675,345]];
/* Tilemap/PCG grad: parcele na mrezi stupaca/redova s malim deterministickim
   pomakom (jitter iz pozicije, bez randoma pa je grad isti svaki load),
   cetvrti kao zone, ceste kao graf: glavna ulica + dvije avenije + odvojci. */
var VIL_GRID={cols:[95,285,475,665,855,1015],rows:[175,350,520,690,860,1030],tile:190};
var VIL_AVENUES=[492,832];
var VIL_DISTRICTS=[ /* x,y,w,h,ton,natpis,znakX,znakY */
 [70,150,1120,188,'rgba(70,90,140,.16)','OPĆINA · PUT · TRENING',0,0],
 [70,338,1120,162,'rgba(160,60,50,.13)','KAFANA I DRUŠTVO',630,575],
 [70,500,390,340,'rgba(190,110,40,.13)','OBRTNICI',265,466],
 [800,500,390,340,'rgba(60,150,90,.13)','TRŽNICA',1010,466],
 [70,840,390,400,'rgba(120,170,60,.15)','FARMA',265,806],
 [800,840,390,400,'rgba(120,80,160,.12)','VRTOVI',1010,806]];
function vilName(k){ return k==='put'?'Oglasna ploča':k==='odred'?'Trening':C.BUILD[k][0]; }
function vilSub(k){ return k==='put'?'Ekspedicije':k==='odred'?'Odred i razine':(meta.build[k]?'Razina '+meta.build[k]+' od 3':'Nije izgrađeno'); }
function stopVillage(){ if(VIL){ cancelAnimationFrame(VIL.raf); VIL=null; } }
function hub(){ var ci=nextCh(),ch=C.CHAPTERS[ci],boss=C.ENEMIES[ch.boss];
  var info;
  if(infoB){ var b=C.BUILD[infoB],lv=meta.build[infoB],c=bcost(infoB); info='<h2>'+b[0]+'</h2><p>'+b[2]+'</p><p class="quote">„'+b[4]+'“</p><p class="pips">'+[0,1,2].map(function(i){ return '<i class="'+(i<lv?'on':'')+'"></i>'; }).join('')+' Razina '+lv+' od 3</p>'+(vilState().timer[infoB]?'<p class="vilTimer">Gradi se… još '+vilFmt(vilState().timer[infoB].end-Date.now())+'</p>':c?btn('up',infoB,(lv?'Nadogradi':'Izgradi')+' '+km(c)+' · '+vilTime(lv+1)+'s','gold',meta.km<c)+(meta.km<c?'<small class="miss">Fali ti još '+(c-meta.km)+' KM. Zaradi ih u ekspediciji.</small>':''):'<p>Najviša razina.</p>')+(infoB==='kafana'?btn('tab','tura','Naruči turu','ghost'):'')+(lv?btn('move',infoB,'Premjesti na praznu parcelu','ghost'):''); }
  else info='<h2>Ivekova Utvrda</h2><p>Hodaj utvrdom. <b>Tapni praznu parcelu</b> i odaberi zgradu — gradnja košta KM i traje, skela pokazuje napredak. Kuće se nadograđuju na vratima.</p>'+btn('tab','knjiga','Otvori priručnik','ghost');
  var fortLv=1+Object.keys(meta.build).reduce(function(s,k){ return s+meta.build[k]; },0);
  var skulls=''; for(var si=0;si<Math.min(5,Math.ceil(ch.lv/4));si++)skulls+='☠';
  shell('<div class="hub vilhub"><div class="vilwrap"><canvas id="vilcv" aria-label="Ivekova Utvrda: hodaj strelicama, WASD ili tapom, uđi tipkom E"></canvas>'
    +'<div class="vilsay" id="vilsay" role="status"></div>'
    +'<button type="button" class="vilact" id="vilact">Razgovaraj</button>'
    +'<div class="vilbuild" id="vilbuild" hidden></div></div>'
    +'<section class="next"><div class="nboss">'+foeSpr(boss)+'</div><div><h2>'+(meta.run?'Ekspedicija u tijeku':meta.done[ch.id]?'Sva poglavlja su gotova':'Sljedeće: '+ch.n)+'</h2><p>'+(meta.run?(meta.run.fa?'Bez fajronta, na redu je '+(meta.run.fa.n+1)+'. boss.':C.CHAPTERS[meta.run.ci].n+', soba '+(meta.run.col+1)+' od 8.'):ch.d)+'</p><p class="lvl">Preporučena razina <b>'+ch.lv+'</b>, tvoj odred <b class="'+(avgLv()<ch.lv?'bad':'good')+'">'+avgLv()+'</b></p>'+btn(meta.run?'tab':'chapter',meta.run?'put':ci,meta.run?'Nastavi':'Pripremi se','red')+'</div></section><section class="info">'+info+'</section>'+districtHtml()+tipLine()+megaBar()+seenHint('hub','<b>Prvi put ovdje?</b> Prošeći utvrdom do oglasne ploče, pa kreni na Put. KM i žetoni ostaju tvoji i kad padneš.')+'</div>','s-hub');
  bindMega(hub); startVillage(); }
function startVillage(){
  var cv=$('#vilcv'); if(!cv)return;
  var ctx=cv.getContext('2d'),W=1260,H=1320;
  var vst=vilState(); var houses=VIL_HOUSES.map(function(h,i){ var k=vst.assign[i]||'',sp=VIL_SPEC[k]||[150,118,'#444','#333','plot'],sw2=Math.round(sp[0]*.84),sh2=Math.round(sp[1]*.84); return {k:k,plot:i,x:h[1]+75-sw2/2,y:h[2]+118-sh2,roof:sp[2],wall:sp[3],shape:sp[4],w:sw2,h:sh2,doorX:h[1]+75,doorY:h[2]+118}; });
  var npcs=VIL_NPCS.map(function(n,i){ return {id:n[0],name:n[1],say:n[2],x:n[3],y:n[4],tx:n[3],ty:n[4],wait:i*40,dir:1,ph:i*1.7}; });
  var animals=[]; /* postojeci Surviving pet modeli */
  for(var i=0;i<4;i++)animals.push({t:'kokos',x:430+i*42,y:1010+(i%2)*34,tx:0,ty:0,wait:i*30,ph:i});
  animals.push({t:'pas',x:675,y:760,tx:0,ty:0,wait:0,ph:2},{t:'macka',x:585,y:655,tx:0,ty:0,wait:20,ph:4},
    {t:'svinja',x:470,y:1095,tx:0,ty:0,wait:0,ph:1},{t:'koza',x:790,y:1005,tx:0,ty:0,wait:10,ph:5},
    {t:'sova',x:790,y:345,tx:0,ty:0,wait:40,ph:3});
  animals.forEach(function(a){ a.tx=a.x; a.ty=a.y; a.hx=a.x; a.hy=a.y; });
  var trees=[]; [[265,322],[1010,322],[452,985],[838,985],[380,1185],[880,1185]].forEach(function(t){ trees.push({x:t[0],y:t[1],s:.58+((t[0]+t[1])%20)/100}); });
  var lamps=[[645,335],[620,505],[655,670],[625,840],[645,1010],[265,500],[1010,500],[265,840],[1010,840]];
  var imgs={};
  function img(src){ if(!imgs[src]){ var im=new Image(); im.src=src; imgs[src]=im; } return imgs[src]; }
  houses.forEach(function(h){ if(h.k)img(A+'odred/b_'+h.k+'_'+Math.max(1,meta.build[h.k]||1)+'.png'); });
  img(A+'anim-descent/hero_ivek.png'); ['surviving/tlo_sava.png','surviving/rk_stablo0.png','surviving/rk_stablo1.png','surviving/rk_bacva.png','surviving/rk_gajba.png','surviving/rk_stol0.png','surviving/rk_stijena0.png','mega/prop_fence.png','design/rooms/prop_torch.png'].forEach(function(f){ img(A+f); }); npcs.forEach(function(n){ img(A+'anim-descent/hero_'+n.id+'.png'); }); animals.forEach(function(a){ img(A+'surviving/pet_'+a.t+'_list.png'); }); npcs.forEach(function(n){ n.hx=n.x; n.hy=n.y; });
  var V={cv:cv,ctx:ctx,keys:{},joy:{x:0,y:0,on:false},target:null,near:null,nearNpc:null,t:0,last:performance.now(),raf:0,houses:houses,npcs:npcs,animals:animals,trees:trees,lamps:lamps,img:img,W:W,H:H};
  VIL=V; vilTiles(V);
  if(vilSolid(V,vilPos.x,vilPos.y)){ vilPos.x=630; vilPos.y=673; }
  function resize(){ var r=cv.parentElement.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1); V.dpr=d; cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); cv.style.width=r.width+'px'; cv.style.height=r.height+'px'; }
  resize(); V.resize=resize;
  var act=$('#vilact'),say=$('#vilsay'),joy=$('#viljoy'),knob=joy?joy.querySelector('i'):null;
  act.addEventListener('click',function(){ vilInteract(); });
  function setJoy(e){ var r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=Math.hypot(dx,dy)||1,max=r.width/2-8,cl=Math.min(m,max);
    V.joy.x=dx/m*(cl/max); V.joy.y=dy/m*(cl/max); knob.style.transform='translate('+(dx/m*cl)+'px,'+(dy/m*cl)+'px)'; }
  if(joy)joy.addEventListener('pointerdown',function(e){ V.joy.on=true; joy.setPointerCapture(e.pointerId); setJoy(e); e.preventDefault(); });
  if(joy)joy.addEventListener('pointermove',function(e){ if(V.joy.on)setJoy(e); });
  function joyEnd(){ V.joy.on=false; V.joy.x=V.joy.y=0; knob.style.transform=''; }
  if(joy){ joy.addEventListener('pointerup',joyEnd); joy.addEventListener('pointercancel',joyEnd); }
  cv.addEventListener('pointerdown',function(e){ var r=cv.getBoundingClientRect(),cam=vilCam(V);
    var wx=cam.x+(e.clientX-r.left)/r.width*cv.width/cam.z,wy=cam.y+(e.clientY-r.top)/r.height*cv.height/cam.z;
    var plot=null; V.houses.forEach(function(h){ if(wx>h.x-14&&wx<h.x+h.w+14&&wy>h.y-46&&wy<h.y+h.h+18)plot=h; });
    if(plot&&!plot.k){ vilPlotTap(V,plot); return; }
    if(plot&&Math.hypot(vilPos.x-plot.doorX,vilPos.y-plot.doorY)<110){ V.near=plot; vilInteract(); return; }
    V.target={x:wx,y:wy}; });
  function frame(now){
    if(VIL!==V||!cv.isConnected)return;
    var dt=Math.min(.05,(now-V.last)/1000); V.last=now; V.t+=dt;
    var pr=cv.parentElement.getBoundingClientRect(); if(Math.abs(cv.width-pr.width*(V.dpr||1))>3||Math.abs(cv.height-pr.height*(V.dpr||1))>3)resize();
    vilStep(V,dt); vilDraw(V);
    var label=V.nearNpc?('Razgovaraj: '+V.nearNpc.name):V.near?(V.near.k?('Uđi: '+vilName(V.near.k)):'Gradi ovdje'):'';
    if(act.textContent!==label)act.textContent=label;
    act.classList.toggle('ready',!!(V.near||V.nearNpc));
    V.raf=requestAnimationFrame(frame);
  }
  V.say=function(txt){ say.textContent=txt; say.classList.add('on'); clearTimeout(V.sayT); V.sayT=setTimeout(function(){ say.classList.remove('on'); },3400); };
  V.raf=requestAnimationFrame(frame);
}
function vilCam(V){ var cssW=V.cv.width/(V.dpr||1),z=(cssW<560?.60:.78)*(V.dpr||1); return {z:z,x:Math.max(0,Math.min(V.W-V.cv.width/z,vilPos.x-V.cv.width/z/2)),y:Math.max(0,Math.min(V.H-V.cv.height/z,vilPos.y-V.cv.height/z/2))}; }
function vilSolid(V,x,y){
  for(var i=0;i<V.houses.length;i++){ var h=V.houses[i]; if(!h.k)continue; if(x>h.x+8&&x<h.x+h.w-8&&y>h.y+18&&y<h.y+h.h-4)return true; }
  if(vilTileAt(V,'path',x,y)===2)return false; /* door frontage */
  /* ograde/rekviziti prohodni, samo kuce/stabla/kip blokiraju */
  if(Math.hypot(x-630,y-1140)<42)return true; /* spomenik */
  for(var j=0;j<V.trees.length;j++)if(Math.hypot(x-V.trees[j].x,y-(V.trees[j].y+34))<20)return true;
  return x<98||y<182||x>1162||y>1212;
}
function vilStep(V,dt){ var before=Object.keys(vilState().timer).length; vilState(); if(Object.keys(meta.vil.timer).length<before){ hub(); return; }
  var dx=(V.keys.d||V.keys.arrowright?1:0)-(V.keys.a||V.keys.arrowleft?1:0)+V.joy.x;
  var dy=(V.keys.s||V.keys.arrowdown?1:0)-(V.keys.w||V.keys.arrowup?1:0)+V.joy.y;
  if((dx||dy)&&V.target)V.target=null;
  if(!dx&&!dy&&V.target){ var tx=V.target.x-vilPos.x,ty=V.target.y-vilPos.y,d=Math.hypot(tx,ty);
    if(d<8)V.target=null; else { dx=tx/d; dy=ty/d; } }
  var m=Math.hypot(dx,dy); V.moving=m>.12;
  if(V.moving){ dx/=Math.max(1,m); dy/=Math.max(1,m); var sp=235*dt;
    if(!vilSolid(V,vilPos.x+dx*sp,vilPos.y))vilPos.x+=dx*sp;
    if(!vilSolid(V,vilPos.x,vilPos.y+dy*sp))vilPos.y+=dy*sp;
    if(dx)V.dir=dx<0?-1:1; }
  V.near=null; var best=86;
  V.houses.forEach(function(h){ var d=Math.hypot(vilPos.x-h.doorX,vilPos.y-h.doorY); if(d<best){ best=d; V.near=h; } });
  V.nearNpc=null; best=74;
  V.npcs.forEach(function(n){ var d=Math.hypot(vilPos.x-n.x,vilPos.y-n.y); if(d<best){ best=d; V.nearNpc=n; } });
  if(calm)return;
  function freeSpot(x,y){ if(vilSolid(V,x,y))return false;
    for(var i=0;i<V.houses.length;i++){ var h=V.houses[i]; if(x>h.doorX-82&&x<h.doorX+82&&y>h.doorY-128&&y<h.doorY+8)return false; } return true; }
  function wander(o,sp,range){ o.moving=false; if(o.wait>0){ o.wait--; return; }
    var ddx=o.tx-o.x,ddy=o.ty-o.y,d=Math.hypot(ddx,ddy);
    if(d<6){ o.wait=120+Math.random()*260;
      for(var tr=0;tr<8;tr++){ var nx=o.hx+(Math.random()-.5)*range,ny=o.hy+(Math.random()-.5)*range*.55;
        if(freeSpot(nx,ny)){ o.tx=nx; o.ty=ny; break; } o.tx=o.hx; o.ty=o.hy; } return; }
    var mx=o.x+ddx/d*sp*dt,my=o.y+ddy/d*sp*dt;
    if(!freeSpot(mx,my)){ o.tx=o.hx; o.ty=o.hy; o.wait=40; return; }
    o.x=mx; o.y=my; o.moving=true; if(ddx)o.dir=ddx<0?-1:1; }
  V.npcs.forEach(function(n){ if(n!==V.nearNpc)wander(n,36,150); });
  V.animals.forEach(function(a){ wander(a,a.t==='pas'?62:26,a.t==='kokos'?150:190); });
}
function vilInteract(){
  if(!VIL)return;
  if(VIL.nearNpc){ VIL.say(VIL.nearNpc.name+': „'+VIL.nearNpc.say+'“'); sfx('coin'); return; }
  var h=VIL.near; if(!h){ VIL.say('Priđi vratima kuće ili praznoj parceli.'); return; }
  if(!h.k){ vilPlotTap(VIL,h); return; }
  if(vilState().timer[h.k]){ VIL.say(vilName(h.k)+' se gradi — još '+vilFmt(vilState().timer[h.k].end-Date.now())); return; }
  sfx('door');
  if(h.k==='put'){ tab='put'; show(); return; }
  if(h.k==='odred'){ tab='odred'; show(); return; }
  infoB=h.k; hub();
  setTimeout(function(){ var el=$('.info'); if(el)el.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'}); },60);
}
function vilPlotTap(V,plot){
  var st=vilState();
  if(V.moveKey){ var from=st.assign.indexOf(V.moveKey); if(from>=0)st.assign[from]=''; st.assign[plot.plot]=V.moveKey; save(); V.say(vilName(V.moveKey)+' premješteno.'); hub(); return; }
  var box=$('#vilbuild'); if(!box)return;
  var avail=Object.keys(C.BUILD).filter(function(k){ return !meta.build[k]&&st.assign.indexOf(k)<0&&!st.timer[k]; });
  box.hidden=false;
  box.innerHTML='<div class="vilbuildHead"><b>Gradi na parceli</b><button type="button" id="vilbuildX" aria-label="Zatvori">✕</button></div>'
    +(avail.length?avail.map(function(k){ var c=bcost(k); return '<button type="button" class="vilbuildRow" data-build="'+k+'" '+(meta.km<c?'disabled':'')+'><span><b>'+C.BUILD[k][0]+'</b><small>'+C.BUILD[k][2]+'</small></span><em>'+c+' KM<br>'+vilTime(1)+'s</em></button>'; }).join(''):'<p>Sve zgrade su već postavljene.</p>');
  box.querySelector('#vilbuildX').onclick=function(){ box.hidden=true; };
  Array.prototype.forEach.call(box.querySelectorAll('[data-build]'),function(b){ b.onclick=function(){
    var k=b.dataset.build,c=bcost(k); if(meta.km<c)return; meta.km-=c; st.assign[plot.plot]=k;
    st.timer[k]={end:Date.now()+vilTime(1)*1000,lv:1}; save(); sfx('buy'); hub();
    setTimeout(function(){ if(VIL)VIL.say(C.BUILD[k][0]+' se gradi — '+vilTime(1)+'s'); },80);
  }; });
}
function vilRR(ctx,x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function vilLabel(V,cx,py,title,sub,near,small){
  var ctx=V.ctx; ctx.font='700 '+(small?17:22)+'px "Space Grotesk",sans-serif';
  var tw=Math.max(ctx.measureText(title).width+(small?34:44),small?84:120),th=sub?58:38;
  if(sub){ ctx.font='700 16px "Space Grotesk",sans-serif';
    tw=Math.max(tw,ctx.measureText(sub).width+34); }
  if(V.cam&&!near){ var vx0=V.cam.x-30,vx1=V.cam.x+V.cv.width/V.cam.z+30;
    var vy0=V.cam.y-10,vy1=V.cam.y+V.cv.height/V.cam.z+30;
    if(cx<vx0||cx>vx1||py<vy0||py>vy1)return; }
  if(V.cam){ var lo=V.cam.x+tw/2+6,hi=V.cam.x+V.cv.width/V.cam.z-tw/2-6; if(hi>lo)cx=Math.max(lo,Math.min(hi,cx)); }
  V.labels=V.labels||[]; V.labels.push({cx:cx,py:py,tw:tw,th:th,title:title,sub:sub,near:near,small:small});
}
function vilFlushLabels(V){
  var ctx=V.ctx,list=(V.labels||[]).slice(); V.labels=[];
  list.sort(function(a,b){ return a.py-b.py; });
  var placed=[];
  list.forEach(function(L){
    var guard=0;
    while(guard++<8&&placed.some(function(q){ return Math.abs(q.cx-L.cx)<(q.tw+L.tw)/2+4&&Math.abs(q.py-L.py)<(q.th+L.th)/2+3; }))L.py-=L.th+5;
    placed.push(L);
    var x=L.cx-L.tw/2,y=L.py-L.th/2;
    ctx.fillStyle='rgba(0,0,0,.5)'; vilRR(ctx,x+3,y+4,L.tw,L.th,9); ctx.fill();
    var g=ctx.createLinearGradient(0,y,0,y+L.th);
    if(L.near){ g.addColorStop(0,'#ffe97a'); g.addColorStop(1,'#d4af37'); }
    else { g.addColorStop(0,'rgba(43,16,24,.97)'); g.addColorStop(1,'rgba(16,7,12,.97)'); }
    ctx.fillStyle=g; vilRR(ctx,x,y,L.tw,L.th,9); ctx.fill();
    ctx.strokeStyle=L.near?'#120a06':'#d4af37'; ctx.lineWidth=2.5; ctx.stroke();
    ctx.strokeStyle=L.near?'rgba(18,10,6,.55)':'rgba(212,175,55,.45)'; ctx.lineWidth=1;
    vilRR(ctx,x+3.5,y+3.5,L.tw-7,L.th-7,6); ctx.stroke();
    /* corner diamonds */
    ctx.fillStyle=L.near?'#8c1d2c':'#d4af37';
    [[x+7,y+7],[x+L.tw-7,y+7],[x+7,y+L.th-7],[x+L.tw-7,y+L.th-7]].forEach(function(c){
      ctx.beginPath(); ctx.moveTo(c[0],c[1]-4); ctx.lineTo(c[0]+4,c[1]); ctx.lineTo(c[0],c[1]+4); ctx.lineTo(c[0]-4,c[1]); ctx.fill(); });
    ctx.textAlign='center';
    ctx.font='700 '+(L.small?17:22)+'px "Space Grotesk",sans-serif';
    ctx.fillStyle=L.near?'#1a0b0b':'#f6e7c8';
    ctx.fillText(L.title,L.cx,L.sub?y+25:y+L.th/2+7);
    if(L.sub){ ctx.font='700 16px "Space Grotesk",sans-serif';
      ctx.fillStyle=L.near?'#5c2d20':'#ffd977'; ctx.fillText(L.sub,L.cx,y+47); }
  });
}
function vilPoly(ctx,pts,fill,stroke,lw){ ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
  for(var i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]); ctx.closePath();
  if(fill){ ctx.fillStyle=fill; ctx.fill(); } if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw||3; ctx.stroke(); } }
function vilShade(hex,f){ var n=parseInt(hex.slice(1),16),r=Math.min(255,((n>>16)&255)*f),g=Math.min(255,((n>>8)&255)*f),b=Math.min(255,(n&255)*f);
  return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'; }
function vilTower(ctx,x,y,hgt,t){ /* stone tower, conical roof, red banner, torch */
  ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(x+10,y+8,52,14,0,0,7); ctx.fill();
  vilPoly(ctx,[[x-38,y],[x,y+18],[x,y-hgt],[x-38,y-hgt-16]],'#3d3a42','#120a06',3);
  vilPoly(ctx,[[x,y+18],[x+38,y],[x+38,y-hgt-16],[x,y-hgt]],'#57525e','#120a06',3);
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=2;
  for(var i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(x-38,y-hgt*i/5-4); ctx.lineTo(x,y-hgt*i/5+12); ctx.lineTo(x+38,y-hgt*i/5-4); ctx.stroke(); }
  for(var b=0;b<4;b++){ ctx.fillStyle='#4a4652'; ctx.fillRect(x-40+b*21,y-hgt-30,13,16); }
  vilPoly(ctx,[[x-46,y-hgt-14],[x,y-hgt-78],[x+46,y-hgt-14],[x,y-hgt+2]],'#5e2233','#120a06',3);
  vilPoly(ctx,[[x,y-hgt-78],[x+46,y-hgt-14],[x,y-hgt+2]],'#7c2e42',null);
  ctx.strokeStyle='#120a06'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y-hgt-78); ctx.lineTo(x,y-hgt-104); ctx.stroke();
  var wav=calm?0:Math.sin(t*2.6+x)*2.5;
  vilPoly(ctx,[[x,y-hgt-104],[x+34,y-hgt-96+wav],[x,y-hgt-86]],'#a31621','#120a06',2);
  ctx.fillStyle='rgba(255,190,80,.92)'; ctx.fillRect(x-6,y-hgt+26,12,18);
  ctx.strokeStyle='#120a06'; ctx.strokeRect(x-6,y-hgt+26,12,18);
}
function vilWallRun(ctx,x1,y1,x2,y2,hgt){ /* crenellated stone wall along a line */
  var dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),n=Math.floor(len/44);
  if(Math.abs(dy)>Math.abs(dx)){ /* vertical wall: thick band, merlons along it */
    ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(x1-8,y1,30,dy);
    ctx.fillStyle='#45414c'; ctx.fillRect(x1-15,y1,30,dy);
    ctx.fillStyle='#57525e'; ctx.fillRect(x1-15,y1,12,dy);
    ctx.strokeStyle='#120a06'; ctx.lineWidth=3; ctx.strokeRect(x1-15,y1,30,dy);
    ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=2;
    for(var vr=0;vr<=n;vr++){ var vy=y1+dy*vr/n;
      ctx.beginPath(); ctx.moveTo(x1-15,vy); ctx.lineTo(x1+15,vy); ctx.stroke();
      ctx.fillStyle=vr%2?'#55505e':'#4a4652'; ctx.fillRect(x1-19,vy-11,38,22);
      ctx.strokeStyle='#120a06'; ctx.strokeRect(x1-19,vy-11,38,22);
      if(vr%4===2){ ctx.fillStyle='rgba(255,150,60,.3)'; ctx.beginPath(); ctx.arc(x1,vy,17,0,7); ctx.fill();
        ctx.fillStyle='#ff9a3a'; ctx.beginPath(); ctx.ellipse(x1,vy,5,9,0,0,7); ctx.fill();
        ctx.fillStyle='#ffd968'; ctx.beginPath(); ctx.ellipse(x1,vy+2,3,5,0,0,7); ctx.fill(); } }
    ctx.strokeStyle='rgba(212,175,55,.35)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x1+12,y1); ctx.lineTo(x1+12,y2); ctx.stroke();
    return; }
  vilPoly(ctx,[[x1,y1],[x2,y2],[x2,y2-hgt],[x1,y1-hgt]],'#45414c','#120a06',3);
  ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=2;
  for(var r=1;r<3;r++){ ctx.beginPath(); ctx.moveTo(x1,y1-hgt*r/3); ctx.lineTo(x2,y2-hgt*r/3); ctx.stroke(); }
  for(var i=0;i<=n;i++){ var bx=x1+dx*i/n,by=y1+dy*i/n; ctx.fillStyle=i%2?'#55505e':'#4a4652';
    ctx.fillRect(bx-11,by-hgt-16,22,17); ctx.strokeStyle='#120a06'; ctx.strokeRect(bx-11,by-hgt-16,22,17);
    if(i%3===0){ ctx.fillStyle='rgba(70,110,60,.55)'; ctx.fillRect(bx-9,by-hgt+6,18,7); }
    if(i%4===2){ ctx.fillStyle='rgba(255,150,60,.3)'; ctx.beginPath(); ctx.arc(bx,by-hgt-24,17,0,7); ctx.fill();
      ctx.fillStyle='#ff9a3a'; ctx.beginPath(); ctx.ellipse(bx,by-hgt-25,5,9,0,0,7); ctx.fill();
      ctx.fillStyle='#ffd968'; ctx.beginPath(); ctx.ellipse(bx,by-hgt-22,3,5,0,0,7); ctx.fill(); } }
  ctx.strokeStyle='rgba(212,175,55,.35)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x1,y1-hgt+3); ctx.lineTo(x2,y2-hgt+3); ctx.stroke();
}

/* Rogue Adventure/tilemap PCG principi (originalno): strogi modul 30px,
   slojevi ground/path/fence/building/roof/props, occupancy, autotile
   prijelazi po susjedima, door frontage i BFS validacija vrata->vrata grada. */
var VIL_TILE=30,VIL_OX=60,VIL_OY=150,VIL_COLS=40,VIL_ROWS=37;
function vilTiles(V){
  var n=VIL_COLS*VIL_ROWS,L={ground:new Uint8Array(n),path:new Uint8Array(n),fence:new Uint8Array(n),
    building:new Uint8Array(n),roof:new Uint8Array(n),props:new Uint8Array(n),occ:new Uint8Array(n)};
  function id(cx,cy){ return cy*VIL_COLS+cx; }
  function cell(x,y){ return [Math.floor((x-VIL_OX)/VIL_TILE),Math.floor((y-VIL_OY)/VIL_TILE)]; }
  function put(layer,x,y,v){ var c=cell(x,y); if(c[0]>=0&&c[1]>=0&&c[0]<VIL_COLS&&c[1]<VIL_ROWS)L[layer][id(c[0],c[1])]=v; }
  function rect(layer,x,y,w,h,v){ for(var yy=y;yy<y+h;yy+=15)for(var xx=x;xx<x+w;xx+=15)put(layer,xx,yy,v); }
  function line(layer,x1,y1,x2,y2,w,v){ var d=Math.max(Math.abs(x2-x1),Math.abs(y2-y1)),steps=Math.max(1,Math.ceil(d/10));
    for(var i=0;i<=steps;i++)rect(layer,x1+(x2-x1)*i/steps-w/2,y1+(y2-y1)*i/steps-w/2,w,w,v); }
  /* ground: trava / zemlja cetvrti / vrt / trg */
  VIL_DISTRICTS.forEach(function(dz,di){ rect('ground',dz[0],dz[1],dz[2],dz[3],di%2?2:1); });
  [545,745].forEach(function(gx){ rect('ground',gx-78,902,156,118,3); });
  rect('ground',480,1080,300,160,4);
  /* path mreza: glavna ulica, avenije, trg, vrata grada */
  line('path',630,190,630,1245,58,1);
  VIL_AVENUES.forEach(function(ay){ line('path',90,ay,1170,ay,48,1); });
  rect('path',510,1095,240,145,1);
  /* building/roof occupancy + ograda parcele s prolazom ispred vrata */
  V.houses.forEach(function(h){
    rect('building',h.doorX-62,h.doorY-78,124,78,1);
    rect('roof',h.doorX-70,h.doorY-136,140,62,1);
    var x0=h.doorX-78,x1=h.doorX+78,y0=h.doorY-102,y1=h.doorY+14;
    line('fence',x0,y0,x1,y0,8,1); line('fence',x0,y0,x0,y1,8,1); line('fence',x1,y0,x1,y1,8,1);
    line('fence',x0,y1,h.doorX-34,y1,8,1); line('fence',h.doorX+34,y1,x1,y1,8,1);
    /* door frontage: 2 tilea ispred vrata + L odvojak do mreze */
    rect('path',h.doorX-28,h.doorY+2,56,34,2);
    var ry=VIL_AVENUES[0]; VIL_AVENUES.concat([1155]).forEach(function(r){ if(Math.abs(r-h.doorY)<Math.abs(ry-h.doorY))ry=r; });
    if(Math.abs(h.doorX-630)<Math.abs(ry-h.doorY)){ line('path',h.doorX,h.doorY+18,630,h.doorY+18,28,1); }
    else { line('path',h.doorX,h.doorY+18,h.doorX,ry,28,1); }
  });
  /* props occupancy: stabla, lampe, standovi, spomenik (nikad na path/door) */
  V.trees.forEach(function(tr){ rect('props',tr.x-14,tr.y+48,28,28,1); });
  V.lamps.forEach(function(l){ put('props',l[0],l[1],1); });
  [[300,1168],[850,1168],[265,760],[1010,760],[452,985],[838,985]].forEach(function(pr){ rect('props',pr[0]-24,pr[1]-10,48,36,1); });
  rect('props',596,1096,68,58,1);
  for(var i=0;i<n;i++){ if(L.path[i]){ L.fence[i]=0; L.props[i]=0; }
    L.occ[i]=(L.building[i]||L.fence[i]||L.props[i])?1:0; }
  /* validacija: BFS po path sloju od gradskih vrata do svakih vrata kuce;
     ako vrata nisu spojena, urezi L put i ponovi (PCG repair). */
  function bfs(){ var seen=new Uint8Array(n),q=[],g=cell(630,1235),s=id(g[0],g[1]);
    if(!L.path[s])return seen; seen[s]=1; q.push(s);
    while(q.length){ var cur=q.pop(),cx=cur%VIL_COLS,cy=(cur/VIL_COLS)|0;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nx=cx+d[0],ny=cy+d[1];
        if(nx<0||ny<0||nx>=VIL_COLS||ny>=VIL_ROWS)return; var ni=id(nx,ny);
        if(!seen[ni]&&L.path[ni]){ seen[ni]=1; q.push(ni); } }); }
    return seen; }
  var seen=bfs(),ok=0;
  V.houses.forEach(function(h){ var c=cell(h.doorX,h.doorY+18);
    if(!seen[id(c[0],c[1])]){ line('path',h.doorX,h.doorY+18,630,h.doorY+18,28,1);
      for(var j=0;j<n;j++)if(L.path[j]){ L.fence[j]=0; L.props[j]=0; L.occ[j]=L.building[j]?1:0; } } });
  seen=bfs();
  V.houses.forEach(function(h){ var c=cell(h.doorX,h.doorY+18); if(seen[id(c[0],c[1])])ok++; });
  V.tiles=L; V.tileReport={doors:V.houses.length,connected:ok,module:VIL_TILE};
  return L;
}
function vilTileAt(V,layer,x,y){ if(!V.tiles)return 0;
  var cx=Math.floor((x-VIL_OX)/VIL_TILE),cy=Math.floor((y-VIL_OY)/VIL_TILE);
  if(cx<0||cy<0||cx>=VIL_COLS||cy>=VIL_ROWS)return 0;
  return V.tiles[layer][cy*VIL_COLS+cx]; }
function vilOldTile(V,row,cx,cy,x,y){ var im=V.img(A+'surviving/tlo_sava.png'); if(!im.complete||!im.naturalWidth)return false;
  var sx=0; /* isti stari tile, bez sahovnice */ V.ctx.imageSmoothingEnabled=false;
  V.ctx.drawImage(im,sx,row*32,32,32,x,y,VIL_TILE,VIL_TILE); return true; }
function vilDrawTiles(V,layer){
  var ctx=V.ctx,L=V.tiles; if(!L)return;
  function at(cx,cy){ if(cx<0||cy<0||cx>=VIL_COLS||cy>=VIL_ROWS)return 0; return L[layer][cy*VIL_COLS+cx]; }
  for(var cy=0;cy<VIL_ROWS;cy++)for(var cx=0;cx<VIL_COLS;cx++){
    var v=at(cx,cy); if(!v&&layer!=='ground')continue;
    var x=VIL_OX+cx*VIL_TILE,y=VIL_OY+cy*VIL_TILE,hash=(cx*37+cy*61)%7;
    if(layer==='ground'){
      /* stari Surviving pod: trava / suma / selo iz tlo_sava, bez novih boja */
      if(!vilOldTile(V,v===3?4:v===4?5:v===2?4:0,cx,cy,x,y)){
        ctx.fillStyle='#36512e'; ctx.fillRect(x,y,VIL_TILE,VIL_TILE); }
      /* prijelaz trava->put: tamni rub + buseni uz susjeda-put */
      ctx.fillStyle='rgba(24,36,20,.55)';
      if(L.path[cy*VIL_COLS+cx]===0){ var nb=[[0,-1],[0,1],[-1,0],[1,0]];
        for(var d=0;d<4;d++){ var nx=cx+nb[d][0],ny=cy+nb[d][1];
          if(nx>=0&&ny>=0&&nx<VIL_COLS&&ny<VIL_ROWS&&L.path[ny*VIL_COLS+nx]){
            if(d===0)ctx.fillRect(x,y,VIL_TILE,5); if(d===1)ctx.fillRect(x,y+VIL_TILE-5,VIL_TILE,5);
            if(d===2)ctx.fillRect(x,y,5,VIL_TILE); if(d===3)ctx.fillRect(x+VIL_TILE-5,y,5,VIL_TILE); } } }
    } else if(layer==='path'){
      /* stari zemljani put / obala iz tlo_sava */
      if(!vilOldTile(V,v===2?2:5,cx,cy,x,y)){
        ctx.fillStyle='#6e5a40'; ctx.fillRect(x,y,VIL_TILE,VIL_TILE); }
      /* autotile rubovi: strana bez susjeda-puta dobiva kameni rub */
      ctx.fillStyle='#463826';
      if(!at(cx,cy-1))ctx.fillRect(x,y,VIL_TILE,4);
      if(!at(cx,cy+1))ctx.fillRect(x,y+VIL_TILE-4,VIL_TILE,4);
      if(!at(cx-1,cy))ctx.fillRect(x,y,4,VIL_TILE);
      if(!at(cx+1,cy))ctx.fillRect(x+VIL_TILE-4,y,4,VIL_TILE);
      ctx.fillStyle='rgba(212,175,55,.28)';
      if(!at(cx,cy-1)&&!at(cx-1,cy))ctx.fillRect(x,y,7,7);
      if(!at(cx,cy-1)&&!at(cx+1,cy))ctx.fillRect(x+VIL_TILE-7,y,7,7);
      if(!at(cx,cy+1)&&!at(cx-1,cy))ctx.fillRect(x,y+VIL_TILE-7,7,7);
      if(!at(cx,cy+1)&&!at(cx+1,cy))ctx.fillRect(x+VIL_TILE-7,y+VIL_TILE-7,7,7);
    } else if(layer==='fence'){
      /* bez novog fence spritea: parcela je vec oznacena, pod ostaje stari */
    }
  }
}
function vilDraw(V){
  var ctx=V.ctx,cam=vilCam(V),t=V.t; V.cam=cam; V.labels=[];
  ctx.imageSmoothingEnabled=false;
  /* sky: dusk + distant silhouettes + red moon (screen space) */
  var sky=ctx.createLinearGradient(0,0,0,V.cv.height);
  sky.addColorStop(0,'#160a1e'); sky.addColorStop(.5,'#3a1226'); sky.addColorStop(1,'#2a0f18');
  ctx.fillStyle=sky; ctx.fillRect(0,0,V.cv.width,V.cv.height);
  ctx.fillStyle='rgba(255,240,210,.7)';
  for(var st2=0;st2<50;st2++)ctx.fillRect((st2*197)%Math.max(1,V.cv.width),(st2*89)%Math.max(1,V.cv.height*.3),2,2);
  var mmx=V.cv.width*.9,mmy=V.cv.height*.06,mmr=Math.min(26,V.cv.width*.045);
  ctx.fillStyle='rgba(255,90,70,.25)'; ctx.beginPath(); ctx.arc(mmx,mmy,mmr*2.4,0,7); ctx.fill();
  ctx.fillStyle='rgba(226,72,58,.85)'; ctx.beginPath(); ctx.arc(mmx,mmy,mmr,0,7); ctx.fill();
  ctx.fillStyle='rgba(180,50,42,.9)'; ctx.beginPath();
  ctx.arc(mmx-mmr*.35,mmy-mmr*.2,mmr*.18,0,7); ctx.arc(mmx+mmr*.3,mmy+mmr*.35,mmr*.13,0,7); ctx.fill();

  ctx.save(); ctx.scale(cam.z,cam.z); ctx.translate(-cam.x,-cam.y);
  /* outer cliff apron + rectangular fortress ground (aligned border, no diamond) */
  ctx.fillStyle='#241a20'; vilRR(ctx,34,104,1192,1186,26); ctx.fill();
  ctx.fillStyle='#33242b'; vilRR(ctx,48,118,1164,1158,20); ctx.fill();
  ctx.fillStyle='#3d3d2a'; ctx.fillRect(70,150,1120,1090);
  ctx.save(); ctx.beginPath(); ctx.rect(70,150,1120,1090); ctx.clip();
  /* slojevi: ground -> path (autotile) -> fence; building/roof/props idu
     u y-sortiranim drawables ispod, occupancy cuva hodanje i wander */
  vilDrawTiles(V,'ground');
  /* identitet cetvrti: blagi ton tla + obojeni rub zone (ispod puteva, kuca i likova) */
  VIL_DISTRICTS.forEach(function(dz){ ctx.fillStyle=dz[4]; ctx.fillRect(dz[0],dz[1],dz[2],dz[3]);
    ctx.fillStyle=dz[4].replace(/[\d.]+\)$/,'.55)'); ctx.fillRect(dz[0],dz[1],dz[2],4); });
  vilDrawTiles(V,'path');
  vilDrawTiles(V,'fence');
  VIL_DISTRICTS.forEach(function(dz){ if(!dz[6]||V.cv.width<700)return;
    ctx.font='700 16px "Space Grotesk",sans-serif'; ctx.textAlign='center';
    var tw=ctx.measureText(dz[5]).width+26;
    ctx.fillStyle='rgba(16,7,12,.82)'; vilRR(ctx,dz[6]-tw/2,dz[7],tw,26,8); ctx.fill();
    ctx.strokeStyle='rgba(212,175,55,.6)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#e8cf96'; ctx.fillText(dz[5],dz[6],dz[7]+18); });
  ctx.restore();

  /* border walls: straight rectangle, towers on corners, gate front, portal back */
  vilWallRun(ctx,70,150,1190,150,44);
  vilWallRun(ctx,70,150,70,1240,44);
  vilWallRun(ctx,1190,150,1190,1240,44);
  vilTower(ctx,70,158,92,t); vilTower(ctx,1190,158,92,t);
  var pg=ctx.createRadialGradient(630,168,8,630,168,64);
  pg.addColorStop(0,'rgba(190,110,255,.5)'); pg.addColorStop(1,'rgba(120,40,220,0)');
  ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(630,168,64,0,7); ctx.fill();
  ctx.strokeStyle='#8c5ae0'; ctx.lineWidth=7; ctx.beginPath(); ctx.arc(630,196,40,Math.PI,0); ctx.stroke();
  ctx.fillStyle='#2c2038'; ctx.fillRect(583,188,14,44); ctx.fillRect(663,188,14,44);
  ctx.strokeStyle='#120a06'; ctx.lineWidth=3; ctx.strokeRect(583,188,14,44); ctx.strokeRect(663,188,14,44);

  function drawStall(st){ var im=V.img(A+'surviving/rk_stol0.png'),cr=V.img(A+'surviving/rk_gajba.png');
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(st[0]+44,st[1]+54,46,10,0,0,7); ctx.fill();
    if(im.complete&&im.naturalWidth)ctx.drawImage(im,st[0]+8,st[1]-8,72,68);
    if(cr.complete&&cr.naturalWidth)ctx.drawImage(cr,st[0]+72,st[1]+18,44,46); }
  var drawables=[];
  V.houses.forEach(function(h){ drawables.push({y:h.doorY,fn:function(){ vilHouse(V,h); }}); });
  V.trees.forEach(function(tr){ drawables.push({y:tr.y+70,fn:function(){ vilTree(V,tr); }}); });
  [[300,1168,'#6e2f28'],[850,1168,'#274b63']].forEach(function(st){
    drawables.push({y:st[1]+54,fn:function(){ drawStall(st); }}); });
  /* zivi rekviziti u prazninama: bacve, sanduci, ograde, bunar, sijeno */
  [[265,760,'rock'],[1010,760,'crate'],[452,985,'crate'],[838,985,'barrel']].forEach(function(pr){
    drawables.push({y:pr[1]+24,fn:function(){ var px=pr[0],py=pr[1];
      var src=pr[2]==='barrel'?'surviving/rk_bacva.png':pr[2]==='crate'?'surviving/rk_gajba.png':'surviving/rk_stijena0.png';
      var im=V.img(A+src); ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(px,py+22,28,8,0,0,7); ctx.fill();
      if(im.complete&&im.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im,px-24,py-28,48,52); }
    }}); });
  V.lamps.forEach(function(l,i){ drawables.push({y:l[1]+4,fn:function(){ vilLamp(V,l,i); }}); });
  V.npcs.forEach(function(n){ drawables.push({y:n.y+24,fn:function(){ vilActor(V,n.id,n.x,n.y,n.dir,t+n.ph,n===V.nearNpc,false,n.moving); vilBubble(V,n); }}); });
  V.animals.forEach(function(a){ drawables.push({y:a.y+12,fn:function(){ vilAnimal(V,a); }}); });
  drawables.push({y:vilPos.y+26,fn:function(){ vilActor(V,'ivek',vilPos.x,vilPos.y,V.dir||1,t,false,true,V.moving); }});
  drawables.push({y:1152,fn:function(){ /* Spomenik palih, bottom-centre plaza */
    ctx.fillStyle='rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(630,1150,54,13,0,0,7); ctx.fill();
    vilPoly(ctx,[[588,1146],[630,1160],[672,1146],[672,1126],[630,1140],[588,1126]],'#3d3a42','#120a06',3);
    vilPoly(ctx,[[616,1128],[630,1134],[644,1128],[639,1076],[630,1066],[621,1076]],'#3a3642','#120a06',3);
    ctx.fillStyle='#241f2c'; ctx.beginPath(); ctx.arc(630,1060,11,0,7); ctx.fill();
    ctx.strokeStyle='#120a06'; ctx.stroke();
    vilPoly(ctx,[[621,1078],[601,1110],[617,1108]],'#332f3a','#120a06',2);
    vilPoly(ctx,[[639,1078],[659,1110],[643,1108]],'#454150','#120a06',2);
    var sim=V.img(A+'anim-descent/hero_ivek.png');
    if(sim&&sim.complete&&sim.naturalWidth){ ctx.save(); try{ctx.filter='grayscale(1) sepia(.35) brightness(1.15) contrast(1.1)';}catch(e){}
      ctx.imageSmoothingEnabled=false; var fw=sim.naturalWidth/8; ctx.drawImage(sim,0,0,fw,sim.naturalHeight,596,1018,68,86); ctx.restore(); }
    ctx.fillStyle='#d4af37'; ctx.font='700 15px "Space Grotesk",sans-serif'; ctx.textAlign='center'; ctx.fillText('IVEK',630,1142);
    /* izgradjene kasne cetvrti: obojeni stijegovi uz spomenik, po jedan za svaku */
    var distCols={distBanka:'#d4af37',distZitnica:'#e8d44a',distKazaliste:'#a31621',distKartograf:'#3a7a8c',
      distRatnicka:'#8c2e2e',distKafanska:'#b45a1e',distBakina:'#e85a7a'},builtD=Object.keys(C.DISTRICTS).filter(function(k){ return meta.districts[k]; });
    if(builtD.length){ [-58,58].forEach(function(off,side){
      ctx.strokeStyle='#2a1c10'; ctx.lineWidth=4; ctx.beginPath();
      ctx.moveTo(630+off,1146); ctx.lineTo(630+off,1052); ctx.stroke();
      ctx.fillStyle='#d4af37'; ctx.beginPath(); ctx.arc(630+off,1048,4.5,0,7); ctx.fill();
      builtD.forEach(function(k,i){ if(i%2!==side)return; var py=1058+Math.floor(i/2)*22,
          wav=calm?0:Math.sin(t*2.4+i*1.7)*2,dir=off<0?-1:1;
        vilPoly(ctx,[[630+off,py],[630+off+dir*30,py+7+wav],[630+off,py+15]],distCols[k]||'#d4af37','#120a06',2); }); }); }
    var fl2=calm?.85:.85+Math.sin(t*3.2)*.15;
    ctx.fillStyle='rgba(255,110,40,'+(.3*fl2)+')'; ctx.beginPath(); ctx.arc(630,1152,34,0,7); ctx.fill();
    ctx.fillStyle='#ff8a3a'; ctx.beginPath(); ctx.ellipse(630,1150,10,6+fl2*4,0,0,7); ctx.fill();
    ctx.fillStyle='#ffd968'; ctx.beginPath(); ctx.ellipse(630,1150,5,3+fl2*3,0,0,7); ctx.fill();
  }});
  drawables.sort(function(a,b){ return a.y-b.y; }).forEach(function(d){ d.fn(); });

  /* front wall + gate (in front of plaza, below every plot) */
  vilWallRun(ctx,70,1240,583,1240,40); vilWallRun(ctx,677,1240,1190,1240,40);
  vilTower(ctx,70,1248,92,t); vilTower(ctx,1190,1248,92,t);
  ctx.fillStyle='#241019'; ctx.fillRect(585,1196,90,48);
  ctx.strokeStyle='#8a6a2a'; ctx.lineWidth=3; ctx.strokeRect(585,1196,90,48);
  ctx.fillStyle='#d4af37'; ctx.font='700 13px "Space Grotesk",sans-serif'; ctx.textAlign='center';

  /* light fog only */
  for(var fg=0;fg<3;fg++){ var fy2=300+fg*380,fx2=((t*12+fg*360)%(V.W+500))-250;
    var grd=ctx.createRadialGradient(fx2,fy2,10,fx2,fy2,280);
    grd.addColorStop(0,'rgba(190,180,210,.07)'); grd.addColorStop(1,'rgba(190,180,210,0)');
    ctx.fillStyle=grd; ctx.beginPath(); ctx.ellipse(fx2,fy2,300,48,0,0,7); ctx.fill(); }
  vilFlushLabels(V);
  ctx.restore();
  var vg=ctx.createRadialGradient(V.cv.width/2,V.cv.height/2,V.cv.height*.45,V.cv.width/2,V.cv.height/2,V.cv.height*.98);
  vg.addColorStop(0,'rgba(40,20,50,0)'); vg.addColorStop(1,'rgba(8,4,18,.5)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,V.cv.width,V.cv.height);
}
function vilLamp(V,l,i){ var ctx=V.ctx,t=V.t,im=V.img(A+'design/rooms/prop_torch.png');
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(l[0],l[1]+4,16,5,0,0,7); ctx.fill();
  var fl=calm?.9:.9+Math.sin(t*3.4+i*2.3)*.1;
  ctx.fillStyle='rgba(255,140,50,'+(.16*fl)+')'; ctx.beginPath(); ctx.arc(l[0],l[1]-42,34,0,7); ctx.fill();
  if(im.complete&&im.naturalWidth){ ctx.imageSmoothingEnabled=false; ctx.drawImage(im,l[0]-15,l[1]-62,30,60); }
}
/* ---------- evolucije zgrada: ukrasi preko starih kuca, po razini i cetvrti ----------
   Lv1 gola kuca + loncic; Lv2 tenda, zastava cetvrti, cvijece pod prozorima,
   vrtic i fenjeri; Lv3 obje zastave, girlanda, zlatni okvir vrata, veci vrt,
   finial na krovu i krijesnice. Sredina ispred vrata uvijek ostaje slobodna. */
function vilZone(h){ /* boja cetvrti po parceli, ne po zgradi (premjestanje nosi boju mjesta) */
  if(h.doorY<340)return {c:'#3a5a8c',c2:'#d4af37',n:'civic'};
  if(h.doorY<510)return {c:'#a31621',c2:'#e8b64a',n:'kafana'};
  if(h.doorY<850){ if(h.doorX<500)return {c:'#b45a1e',c2:'#e8cf96',n:'obrt'};
    if(h.doorX>800)return {c:'#2e7a4a',c2:'#e8cf96',n:'trgovina'}; return {c:'#a31621',c2:'#e8b64a',n:'kafana'}; }
  if(h.doorX<500)return {c:'#5c7a24',c2:'#e8d44a',n:'farma'};
  if(h.doorX>800)return {c:'#6e3a8c',c2:'#d8a0e8',n:'vrtovi'};
  return {c:'#a31621',c2:'#e8b64a',n:'kafana'};
}
var VIL_MOTIF={kafana:'mug',kovac:'hammer',radionica:'gear',alkemicar:'flask',pivovara:'mug',
  trznica:'coin',riznica:'coin',skladiste:'box',ambulanta:'cross',farma:'wheat',staja:'leaf',
  straza:'shield',ceh:'star',groblje:'cross',zmajevi:'flame',opcina:'star',zbirka:'book',
  trofeji:'star',stozer:'shield',regruti:'shield',put:'flag',odred:'swords'};
function vilMotif(ctx,kind,x,y,s,col){ ctx.fillStyle=col; ctx.strokeStyle=col; ctx.lineWidth=2.4*s;
  if(kind==='cross'){ ctx.fillRect(x-1.6*s,y-6*s,3.2*s,12*s); ctx.fillRect(x-4.5*s,y-2.5*s,9*s,3*s); }
  else if(kind==='coin'||kind==='flask'){ ctx.beginPath(); ctx.arc(x,y,4.6*s,0,7); ctx.fill();
    if(kind==='flask')ctx.fillRect(x-1.4*s,y-8*s,2.8*s,4*s); }
  else if(kind==='star'||kind==='flame'){ ctx.beginPath();
    for(var i=0;i<8;i++){ var a=i*Math.PI/4-Math.PI/2,r=i%2?2.4*s:6*s;
      if(i)ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); else ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r); }
    ctx.closePath(); ctx.fill(); }
  else if(kind==='leaf'||kind==='wheat'){ ctx.beginPath(); ctx.ellipse(x,y,3.4*s,6.4*s,.5,0,7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x-3*s,y+6*s); ctx.lineTo(x+3*s,y-6*s); ctx.stroke(); }
  else if(kind==='shield'){ vilPoly(ctx,[[x-5*s,y-6*s],[x+5*s,y-6*s],[x+5*s,y+1*s],[x,y+7*s],[x-5*s,y+1*s]],col,null); }
  else if(kind==='mug'||kind==='box'||kind==='book'){ ctx.fillRect(x-4.6*s,y-5*s,9.2*s,10*s);
    ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(x-4.6*s,y-5*s,9.2*s,2.6*s); }
  else if(kind==='hammer'||kind==='swords'||kind==='gear'||kind==='flag'){
    ctx.beginPath(); ctx.moveTo(x-5*s,y+6*s); ctx.lineTo(x+5*s,y-6*s);
    ctx.moveTo(x+5*s,y+6*s); ctx.lineTo(x-5*s,y-6*s); ctx.stroke();
    if(kind==='gear'){ ctx.beginPath(); ctx.arc(x,y,3*s,0,7); ctx.fill(); } }
  else { ctx.beginPath(); ctx.moveTo(x,y-6*s); ctx.lineTo(x+5*s,y); ctx.lineTo(x,y+6*s); ctx.lineTo(x-5*s,y); ctx.fill(); }
}
function vilBanner(ctx,x,y,zone,key,flip){ /* okomita zastava uz zid, vrh s motkom */
  ctx.strokeStyle='#2a1c10'; ctx.lineWidth=3; ctx.beginPath();
  ctx.moveTo(x-8,y); ctx.lineTo(x+8,y); ctx.stroke();
  var wav=calm?0:Math.sin(performance.now()/700+x)*1.6;
  vilPoly(ctx,[[x-9,y+2],[x+9,y+2],[x+9+wav*(flip?-1:1),y+44],[x+wav*(flip?-1:1),y+36],[x-9+wav*(flip?-1:1),y+44]],zone.c,'#120a06',2.5);
  ctx.fillStyle=zone.c2; ctx.fillRect(x-9,y+2,18,5);
  vilMotif(ctx,VIL_MOTIF[key]||'diamond',x+wav*.5*(flip?-1:1),y+20,1.25,'#f6e7c8');
}
function vilGarden(ctx,cx,baseY,lv,seed){ /* gredice sa strane, prolaz do vrata slobodan */
  [-1,1].forEach(function(sd){
    var gx=cx+sd*(lv>=3?46:42),gw=lv>=3?34:24;
    ctx.fillStyle='#3a2a18'; vilRR(ctx,gx-gw/2,baseY-9,gw,10,4); ctx.fill();
    ctx.strokeStyle='#120a06'; ctx.lineWidth=2; ctx.stroke();
    if(lv>=3){ ctx.fillStyle='#6e4a28'; /* niska ograda gredice */
      for(var p=0;p<5;p++)ctx.fillRect(gx-gw/2+2+p*(gw-6)/4,baseY-15,3.4,8); }
    var cols=['#e85a7a','#e8d44a','#e8e0f0','#e87a3a'];
    for(var f=0;f<(lv>=3?7:4);f++){ var fx=gx-gw/2+5+((f*13+seed)%Math.max(8,gw-9)),fy=baseY-11-((f*7+seed)%6);
      ctx.strokeStyle='#3a5c2a'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(fx,baseY-3); ctx.lineTo(fx,fy); ctx.stroke();
      ctx.fillStyle=cols[(f+seed)%4]; ctx.beginPath(); ctx.arc(fx,fy,3.2,0,7); ctx.fill();
      ctx.fillStyle='#fff2c8'; ctx.beginPath(); ctx.arc(fx,fy,1.3,0,7); ctx.fill(); }
    if(lv>=3){ ctx.fillStyle='#2f4d2a'; ctx.beginPath(); /* grm u kutu */
      ctx.arc(cx+sd*61,baseY-16,14,0,7); ctx.arc(cx+sd*52,baseY-24,10,0,7); ctx.fill();
      ctx.fillStyle='#3a5c32'; ctx.beginPath(); ctx.arc(cx+sd*58,baseY-22,9,0,7); ctx.fill();
      ctx.fillStyle='#e85a7a'; ctx.beginPath(); ctx.arc(cx+sd*64,baseY-24,3,0,7); ctx.arc(cx+sd*54,baseY-30,3,0,7); ctx.fill(); }
  });
}
function vilEvolve(V,h,lv,cx,baseY){
  if(lv<1)return;
  var ctx=V.ctx,t=V.t,zone=vilZone(h),seed=(h.doorX+h.doorY)%11;
  /* svjetlo ispred vrata raste s razinom */
  var pool=ctx.createRadialGradient(cx,baseY-6,4,cx,baseY-6,34+lv*16);
  pool.addColorStop(0,'rgba(255,190,90,'+(.10+lv*.07)+')'); pool.addColorStop(1,'rgba(255,170,70,0)');
  ctx.fillStyle=pool; ctx.beginPath(); ctx.ellipse(cx,baseY-4,40+lv*15,15+lv*3,0,0,7); ctx.fill();
  if(lv===1){ /* loncic s cvijetom i kameni prag: skroman pocetak */
    ctx.fillStyle='#7a4a2e'; vilPoly(ctx,[[cx+30,baseY-10],[cx+42,baseY-10],[cx+40,baseY],[cx+32,baseY]],'#7a4a2e','#120a06',2);
    ctx.fillStyle='#3a5c2a'; ctx.beginPath(); ctx.arc(cx+36,baseY-14,6,0,7); ctx.fill();
    ctx.fillStyle='#e85a7a'; ctx.beginPath(); ctx.arc(cx+33,baseY-16,2.6,0,7); ctx.arc(cx+39,baseY-13,2.6,0,7); ctx.fill();
    ctx.fillStyle='rgba(120,112,100,.85)'; vilRR(ctx,cx-17,baseY-4,34,5,2); ctx.fill();
    return;
  }
  /* Lv2+: tenda iznad vrata u bojama cetvrti */
  for(var s2=0;s2<6;s2++){ ctx.fillStyle=s2%2?zone.c:'#e8dcc0';
    ctx.beginPath(); ctx.moveTo(cx-27+s2*9,baseY-52); ctx.lineTo(cx-18+s2*9,baseY-52);
    ctx.lineTo(cx-15+s2*9,baseY-42); ctx.lineTo(cx-30+s2*9,baseY-42); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle='#120a06'; ctx.lineWidth=2.5; ctx.beginPath();
  ctx.moveTo(cx-27,baseY-52); ctx.lineTo(cx+27,baseY-52); ctx.lineTo(cx+30,baseY-42); ctx.lineTo(cx-30,baseY-42); ctx.closePath(); ctx.stroke();
  ctx.fillStyle=zone.c2; /* scallop rub tende */
  for(var sc=0;sc<6;sc++){ ctx.beginPath(); ctx.arc(cx-25+sc*10,baseY-41,5,0,Math.PI); ctx.fill(); }
  /* fenjeri ispod rubova tende, trepere */
  [-24,24].forEach(function(off,i){
    var fl=calm?.9:.88+Math.sin(t*3.6+seed+i*2.1)*.12,lx=cx+off,ly=baseY-34;
    ctx.strokeStyle='#2a1c10'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(lx,baseY-42); ctx.lineTo(lx,ly-6); ctx.stroke();
    ctx.fillStyle='rgba(255,170,70,'+(.20*fl)+')'; ctx.beginPath(); ctx.arc(lx,ly,17,0,7); ctx.fill();
    ctx.fillStyle='#2a1c10'; vilRR(ctx,lx-5,ly-7,10,14,3); ctx.fill();
    ctx.fillStyle='rgba(255,205,110,'+fl+')'; vilRR(ctx,lx-3,ly-4,6,8,2); ctx.fill();
  });
  /* cvijece pod prozorima */
  [-38,38].forEach(function(off){
    ctx.fillStyle='#5c3a20'; vilRR(ctx,cx+off-13,baseY-50,26,7,3); ctx.fill();
    ctx.strokeStyle='#120a06'; ctx.lineWidth=2; ctx.stroke();
    var cols=['#e85a7a','#e8d44a','#e87a3a'];
    for(var f=0;f<4;f++){ ctx.fillStyle=cols[(f+seed)%3];
      ctx.beginPath(); ctx.arc(cx+off-9+f*6,baseY-52,3,0,7); ctx.fill(); }
  });
  vilBanner(ctx,cx-52,baseY-84,zone,h.k,false);
  vilGarden(ctx,cx,baseY,lv,seed);
  /* dim iz dimnjaka za kuce s ognjistem */
  if({kafana:1,kovac:1,pivovara:1,farma:1,alkemicar:1}[h.k]&&!calm){
    for(var pu=0;pu<3;pu++){ var ph=((t*.35+pu/3+seed*.07)%1);
      ctx.fillStyle='rgba(220,215,225,'+(.30*(1-ph))+')';
      ctx.beginPath(); ctx.arc(cx+40+ph*14+Math.sin(t+pu)*2,baseY-134-ph*30,4+ph*7,0,7); ctx.fill(); } }
  if(lv<3)return;
  /* Lv3: druga zastava, girlanda preko fasade, zlatni okvir vrata, finial */
  vilBanner(ctx,cx+52,baseY-84,zone,h.k,true);
  ctx.strokeStyle='rgba(20,12,6,.9)'; ctx.lineWidth=2.5; ctx.beginPath();
  ctx.moveTo(cx-58,baseY-86); ctx.quadraticCurveTo(cx,baseY-66,cx+58,baseY-86); ctx.stroke();
  for(var pn=0;pn<9;pn++){ var u=(pn+.5)/9,px=cx-58+116*u,
      py=(1-u)*(1-u)*(baseY-86)+2*u*(1-u)*(baseY-66)+u*u*(baseY-86),
      sway=calm?0:Math.sin(t*2.2+pn+seed)*1.6;
    vilPoly(ctx,[[px-6,py],[px+6,py],[px+sway,py+13]],pn%2?zone.c:zone.c2,'#120a06',1.8); }
  ctx.strokeStyle='#d4af37'; ctx.lineWidth=4; ctx.beginPath(); /* okvir vrata */
  ctx.moveTo(cx-15,baseY-1); ctx.lineTo(cx-15,baseY-40);
  ctx.quadraticCurveTo(cx,baseY-50,cx+15,baseY-40); ctx.lineTo(cx+15,baseY-1); ctx.stroke();
  ctx.strokeStyle='rgba(255,240,190,.8)'; ctx.lineWidth=1.6; ctx.beginPath();
  ctx.moveTo(cx-15,baseY-40); ctx.quadraticCurveTo(cx,baseY-50,cx+15,baseY-40); ctx.stroke();
  /* zlatni finial na sljemenu + rub krova */
  ctx.fillStyle='#d4af37'; ctx.strokeStyle='#120a06'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(cx,baseY-140); ctx.lineTo(cx+6,baseY-130); ctx.lineTo(cx,baseY-121); ctx.lineTo(cx-6,baseY-130);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(255,240,190,.95)'; ctx.beginPath(); ctx.arc(cx,baseY-130,2.2,0,7); ctx.fill();
  /* krijesnice oko vrta */
  if(!calm)for(var ff=0;ff<5;ff++){ var fa=t*.7+ff*1.9+seed,
      fx2=cx+Math.sin(fa)*(38+ff*6),fy2=baseY-16+Math.cos(fa*1.4)*10;
    ctx.fillStyle='rgba(255,225,130,'+(.35+.45*Math.abs(Math.sin(t*2+ff*2)))+')';
    ctx.beginPath(); ctx.arc(fx2,fy2,2.2,0,7); ctx.fill(); }
}
function vilHouse(V,h){
  var ctx=V.ctx,t=V.t,cx=h.doorX,baseY=h.y+h.h;
  if(!h.k){ /* empty plot: foundation stones + small sign */
    ctx.fillStyle='rgba(112,96,58,.38)'; vilRR(ctx,cx-62,baseY-86,124,82,8); ctx.fill();
    ctx.fillStyle='rgba(70,90,48,.7)';
    for(var gt=0;gt<9;gt++)ctx.fillRect(cx-52+(gt*29)%104,baseY-72+(gt*23)%58,12,5);
    ctx.fillStyle='rgba(94,82,68,.9)'; ctx.fillRect(cx-13,baseY-30,26,30);
    ctx.strokeStyle=V.near===h?'#ffdd46':'rgba(212,175,55,.75)'; ctx.lineWidth=3;
    ctx.setLineDash([9,7]); vilRR(ctx,cx-62,baseY-86,124,82,8); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#55505e';
    [[-52,-78],[38,-78],[-52,-16],[38,-16]].forEach(function(c){ ctx.fillRect(cx+c[0],baseY+c[1],14,10); });
    ctx.fillStyle='#4a2f1c'; ctx.fillRect(cx-3,baseY-52,6,34);
    ctx.fillStyle='#2a1c10'; vilRR(ctx,cx-30,baseY-84,60,34,6); ctx.fill();
    ctx.strokeStyle='#d4af37'; ctx.lineWidth=2.5; ctx.stroke();
    ctx.fillStyle='#ffdd46'; ctx.font='700 20px "Space Grotesk",sans-serif'; ctx.textAlign='center';
    ctx.fillText('＋',cx,baseY-60);
    if(V.near===h)vilLabel(V,cx,baseY+22,'Gradi ovdje',null,true,true);
    return;
  }
  var lv=C.BUILD[h.k]?meta.build[h.k]:1,timer=vilState().timer[h.k],raw=!!timer&&!lv;
  /* STARI dizajn kuca: originalni sprite zgrade b_<key>_<lv>.png */
  var w=140,roofTop=baseY-140,topY=baseY-76;
  ctx.fillStyle='rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(cx+8,baseY+8,64,13,0,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,170,70,.13)'; ctx.beginPath(); ctx.ellipse(cx,baseY-2,46,14,0,0,7); ctx.fill();
  var bim=V.img(A+'odred/b_'+h.k+'_'+Math.max(1,lv||1)+'.png');
  if(bim.complete&&bim.naturalWidth){ if(raw)ctx.globalAlpha=.55;
    ctx.drawImage(bim,cx-70,baseY-136,140,140); ctx.globalAlpha=1; }
  else { ctx.fillStyle='#4a3423'; ctx.fillRect(cx-60,baseY-100,120,100);
    ctx.fillStyle='#6e2f1d'; ctx.beginPath(); ctx.moveTo(cx-72,baseY-100); ctx.lineTo(cx,baseY-150); ctx.lineTo(cx+72,baseY-100); ctx.fill(); }
  if(!raw)vilEvolve(V,h,C.BUILD[h.k]?lv:2,cx,baseY); /* ploca/trening stalno Lv2 ukras */
  /* scaffold + timer (CoC) */
  if(timer){ var total=vilTime(timer.lv)*1000,left=Math.max(0,timer.end-Date.now()),prog=1-left/total;
    ctx.strokeStyle='#8a5a34'; ctx.lineWidth=7;
    ctx.beginPath(); ctx.moveTo(cx-w/2-8,baseY); ctx.lineTo(cx-w/2-8,roofTop);
    ctx.moveTo(cx+w/2+8,baseY); ctx.lineTo(cx+w/2+8,roofTop);
    ctx.moveTo(cx-w/2-8,topY); ctx.lineTo(cx+w/2+8,topY);
    ctx.moveTo(cx-w/2-8,baseY-34); ctx.lineTo(cx+w/2+8,baseY-34);
    ctx.moveTo(cx-w/2-8,baseY); ctx.lineTo(cx+w/2+8,roofTop); ctx.stroke();
    ctx.fillStyle='#5c3a20'; ctx.fillRect(cx-52,roofTop-42,104,24);
    ctx.strokeStyle='#d4af37'; ctx.lineWidth=3; ctx.strokeRect(cx-52,roofTop-42,104,24);
    ctx.fillStyle='#7ee08a'; ctx.fillRect(cx-48,roofTop-38,96*prog,16);
    ctx.fillStyle='#fff1d8'; ctx.font='700 18px "Space Grotesk",sans-serif'; ctx.textAlign='center';
    ctx.fillText(''+vilFmt(left),cx,roofTop-24); }
  /* label plate: name + Lv. (reference style) */
  var near=V.near===h,label=vilName(h.k);
  vilLabel(V,cx,baseY+22,label,
    near?(vilSub(h.k)+' — E za ulaz'):(C.BUILD[h.k]?('Lv.'+lv+' / 3 '+'●●●'.slice(0,lv)+'○○○'.slice(0,3-lv)):vilSub(h.k)),near,false);
}
function vilTree(V,tr){
  var ctx=V.ctx,s=tr.s,kind=Math.abs(tr.x*7+tr.y*13)%5;
  var tim=V.img(A+'surviving/rk_stablo'+(kind%2)+'.png');
  if(tim&&tim.complete&&tim.naturalWidth){ ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(tr.x+6,tr.y+70*s,40*s,10*s,0,0,7); ctx.fill();
    ctx.imageSmoothingEnabled=false; ctx.drawImage(tim,tr.x-52*s,tr.y-58*s,104*s,146*s); return; }
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(tr.x+8,tr.y+66*s,42*s,11*s,0,0,7); ctx.fill();
  ctx.fillStyle='#4a2f1c'; ctx.fillRect(tr.x-7*s,tr.y+28*s,14*s,40*s);
  ctx.strokeStyle='#120a06'; ctx.lineWidth=2; ctx.strokeRect(tr.x-7*s,tr.y+28*s,14*s,40*s);
  if(kind===0){ /* pine */
    [['#16281c',-58,34],['#1d3323',-34,44],['#27452c',-8,54]].forEach(function(c){
      ctx.fillStyle=c[0]; ctx.beginPath(); ctx.moveTo(tr.x,tr.y+c[1]*s);
      ctx.lineTo(tr.x+c[2]*s,tr.y+(c[1]+52)*s); ctx.lineTo(tr.x-c[2]*s,tr.y+(c[1]+52)*s); ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.5)'; ctx.stroke(); });
    return;
  }
  var pal=kind===1?['#5e2430','#7c2e3a','#9a4250','#b85a68','#8c3542']
        :kind===2?['#6e3a1c','#8a4d24','#a8662e','#c07f3a','#96582a']
        :['#1e3320','#263f24','#263f24','#2f4d2a','#3a5c32'];
  [[pal[0],0,0,46],[pal[1],-30,20,34],[pal[2],30,20,34],[pal[3],0,-26,36],[pal[4],-16,-8,26]].forEach(function(c){
    ctx.fillStyle=c[0]; ctx.beginPath(); ctx.arc(tr.x+c[1]*s,tr.y+c[2]*s,c[3]*s,0,7); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=2; ctx.stroke(); });
  ctx.fillStyle=kind===1?'#e8a0b0':'#c94a3a';
  for(var i=0;i<7;i++){ ctx.beginPath(); ctx.arc(tr.x+((i*37)%64-32)*s,tr.y+((i*23)%54-24)*s,4.5*s,0,7); ctx.fill(); }
}
function vilActor(V,id,x,y,dir,t,near,isPlayer,moving){
  var ctx=V.ctx,im=V.img(A+'anim-descent/hero_'+id+'.png'); /* stari postojeci spriteovi */
  ctx.fillStyle='rgba(40,25,10,.3)'; ctx.beginPath(); ctx.ellipse(x,y+32,29,9,0,0,7); ctx.fill();
  if(isPlayer){ ctx.strokeStyle='rgba(255,221,70,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y+32,35,11,0,0,7); ctx.stroke(); }
  var bob=(calm||!moving)?0:Math.abs(Math.sin(t*9))*2,fr=(calm||!moving)?0:(Math.floor(t*6)%2);
  ctx.save(); ctx.translate(x,y-bob); ctx.scale(dir<0?-1:1,1);
  if(im.complete&&im.naturalWidth){ var fw=im.naturalWidth/6; ctx.drawImage(im,fr*fw,0,fw,im.naturalHeight,-33,-40,66,72); }
  else { ctx.fillStyle='#f0ddbb'; ctx.fillRect(-18,-34,36,58); }
  ctx.restore();
  if(near&&!isPlayer){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x+22,y-40,11,0,7); ctx.fill();
    ctx.fillStyle='#1a0b0b'; ctx.font='700 15px sans-serif'; ctx.textAlign='center'; ctx.fillText('!',x+22,y-35); }
}
function vilBubble(V,n){
  if(V.nearNpc!==n)return; var ctx=V.ctx;
  ctx.font='700 19px "Space Grotesk",sans-serif'; ctx.textAlign='center';
  var txt=n.name,tw=ctx.measureText(txt).width+28;
  ctx.fillStyle='rgba(255,241,216,.95)'; vilRR(ctx,n.x-tw/2,n.y-96,tw,34,9); ctx.fill();
  ctx.strokeStyle='#2a1608'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#1a0b0b'; ctx.fillText(txt,n.x,n.y-72);
}
function vilAnimal(V,a){ /* Surviving pet sprite sheet, 12 frameova */
  var ctx=V.ctx,t=V.t+a.ph,im=V.img(A+'surviving/pet_'+a.t+'_list.png');
  ctx.fillStyle='rgba(40,25,10,.28)'; ctx.beginPath(); ctx.ellipse(a.x,a.y+16,24,6,0,0,7); ctx.fill();
  var fr=a.moving&&!calm?Math.floor(t*8)%12:0,bob=a.moving&&!calm?Math.abs(Math.sin(t*10))*1.5:0;
  ctx.save(); ctx.translate(a.x,a.y-bob); ctx.scale(a.dir<0?-1:1,1);
  if(im.complete&&im.naturalWidth)ctx.drawImage(im,fr*56,0,56,40,-34,-30,68,49);
  ctx.restore();
}
/* ---------- chapters ---------- */
function chapters(){ if(selCh===null)selCh=nextCh(); if(selCh==='fa')return fajInfo(); var ch=C.CHAPTERS[selCh],boss=C.ENEMIES[ch.boss],ok=open(selCh);
  shell('<div class="two chap">'+chMenu()+'<section class="chd"><div class="pic" style="background-image:url('+A+'odred/bg_'+ch.id+'.png)">'+foeSpr(boss,'idle')+'</div><div class="chb"><h2>'+ch.n+'</h2><p>'+ch.d+'</p><h3>Koga ćeš sresti</h3><ul class="foes">'+ch.foes.concat([ch.elite,ch.boss],(ch.alt||[]).filter(function(b){ return meta.known[b]; })).filter(function(x,i,a){ return a.indexOf(x)===i; }).map(function(id){ var e=C.ENEMIES[id]; return '<li>'+foeSpr(e)+'<span><b>'+e.n+'</b>'+weak(e)+'</span></li>'; }).join('')+'</ul>'+(ch.alt?'<p class="lvl">'+(meta.done[ch.id]?'Na kraju te može dočekati i netko drugi. Boss se bira kad kreneš.':'Kad ga prijeđeš, ovdje se počinju pojavljivati i drugi bossovi.')+'</p>':'')+'</div><div class="chf"><div class="mini">'+meta.team.map(function(id){ return '<span>'+face(id)+'<small>'+meta.lv[id]+'</small></span>'; }).join('')+btn('tab','odred','Promijeni','ghost')+'</div><p class="lvl">Preporučena razina <b>'+ch.lv+'</b>, tvoj odred <b class="'+(avgLv()<ch.lv?'bad':'good')+'">'+avgLv()+'</b></p>'+(meta.build.stozer?'<div class="hards"><span>Težina</span>'+[0,1,2,3].slice(0,meta.build.stozer+1).map(function(h){ return '<button type="button" class="flt" data-a="hard" data-v="'+h+'" aria-pressed="'+((meta.hard||0)===h)+'">'+(h?'+'+h:'Obična')+'</button>'; }).join('')+'</div>':'')+btn('start',selCh,'Kreni u ekspediciju','red',!ok||!meta.team.length)+'</div></section></div>','s-chap'); }
function chMenu(){ var nb=beaten().length;
  return '<div class="menu"><h2>Jelovnik poglavlja</h2><button type="button" class="chrow fa'+(selCh==='fa'?' on':'')+(nb<FAJ?' lock':'')+'" data-a="chapter" data-v="fa">'+ic('boss','',false)+'<span><b>Bez fajronta</b><small>'+(nb<FAJ?'Pobijedi još '+pada(FAJ-nb):meta.rek?'Rekord: '+pada(meta.rek):'Boss za bossom')+'</small></span></button>'+C.CHAPTERS.map(function(c,i){ var o=open(i); return '<button type="button" class="chrow'+(i===selCh?' on':'')+(o?'':' lock')+'" data-a="chapter" data-v="'+i+'">'+foeSpr(C.ENEMIES[c.boss])+'<span><b>'+c.n+'</b><small>'+(meta.done[c.id]?'Prijeđeno':o?'Razina '+c.lv:'Prijeđi prethodno poglavlje')+'</small></span>'+(meta.done[c.id]?ic('tocno','',false):o?'':ic('lokot','',false))+'</button>'; }).join('')+'</div>'; }

/* ---------- squad ---------- */
function squad(){ var h=C.HEROES[selH],own=meta.lv[selH],lv=own||1,inT=meta.team.indexOf(selH)>=0,c=C.lvCost(lv),lock=!!meta.run,off=!own&&meta.offer.indexOf(selH)>=0,rc=own?0:C.RAR[h.rar][4];
  var slots=[0,1,2,3].map(function(i){ var id=meta.team[i]; return id?'<button type="button" class="slot'+(id===selH?' on':'')+'" data-a="hero" data-v="'+id+'">'+face(id)+'<b>'+C.HEROES[id].n+'</b></button>':'<span class="slot empty">Prazno mjesto</span>'; }).join('');
  var roles=['Napadač','Štit','Podrška','Iscjelitelj','Ometač'],old=$('.roster'),keep=old?old.scrollTop:0,cell=function(id){ var l=meta.lv[id]; return '<button type="button" class="hcell'+(id===selH?' on':'')+(l?'':' lock')+'" data-a="hero" data-v="'+id+'">'+face(id)+'<b>'+C.HEROES[id].n+'</b><small>'+(l?'Razina '+l:meta.offer.indexOf(id)>=0?km(price(id)):stars(C.HEROES[id].rar))+'</small>'+(meta.team.indexOf(id)>=0?ic('tocno','mark',false):'')+'</button>'; };
  var fits=function(id){ return flt==='svi'||(flt==='moji'?has(id):flt==='nemam'?!has(id):C.HEROES[id].role===flt); },filters='<div class="flts" role="group" aria-label="Filtar likova">'+[['svi','Svi'],['moji','Moji'],['nemam','Nemam']].concat(roles.map(function(r){ return [r,r]; })).map(function(x){ return '<button type="button" class="flt" data-a="flt" data-v="'+x[0]+'" aria-pressed="'+(flt===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>';
  var grps=[['kafana','Kafanska ekipa'],['regrut','Regruti'],['ivek','Verzije Iveka']],gtabs='<div class="flts grps" role="group" aria-label="Grupa likova">'+grps.map(function(g){ var all=C.HERO_IDS.filter(function(id){ return C.HEROES[id].grp===g[0]; }); return '<button type="button" class="flt" data-a="grp" data-v="'+g[0]+'" aria-pressed="'+(grp===g[0])+'">'+g[1]+' '+all.filter(function(id){ return meta.lv[id]; }).length+'/'+all.length+'</button>'; }).join('')+'</div>';
  var gids=C.HERO_IDS.filter(function(id){ return C.HEROES[id].grp===grp&&fits(id); }),grid=gids.length?'<div class="grid12">'+gids.map(cell).join('')+'</div>':'<p>Nitko ovdje ne odgovara filtru.</p>';
  var act=own?btn('level',selH,lv>=C.MAXLV?'Najviša razina':'Digni na razinu '+(lv+1)+' '+km(c),'gold',lv>=C.MAXLV||meta.km<c)+btn('team',selH,inT?'Makni iz odreda':'Stavi u odred',inT?'ghost':'red',lock||(!inT&&meta.team.length>3)||(inT&&meta.team.length<2)):(off?btn('buy',selH,'Regrutiraj na razini '+newLv()+' '+km(price(selH)),'gold',meta.km<price(selH)):'')+btn('recke',selH,'Uzmi za '+rck(rc),'red',meta.rec<rc)+btn('tab','tura','Naruči turu','ghost');
  var why=!own?(off?(meta.km<price(selH)?'Za šankom je. Fali ti još '+(price(selH)-meta.km)+' KM.':'Za šankom je, pa ga možeš uzeti za KM.'):'Može doći u turi. Na crti imaš '+rck(meta.rec)+'.'):lock?'Odred je na putu pa se sastav ne može mijenjati do kraja ekspedicije.':own&&!inT&&meta.team.length>3?'Odred je pun. Prvo makni nekoga.':own&&lv<C.MAXLV&&meta.km<c?'Za razinu ti fali još '+(c-meta.km)+' KM.':'';
  shell('<div class="two sqv"><div class="roster"><h2>Tvoj odred</h2><div class="slots4">'+slots+'</div><h2>Svi likovi</h2>'+filters+gtabs+grid+'</div><section class="hd"><div class="hdh"><div class="stagelet">'+heroSpr(selH,'idle')+'</div><div><h2>'+h.n+'</h2><p class="role">'+h.role+(own?', razina '+lv:'')+(h.rar?' '+rar(h.rar):'')+'</p><p>'+h.use+'</p><ul class="stats"><li>'+ic('zivot')+'Život <b>'+Math.round(h.hp*C.lvHp(lv))+'</b>'+(own&&lv<C.MAXLV?'<em>'+Math.round(h.hp*C.lvHp(lv+1))+' na sljedećoj</em>':'')+'</li><li>'+ic('brzina')+'Brzina <b>'+h.spd[0]+' do '+h.spd[1]+'</b></li><li>'+ic('snaga',null,false)+'Šteta <b>'+Math.round(C.lvDmg(lv)*100)+' %</b></li></ul></div></div><div class="hact">'+act+(why?'<small class="miss">'+why+'</small>':'')+'</div><p class="identity">Identitet: <b>'+C.identity(selH).title+'</b> · EGO: <b>'+h.sp.n+'</b></p><div class="pas"><b>'+h.pasn+'</b><span>'+h.past+' Radi samo dok je u odredu i na nogama.</span></div><h3>Karte</h3><div class="cards4">'+skillRow(h.sk[0],lv,'3 u špilu')+skillRow(h.sk[1],lv,'2 u špilu')+skillRow(h.sk[2],lv,'1 u špilu')+skillRow(h.sp,lv,'EGO specijal')+'</div></section></div>','s-squad'); $('.roster').scrollTop=keep; }

/* ---------- tura ---------- */
var rev=null,film=null; /* rev: heroes on the tray, already saved; film: the reveal, see odred-tura.js */
function has(id){ return !!meta.lv[id]; }
function pl(n,a,b,c){ var d=n%10,h=n%100; return n+' '+(d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c); }
function zet(n){ return pl(n,'žeton','žetona','žetona'); }
function rck(n){ return pl(n,'recka','recke','recaka'); }
function stars(r){ var s=''; for(var i=0;i<C.RAR[r][1];i++)s+=ic('zvijezda','',false); return '<span class="stars">'+s+'</span>'; }
function rar(r){ return '<span class="rar" style="--r:'+C.RAR[r][5]+'">'+stars(r)+C.RAR[r][0]+'</span>'; }
function newOffer(){ meta.offer=C.offer(has,3); }
function give(id,lv){ var isNew=!meta.lv[id]; meta.lv[id]=lv; if(isNew)mastery(10,id,'Novi lik u odredu: '+C.HEROES[id].n); if(meta.team.length<4&&!meta.run)meta.team.push(id); selH=id; }
function dish(x){ var h=C.HEROES[x.id]; return '<div class="dish" style="--r:'+C.RAR[x.r][5]+'"><span class="plat">'+heroSpr(x.id,'idle')+'<img class="tray" src="'+A+'odred/pladanj.png" alt=""></span><b>'+h.n+'</b>'+rar(x.r)+'<span class="got">'+got(x)+'</span><q>'+C.QUOTE[x.id]+'</q></div>'; }
function got(x){ return x.neu?'Novi lik, '+C.HEROES[x.id].role.toLowerCase():'Već je tu: +'+rck(x.rec); }
function reveal(){ var keys=Object.keys(C.RAR); film=window.ODRED_SHOW({root:root,base:A,calm:calm||opts().lessShake,list:rev,tier:function(x){ return C.RAR[x.r][1]; },color:function(n){ return C.RAR[keys[n-1]][5]; },
  info:function(x){ var r=C.RAR[x.r]; return '<div class="t'+r[1]+'" style="--r:'+r[5]+'"><strong>'+r[0]+'</strong>'+stars(x.r)+'<h2>'+C.HEROES[x.id].n+'</h2><p class="'+(x.neu?'new':'')+'">'+got(x)+'</p><q>'+C.QUOTE[x.id]+'</q></div>'; },
  done:function(){ film=null; if(rev.length<2)rev=null; tura(); ($('.rvf .btn')||$('[data-a=order]')||$('.tab[aria-current]')).focus({preventScroll:true}); }}); }
function tura(){ if(rev)return shell('<div class="room" style="background-image:url('+A+'odred/bg_podrum.png)"><section class="sheet rv"><h2>Željkov pladanj</h2><div class="dishes">'+rev.map(dish).join('')+'</div><div class="opts row rvf">'+btn('tab','tura','Natrag za šank','red')+btn('tab','odred','Pogledaj odred','wood')+'</div></section></div>','s-room');
  var miss=C.missing(has),legs=miss.filter(function(id){ return C.HEROES[id].rar==='legenda'; }).length,bar=meta.offer.filter(function(id){ return !has(id); });
  shell('<div class="two tr"><section class="tl"><div class="pult" style="background-image:url('+A+'odred/bg_podrum.png)">'+heroSpr('konobar','idle')+'<span class="plat"><img class="lid" src="'+A+'odred/klos.png" alt=""><img class="tray" src="'+A+'odred/pladanj.png" alt=""></span></div><h2>Naruči turu</h2>'
  +(miss.length?'<p>Željko donese pladanj pod poklopcem. Ispod je netko tko želi u tvoj odred.</p><div class="opts row">'+btn('order',1,'1 tura '+tk(1),'red',meta.tok<1)+btn('order',5,'5 tura '+tk(5),'gold',meta.tok<5||miss.length<5)+'</div>'+(meta.tok<1?'<small class="miss">Nemaš žetona. Elita nosi 1, prijeđeno poglavlje 2, a prvi put još 3.</small>':''):'<p><b>Svi su već za tvojim stolom.</b> Nema više nikoga ispod poklopca.</p>')
  +'<h3>Šanse</h3><ul class="odds">'+Object.keys(C.RAR).map(function(r){ var all=C.HERO_IDS.filter(function(id){ return C.HEROES[id].rar===r; }); return '<li>'+rar(r)+'<b>'+Math.round(C.RAR[r][2]*100)+' %</b><small>imaš '+all.filter(has).length+' od '+all.length+'</small></li>'; }).join('')+'</ul>'+(miss.length?'<p class="lvl">'+(legs?'Legenda dolazi najkasnije za <b>'+pl(Math.max(1,C.PITY-meta.pity),'turu','ture','tura')+'</b>. ':'')+'Nakon dva ista gosta zaredom sljedeći je sigurno nov.</p>':'')+'</section>'
  +'<section class="tb"><div><h2>Za šankom</h2><p>Ovi bi došli i za KM. Mijenjaju se kad završiš ekspediciju.</p></div>'+(bar.length?'<div class="offers">'+bar.map(function(id){ var h=C.HEROES[id],p=price(id); return '<div class="offer"><button type="button" class="who2" data-a="hero" data-v="'+id+'" aria-label="'+h.n+', pogledaj karte">'+face(id)+'<b>'+h.n+'</b>'+rar(h.rar)+'<small>'+h.role+'</small></button>'+btn('buy',id,km(p),'gold',meta.km<p)+'</div>'; }).join('')+'</div>':'<p class="miss">'+(miss.length?'Šank je prazan. Novi dolaze nakon iduće ekspedicije.':'Nema više nikoga.')+'</p>')
  +'<div><h2>Željkova crta</h2><p>Kad ti dođe netko koga već imaš, Željko upiše recke. Za njih sam biraš lika.</p></div><p class="crta">'+ic('recka')+'<b>'+rck(meta.rec)+'</b></p><ul class="odds">'+Object.keys(C.RAR).map(function(r){ return '<li>'+rar(r)+'<b>'+rck(C.RAR[r][4])+'</b></li>'; }).join('')+'</ul>'+(miss.length?btn('flt','nemam','Odaberi lika','wood'):'')+'</section></div>','s-tura'); }

/* ---------- handbook ---------- */
function book(){ var wc=function(a,b){ return Math.round(C.winChance(a,b)*100); },ex=[{b:5,c:5,k:2,p:.5},{b:4,c:4,k:2,p:.5}];
  var toc=[['ukratko','Ukratko'],['potez','Jedan potez'],['sudar','Sudar'],['zivci','Živci'],['poroci','Poroci i sloga'],['vrste','Vrste napada'],['statusi','Statusi'],['prag','Ošamućenost'],['karta','Ekspedicija'],['fajrontp','Bez fajronta'],['tura','Tura i žetoni'],['gradp','Grad i KM']];
  shell('<div class="two bk"><nav class="toc" aria-label="Sadržaj priručnika">'+toc.map(function(t){ return '<button type="button" data-a="toc" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+btn('tut','','Ponovi vodič u borbi','ghost')+btn('old','','Stara arkadna verzija','ghost')+'</nav><article class="page">'
  +'<h2 id="b-ukratko">Ukratko</h2><p>Vodiš četiri lika kroz '+C.CHAPTERS.length+' poglavlja. Svaki potez neprijatelji unaprijed pokažu što spremaju i koga gađaju. Ti svakom liku daš jednu kartu i metu, pa se svi napadi odigraju odjednom.</p><p>Cilj je da tvoje karte <b>presretnu</b> njihove napade i pobijede ih u sudaru. Tko izgubi sudar, ne napadne.</p>'
  +'<h2 id="b-potez">Jedan potez</h2><ol><li>Pogledaj oznake iznad neprijatelja: vrsta napada, snaga, broj kovanica i lice onoga koga gađaju.</li><li>Svakom liku odaberi jednu od dvije karte. Igra odmah predloži metu, a ti je možeš promijeniti klikom na neprijatelja.</li><li>Ispod karte piše procjena, na primjer „Povoljno 71 %“.</li><li>Klikni <b>Kreni</b>. Tko nema kartu, sam se brani.</li></ol><p>Ne znaš što bi? Klikni <b>Predloži</b> i igra složi razuman potez koji još možeš mijenjati.</p>'
  +'<h2 id="b-sudar">Sudar</h2><p>Sudar nastaje kad napadneš neprijateljev napad koji <b>gađa tebe</b>, ili kad si <b>brži</b> od njega pa mu ukradeš napad namijenjen drugome. Inače je tvoj napad slobodan udarac: sigurno pogađa, ali njegov i dalje prolazi.</p><p>U sudaru obje strane bacaju kovanice. Snaga je broj na karti plus dodatak za svaku glavu. Niža snaga gubi jednu kovanicu, i tako dok netko ne ostane bez njih. Pobjednik napada kovanicama koje su mu ostale.</p><div class="ex"><div>'+pw({b:5,c:5,k:2,t:'ubod'})+'</div><span>protiv</span><div>'+pw({b:4,c:4,k:2,t:'udarac'})+'</div><b>'+wc(ex[0],ex[1])+' % za prvu kartu</b></div><p>Više kovanica znači više života u sudaru. Veća snaga znači češću pobjedu u rundi. Karta s jednom jakom kovanicom je kockanje.</p>'
  +'<h2 id="b-zivci">Živci</h2><p>'+ic('nervi')+' Idu od -30 do +30. Na nuli glava pada u 50 % slučajeva, na +30 u 80 %, na -30 u 20 %. Rastu kad dobiješ sudar, pobijediš neprijatelja ili se braniš. Padaju kad izgubiš sudar ili ti padne suborac. Na -30 lika hvata panika i preskače potez.</p>'
  +'<h2 id="b-poroci">Poroci i sloga</h2><p>Svaka karta nosi jedan od pet poroka:</p><ul class="inl">'+Object.keys(C.VICES).map(function(v){ return '<li>'+ic(v)+C.VICES[v]+'</li>'; }).join('')+'</ul><p><b>Skupljanje.</b> Odigrana karta doda jedan svoj porok u zajedničku zalihu na vrhu ekrana. Zalihom plaćaš specijale.</p><p><b>Sloga.</b> Više karata istog poroka u istom potezu: 2 iste daju +1 snage, 3 iste +2, a 4 iste +4 svakoj od njih.</p>'
  +'<h2 id="b-vrste">Vrste napada</h2><ul class="inl">'+Object.keys(C.TYPES).map(function(v){ return '<li>'+ic(v)+C.TYPES[v]+'</li>'; }).join('')+'</ul><p>Svaki neprijatelj je slab ili otporan na neke vrste. Prijeđi mišem preko njega (na mobitelu drži prst) i pročitaj što mu smeta.</p>'
  +'<h2 id="b-statusi">Statusi</h2><dl>'+Object.keys(C.STATUS).map(function(k){ return '<dt>'+ic(k)+C.STATUS[k][0]+'</dt><dd>'+C.STATUS[k][1]+'</dd>'; }).join('')+'</dl>'
  +'<h2 id="b-prag">Ošamućenost</h2><p>'+ic('osamucen')+' Crtice na traci života su pragovi. Kad život padne ispod praga, lik je ošamućen: ne igra i prima 60 % više štete do kraja sljedećeg poteza. Vrijedi i za tebe. Bossovi imaju dva praga i svaki treći potez spremaju veliki napad na sve.</p>'
  +'<h2 id="b-karta">Ekspedicija</h2><dl>'+Object.keys(C.NODE).map(function(k){ return '<dt>'+ic(k,'',false)+C.NODE[k][0]+'</dt><dd>'+C.NODE[k][1]+'</dd>'; }).join('')+'</dl><p>Život i pola živaca prenose se iz borbe u borbu. Suveniri vrijede do kraja ekspedicije.</p>'
  +'<h2 id="b-fajrontp">Bez fajronta</h2><p>Kad pobijediš tri bossa, na vrhu popisa poglavlja otvara se borba bez kraja. Pobijeđeni bossovi vraćaju se nasumično, svaki put razinu jači. Između borbi biraš suvenir ili marendu. Možeš otići kad želiš, a rekord se pamti.</p><p>I u prijeđenim poglavljima boss više nije uvijek isti: neki se pojavljuju tek kad se vratiš.</p>'
  +'<h2 id="b-tura">Tura i žetoni</h2><p>'+ic('zeton')+' Za jedan žeton Željko donese jednog nasumičnog lika. Žetone nose elite (1) i prijeđena poglavlja (2, a prvi put još 3).</p><ul class="inl">'+Object.keys(C.RAR).map(function(r){ return '<li>'+rar(r)+Math.round(C.RAR[r][2]*100)+' %</li>'; }).join('')+'</ul><p>Legenda dolazi najkasnije u '+C.PITY+'. turi. Legende igraju neobičnije, pa svako poglavlje možeš prijeći i bez njih.</p><p>'+ic('recka')+' Za lika kojeg već imaš dobiješ recke, za rjeđeg više. Za recke sam odabereš koga želiš: '+Object.keys(C.RAR).map(function(r){ return C.RAR[r][0]+' '+C.RAR[r][4]; }).join(', ')+'. Uz to tri lika uvijek stoje za šankom i dolaze za KM.</p>'
  +'<h2 id="b-cetvrti">Četvrti i nacrti</h2><p>Četvrti su kasna, skupa gradnja u Utvrdi: svaka traži <b>1 nacrt</b> i puno KM, gradi se jednom i vrijedi zauvijek. Nacrt uvijek pada s bossa poglavlja, ponekad s elite i u Bez fajronta.</p><dl>'+Object.keys(C.DISTRICTS).map(function(k){ return '<dt>'+C.DISTRICTS[k][0]+' ('+C.DISTRICTS[k][2]+' KM)</dt><dd>'+C.DISTRICTS[k][1]+'</dd>'; }).join('')+'</dl><p><b>Identitet i EGO:</b> svaki lik ima identitet (uloga + pasivna sposobnost) i EGO specijal koji plaćaš porocima. Živci (SP) mijenjaju šansu da kovanica padne na glavu, a pragovi na traci života pokazuju gdje nastupa ošamućenost.</p>'
  +'<h2 id="b-gradp">Grad i KM</h2><p>KM zaradiš u borbama i ostaju tvoje i kad izgubiš. Najbrže ćeš ojačati ako prvo digneš razine četvorici koju stvarno igraš.</p><dl>'+Object.keys(C.BUILD).map(function(k){ return '<dt>'+C.BUILD[k][0]+'</dt><dd>'+C.BUILD[k][2]+'</dd>'; }).join('')+'</dl>'+megaBar()+'</article></div>','s-book'); bindMega(book); }

/* ---------- expedition map ---------- */
function startRun(ci){ lastRecap=null; statBump(function(d){ d.runs++; }); var ch=C.CHAPTERS[ci]; meta.run={boss:meta.done[ch.id]?C.util.pick([ch.boss].concat(ch.alt||[])):ch.boss,hard:Math.min(meta.hard||0,meta.build.stozer),ci:ci,col:0,at:-1,map:C.makeMap(),gifts:[],nazar:true,km:0,st:meta.team.map(function(id){ return {id:id,hp:1,nerv:meta.districts.distKazaliste?12:0}; })}; meta.run.gifts=C.giftChoices([],meta.build.skladiste); save(); tab='put'; map(); }
function reach(R){ return R.at<0?[0]:R.map[R.col-1][R.at].to; }
function map(){ var R=meta.run; if(R.room)return ROOM[R.room](); var ch=C.CHAPTERS[R.ci],go=reach(R),n=R.map.length,ln='',nodes='';
  var pos=function(x,y){ var c=R.map[x],jit=Math.sin((x*7+y*13+ch.id.length)*2.39)*3.4;
    return [(x+.5)/n*100,Math.max(9,Math.min(91,(y+.5)/c.length*100+(c.length>1?jit:0)))]; };
  R.map.forEach(function(c,x){ c.forEach(function(nd,y){ var pp=pos(x,y); (nd.to||[]).forEach(function(j){ var qq=pos(x+1,j),lit=(R.path||[])[x]===y&&((R.path||[])[x+1]===j||(x+1===R.col));
      ln+='<path d="M'+pp[0]+' '+pp[1]+' Q'+((pp[0]+qq[0])/2)+' '+((pp[1]+qq[1])/2+((x+y)%2?2.2:-2.2))+' '+qq[0]+' '+qq[1]+'" class="road'+(lit?' lit':'')+'"/>'; });
    var was=(R.path||[])[x]===y,can=x===R.col&&go.indexOf(y)>=0;
    nodes+='<button type="button" class="node n-'+nd.t+(was?' was':'')+(can?' can':'')+(nd.t==='boss'?' bossnode':'')+(nd.t==='elita'?' elitenode':'')+'" style="left:'+pp[0]+'%;top:'+pp[1]+'%" data-a="node" data-v="'+y+'" data-ins="n:'+nd.t+'"'+(can?'':' disabled')+' aria-label="'+C.NODE[nd.t][0]+'"><span class="medal">'+ic(nd.t,'',false)+'</span><span class="nlab">'+C.NODE[nd.t][0]+'</span>'+(was?'<span class="ndone">✓</span>':'')+'</button>'; }); });
  var coachAt=R.col>0&&R.path&&R.path[R.col-1]!==undefined?pos(R.col-1,R.path[R.col-1]):[6.5,50];
  var coach='<div class="coach2 heli2" style="left:'+coachAt[0]+'%;top:'+coachAt[1]+'%" aria-hidden="true"><img src="'+A+'odred/heli.png" alt=""><i class="rotor"></i></div>';
  var scenery='<svg class="mapscen" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">'
    +'<path d="M0 210 L120 90 L210 190 L330 60 L450 200 L560 110 L680 210 L790 70 L900 190 L1000 120 L1000 420 L0 420 Z" fill="#0d1626"/>'
    +'<path d="M0 300 L160 210 L320 300 L500 220 L680 310 L840 230 L1000 300 L1000 420 L0 420 Z" fill="#0a1018"/>'
    +'<g fill="#060a10"><path d="M70 330 l16-58 16 58 Z"/><path d="M105 338 l13-46 13 46 Z"/><path d="M860 330 l16-62 16 62 Z"/><path d="M900 340 l12-44 12 44 Z"/><path d="M470 350 l14-50 14 50 Z"/></g>'
    +'<g fill="#131c2c"><rect x="238" y="258" width="34" height="52"/><path d="M232 258 L255 232 L278 258 Z"/><rect x="718" y="248" width="30" height="58"/><path d="M712 248 L733 224 L754 248 Z"/></g>'
    +'<g fill="#ffca7a" opacity=".85"><rect x="250" y="276" width="7" height="10"/><rect x="728" y="268" width="7" height="10"/></g></svg>';
  shell(seenHint('map','<b>Karta:</b> biraj osvijetljenu sobu — natrag se ne može. Elita nosi žeton, kafana liječi, događaj je kocka s oznakom rizika.')
    +'<div class="mapv"><div class="maph"><div><h2>'+ch.n+'</h2><p id="od-ins">Odaberi osvijetljenu sobu. Natrag se ne može.</p></div>'
    +'<span class="mapday">Soba '+(Math.min(R.col+1,8))+' / 8</span>'+btn('quit','','Odustani','ghost')+'</div>'
    +'<div class="mapb ddmap" style="background-image:url('+A+'odred/bg_'+ch.id+'.png)">'+scenery
    +'<div class="mapin"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+ln+'</svg>'+nodes+coach+'</div>'
    +'<div class="regionplate"><small>Regija</small><b>'+ch.n+'</b></div></div>'
    +'<div class="mapf">'+party(R)+gifts(R)+'</div></div>','s-map');
  var mb=$('.mapb'); mb.scrollLeft=(R.col+.5)/n*mb.scrollWidth-mb.clientWidth/2; }
function party(R){ return '<ul class="party">'+R.st.map(function(s){ var m=maxHp(s.id); return '<li class="'+(s.hp?'':'dead')+'">'+face(s.id)+'<div><b>'+C.HEROES[s.id].n+'</b><span class="bar"><i style="width:'+s.hp*100+'%"></i></span><small>'+(s.hp?Math.round(s.hp*m)+' / '+m+' &nbsp; '+ic('nervi')+(s.nerv>0?'+':'')+s.nerv:'Pao. Kafana ga može dići.')+'</small></div></li>'; }).join('')+'</ul>'; }
function gifts(R){ return '<div class="gifts"><h3>Suveniri</h3>'+(R.gifts.length?'<ul>'+R.gifts.map(function(g){ var x=C.GIFTS[g]; TIPS['g_'+g]=[x[0],x[2]]; return '<li tabindex="0" data-tip="g_'+g+'"><img src="'+A+x[1]+'.png" alt="'+x[0]+'"></li>'; }).join('')+'</ul>':'<p>Još nijedan. Dobiješ ih nakon borbe.</p>')+'</div>'; }
function enter(y){ var R=meta.run,t=R.map[R.col][y].t; R.cur=y; sfx('door'); if(t==='borba'||t==='elita'||t==='boss')return fight(t); R.room=t; if(t==='blago')R.gt=['Škrinja u kutu','Netko je ovo sakrio. Loše.']; if(t==='dogadaj')R.ev=C.util.irnd(0,C.EVENTS.length-1); save(); map(); }
function step(){ var R=meta.run; if(R.fa)return fajNext(R); (R.path=R.path||[])[R.col]=R.at=R.cur; R.room=R.offer=R.shop=null; R.col++; save(); map(); }
function scene(title,text,body,foot){ var R=meta.run; shell('<div class="room" style="background-image:url('+A+'odred/bg_'+C.CHAPTERS[R.ci].id+'.png)"><section class="sheet"><h2>'+title+'</h2><p>'+text+'</p>'+body+(foot||'')+'</section><div class="mapf">'+party(R)+gifts(R)+'</div></div>','s-room'); }
function giftBtn(g,a,extra,dis){ var x=C.GIFTS[g],syn=meta.run?C.giftSynergy(g,meta.run.gifts,meta.team):'';
  return '<button type="button" class="gift'+(syn?' syn':'')+'" data-a="'+a+'" data-v="'+g+'"'+(dis?' disabled':'')+'><img src="'+A+x[1]+'.png" alt=""><b>'+x[0]+'</b><span>'+x[2]+'</span>'+(syn?'<span class="synHint">Sinergija: '+syn+'</span>':'')+(extra||'')+'</button>'; }
function giftScreen(){ var R=meta.run,n=3+(R.gifts.indexOf('magnetic')>=0?1:0); if(!R.offer){ R.offer=C.giftChoices(R.gifts,n); save(); } if(!R.offer.length)return step(); scene(R.gt[0],R.gt[1]+' Odaberi jedan suvenir. Vrijedi do kraja ekspedicije.'+(meta.seen.gift?'':' Zlatno svijetli onaj koji se slaže s tvojim odredom.'),'<div class="giftrow">'+R.offer.map(function(g){ return giftBtn(g,'gift'); }).join('')+'</div>',btn('step','','Preskoči','ghost')); }
function shop(){ var R=meta.run,p=shopPrice(45+R.ci*8),ph=Math.round(shopPrice(35)*(meta.districts.distZitnica?.5:1)),pr=shopPrice(50); if(!R.shop){ R.shop=C.giftChoices(R.gifts,3); save(); } var down=R.st.some(function(s){ return !s.hp; });
  scene('Trgovina na uglu','Imaš '+km(meta.km)+' Prodavač ne vraća sitno.','<div class="giftrow">'+R.shop.map(function(g){ return giftBtn(g,'buygift',km(p),meta.km<p); }).join('')+'</div><div class="opts">'+btn('buyheal','','Topli obrok: svi vrate 30 % života '+km(ph),'wood',meta.km<ph)+(down?btn('buyrev','','Digni sve pale na 40 % života '+km(pr),'wood',meta.km<pr):'')+'</div>',btn('leave','','Idi dalje','red')); }
function rest(){ scene('Kafana uz put','Stol je slobodan, a peć topla. Imate vremena za jedno.','<div class="opts">'+btn('eat','','Ručak: svi vrate 40 % života, a pali ustaju','wood')+btn('sing','','Pjesma: svi dobiju +15 živaca i vrate 10 % života','wood')+'</div>'); }
function event(){ var e=C.EVENTS[meta.run.ev];
  scene(e.n,e.t+(meta.seen.event?'':' Oznaka iznad izbora kaže je li to kocka, ulog ili sigurna opcija.'),
   '<div class="opts">'+e.o.map(function(o,i){ var r=C.eventRisk(o[2]);
     return btn('choose',i,'<span class="risk r-'+r.k+'" title="'+r.d+'">'+r.t+'</span><b>'+o[0]+'</b><span>'+o[1]+'</span>','wood riskBtn',o[2].pay>meta.km); }).join('')+'</div>'); }
function apply(x){ var R=meta.run,out=[]; if(x.pay){ meta.km-=x.pay; out.push('Platio si '+x.pay+' KM.'); } if(x.coin){ var w=C.util.rnd()<.5; out.push(w?'Pala je glava.':'Palo je pismo.'); return out.concat(apply(x.coin[w?0:1])); }
  if(x.km){ meta.km+=x.km; out.push('Dobio si '+x.km+' KM.'); } if(x.heal){ heal(x.heal); out.push('Svi su vratili '+Math.round(x.heal*100)+' % života.'); } if(x.nerv){ nerve(x.nerv); out.push('Živci: '+(x.nerv>0?'+':'')+x.nerv+'.'); }
  if(x.hurt){ R.st.forEach(function(s){ if(s.hp)s.hp=Math.max(1/maxHp(s.id),s.hp-x.hurt/maxHp(s.id)); }); out.push('Svi su izgubili '+x.hurt+' života.'); } if(x.gift){ var g=C.giftChoices(R.gifts,1)[0]; if(g){ R.gifts.push(g); out.push('Novi suvenir: '+C.GIFTS[g][0]+'. '+C.GIFTS[g][2]); } } return out.length?out:['Ništa se nije dogodilo.']; }
function heal(p,up){ meta.run.st.forEach(function(s){ if(s.hp)s.hp=Math.min(1,s.hp+p); else if(up)s.hp=.4; }); }
function nerve(n){ meta.run.st.forEach(function(s){ s.nerv=Math.max(-30,Math.min(30,s.nerv+n)); }); }

/* ---------- battle ---------- */
var FOEX=[[61,77],[72,96],[83,77],[93,96]],HEROX=[[39,77],[28,96],[17,77],[6.5,96]];
function fight(t){ var R=meta.run,ch=C.CHAPTERS[R.ci],bs=t==='boss'?R.boss||ch.boss:null,F=R.fa?C.fajront(bs,R.fa.L+R.fa.n):bs?C.fit(ch,bs):{elv:ch.lv,epow:ch.pow,ehp:ch.hp,slots:0}; meta.fights++; tab='put';
  var assist=opts().assist; B=new C.Battle({team:R.st.filter(function(s){ return s.hp>0; }).map(function(s){ return {id:s.id,lv:meta.lv[s.id],hp:s.hp,nerv:s.nerv}; }),waves:bs?[[bs]]:C.waves(ch,t,R.col),elv:F.elv,epow:Math.max(0,F.epow+(R.hard||0)-(assist?1:0)),ehp:F.ehp*(1+.18*(R.hard||0))*(assist?.9:1),slots:F.slots,gifts:R.gifts,dmg:1+.05*meta.build.kovac+.01*meta.build.trofeji*Object.keys(meta.done).length,town:distTown(),known:meta.known,nazar:R.nazar&&R.gifts.indexOf('nazar')>=0});
  B.type=t; tutAt=meta.tut?-1:0;
  root.className='od s-battle'+optCls(); root.innerHTML='<header class="btop"><div class="bt"><h1>'+(R.fa?'Boss '+(R.fa.n+1):ch.n)+'</h1><span id="od-turn"></span></div><div class="vices" id="od-res"></div><div class="bbtn"><button type="button" class="sq" data-a="speed" id="od-speed" title="Brzina prikaza"></button><button type="button" class="sq" data-a="help" title="Pomoć">'+ic('pomoc','',false)+'</button><button type="button" class="sq" data-a="quit" title="Odustani od ekspedicije">'+ic('izlaz','',false)+'</button></div></header><div class="scene" style="background-image:url('+A+'odred/bg_'+ch.id+'.png)"><svg class="lines" aria-hidden="true"></svg><div id="od-units"></div><div id="od-clash"></div><div id="od-msg" role="status"></div></div><div class="ins" id="od-ins"></div><div class="dash" id="od-dash"></div>';
  $('#od-speed').textContent='×'+speed; units(); ambience($('.scene'),'scene'); turn(); if(t==='boss'){ banner('BOSS — '+(C.ENEMIES[bs]?C.ENEMIES[bs].n:''),'boss'); var bu=$('.u.boss'); if(bu){ bu.classList.add('boss-in'); burstAt(bu,16,'gold'); setTimeout(function(){ bu.classList.remove('boss-in'); },1100); } shakeScene(true); } else if(t==='elite')banner('ELITA — nosi žeton','elite'); }
function units(){ var put=function(u,p,i){ return '<div class="u '+u.side+(u.side==='e'?' f'+i:'')+(u.def.boss?' boss':'')+'" id="u-'+u.id+'" style="left:'+p[0]+'%;top:'+p[1]+'%;z-index:'+Math.round(p[1])+'"><div class="sl"></div><button type="button" class="ub" data-a="unit" data-v="'+u.id+'" data-ins="u:'+u.id+'" aria-label="'+u.n+'">'+(u.side==='h'?heroSpr(u.id,'idle'):foeSpr(u.def,'idle'))+'</button><div class="ubar"><b>'+u.n+'</b><span class="bar"><i></i>'+u.thr.map(function(t){ return '<em style="left:'+t*100+'%"></em>'; }).join('')+'</span><span class="ust"></span></div></div>'; };
  var hx=HEROX,fx=B.foes.length===1?[[74,92]]:FOEX; $('#od-units').innerHTML=B.heroes.map(function(h,i){ return put(h,hx[i],i); }).join('')+B.foes.map(function(f,i){ return put(f,fx[i],i); }).join('')+(B.t.zmajevi?'<div class="pet">'+spr('odred/z_'+B.t.zmajevi,2)+'</div>':''); snap(null); $$('.u').forEach(function(u,i){ u.classList.add('enter'); u.style.animationDelay=(i*70)+'ms'; }); }
function snap(s){ B.heroes.concat(B.foes).forEach(function(u){ var x=s?s[u.id]:u,el=$('#u-'+u.id); if(!x||!el)return; el.classList.toggle('dead',!!x.dead); el.classList.toggle('stag',x.stag>0&&!x.dead);
    if(u.def&&u.def.boss&&!x.dead){ var frac=x.hp/u.max,prev=parseFloat(el.dataset.frac||'1');
      if((prev>.66&&frac<=.66)||(prev>.33&&frac<=.33)){ el.classList.remove('boss-phase'); void el.offsetWidth; el.classList.add('boss-phase');
        banner(frac<=.33?'BOSS JE BIJESAN!':'Boss mijenja ritam','boss'); burstAt(el,14,'red'); shakeScene(true);
        setTimeout(function(){ el.classList.remove('boss-phase'); },1200); }
      el.dataset.frac=frac; } el.querySelector('.bar i').style.width=x.hp/u.max*100+'%';
    var st='<span class="fx">'+ic('zivot')+x.hp+'</span><span class="fx sp '+(x.nerv>0?'pos':x.nerv<0?'neg':'')+'" title="Živci (sanity): glava '+Math.round(B.p(u)*100)+' %">SP '+(x.nerv>0?'+':'')+x.nerv+' · '+Math.round(B.p(u)*100)+'%</span>'; for(var k in x.st)if(x.st[k])st+='<span class="fx st">'+ic(k)+x.st[k]+'</span>'; if(x.stag>0)st+='<span class="fx st">'+ic('osamucen')+'</span>'; el.querySelector('.ust').innerHTML=st; }); }
function res(r){ $('#od-res').innerHTML=Object.keys(C.VICES).map(function(v){ return '<span class="fx">'+ic(v)+(r||B.res)[v]+'</span>'; }).join(''); }
function turn(){ var ev=B.startTurn(); busy=false; active=null; snap(null); $('#od-turn').textContent='Potez '+B.turn+(B.waves.length>1?', val '+(B.wave+1)+' od '+B.waves.length:''); var f=B.alive('h').filter(function(h){ return !h.stag; })[0]; active=f?f.id:null; draw(); if(ev.length)say('Panika! Netko preskače potez.');
  if(!f){ busy=true; draw(); say('Cijeli odred je ošamućen.'); wait(900).then(go); } }
function verdictOf(o){ var f=B.forecast(o); if(!f.clash)return {t:'Slobodan<span class="vt"> udarac</span>',c:'free',d:f.dmg,f:f}; var v=C.verdict(f.win); return {t:'<span class="vt">'+v[0]+' </span>'+Math.round(f.win*100)+' %',c:v[1],d:f.dmg,f:f}; }
function cardBtn(h,k,i){ var sk=k==='sp'?h.def.sp:h.def.sk[h.hand[i]],o=B.orderList.filter(function(x){ return x.h===h.id&&x.k===k&&(k==='sp'||x.i===i); })[0],v=o?verdictOf(o):null,ok=k!=='sp'||B.canSp(h)||o,sl=o?B.sloga(sk.v):0;
  if(k==='sp')return '<button type="button" class="alt sp ego v-'+sk.v+(o?' on':'')+'" data-a="card" data-v="'+h.id+':sp:0" data-ins="s:'+h.id+':sp:0"'+(ok&&!busy&&!h.stag?'':' disabled')+'><small class="egoTag">EGO</small><b>'+sk.n+'</b><span>'+(v?'<span class="vd '+v.c+'">'+v.t+'</span>':cost(sk))+'</span></button>';
  return '<button type="button" class="card v-'+sk.v+(o?' on':'')+'" data-a="card" data-v="'+h.id+':sk:'+i+'" data-ins="s:'+h.id+':sk:'+i+'"'+(busy||h.stag?' disabled':'')+'><span class="ct">'+ic(sk.v)+ic(sk.t,'lt')+'<b>'+sk.n+'</b></span><span class="cn">'+pw(sk,h.lv,sl)+'</span><span class="ce">'+fxIcons(sk)+'</span><span class="cv">'+(v?'<span class="vd '+v.c+'">'+v.t+'</span>':'')+'</span></button>'; }
function draw(){ if(!B)return; res(); $('.scene').classList.toggle('busy',busy);
  var targeted={}; B.alive('e').forEach(function(e){ (e.slots||[]).forEach(function(sl){ targeted[sl.t]=1; }); });
  B.foes.concat(B.heroes).forEach(function(u){ var el=$('#u-'+u.id); if(!el)return; el.classList.toggle('act',u.id===active&&!busy);
    el.classList.toggle('targeted',!!targeted[u.id]&&!busy&&!u.dead); if(u.side==='e')el.querySelector('.sl').innerHTML=(u.slots||[]).map(function(s,i){ var o=B.orderList.filter(function(x){ return x.u===u.id&&x.s===i&&x.k!=='gard'; }),c=o.filter(function(x){ return x.clash; })[0],me=B.orderList.filter(function(x){ return x.h===active&&x.u===u.id&&x.s===i; })[0]; return '<button type="button" class="chip'+(s.sk.big?' bigatk':'')+(c?' met':'')+(me?' me':'')+'" data-a="slot" data-v="'+u.id+':'+i+'" data-ins="e:'+u.id+':'+i+'"'+(busy?' disabled':'')+' aria-label="'+s.sk.n+', gađa '+C.HEROES[s.t].n+'">'+ic(s.sk.t)+'<b>'+Math.max(0,B.power(u,s.sk))+'</b><i>+'+s.sk.c+'</i><span class="cc">×'+s.sk.k+'</span>'+(s.sk.aoe?'<span class="all">SVI</span>':face(s.t))+'</button>'; }).join(''); });
  $('#od-dash').innerHTML='<div class="cols">'+B.heroes.map(function(h){ var g=B.orderList.filter(function(o){ return o.h===h.id&&o.k==='gard'; })[0]; return '<div class="col'+(h.id===active&&!busy?' act':'')+(h.dead?' dead':'')+'"><button type="button" class="who" data-a="who" data-v="'+h.id+'" data-ins="u:'+h.id+'"'+(h.dead?' disabled':'')+'>'+face(h.id)+'<b>'+h.n+'</b>'+(h.dead?'':'<span class="fx">'+ic('brzina')+h.spd+'</span>')+'</button>'+(h.dead?'<p class="off">Izvan borbe</p>':h.stag?'<p class="off">'+ic('osamucen')+'Ošamućen, preskače potez</p>':'<div class="hand">'+cardBtn(h,'sk',0)+cardBtn(h,'sk',1)+'</div><div class="alts"><button type="button" class="alt'+(g?' on':'')+'" data-a="gard" data-v="'+h.id+'" data-ins="g"'+(busy?' disabled':'')+'>'+ic('stit','',false)+'<b>Obrana</b></button>'+cardBtn(h,'sp',0)+'</div>')+'</div>'; }).join('')+'</div><div class="go"><button type="button" class="btn wood" data-a="suggest"'+(busy?' disabled':'')+'>Predloži<kbd>P</kbd></button><button type="button" class="btn red kreni" data-a="go"'+(busy?' disabled':'')+'>Kreni<kbd>Enter</kbd></button></div>';
  if(!busy)inspect(''); lines(); coach(); }
function lines(){ var s=$('.lines'),sc=$('.scene'); if(!s||!B)return; if(busy){ s.innerHTML=''; return; } var R=sc.getBoundingClientRect(),mid=function(el,y){ var r=el.getBoundingClientRect(); return [r.left+r.width/2-R.left,r.top+r.height*(y||.5)-R.top]; },out='',taken=B.plan();
  s.setAttribute('viewBox','0 0 '+R.width+' '+R.height); var curve=function(a,b,c,lift){ return '<path class="'+c+'" d="M'+a[0]+' '+a[1]+' Q'+(a[0]+b[0])/2+' '+(Math.min(a[1],b[1])-lift)+' '+b[0]+' '+b[1]+'"/>'; };
  B.alive('e').forEach(function(e){ e.slots.forEach(function(sl,i){ if(taken[e.id+i])return; var c=$('[data-a="slot"][data-v="'+e.id+':'+i+'"]'),h=$('#u-'+sl.t+' .ub'); if(c&&h)out+=curve(mid(c,.9),mid(h,.3),'foe'+(sl.t===active?' hot':''),18); }); });
  B.orderList.forEach(function(o){ if(o.k==='gard')return; var c=$('[data-a="slot"][data-v="'+o.u+':'+o.s+'"]')||$('#u-'+o.u+' .ub'),h=$('#u-'+o.h+' .ub'); if(c&&h)out+=curve(mid(h,.2),mid(c),'mine '+verdictOf(o).c+(o.h===active?' hot':''),46); }); s.innerHTML=out; }
/* one line that always explains what is under the cursor, or what to do next */
function inspect(k){ var el=$('#od-ins'); if(!el)return; var p=k.split(':'),t='';
  if(p[0]==='n'){ el.innerHTML='<b>'+C.NODE[p[1]][0]+'.</b> '+C.NODE[p[1]][1]; return; } if(!B||busy)return;
  if(p[0]==='s'){ var h=B.unit(p[1]),sk=p[2]==='sp'?h.def.sp:h.def.sk[h.hand[+p[3]]]; if(!sk)return; var o=B.orderList.filter(function(x){ return x.h===h.id&&x.k===p[2]&&(x.k==='sp'||x.i===+p[3]); })[0],a=B.side(h,sk,null,o?B.sloga(sk.v):0); t='<div><b>'+(p[2]==='sp'?'EGO · ':'')+sk.n+'</b>'+C.TYPES[sk.t]+', snaga '+a.b+' do '+(a.b+a.c*a.k)+' · '+a.k+' kovanica, glava '+Math.round(a.p*100)+' % (živci '+(h.nerv>0?'+':'')+h.nerv+'). '+fxText(sk)+'</div>'; if(o){ var f=B.forecast(o),e=B.unit(o.u),m=e.def.res[sk.t]||1,es=e.slots[o.s]; t+='<div><b>'+(f.clash?'Sudar kovanica: '+Math.round(f.win*100)+' % za tebe':'Slobodan udarac')+'</b>'+e.n+', oko '+f.dmg+' štete.'+(f.clash&&es?' Tvoje '+a.k+' prema njegovih '+es.sk.k+' kovanica; tko izgubi rundu, gubi kovanicu.':'')+(m>1?' Slab je na ovo.':m<1?' Otporan je na ovo.':'')+(f.clash?'':' Njegov napad i dalje prolazi.')+'</div>'; } }
  else if(p[0]==='e'){ var u=B.unit(p[1]),s=u.slots[+p[2]]; if(!s)return; t='<div><b>'+s.sk.n+'</b>'+u.n+' gađa: '+C.HEROES[s.t].n+(s.sk.aoe?' i sve ostale':'')+'. '+C.TYPES[s.sk.t]+', brzina '+s.spd+'. '+fxText(s.sk)+'</div><div>'+(active&&!B.unit(active).dead?(s.t===active?'<b>Možeš u sudar</b>Gađa baš tebe.':B.unit(active).spd>s.spd?'<b>Možeš u sudar</b>'+B.unit(active).n+' je brži ('+B.unit(active).spd+' prema '+s.spd+') pa preuzima napad.':'<b>Samo slobodan udarac</b>'+B.unit(active).n+' je prespor ('+B.unit(active).spd+' prema '+s.spd+') za ovaj sudar.'):'')+'</div>'; }
  else if(p[0]==='u'){ var w=B.unit(p[1]); if(!w)return; var prag=w.thr.map(function(x){ return Math.round(x*100)+' %'; }).join(' i '); t=w.side==='e'?'<div><b>'+w.n+'</b>Život '+w.hp+' od '+w.max+' · prag ošamućenosti: '+prag+'. '+weak(w.def)+'</div><div>Napadi: '+w.def.sk.map(function(x){ return x.n; }).join(', ')+'.</div>':'<div><b>'+w.n+'</b>Identitet: '+C.identity(w.id).title+' · EGO: '+w.def.sp.n+'. '+w.def.use+'</div><div><b>'+w.def.pasn+'</b>'+w.def.past+' Prag ošamućenosti: '+prag+'.</div>'; }
  else if(p[0]==='g')t='<div><b>Obrana</b>'+TIPS.gard[1]+'</div>';
  else { var left=B.alive('h').filter(function(x){ return !x.stag&&!B.orderList.some(function(o){ return o.h===x.id; }); }),vs={}; B.orderList.forEach(function(o){ if(o.k!=='gard'){ var v=B.skill(B.unit(o.h),o).v; vs[v]=(vs[v]||0)+1; } }); var sl=Object.keys(vs).filter(function(v){ return B.sloga(v)>0; }).map(function(v){ return '<span class="fx">'+ic(v)+'sloga +'+B.sloga(v)+'</span>'; }).join('');
    t='<div>'+(left.length?'<b>Na redu: '+(active&&!B.orderList.some(function(o){ return o.h===active; })?B.unit(active).n:left[0].n)+'</b>Odaberi kartu, pa po želji klikni drugu metu.':'<b>Naredbe su spremne</b>Klikni Kreni ili promijeni što želiš.')+'</div><div>'+sl+'</div>'; }
  el.innerHTML=t; }
function say(t){ var m=$('#od-msg'); if(!m)return; m.textContent=t; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
function wait(ms){ return new Promise(function(r){ setTimeout(r,ms/speed); }); }
function floatN(id,t,c){ var u=$('#u-'+id); if(!u)return; var f=document.createElement('span'); f.className='float '+(c||''); f.textContent=t; f.style.left='50%'; u.appendChild(f); setTimeout(function(){ f.remove(); },900); }
function pose(id,c,ms){ var u=$('#u-'+id); if(!u)return; var cs=c.split(' '); cs.forEach(function(x){ u.classList.add(x); }); setTimeout(function(){ cs.forEach(function(x){ u.classList.remove(x); }); },ms/speed); }
function prep(id,ms){ pose(id,'prep',ms||200); }
function contactFx(id,fromId,sk,big){
  /* kontakt tocno na meti, tek kad udarac pogodi; stil = identitet lika */
  atkFxAt(id,atkStyleFor(fromId,sk),!!big,fromId);
  pose(id,'contact',240);
}
function meet(a,b,on){ if(calm)return; var sc=$('.scene').getBoundingClientRect(); [[a,b?.42:.5],[b,.6]].forEach(function(p){ var u=p[0]&&$('#u-'+p[0]); if(!u)return; if(!on){ u.style.transform=''; u.classList.remove('front'); return; } var r=u.getBoundingClientRect(),x=sc.width*p[1]-(r.left-sc.left+r.width/2); u.classList.add('front'); u.style.transform='translate(-50%,-100%) translateX('+x+'px)'; }); }
function side(sk,p,fl,cls){ return '<div class="cs '+cls+'"><small>'+sk.n+'</small><b>'+p+'</b><span>'+fl.map(function(h,i){ return '<i class="coinflip" style="animation-delay:'+(i*90)+'ms">'+ic(h?'glava':'pismo','coin',false)+'</i>'; }).join('')+'</span></div>'; }
function play(ev){ var i=0; return new Promise(function(done){ (function nx(){ if(!B||!shown)return done(); if(i>=ev.length)return done(); var e=ev[i++],p=wait(0); var up=function(){ snap(e.snap); res(e.res); };
  if(e.e==='clash'){ var c=$('#od-clash'); meet(e.a,e.b,true); $('.scene').classList.add('combo');
    prep(e.a,300); prep(e.b,300); say('Sudar: '+e.ska.n+' protiv '+e.skb.n);
    p=wait(300);
    e.rounds.slice(-5).forEach(function(r){
      p=p.then(function(){
        var draw=r.pa===r.pb;
        c.innerHTML=side(e.ska,r.pa,r.fa,r.pa>r.pb?'w':draw?'d':'l')+'<i>:</i>'+side(e.skb,r.pb,r.fb,r.pb>r.pa?'w':draw?'d':'l');
        if(draw){ prep(e.a,220); prep(e.b,220); pose(e.a,'contact',200); pose(e.b,'contact',200); say('Izjednačeno — nitko ne gubi kovanicu'); }
        else if(r.pa>r.pb){ pose(e.a,'atk',220); contactFx(e.b,e.a,e.ska,false); pose(e.b,'ouch',240); }
        else { pose(e.b,'atk',220); contactFx(e.a,e.b,e.skb,false); pose(e.a,'ouch',240); }
        sfx('swing'); return wait(460);
      });
    });
    p=p.then(function(){ $('.scene').classList.remove('combo');
      if(e.win){ say('Sudar dobiven'); banner('Sudar dobiven','clash');
        pose(e.a,'atk',260); contactFx(e.b,e.a,e.ska,true); megaFxAt(e.b,'mega_hit_bljesak',true);
        burstAt($('#u-'+e.b),10,'gold'); pose(e.b,'ouch hitflash',300); }
      else { say('Sudar izgubljen'); banner('Sudar izgubljen','lose');
        pose(e.b,'atk',260); contactFx(e.a,e.b,e.skb,true);
        burstAt($('#u-'+e.a),10,'red'); pose(e.a,'ouch hitflash',300); }
      up(); return wait(320);
    }).then(function(){ c.innerHTML=''; }); }
  else if(e.e==='ego'){ up(); banner('EGO — '+e.sk.n,'clash'); prep(e.a,300); p=wait(300).then(function(){ pose(e.a,'atk',340); contactFx(e.a,e.a,e.sk,true); burstAt($('#u-'+e.a),14,'gold'); sfx('win'); return wait(380); }); }
  else if(e.e==='hit'){
    if(e.i===0&&!($('#u-'+e.a)||{classList:{contains:function(){}}}).classList.contains('front'))meet(e.a,e.b,true);
    prep(e.a,e.i===0?240:110);
    p=wait(e.i===0?240:110).then(function(){
      pose(e.a,'atk',240);
      if(e.of>1||e.i>0)pose(e.a,'combo-hit',260);
      return wait(90); /* zamah prije kontakta, bez eksplozije unaprijed */
    }).then(function(){
      contactFx(e.b,e.a,e.sk,e.d>=18);
      pose(e.b,'ouch hitflash',280);
      burstAt($('#u-'+e.b),e.d>=18?12:6,e.weak>1?'gold':'red');
      if(e.d>=30)megaFxAt(e.b,'mega_impact_zvijezda',true);
      up();
      floatN(e.b,(e.crit?'KRIT ':'')+(e.d||(e.sh?'štit':'0')),(e.crit?'crit':e.weak>1?'weak':e.head?'head':'')+(e.d>=30||e.crit?' big':''));
      if(e.d>=18)shakeScene(e.d>=34);
      sfx('hit'); return wait(260);
    }).then(function(){ if(e.i===e.of-1||(ev[i]&&ev[i].e!=='hit'))return wait(80); });
  }
  else if(e.e==='splash'||e.e==='bleed'||e.e==='burn'){ p=wait(40).then(function(){ pose(e.b||e.a,'ouch',200); megaFxAt(e.b||e.a,e.e==='burn'?'mega_status_vatra':e.e==='bleed'?'mega_hit_rez':'mega_impact_prasina',false); up(); floatN(e.b||e.a,e.d||'štit',e.e); return wait(e.e==='splash'?90:240); }); }
  else if(e.e==='gard'){ up(); floatN(e.a,'štit +'+e.n,'good'); p=wait(170); }
  else if(e.e==='die'){ up(); sfx('kill'); var du=B.unit(e.a||e.b),del=$('#u-'+(e.a||e.b)); if(del){ del.classList.add('dying'); burstAt(del,du&&du.def&&du.def.boss?26:12,du&&du.side==='h'?'red':'gold'); } if(du&&du.def&&du.def.boss){ banner('BOSS JE PAO','win'); shakeScene(true); if(del)del.classList.add('boss-die'); } else if(du&&du.side==='h')banner(du.n+' je pao','lose'); p=wait(du&&du.def&&du.def.boss?900:420); }
  else if(e.e==='stagger'){ up(); floatN(e.a,'Ošamućen!','weak'); pose(e.a,'hitflash stag-pop',420); burstAt($('#u-'+e.a),8,'gold'); shakeScene(false); sfx('slam'); p=wait(420); }
  else if(e.e==='dodge'){ meet(e.a,e.b,true); prep(e.a,220); p=wait(220).then(function(){ pose(e.a,'atk',240); pose(e.b,'dodge',320); up(); floatN(e.b,'Promašaj','good'); sfx('swing'); return wait(340); }); }
  else if(e.e==='dragon'){ var z=$('.pet'); if(z){ z.classList.add('atk'); setTimeout(function(){ z.classList.remove('atk'); },320/speed); } pose(e.b,'ouch',200); up(); floatN(e.b,e.d||'štit','burn'); sfx('roar'); p=wait(360); }
  else if(e.e==='rose'){ up(); floatN(e.a,'Ustaje!','good'); p=wait(500); }
  else if(e.e==='saved'){ up(); say('Nazar je puknuo i spasio suborca'); p=wait(700); }
  else if(e.e==='after'){ up(); meet(e.a,null,false); $$('.front').forEach(function(u){ u.style.transform=''; u.classList.remove('front'); }); p=wait(130); }
  else if(e.e==='wave'){ $$('.front').forEach(function(u){ u.style.transform=''; u.classList.remove('front'); }); say('Stižu novi!'); units(); $$('.u.e').forEach(function(u){ u.classList.add('enter'); }); p=wait(700); }
  else up();
  var n=ev[i]; p.then(function(){ if((!n||(n.e!=='hit'&&n.e!=='splash'&&n.e!=='die'&&n.e!=='stagger'&&n.e!=='after'&&n.e!=='bleed'&&n.e!=='saved'))&&root)$$('.front').forEach(function(u){ u.style.transform=''; u.classList.remove('front'); }); nx(); }); })(); }); }
function go(){ if(!B)return; hideTip(); var me=B; busy=true; if(tutAt>=0&&tutAt<TUT.length-1){ tutAt=TUT.length-1; } var ev=B.run(); draw(); $('#od-ins').innerHTML='<div>Potez se odigrava…</div>'; play(ev).then(function(){ if(B!==me||!shown)return; if(B.over)return finish(); turn(); }); }
function finish(){ var R=meta.run,b=B,win=b.over==='win',t=b.type; B=null; b.heroes.forEach(function(h){ var s=R.st.filter(function(x){ return x.id===h.id; })[0]; s.hp=h.dead?0:h.hp/h.max; s.nerv=Math.round(h.nerv*(meta.districts.distKazaliste?.75:.5)); if(win&&!s.hp)s.hp=.1*meta.build.groblje; }); if(!b.nazar&&R.gifts.indexOf('nazar')>=0)R.nazar=false;
  if(R.fa)return fajAfter(R,b,win);
  if(!win){ sfx('over'); var got=R.km,gt=R.tok||0; captureRecap(false,'Odred je pao u borbi ('+t+').');
    statBump(function(d){ d.deaths++; d.lastResult='poraz'; }); mastery(3,meta.team[0],'Descent: odred je pao, ali se pamti');
    meta.run=null; newOffer(); save(); return end('Odred je pao','Stigli ste do sobe '+(R.col+1)+' od 8. Zarađenih '+got+' KM'+(gt?' i '+zet(gt):'')+' ostaje tvoje.','Digni nekome razinu ili promijeni sastav pa pokušaj opet.',R.ci,false); }
  b.waves.forEach(function(w){ w.forEach(function(id){ meta.known[id]=1; }); });
  var pay=Math.round(C.reward(R.ci,t)*(1+.35*(R.hard||0))*(1+.1*meta.build.pivovara+teamPas('km')+(t==='borba'?0:.12*meta.build.ceh)+(R.gifts.indexOf('karta')>=0?.25:0)+(meta.districts.distKartograf?.15:0))); meta.km+=pay; R.km+=pay; var bpDrop=(t==='boss'||(t==='elita'&&Math.random()<.15))?1:0; if(bpDrop)meta.blueprints++; meta.wins++; statBump(function(d){ d.fightWins++; if(t==='elite')d.elites++; if(t==='boss'){ d.bosses++; d.wins++; d.lastResult='pobjeda'; } }); mastery(t==='boss'?30:t==='elite'?15:6,meta.team[0],'Descent: '+(t==='boss'?'boss pao':t==='elite'?'elita pala':'borba dobivena')); if(t==='elita'){ meta.tok++; R.tok=(R.tok||0)+1; } heal(.04*meta.build.ambulanta+(meta.districts.distZitnica?.04:0)+(R.gifts.indexOf('krunica')>=0?.1:0)); sfx(t==='boss'?'win':'chest');
  if(t==='boss'){ var ch=C.CHAPTERS[R.ci],first=!meta.done[ch.id],bon=Math.round(R.km*.1*meta.build.riznica); meta.km+=bon; R.km+=bon; var kamata=meta.districts.distBanka?Math.min(200,Math.floor(meta.km*.05)):0; meta.km+=kamata; R.km+=kamata; meta.done[ch.id]=true; var nt=2+(first?3:0); meta.tok+=nt; nt+=R.tok||0; captureRecap(true,first?'Prvi prolaz poglavlja.':'Poglavlje opet prijeđeno.'); if(first)mastery(20,meta.team[0],'Descent: novo poglavlje '+ch.n); meta.run=null; newOffer(); save(); var nx=C.CHAPTERS[R.ci+1]; return end('Poglavlje prijeđeno',ch.n+' je iza vas. Ekspedicija je donijela '+R.km+' KM i '+zet(nt)+(bpDrop?' i 1 nacrt za četvrt':'')+(kamata?' (kamata banke: +'+kamata+' KM)':'')+'.',first?(nx?'Otključano: '+nx.n+'.':'To je bilo zadnje poglavlje. Stol je tvoj.'):'',R.ci,true); }
  R.room='blago'; R.gt=['Pobjeda','Zaradili ste '+km(pay)+(t==='elita'?' i '+tk(1):'')+(bpDrop?' i 1 nacrt za četvrt':'')+'.']; save(); map(); }
/* ---------- "Bez fajronta": bosses already beaten, in random order, until the squad falls or goes home ---------- */
var FAJ=3; /* beaten bosses needed to open it */
function fajInfo(){ var all=beaten(),ok=all.length>=FAJ; shell('<div class="two chap">'+chMenu()+'<section class="chd"><div class="pic bosses" style="background-image:url('+A+'odred/bg_zadnja.png)">'+(ok?C.util.shuffle(all.slice()).slice(0,3):['bStakor','bSom','bMraz']).map(function(b){ return foeSpr(C.ENEMIES[b],ok?'idle':'dark'); }).join('')+'</div><div class="chb"><h2>Bez fajronta</h2><p>Kafana se ne zatvara. Već pobijeđeni bossovi vraćaju se nasumičnim redom, jedan za drugim, i svaki je jači od prethodnog.</p><ul class="how"><li>'+ic('boss')+'<span>Prije svake borbe vidiš tko je sljedeći i na što je slab.</span></li><li>'+ic('zivot')+'<span>Poslije borbe biraš: suvenir ili marenda koja liječi odred.</span></li><li>'+ic('zeton','',false)+'<span>Svaki boss donosi KM, a svaki drugi i žeton. Zarada ostaje tvoja i ako odred padne.</span></li></ul><h3>'+(ok?'Vraćaju se':'Pobijeđeni bossovi')+' ('+all.length+' od '+Object.keys(C.HOME).length+')</h3><ul class="foes">'+all.map(function(id){ var e=C.ENEMIES[id]; return '<li>'+foeSpr(e)+'<span><b>'+e.n+'</b>'+weak(e)+'</span></li>'; }).join('')+'</ul></div><div class="chf"><div class="mini">'+meta.team.map(function(id){ return '<span>'+face(id)+'<small>'+meta.lv[id]+'</small></span>'; }).join('')+btn('tab','odred','Promijeni','ghost')+'</div><p class="lvl">'+(ok?(meta.rek?'Rekord: <b>'+pada(meta.rek)+'</b>':'Rekord još nije postavljen.'):'Otvara se kad pobijediš tri bossa.')+'</p>'+btn('startfa','','Kreni bez fajronta','red',!ok)+'</div></section></div>','s-chap'); }
function fajNext(R){ var all=beaten(),id; do id=C.util.pick(all); while(all.length>1&&id===R.boss); R.boss=id; R.ci=C.HOME[id]; R.room='fajront'; R.offer=null; save(); map(); }
function fajScreen(){ var R=meta.run,e=C.ENEMIES[R.boss]; scene('Na redu: '+e.n,R.fa.n?'Dosad '+pada(R.fa.n)+'. Zarada: '+km(R.km)+(R.tok?' i '+tk(R.tok):''):'Prvi je lagan. Zadnji nitko nije vidio.','<div class="nx">'+foeSpr(e,'idle')+'<div><p class="lvl">Razina <b>'+C.fajront(R.boss,R.fa.L+R.fa.n).elv+'</b>, tvoj odred <b>'+avgLv()+'</b></p><p class="wk">'+weak(e)+'</p></div></div>','<div class="opts row">'+btn('fight','','Naprijed','red')+btn('fajront','',R.fa.n?'Fajront, idemo kući':'Ipak ne','wood')+'</div>'); }
function fajGift(){ var R=meta.run; if(!R.offer){ R.offer=C.giftChoices(R.gifts,3); save(); } scene(R.gt[0],R.gt[1]+' Uzmi suvenir ili predahni.','<div class="giftrow">'+R.offer.map(function(g){ return giftBtn(g,'gift'); }).join('')+'</div>',btn('eat','','Marenda: svi vrate 40 % života, a pali ustaju','wood')); }
function fajEnd(title,text,win){ var R=meta.run,n=R.fa.n,nov=n>R.fa.rek; captureRecap(win,win?'Odred je otišao kući na nogama.':'Zadnji boss je bio jači.');
  statBump(function(d){ d.fajrontBest=Math.max(d.fajrontBest||0,n); if(!win)d.deaths++; d.lastResult=win?'fajront kući':'fajront poraz'; });
  var kamata=win&&meta.districts.distBanka?Math.min(200,Math.floor(meta.km*.05)):0; if(kamata){ meta.km+=kamata; R.km+=kamata; } mastery(Math.min(40,5+n*3),meta.team[0],'Bez fajronta: '+n+' bossova'); meta.run=null; if(n>1)newOffer(); save(); end(title,text+' Zarada: '+R.km+' KM'+(R.tok?' i '+zet(R.tok):'')+'.',nov?'Novi rekord: '+pada(n)+'!':'',R.ci,win); }
function fajAfter(R,b,win){ var e=C.ENEMIES[R.boss]; if(!win){ sfx('over'); return fajEnd('Odred je pao','Zadnji protivnik: '+e.n+'. Prije toga ste srušili '+pada(R.fa.n)+'.',false); }
  var ref=C.CHAPTERS.reduce(function(m,c,i){ return c.lv<=R.fa.L+R.fa.n?i:m; },0),pay=Math.round(C.reward(ref,'boss')*.5*(1+.1*meta.build.pivovara+teamPas('km')+.12*meta.build.ceh+(R.gifts.indexOf('karta')>=0?.25:0)+(meta.districts.distKartograf?.15:0))),z=++R.fa.n%2===0?1:0,bpDrop=Math.random()<.5?1:0; if(bpDrop)meta.blueprints++;
  meta.km+=pay; R.km+=pay; meta.tok+=z; R.tok=(R.tok||0)+z; meta.wins++; statBump(function(d){ d.fightWins++; d.bosses++; }); mastery(12,meta.team[0],'Bez fajronta: boss pao'); meta.rek=Math.max(meta.rek,R.fa.n); heal(.04*meta.build.ambulanta+(meta.districts.distZitnica?.04:0)+(R.gifts.indexOf('krunica')>=0?.1:0)); sfx('win'); R.offer=null; R.room='fajgift'; R.gt=['Pobjeda: '+e.n,'Zaradili ste '+km(pay)+(z?' i '+tk(1):'')+(bpDrop?' i 1 nacrt za četvrt':'')+'.']; save(); map(); }
var ROOM={fajront:fajScreen,fajgift:fajGift,blago:giftScreen,trgovina:shop,kafana:rest,dogadaj:event,next:step};
function end(title,a,b,ci,win){ selCh=null; shell('<div class="room" style="background-image:url('+A+'odred/bg_'+C.CHAPTERS[ci].id+'.png)"><section class="sheet end"><h2>'+title+'</h2><div class="endrow">'+meta.team.map(function(id){ return heroSpr(id,win?'idle victory':'fallen'); }).join('')+'</div><p>'+a+'</p>'+(b?'<p><b>'+b+'</b></p>':'')+recapHtml()+'<div class="opts row">'+btn('tab','grad','U grad','red')+btn('tab','odred','Odred i razine','wood')+(meta.tok?btn('tab','tura','Naruči turu '+tk(meta.tok),'gold'):'')+'</div>'+tipLine()+'</section></div>','s-room'); }

/* ---------- first-battle guide ---------- */
var TUT=[
 {t:'<b>Ovo su neprijatelji.</b> Oznaka iznad glave kaže što spremaju: vrsta napada, snaga, broj kovanica i lice onoga koga gađaju.',s:'.u.e .sl',b:'Dalje'},
 {t:'<b>Odaberi kartu.</b> Broj je snaga, a svaka kovanica koja padne na glavu dodaje broj iza znaka +.',s:'.col.act .hand',on:function(){ return B.orderList.length>0; }},
 {t:'<b>Pročitaj procjenu na karti.</b> Postotak je šansa da dobiješ sudar. Klikni drugog neprijatelja ako želiš drugu metu.',s:'.card.on, .alt.on',b:'Dalje'},
 {t:'<b>Zadaj karte i ostalima,</b> ili klikni Predloži pa igra složi razuman potez.',s:'.go',on:function(){ return B.orderList.length>=B.alive('h').length; }},
 {t:'<b>Spremno.</b> Klikni Kreni i gledaj kako padaju kovanice.',s:'.go .red'},
 {t:'<b>To je to.</b> Dobiveni sudari dižu živce, pa glava pada češće. Sve ostalo piše u priručniku, a za svaku ikonu samo prijeđi mišem preko nje.',s:'.u.h .ubar',b:'Razumijem'}];
function coach(){ $$('.ring').forEach(function(x){ x.classList.remove('ring'); }); var old=$('.coach'); if(old)old.remove(); if(tutAt<0||busy||!B)return; while(TUT[tutAt]&&TUT[tutAt].on&&TUT[tutAt].on())tutAt++; var s=TUT[tutAt]; if(!s){ tutAt=-1; return; }
  $$(s.s).forEach(function(x){ x.classList.add('ring'); }); var d=document.createElement('div'); d.className='coach'; d.setAttribute('role','status'); d.innerHTML='<p>'+s.t+'</p><div>'+(s.b?btn('tutnext','',s.b,'red'):'')+btn('tutskip','','Preskoči vodič','ghost')+'</div>'; $('.scene').appendChild(d); }

/* ---------- actions ---------- */
function setOrder(id,k,i,u,s){ if(busy||!B)return; var h=B.unit(id); if(h.dead||h.stag)return; if(!u){ var best=null,bs=-1e9; B.targets().forEach(function(t){ var o={h:id,k:k,i:i,u:t.u,s:t.s}; B.clear(id); B.order(o); var v=B.score(o); if(v>bs){ bs=v; best=t; } }); u=best.u; s=best.s; } B.order({h:id,k:k,i:i,u:u,s:s}); active=id; sfx('coin'); draw(); inspect('s:'+id+':'+k+':'+i); }
function retarget(u,s){ var o=B&&!busy&&B.orderList.filter(function(x){ return x.h===active; })[0]; if(o&&o.k!=='gard')setOrder(active,o.k,o.i,u,s); else if(B&&!busy)inspect('e:'+u+':'+s); }
function ask(q,yes,f){ hideAsk(); var d=document.createElement('div'); d.className='ask'; d.innerHTML='<div role="alertdialog" aria-label="'+q+'"><p>'+q+'</p>'+btn('askyes','',yes,'red')+btn('askno','','Ostani','wood')+'</div>'; root.appendChild(d); pend={ask:f}; d.querySelector('.wood').focus(); }
function hideAsk(){ var a=$('.ask'); if(a)a.remove(); }
var ACT={
 tab:function(v){ infoB=''; rev=film=null; if(v==='kafana')v='odred'; show(v); },exit:close,bld:function(v){ infoB=infoB===v?'':v; hub(); },
 dist:function(v){ dist=v; infoB=''; hub(); },grp:function(v){ grp=v; tab='odred'; squad(); },flt:function(v){ flt=v; tab='odred'; squad(); },hard:function(v){ meta.hard=+v; save(); chapters(); },
 district:function(v){ var d=C.DISTRICTS[v]; if(!d||meta.districts[v]||!Object.keys(meta.done).length||meta.blueprints<1||meta.km<d[2])return; meta.blueprints--; meta.km-=d[2]; meta.districts[v]=1; sfx('win'); mastery(25,meta.team[0],'Četvrt izgrađena: '+d[0]); save(); hub(); },
 up:function(v){ var c=bcost(v),st=vilState(); if(!c||meta.km<c||st.timer[v])return; meta.km-=c; if(st.assign.indexOf(v)<0){ var e=st.assign.indexOf(''); if(e>=0)st.assign[e]=v; } st.timer[v]={end:Date.now()+vilTime(meta.build[v]+1)*1000,lv:meta.build[v]+1}; sfx('buy'); save(); hub(); },
 move:function(v){ infoB=''; hub(); setTimeout(function(){ if(VIL){ VIL.moveKey=v; VIL.say('Tapni praznu parcelu za '+vilName(v)+'.'); } },80); },
 chapter:function(v){ selCh=v==='fa'?v:+v; tab='put'; if(meta.run)map(); else chapters(); },start:function(v){ if(open(+v))startRun(+v); },
 startfa:function(){ if(meta.run||beaten().length<FAJ)return; lastRecap=null; statBump(function(d){ d.fajrontRuns++; d.runs++; }); var rec=C.CHAPTERS.reduce(function(m,c){ return meta.done[c.id]?Math.max(m,c.lv):m; },1); meta.run={fa:{n:0,L:C.fajStart(rec),rek:meta.rek},hard:0,ci:0,col:0,at:-1,map:[],gifts:C.giftChoices([],meta.build.skladiste),nazar:true,km:0,st:meta.team.map(function(id){ return {id:id,hp:1,nerv:meta.districts.distKazaliste?12:0}; })}; tab='put'; sfx('door'); fajNext(meta.run); },
 fight:function(){ var R=meta.run; if(R&&R.room==='fajront'){ sfx('door'); fight('boss'); } },fajront:function(){ var R=meta.run; if(!R||R.room!=='fajront')return; if(!R.fa.n){ meta.run=null; save(); selCh='fa'; return chapters(); } sfx('win'); fajEnd('Fajront','Odred ide kući na svojim nogama. Srušili ste '+pada(R.fa.n)+'.',true); },
 hero:function(v){ selH=v; tab='odred'; squad();  },
 level:function(v){ var c=C.lvCost(meta.lv[v]); if(meta.km<c||meta.lv[v]>=C.MAXLV)return; meta.km-=c; meta.lv[v]++; mastery(4,v,'Razina gore: '+C.HEROES[v].n); sfx('buy'); save(); squad(); },
 buy:function(v){ var c=price(v); if(meta.km<c||has(v)||meta.offer.indexOf(v)<0)return; meta.km-=c; give(v,newLv()); sfx('buy'); save(); show(); },
 recke:function(v){ var c=C.RAR[C.HEROES[v].rar][4]; if(meta.rec<c||has(v))return; meta.rec-=c; give(v,newLv()); sfx('buy'); save(); squad(); },
 order:function(v){ if(rev||meta.tok<+v)return; var lv=newLv(),r=[]; for(var i=0;i<+v;i++){ var d=C.draw(meta,has); if(!d)break; meta.tok--; if(d.neu)give(d.id,lv); else meta.rec+=d.rec; r.push(d); } if(!r.length)return; save(); rev=r; sfx('door'); reveal(); },
 rtap:function(){ if(film)film.tap(); },rskip:function(){ if(film)film.skip(); },
 team:function(v){ if(meta.run)return; var i=meta.team.indexOf(v); if(i>=0){ if(meta.team.length>1)meta.team.splice(i,1); } else if(meta.team.length<4)meta.team.push(v); save(); squad(); },
 toc:function(v){ var e=$('#b-'+v); if(e)e.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'}); },
 tut:function(){ meta.tut=false; save(); tab='put'; show(); },old:function(){ close(); if(window.DESCENT)DESCENT.open(); },
 node:function(v){ if(!meta.run.room&&reach(meta.run).indexOf(+v)>=0)enter(+v); },step:step,
 gift:function(v){ var R=meta.run; if(!R||!R.offer||R.offer.indexOf(v)<0)return; var syn=C.giftSynergy(v,R.gifts,meta.team); R.gifts.push(v); meta.seen.gift=1; statBump(function(d){ d.gifts++; }); mastery(syn?5:2,meta.team[0],syn?'Sinergija: '+C.GIFTS[v][0]:'Suvenir: '+C.GIFTS[v][0]); sfx('item'); step(); },
 buygift:function(v){ var R=meta.run,p=shopPrice(45+R.ci*8),i=R.shop.indexOf(v); if(i<0||meta.km<p)return; meta.km-=p; R.shop.splice(i,1); R.gifts.push(v); sfx('buy'); save(); shop(); },
 buyheal:function(){ var p=shopPrice(35); if(meta.km<p)return; meta.km-=p; heal(.3); sfx('heart'); save(); shop(); },buyrev:function(){ var p=shopPrice(50); if(meta.km<p)return; meta.km-=p; meta.run.st.forEach(function(s){ if(!s.hp)s.hp=.4; }); sfx('heart'); save(); shop(); },leave:step,
 eat:function(){ heal(.4,true); sfx('heart'); step(); },sing:function(){ heal(.1); nerve(15); sfx('heart'); step(); },
 choose:function(v){ var R=meta.run,e=C.EVENTS[R.ev],o=R.room==='dogadaj'&&e.o[+v]; if(!o||o[2].pay>meta.km)return;
   var risk=C.eventRisk(o[2]); meta.seen.event=1; statBump(function(d){ d.events++; if(risk.k==='rizik')d.risks++; });
   if(risk.k==='rizik')mastery(3,meta.team[0],'Descent: uzeo si rizik — '+e.n);
   var out=apply(o[2]); R.room='next'; save(); scene(e.n,out.join(' '),'',btn('step','','Idi dalje','red')); },
 card:function(v){ var p=v.split(':'),i=+p[2],o=B&&B.orderList.filter(function(x){ return x.h===p[0]; })[0]; if(o&&o.k===p[1]&&(o.k==='sp'||o.i===i)){ if(active!==p[0]){ active=p[0]; return draw(); } B.clear(p[0]); return draw(); } setOrder(p[0],p[1],i); },
 gard:function(v){ if(busy)return; var o=B.orderList.filter(function(x){ return x.h===v; })[0]; if(o&&o.k==='gard')B.clear(v); else B.order({h:v,k:'gard'}); active=v; draw(); },
 who:function(v){ if(busy)return; active=v; draw(); inspect('u:'+v); },unit:function(v){ if(busy||!B)return; var u=B.unit(v); if(u.dead)return; if(u.side==='h'){ active=v; draw(); inspect('u:'+v); } else retarget(v,0); },
 slot:function(v){ var p=v.split(':'); retarget(p[0],+p[1]); },suggest:function(){ if(busy)return; B.suggest(); sfx('coin'); draw(); },go:function(){ if(!busy)go(); },
 speed:function(){ speed=speed===1?2:speed===2?4:1; meta.speed=speed; save(); $('#od-speed').textContent='×'+speed; },
 help:function(){ if(!busy){ tutAt=0; draw(); } },tutnext:function(){ if(tutAt>=TUT.length-1){ tutAt=-1; meta.tut=true; save(); } else tutAt++; coach(); },tutskip:function(){ tutAt=-1; meta.tut=true; save(); coach(); },
 quit:function(){ ask('Odustati od ekspedicije? KM ostaju, suveniri se gube.','Odustani',function(){ captureRecap(false,'Odustao si od ekspedicije.'); statBump(function(d){ d.quits++; d.lastResult='odustao'; }); meta.run=null; B=null; save(); tab='grad'; hub(); }); },askyes:function(){ var f=pend&&pend.ask; pend=null; hideAsk(); if(f)f(); },askno:function(){ hideAsk(); }};
function keys(e){ var k=e.key.toLowerCase(),inB=B&&!busy;
  if(VIL&&tab==='grad'&&!$('.ask')){ VIL.keys[k]=true; if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(k)>=0)e.preventDefault(); if(k==='e'||k==='enter'||k===' ')vilInteract(); if(k!=='escape')return; } if(k==='escape'){ e.preventDefault(); if(film)film.skip(); else if($('.ask'))hideAsk(); else if(B)ACT.quit(); else close(); return; } if($('.ask'))return; if(!inB)return; if(k==='p'){ ACT.suggest(); } else if(k==='enter'&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#odred button:not([data-a="go"])'))){ e.preventDefault(); go(); } else if('1234'.indexOf(k)>=0&&B.heroes[k-1]&&!B.heroes[k-1].dead)ACT.who(B.heroes[k-1].id); }
function openMode(){ if(!root)build(); load(); rev=film=null; shown=true; root.style.display=''; root.classList.toggle('od-bigtext',!!opts().bigText); root.classList.toggle('od-lessshake',!!opts().lessShake); document.body.classList.add('od-open'); B=null; tab=meta.run?'put':'grad'; show(); }
function close(){ stopVillage(); shown=false; B=null; if(root)root.style.display='none'; document.body.classList.remove('od-open'); }
function init(){ var b=document.getElementById('descentBtn'); if(b)b.onclick=openMode; }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
window.ODRED={open:openMode,close:close,_t:{meta:function(){ return meta; },battle:function(){ return B; },busy:function(){ return busy; },tiles:function(){ return VIL?VIL.tileReport:null; },act:ACT,show:show,atkStyleFor:atkStyleFor,atkFxAt:atkFxAt,HERO_FX:HERO_FX,prep:prep,contactFx:contactFx,speed:function(n){ speed=n; },end:end,enter:enter,finish:finish,film:function(){ return film; },C:C}};
})();
