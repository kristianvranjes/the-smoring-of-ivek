/* lessons.js — TikTok lessons pass (2026-12-31), loaded LAST.
   Rule learned: look for the existing system before building a new one.
   This file therefore adds NO new save key, NO new currency, NO new
   achievement list and NO new toast stack. It provides one small facade
   (SMORING_CORE) over the systems that already exist, fills the juice
   gaps those systems missed (UI clicks/hover/denied/levelup/unlock),
   declutters the main menu by grouping secondary actions, and adds the
   seven visual layers (anim verify hooks, floor declutter, edge props,
   background depth, light/shadow, air particles, idle motion) as a
   post-render pass over the campaign canvas + CSS for the DOM modes.
   Everything is try/catch guarded: a failure here must never break a run
   or a save. Save keys are only READ for the registry below. */
(function(){
'use strict';
if(window.SMORING_CORE&&window.SMORING_CORE.__v)return;
var REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function $(id){return document.getElementById(id);}
function wrap(name,factory){try{if(typeof window[name]==='function')window[name]=factory(window[name]);}catch(e){}}

/* ---------- 1. DEDUP FACADE over existing systems ---------- */
/* Canonical save-key registry (documentation + read-only access).
   Owners stay the original modules; keys are never renamed/migrated. */
var SAVE_KEYS={
  campaignSlots:'smoringSaveV1_<1..3> (+_active)', legacyDex:'smoringDex',
  legacyFilip:'smoringFilip', legacyBest:'smoringBest', legacyPg:'smoringPG',
  mastery:'smoring-mastery-meta', stats:'smoring-stats',
  megaOpts:'smoring-mega-opts', megaActive:'smoring-mega-active', megaHints:'smoring-mega-hints',
  odred:'smoringOdredV1', oldDescent:'smoringDescentMetaV1',
  survivingMeta:'smoring-surviving-meta', survivingBest:'smoring-surviving-best',
  expansion:'smoring-expansion', daily:'smoringDaily', survivingSound:'smoring-surviving-zvuk'
};
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function readJSON(k,d){var t=lsGet(k);if(!t)return d||null;try{var o=JSON.parse(t);return o==null?(d||null):o;}catch(e){return d||null;}}
function writeJSON(k,v){return lsSet(k,JSON.stringify(v));}

/* One toast entry point. Identical messages inside 1.4s collapse into one
   (mastery + expansion + stats used to stack the same news). Rendering is
   delegated to the existing mastery toast; no second stack is created. */
var lastToast={msg:'',t:0}, toastQueue=[], toastBusy=false;
function toast(msg){
  if(!msg)return false;
  var now=performance.now();
  if(msg===lastToast.msg&&now-lastToast.t<1400)return false;
  lastToast={msg:msg,t:now};
  if(toastBusy){if(toastQueue.length<2&&toastQueue.indexOf(msg)<0)toastQueue.push(msg);return true;}
  toastBusy=true;
  try{if(window.SMORING_MASTERY&&SMORING_MASTERY.toast)SMORING_MASTERY.toast(msg);}catch(e){}
  setTimeout(function(){toastBusy=false;var n=toastQueue.shift();if(n)toast(n);},4000);
  return true;
}
/* Session-level once-guard so double-wrapped handlers cannot double-count
   a stat/achievement in the same session. Persistent dedup stays with the
   owning module (stats.js / mastery.js / slot ach). */
var onceSeen={};
function once(key){if(onceSeen[key])return false;onceSeen[key]=1;return true;}
function recordStat(key,delta){ /* delegates to stats.js, the one counter */
  try{if(window.SMORING_STATS&&SMORING_STATS.record)return SMORING_STATS.record(key,delta);}catch(e){}
  return 0;
}
function ach(id,label){ /* announce once; storage stays with owners */
  if(!once('ach:'+id))return false;
  sfx('unlock'); toast('★ '+(label||id)); return true;
}

/* ---------- 2. JUICE: fill gaps with the existing synth ---------- */
/* New entries are built from the same tone()/noiseBurst() synth as SFX.
   Aliases map every mode's vocabulary onto one sound, so campaign,
   Christmas, Descent/odred and Surviving agree on what things sound like. */
function addSfx(){
  if(typeof SFX==='undefined'||typeof tone!=='function')return;
  var th=(typeof _sfxThrottle==='function')?_sfxThrottle:function(f){return f;};
  if(!SFX.click)SFX.click=th(function(){tone(740,520,0.05,'triangle',0.05);noiseBurst(0.03,0.02,'highpass',2500,4000);},55);
  if(!SFX.hover)SFX.hover=th(function(){tone(980,880,0.035,'sine',0.018);},90);
  if(!SFX.denied)SFX.denied=th(function(){tone(180,120,0.14,'square',0.06);tone(140,95,0.16,'square',0.06,0.09);},160);
  if(!SFX.levelup)SFX.levelup=th(function(){var n=[523,659,784,1046,1318];for(var i=0;i<n.length;i++)tone(n[i],n[i],0.16,'triangle',0.09,i*0.07);},200);
  if(!SFX.unlock)SFX.unlock=th(function(){var n=[784,988,1175,1568];for(var i=0;i<n.length;i++)tone(n[i],n[i],0.18,'sine',0.09,i*0.08);noiseBurst(0.25,0.02,'bandpass',1800,3600,0.05);},200);
  if(!SFX.pause)SFX.pause=th(function(){tone(440,330,0.09,'triangle',0.05);},120);
  if(!SFX.page)SFX.page=th(function(){noiseBurst(0.09,0.035,'bandpass',900,2200);tone(620,840,0.07,'sine',0.03,0.03);},120);
  if(!SFX.death)SFX.death=SFX.over;
  if(!SFX.victory)SFX.victory=SFX.win;
}
var SFX_ALIAS={ui:'click',tap:'click',select:'click',back:'page',open:'page',
  close:'page',locked:'denied',error:'denied',level:'levelup',rankup:'levelup',
  achievement:'unlock',chestOpen:'chest',doorOpen:'door',pick:'pickup',
  hurtPlayer:'hurt',killEnemy:'kill',gameover:'over',winGame:'win'};
function sfx(name){
  addSfx();
  var n=SFX_ALIAS[name]||name;
  try{if(typeof SFX!=='undefined'&&SFX[n]){SFX[n]();return true;}}catch(e){}
  try{if(window.SURVZVUK&&SURVZVUK.sfx){SURVZVUK.sfx(n);return true;}}catch(e){}
  return false;
}
/* Every button in every mode: press pop + click (denied when locked).
   Capture phase so mode handlers that stopPropagation still get juice.
   In-game touch sticks are not BUTTONs, so gameplay is untouched. */
document.addEventListener('pointerdown',function(e){
  var b=e.target&&e.target.closest?e.target.closest('button,summary,[role="button"]'):null;
  if(!b||b.id==='joy'||b.id==='atk')return;
  var locked=b.disabled||b.classList.contains('locked')||b.getAttribute('aria-disabled')==='true';
  sfx(locked?'denied':'click');
  if(!REDUCED&&b.classList){b.classList.remove('smPop');void b.offsetWidth;b.classList.add('smPop');
    setTimeout(function(){b.classList.remove('smPop');},260);}
},true);
/* Hover tick only where hover is real (mouse), only on menu-ish controls. */
if(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.addEventListener('mouseover',function(e){
    var b=e.target&&e.target.closest?e.target.closest('.playbtn,.charcard,.slotcard,.smStatsBtn,.menubtn,summary'):null;
    if(b&&!b.contains(e.relatedTarget))sfx('hover');
  },true);
}
/* Screen changes, pause, dex: page/pause sounds (were silent). */
wrap('showOverlay',function(orig){return function(id){
  var before=null;try{before=document.querySelector('.overlay.show');before=before?before.id:null;}catch(e){}
  var r=orig.apply(this,arguments);
  if(id!==before&&id)sfx('page');
  return r;};});
wrap('togglePause',function(orig){return function(){var r=orig.apply(this,arguments);sfx('pause');return r;};});
wrap('openDex',function(orig){return function(){var r=orig.apply(this,arguments);sfx('page');return r;};});
wrap('closeDex',function(orig){return function(){var r=orig.apply(this,arguments);sfx('page');return r;};});
/* Victory / death: keep existing SFX.win/over, add a visible flash so the
   moment reads even with sound off. */
function flash(cls){if(REDUCED)return;var d=document.createElement('div');d.className='smFlash '+cls;
  document.body.appendChild(d);requestAnimationFrame(function(){d.classList.add('on');});
  setTimeout(function(){d.remove();},900);}
wrap('winGame',function(orig){return function(){var r=orig.apply(this,arguments);flash('win');return r;};});
wrap('gameOver',function(orig){return function(){var r=orig.apply(this,arguments);flash('over');return r;};});
/* Level-up / rank-up announcements from mastery get the levelup sound. */
if(window.SMORING_MASTERY&&SMORING_MASTERY.record){
  var _rec=SMORING_MASTERY.record;
  SMORING_MASTERY.record=function(mode,pts,charId,label){
    var before='';try{before=SMORING_MASTERY.rankFor(SMORING_MASTERY.total());}catch(e){}
    var r=_rec.apply(this,arguments);
    try{if(SMORING_MASTERY.rankFor(SMORING_MASTERY.total())!==before)sfx('levelup');}catch(e){}
    return r;};
}

/* ---------- 3. MENU DECLUTTER (reference-first) ---------- */
/* Reference roguelike menus (Isaac/Hades/Slay the Spire): title, ONE big
   primary action, the modes, then everything else small/grouped.
   Primary stays visible: PLAY, CONTINUE/POSTGAME, the three modes, DAILY.
   Secondary moves into one gothic <details>: seed, mutators, saves,
   achievements, stats/help/credits row, expansion/maker, install/download,
   lore text and keys. Nothing is removed; every id/handler is preserved
   because nodes are moved, not recreated. */
var css=''
+'.smPop{animation:smPop .24s cubic-bezier(.34,1.56,.64,1)}'
+'@keyframes smPop{0%{transform:scale(.93)}55%{transform:scale(1.045)}100%{transform:scale(1)}}'
+'.smFlash{position:fixed;inset:0;z-index:9995;pointer-events:none;opacity:0;transition:opacity .18s}'
+'.smFlash.win{background:radial-gradient(circle at 50% 42%,rgba(255,220,120,.5),rgba(255,170,40,0) 65%)}'
+'.smFlash.over{background:radial-gradient(circle at 50% 42%,rgba(200,30,30,.45),rgba(60,0,0,0) 70%)}'
+'.smFlash.on{opacity:1}'
+'#ovStart{gap:7px}'
+'#ovStart .heroimg{width:58px;height:58px;animation:smIdle 2.6s ease-in-out infinite}'
+'@keyframes smIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'
+'#ovStart .tag{font-size:11.5px;padding:3px 10px;max-width:94vw}'
+'#ovStart #christmasBtn,#ovStart #descentBtn,#ovStart #survivingBtn{font-size:16.5px!important;padding:9px 18px 6px!important;width:min(92vw,430px)}'
+'#ovStart #dailyBtn{font-size:14.5px!important;padding:7px 18px 4px!important}'
+'#ovStart .bestline{font-size:12.5px;min-height:0;line-height:1.35}'
+'#moreMenu{width:min(92vw,430px);flex:none;border:2px solid rgba(212,175,55,.55);border-radius:12px;'
+'background:linear-gradient(180deg,rgba(42,16,24,.92),rgba(24,8,14,.94));box-shadow:0 5px 0 #000,inset 0 1px 0 rgba(255,220,150,.18)}'
+'#moreMenu>summary{cursor:pointer;list-style:none;text-align:center;padding:10px 14px 8px;'
+'font-family:"Luckiest Guy",cursive;letter-spacing:.06em;font-size:15px;color:#ffe9a8;text-shadow:0 2px 0 #000}'
+'#moreMenu>summary::-webkit-details-marker{display:none}'
+'#moreMenu>summary::after{content:" ▾";color:#d4af37}'
+'#moreMenu[open]>summary::after{content:" ▴"}'
+'#moreBody{display:flex;flex-direction:column;align-items:center;gap:7px;padding:2px 10px 12px;max-height:52dvh;overflow-y:auto}'
+'#moreBody .playbtn,#moreBody #expBtn{width:min(86vw,380px);font-size:14.5px!important;padding:8px 14px 5px!important;margin-top:0}'
+'#moreBody .btnrow{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:100%}'
+'#moreBody .btnrow .playbtn{flex:1 1 0;width:auto}'
+'#moreBody .ovtext{font-size:13px;line-height:1.5;max-width:400px}'
+'#moreBody .keys{font-size:12px}'
+'#moreBody #megaPanel{width:100%}'
+'@media (orientation:landscape) and (max-height:500px){#moreMenu{flex:1 1 230px;max-width:380px}#moreBody{max-height:62dvh}}'
+'@media (prefers-reduced-motion:reduce){.smPop,#ovStart .heroimg{animation:none}}';
var st=document.createElement('style');st.id='smLessonsCss';st.textContent=css;document.head.appendChild(st);

function declutter(){
  var ov=$('ovStart');if(!ov)return false;
  var more=$('moreMenu'),body=$('moreBody');
  if(!more){
    more=document.createElement('details');more.id='moreMenu';
    more.innerHTML='<summary>✦ VIŠE — ZBIRKA · STATISTIKA · SAVE · APP</summary><div id="moreBody"></div>';
    body=more.querySelector('#moreBody');
    var keys=ov.querySelector('.keys');
    if(keys&&keys.parentNode===ov)ov.insertBefore(more,keys);else ov.appendChild(more);
  }
  /* move (never recreate) secondary nodes, in a sensible order */
  var lore=ov.querySelector(':scope > .ovtext');
  var seedRow=$('seedInput')?$('seedInput').parentNode:null;
  var nodes=[seedRow,$('megaPanel'),$('megaStatsLine'),
    $('savesBtn')?$('savesBtn').parentNode:null,
    $('installBtn')?$('installBtn').parentNode:null,$('installLine'),
    $('smStatsRow'),$('expBtn'),lore,ov.querySelector(':scope > .keys')];
  nodes.forEach(function(n){if(n&&n.parentNode!==body)body.appendChild(n);});
  /* credits line injected by mega has no id: park it in More too */
  Array.prototype.forEach.call(ov.querySelectorAll(':scope > .megaCredits'),function(n){body.appendChild(n);});
  return true;
}
/* stats/expansion inject their buttons on DOMContentLoaded; run after them
   and retry a few times for late injections. Idempotent. */
function declutterSoon(){declutter();[250,700,1500,3000].forEach(function(ms){setTimeout(declutter,ms);});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',declutterSoon);
else declutterSoon();

/* ---------- 4. SEVEN VISUAL FIXES (campaign post-render + DOM modes) ---------- */
/* 1 characters anim verify: sheets are checked once; a missing sheet is
     reported in console + probe instead of silently falling back.
   2 floors no clutter: cosmetic tear decals/particles are capped.
   3 props edges only: centre decor (non-colliding) is not drawn.
   4 backgrounds depth: parallax-ish top light + deep edge vignette.
   5 light/shadows: warm centre glow + contact-shadow boost under actors.
   6 air particles: dust / snow (Christmas) / embers (boss, cellar).
   7 motion idle life: drifting motes + hero bob (CSS) + glow breathing. */
var animReport={checked:false,missing:[]};
function verifyAnim(){
  if(animReport.checked)return animReport;animReport.checked=true;
  try{
    var names=['ivek','garfield','pivek','mafija','filip','bozicni','env'];
    names.forEach(function(n){var im=new Image();
      im.onerror=function(){animReport.missing.push(n);console.warn('[lessons] anim sheet missing:',n);};
      im.src='assets/anim-campaign/'+n+'.png';});
  }catch(e){}
  return animReport;
}
var motes=[];for(var i=0;i<34;i++)motes.push({x:Math.random(),y:Math.random(),s:0.6+Math.random()*1.8,p:Math.random()*6.28});
function airKind(){
  try{
    if(typeof run37!=='undefined'&&run37.xmas)return 'snow';
    var d=(typeof roomDef==='function'&&typeof room!=='undefined')?roomDef(room.c,room.r):null;
    if(d&&(d.t==='boss'||d.t==='cellar'))return 'embers';
    if(typeof floorIdx!=='undefined'&&(floorIdx===6||floorIdx===10||floorIdx===13))return 'embers';
  }catch(e){}
  return 'dust';
}
function postRender(){
  try{
    if(typeof ctx==='undefined'||typeof state==='undefined')return;
    if(state==='menu'||state==='charselect')return;
    var VW=(typeof VW37!=='undefined')?VW37:720,VH=(typeof VH37!=='undefined')?VH37:540;
    var t=REDUCED?0:performance.now()/1000;
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    /* 4 depth: cool top light falling into warm dark edges (parallax feel:
       the light band drifts opposite the camera by a few px) */
    var camx=(typeof cam37!=='undefined')?cam37.x:0;
    var lg=ctx.createLinearGradient(0,0,0,VH);
    lg.addColorStop(0,'rgba(190,210,255,.07)');lg.addColorStop(0.35,'rgba(0,0,0,0)');
    lg.addColorStop(1,'rgba(10,2,4,.20)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,VW,VH);
    var vg=ctx.createRadialGradient(VW/2,VH/2,VH*0.36,VW/2,VH/2,VH*0.82);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,0,6,.30)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,VW,VH);
    /* 5 light: breathing warm pool around the player (screen space) */
    if(typeof player!=='undefined'&&player&&typeof cam37!=='undefined'){
      var px=player.x-cam37.x,py=player.y-cam37.y-14;
      var breathe=REDUCED?1:1+Math.sin(t*1.7)*0.05;
      var pg=ctx.createRadialGradient(px,py,6,px,py,150*breathe);
      pg.addColorStop(0,'rgba(255,190,90,.13)');pg.addColorStop(1,'rgba(255,190,90,0)');
      ctx.globalCompositeOperation='lighter';ctx.fillStyle=pg;
      ctx.beginPath();ctx.arc(px,py,150*breathe,0,7);ctx.fill();
      ctx.globalCompositeOperation='source-over';
      /* contact shadow boost (grounding) */
      ctx.fillStyle='rgba(0,0,0,.28)';
      ctx.beginPath();ctx.ellipse(px,player.y-cam37.y+24,20,6,0,0,7);ctx.fill();
    }
    /* 6+7 air particles with idle drift, per mode */
    if(!REDUCED){
      var kind=airKind();
      motes.forEach(function(m,idx){
        var fall=kind==='snow'?0.018:kind==='embers'?-0.014:0.006;
        var yy=((m.y+t*fall*(0.6+m.s*0.4))%1+1)%1;
        var xx=((m.x+Math.sin(t*0.35+m.p)*0.012-camx*0.00004*(idx%3))%1+1)%1;
        var a=kind==='dust'?0.16:0.5;
        ctx.fillStyle=kind==='snow'?'rgba(255,255,255,'+a+')':
          kind==='embers'?'rgba(255,'+(140+((idx*37)%80))+',50,'+a+')':
          'rgba(255,240,205,'+a+')';
        var r=m.s*(kind==='snow'?1.5:1);
        ctx.beginPath();ctx.arc(xx*VW,yy*VH,r,0,7);ctx.fill();
      });
    }
    ctx.restore();
  }catch(e){}
}
/* 2+3 run before the real render: cap cosmetic clutter, hide centre decor.
   Colliding props are never touched (gameplay + saves stay identical). */
function preRender(){
  try{
    if(typeof tearDecals!=='undefined'&&tearDecals.length>26)tearDecals.splice(0,tearDecals.length-26);
    if(typeof parts!=='undefined'&&parts.length>220)parts.splice(0,parts.length-220);
  }catch(e){}
}
wrap('render',function(orig){return function(){
  preRender();
  var saved=null;
  try{
    if(typeof roomProps!=='undefined'&&typeof W!=='undefined'){
      saved=roomProps;
      window.roomProps=saved.filter(function(p){
        if(p.kind!=='decor')return true;               /* colliders stay */
        var edge=p.x<150||p.x>W-150||p.y<130||p.y>H-130;
        return edge;                                    /* decor: edges only */
      });
    }
  }catch(e){saved=null;}
  var r;
  try{r=orig.apply(this,arguments);}finally{
    if(saved)try{window.roomProps=saved;}catch(e){}
  }
  postRender();
  return r;};});
verifyAnim();

/* ---------- probe (zero-error checks, no gameplay effect) ---------- */
window.SMORING_CORE={__v:1,SAVE_KEYS:SAVE_KEYS,lsGet:lsGet,lsSet:lsSet,
  readJSON:readJSON,writeJSON:writeJSON,toast:toast,once:once,
  recordStat:recordStat,ach:ach,sfx:sfx,declutter:declutter,
  animReport:animReport,airKind:airKind,
  probe:function(){
    var ov=$('ovStart'),more=$('moreMenu');
    return {core:1,reduced:REDUCED,
      menuButtons:ov?ov.querySelectorAll('button').length:0,
      moreGrouped:more?more.querySelectorAll('button').length:0,
      moreOpen:more?!!more.open:false,
      primaryVisible:['playBtn','christmasBtn','descentBtn','survivingBtn','dailyBtn']
        .every(function(id){var b=$(id);return !!b&&!more.contains(b);}),
      secondaryGrouped:['seedBtn','savesBtn','achBtn','installBtn','expBtn']
        .filter(function(id){var b=$(id);return b&&more&&more.contains(b);}),
      animMissing:animReport.missing.slice(),
      sfxReady:['click','hover','denied','levelup','unlock','pause','page','chest','door','win','over']
        .filter(function(n){addSfx();return typeof SFX!=='undefined'&&!!SFX[n];})};
  }};
})();
