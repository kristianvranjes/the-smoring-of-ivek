/* lessons.js — TikTok lessons pass (2026-12-31), loaded LAST.
   Rule learned: look for the existing system before building a new one.
   This file therefore adds NO new save key, NO new currency, NO new
   achievement list and NO new toast stack. It provides one small facade
   (SMORING_CORE) over the systems that already exist, fills the juice
   gaps those systems missed (UI clicks/hover/denied/levelup/unlock),
   makes the main menu simple (big PLAY, 3 modes, Daily, icon grid), and adds the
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
  expansion:'smoring-expansion', daily:'smoringDaily', survivingSound:'smoring-surviving-zvuk',
  schema:'smoring-schema-version', backup:'smoring-backup-v1'
};
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function readJSON(k,d){var t=lsGet(k);if(!t)return d||null;try{var o=JSON.parse(t);return o==null?(d||null):o;}catch(e){return d||null;}}
function writeJSON(k,v){return lsSet(k,JSON.stringify(v));}

/* One toast entry point. Identical messages inside 1.4s collapse into one
   (mastery + expansion + stats used to stack the same news). Rendering is
   delegated to the existing mastery toast; no second stack is created. */
/* Popup policy (Matija 2026-12-31): NO popups at game start, far fewer
   overall, important only. Quiet = first 30s after page load, while a
   menu/select screen is up, and first 30s of a campaign run. Minor
   news (coins, streaks, +XP, buffs) is dropped, not queued — the game
   already shows it visually. Important = stand arrow, boss, evolution/
   fusion, arcana, achievement, mastery rank-up, quest done, secret,
   unlock. User-initiated confirmations (maker save/load) pass force. */
var POPUP_BOOT=performance.now(), popupRunStart=0;
var POPUP_IMPORTANT=/STAND|BOSS|EVOLUCIJA|FUSION|ARKANA|POSTIGNU|MASTERY.*(RANK|:)|QUEST GOTOV|TAJNA PRONA|otključan|OTKLJUČAN|USKRS|INVAZIJA|MIMIC|PANIKA|GAZDA|WAVE (90|99|100)|PET EVOLUCIJA|BOSS DNA|REMATCH/i;
function popupMenuUp(){
  try{
    var ov=$('ovStart'); if(ov&&ov.classList.contains('show'))return true;
    if(typeof state!=='undefined'&&(state==='menu'||state==='charselect'))return true;
  }catch(e){}
  return false;
}
function popupQuiet(){
  var now=performance.now();
  if(now-POPUP_BOOT<30000)return true;
  if(popupRunStart&&now-popupRunStart<30000)return true;
  try{if(typeof runTime!=='undefined'&&typeof state!=='undefined'&&state!=='menu'&&runTime<30)return true;}catch(e){}
  return popupMenuUp();
}
function popupAllowed(msg,force){
  if(force)return true;
  if(popupQuiet())return false;
  return POPUP_IMPORTANT.test(String(msg||''));
}
['startGame','startDaily37','startChristmas39','resumeSavedRun'].forEach(function(n){
  wrap(n,function(orig){return function(){popupRunStart=performance.now();return orig.apply(this,arguments);};});
});
var lastToast={msg:'',t:0}, toastQueue=[], toastBusy=false, lastToastShown=0;
function toast(msg,force){
  if(!msg||!popupAllowed(msg,force))return false;
  var now=performance.now();
  if(msg===lastToast.msg&&now-lastToast.t<30000)return false;
  if(!force&&now-lastToastShown<12000){ /* max 1 important popup / 12s, queue 1 */
    if(toastQueue.length<1&&toastQueue.indexOf(msg)<0)toastQueue.push(msg);
    return true;
  }
  lastToast={msg:msg,t:now}; lastToastShown=now;
  if(toastBusy){if(toastQueue.length<1&&toastQueue.indexOf(msg)<0)toastQueue.push(msg);return true;}
  toastBusy=true;
  try{if(window.SMORING_MASTERY&&SMORING_MASTERY.toast)SMORING_MASTERY.toast(msg,true);}catch(e){}
  setTimeout(function(){toastBusy=false;var n=toastQueue.shift();if(n)toast(n);},12000);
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

/* ---------- 3. SIMPLE MENU (Matija 2026-12-31) ---------- */
/* Jednostavno, ne prekomplicirano: veliki PLAY, 3 moda, Daily, pa
   mreza od 5 ikona (Likovi/Zbirka/Postignuca/Statistika/Postavke).
   Kratki natpisi, bez dugih opisa. Sekundarno zivi u panelu ispod
   mreze koji se otvara na dodir ikone — nista nije izgubljeno,
   postojeci cvorovi se premjestaju (id/handler sacuvani). */
var css=''
+'.smPop{animation:smPop .24s cubic-bezier(.34,1.56,.64,1)}'
+'@keyframes smPop{0%{transform:scale(.93)}55%{transform:scale(1.045)}100%{transform:scale(1)}}'
+'.smFlash{position:fixed;inset:0;z-index:9995;pointer-events:none;opacity:0;transition:opacity .18s}'
+'.smFlash.win{background:radial-gradient(circle at 50% 42%,rgba(255,220,120,.5),rgba(255,170,40,0) 65%)}'
+'.smFlash.over{background:radial-gradient(circle at 50% 42%,rgba(200,30,30,.45),rgba(60,0,0,0) 70%)}'
+'.smFlash.on{opacity:1}'
+'#ovStart{gap:8px;flex-direction:column!important;flex-wrap:nowrap!important;align-items:center;justify-content:safe center!important;overflow-y:auto;touch-action:pan-y;padding:18px 12px}'
+'#ovStart>*{margin-left:auto;margin-right:auto;text-align:center}'
+'#menuSimple{margin-left:auto;margin-right:auto;margin-bottom:auto}'
+'#ovStart .heroimg{margin-top:auto}'
+'.menuModes{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)!important}'
+'.menuModes .playbtn{min-width:0;overflow-wrap:anywhere}'
+'.menuTiles{grid-template-columns:repeat(5,minmax(0,1fr))!important}'
+'.menuTile{min-width:0}'
+'#ovStart .heroimg{width:56px;height:56px;flex:none;animation:smIdle 2.6s ease-in-out infinite}'
+'@keyframes smIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'
+'#ovStart .tag{font-size:11px;padding:3px 10px;max-width:94vw;flex:none}'
+'#ovStart .big{flex:none}'
+'#menuSimple{display:flex;flex-direction:column;gap:8px;flex:none}'
+'#menuSimple>*,#menuSimple .playbtn,#menuSimple .menubtn{flex:none!important}'
+'#menuSimple{width:min(94vw,520px);flex:none;padding-bottom:12px}'
+'#menuSimple .playbtn,#menuSimple .menubtn,#menuSimple .smStatsBtn{width:100%!important;max-width:none;margin:0!important;'
+'touch-action:pan-y;cursor:pointer;white-space:normal;overflow-wrap:break-word;text-align:center}'
+'#menuSimple #playBtn{font-size:34px!important;padding:16px 14px 12px!important;min-height:72px}'
+'#menuSimple #continueBtn,#menuSimple #postBtn{font-size:17px!important;padding:10px 12px 8px!important}'
+'.menuModes{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}'
+'.menuModes .playbtn{min-height:64px;font-size:16px!important;line-height:1.2;padding:10px 4px 8px!important}'
+'#menuSimple #dailyBtn{min-height:48px;font-size:17px!important;padding:10px 12px 8px!important}'
+'#menuSimple #dailyLine{font-size:12px;min-height:0;text-align:center}'
+'#menuSimple #dailyLine:empty{display:none}'
+'.menuTiles{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}'
+'.menuTile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:68px;'
+'padding:8px 2px 6px;border:2px solid rgba(212,175,55,.55);border-radius:13px;cursor:pointer;touch-action:pan-y;'
+'background:linear-gradient(180deg,#3d1220,#200a12);color:#f3dcc0;box-shadow:0 4px 0 #000;'
+'font-family:"Cinzel Decorative","Titan One",serif;font-weight:400}'
+'.menuTile .ic{line-height:0}.menuTile .ic img{width:36px;height:36px;image-rendering:pixelated}.menuModeIcon{width:28px;height:28px;image-rendering:pixelated;vertical-align:-7px;margin-right:6px}'
+'.menuIcon{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;font-size:1.2em;line-height:1;vertical-align:-.08em;margin-right:.18em}'
+'.menuTile .lb{font-size:11.5px;line-height:1.1;letter-spacing:.01em}'
+'.menuTile.on{background:linear-gradient(180deg,#7a1f3d,#4a1224);border-color:#ffe97a;color:#ffe9a8}'
+'.menuPanel{display:none;grid-template-columns:1fr 1fr;gap:7px;border:2px solid rgba(212,175,55,.45);'
+'border-radius:14px;padding:9px;background:linear-gradient(180deg,rgba(42,16,24,.88),rgba(22,8,13,.92))}'
+'.menuPanel.open{display:grid}'
+'.menuPanel .wide{grid-column:1/-1}'
+'.menuPanel .menubtn,.menuPanel .smStatsBtn,.menuPanel .playbtn{min-height:48px;font-size:15px!important;'
+'padding:9px 8px 7px!important;line-height:1.15;background:linear-gradient(180deg,#3d1220,#200a12);color:#f3dcc0;'
+'border:2px solid rgba(212,175,55,.55);border-radius:11px;box-shadow:0 4px 0 #000;'
+'font-family:"Cinzel Decorative","Titan One",serif;font-weight:400}'
+'.menuPanel .bestline{grid-column:1/-1;font-size:12.5px;min-height:0;text-align:center}'
+'.menuPanel .bestline:empty{display:none}'
+'#menuSeedRow{grid-column:1/-1;display:flex;gap:6px}'
+'#menuSeedRow input{flex:1;min-width:0;min-height:46px;font-size:14px}'
+'#menuSeedRow #seedBtn{width:auto!important;flex:none}'
+'.menuPanel #megaPanel{grid-column:1/-1;width:100%}'
+'.menuPanel .keys{display:flex!important;grid-column:1/-1;flex-wrap:wrap;gap:5px 10px;justify-content:center;font-size:12px;color:#e6d7ba}'
+'.menuPanel .ovtext{display:block!important;grid-column:1/-1;font-size:13px;line-height:1.55;max-width:none;text-align:left}'
+'.menuPanel .megaCredits,.menuPanel #installLine{grid-column:1/-1;text-align:center}'
+'#menuOpts{grid-column:1/-1}'
+'.menuPanel .smOpts{justify-content:flex-start}'
+'@media (prefers-reduced-motion:reduce){.smPop,#ovStart .heroimg{animation:none}}'
/* DEEP UI PASS: centred gothic menu, labels never break mid-word,
   mode accents restored, one spacing rhythm at every resolution. */
+'#ovStart{gap:10px;padding-top:calc(env(safe-area-inset-top,0px) + 16px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}'
+'#ovStart>*{margin-top:0;margin-bottom:0}'
+'#ovStart #menuSimple{margin-bottom:0;width:min(94vw,560px);gap:9px;padding-bottom:0}'
+'#ovStart .heroimg{width:66px;height:66px;margin-top:0}'
+'#ovStart .big{font-size:clamp(40px,7.2vw,64px);line-height:1.02}'
+'#ovStart .big::after{content:"◆ ◆ ◆";display:block;margin-top:8px;font-size:11px;letter-spacing:14px;text-indent:14px;color:rgba(212,175,55,.75);text-shadow:none;-webkit-text-stroke:0}'
+'#ovStart #menuSimple #playBtn{font-size:36px!important;padding:17px 14px 13px!important;min-height:78px}'
+'#ovStart .menuModes{gap:9px}'
+'#ovStart .menuModes .playbtn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:72px;font-size:16px!important;letter-spacing:.02em}'
+'#ovStart .menuModes .menuModeIcon{width:30px;height:30px;margin:0}'
+'#ovStart #christmasBtn{color:#ffc9c2!important;box-shadow:0 5px 0 #000,0 0 22px rgba(200,40,60,.38),inset 0 1px 0 rgba(255,220,150,.25)!important}'
+'#ovStart #descentBtn{color:#e8cf8a!important;box-shadow:0 5px 0 #000,0 0 22px rgba(120,90,200,.34),inset 0 1px 0 rgba(255,220,150,.25)!important}'
+'#ovStart #survivingBtn{color:#ffd9e8!important;box-shadow:0 5px 0 #000,0 0 22px rgba(220,60,110,.36),inset 0 1px 0 rgba(255,220,150,.25)!important}'
+'#ovStart #dailyBtn{min-height:52px}'
+'#ovStart .menuTiles{gap:8px}'
+'#ovStart .menuTile{min-height:76px;gap:5px;padding:9px 2px 7px;border-radius:14px;transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s,background .16s}'
+'#ovStart .menuTile .ic img{width:38px;height:38px}'
+'#ovStart .menuTile .lb{font-family:"Space Grotesk",system-ui,sans-serif;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:.01em;line-height:1.15;white-space:nowrap;overflow-wrap:normal;word-break:normal}'
+'#ovStart .menuTile.on{box-shadow:0 4px 0 #000,0 0 20px rgba(212,175,55,.4)}'
+'@media (hover:hover) and (pointer:fine){#ovStart .menuTile:hover{transform:translateY(-3px);box-shadow:0 7px 0 #000,0 0 22px rgba(255,170,60,.35)}#ovStart .menuPanel .menubtn:hover,#ovStart .menuPanel .smStatsBtn:hover{filter:brightness(1.22)}}'
+'#ovStart .menuPanel{gap:8px;padding:11px;border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,233,168,.14),0 10px 30px rgba(0,0,0,.45)}'
+'#ovStart .menuPanel .menubtn,#ovStart .menuPanel .smStatsBtn,#ovStart .menuPanel .playbtn{min-height:50px;overflow-wrap:normal}'
+'#ovStart .menuPanel .bestline{line-height:1.5}'
+'@media (max-width:700px){#ovStart{gap:8px}#ovStart .heroimg{width:58px;height:58px}#ovStart .big{font-size:40px}#ovStart #menuSimple{gap:8px}#ovStart #menuSimple #playBtn{font-size:31px!important;min-height:70px;padding:14px 12px 11px!important}#ovStart .menuModes .playbtn{min-height:66px;font-size:13.5px!important}#ovStart .menuTile{min-height:70px}#ovStart .menuTile .ic img{width:34px;height:34px}#ovStart .menuTile .lb{font-size:9.3px;letter-spacing:0}#ovStart .menuPanel .menubtn,#ovStart .menuPanel .smStatsBtn{font-size:14.5px!important}}'
+'@media (max-height:500px){#ovStart{gap:6px;padding-top:calc(env(safe-area-inset-top,0px) + 8px);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}#ovStart .heroimg{display:none}#ovStart .big{font-size:31px}#ovStart .big::after{display:none}#ovStart #menuSimple{gap:6px;width:min(94vw,620px)}#ovStart #menuSimple #playBtn{font-size:27px!important;min-height:56px;padding:10px 12px 8px!important}#ovStart .menuModes .playbtn{min-height:54px;flex-direction:row;gap:7px}#ovStart .menuModes .menuModeIcon{width:24px;height:24px}#ovStart #dailyBtn{min-height:44px}#ovStart .menuTile{min-height:56px;padding:6px 2px 5px}#ovStart .menuTile .ic img{width:28px;height:28px}}';
var st=document.createElement('style');st.id='smLessonsCss';st.textContent=css;document.head.appendChild(st);

var MENU_TILES=[
 ['likovi','people','Likovi'],
 ['zbirka','book','Zbirka'],
 ['postignuca','star','Postignuća'],
 ['statistika','chart','Statistika'],
 ['postavke','gear','Postavke']];
var MODE_ICONS={christmasBtn:'tree',descentBtn:'swords',survivingBtn:'runner',dailyBtn:'sun'};
function modeIconHtml(id){var n=MODE_ICONS[id];return n?'<img class="menuModeIcon" src="assets/menu-icons/icon_'+n+'.png" alt="">':'';}
function menuPanel(id){
  var p=$('menuPanel-'+id);if(p)return p;
  var wrap=$('menuSimple');if(!wrap)return null;
  p=document.createElement('div');p.className='menuPanel';p.id='menuPanel-'+id;
  wrap.appendChild(p);return p;
}
function iconLabel(label){var m=/^(\S+)\s+(.*)$/.exec(label);if(!m||/[A-Za-z0-9ČĆĐŠŽčćđšž▶★]/.test(m[1]))return label;return '<span class="menuIcon">'+m[1]+'</span>'+m[2];}
function shortLabel(btn,label){
  if(!btn||!label||btn.dataset.menu3===label)return btn;
  btn.dataset.menu3=label;btn.innerHTML=iconLabel(label);return btn;
}
function putPanel(id,node,label,wide){
  var p=menuPanel(id);if(!p||!node)return;
  if(node.tagName==='BUTTON')shortLabel(node,label);
  if(wide)node.classList.add('wide');
  p.appendChild(node); /* append = premjesti, idempotentno */
}
function menuBtn(id,label,fn){
  var b=$(id);
  if(!b){b=document.createElement('button');b.id=id;b.type='button';b.className='menubtn';b.onclick=fn;}
  return shortLabel(b,label);
}
function expOpen(tab){return function(){try{SMORING_EXPANSION.open(tab);}catch(e){}};}

/* HR/EN language toggle (persisted) */
var LANG_KEY='smoring-lang';
function curLang(){try{var v=localStorage.getItem(LANG_KEY);return v==='hr'?'hr':'en';}catch(e){return 'en';}} /* base/default English; saved HR respected */
var I18N={
 playBtn:['▶ IGRAJ','▶ PLAY'],continueBtn:['▶ NASTAVI','▶ CONTINUE'],postBtn:['▶ NASTAVAK','▶ POSTGAME'],
 christmasBtn:['Božić','Christmas'],descentBtn:['Silazak','Descent'],survivingBtn:['Preživljavanje','Surviving'],
 dailyBtn:['Dnevna','Daily'],menuCharBtn:['👥 Odaberi lika','👥 Choose character'],
 menuMakerBtn:['🎨 Stvaralac likova','🎨 Character Maker'],menuMasteryBtn:['🏆 Majstorstvo','🏆 Mastery'],
 menuQuestsBtn:['📜 Zadaci','📜 Quests'],menuRelBtn:['💛 Odnosi','💛 Relationships'],
 expBtn:['📖 Zbirka svega','📖 Collection'],menuLoreBtn:['📚 Priča','📚 Lore'],
 menuReplayBtn:['▶ Runovi','▶ Runs'],menuWeeklyBtn:['🗓 Tjedni','🗓 Weekly'],
 'smStatsBtn-ach':['★ Postignuća','★ Achievements'],achBtn:['★ Polica','★ Shelf'],
 'smStatsBtn-stats':['📊 Statistika','📊 Statistics'],savesBtn:['🗄 Save','🗄 Saves'],
 'smStatsBtn-help':['❓ Kako igrati','❓ How to play'],menuSoundBtn:['🔊 Zvuk','🔊 Sound'],
 'smStatsBtn-credits':['✨ Zasluge','✨ Credits'],installBtn:['📱 App','📱 App'],pcDownloadBtn:['💻 PC ZIP','💻 PC ZIP'],
 seedBtn:['🌱 Seed','🌱 Seed'],resumeBtn:['▶ NASTAVI','▶ RESUME'],saveQuitBtn:['💾 SPREMI I IZAĐI','💾 SAVE & QUIT'],
 restartBtn1:['↻ PONOVNO','↻ RESTART'],quitMenuBtn:['✕ IZLAZ U MENI','✕ QUIT TO MENU'],
 savesBackBtn:['✕ NATRAG','✕ BACK'],achBackBtn:['✕ NATRAG','✕ BACK'],
 smFsBtn:['⛶ Puni zaslon','⛶ Fullscreen'],smQuitBtn:['✕ Izlaz','✕ Quit'],
 dexCloseBtn:['✕ ZATVORI','✕ CLOSE'],againBtn:['↻ IGRAJ PONOVNO','↻ PLAY AGAIN'],
 retryBtn:['↻ POKUŠAJ PONOVNO','↻ TRY AGAIN'],winPostBtn:['▶ NASTAVAK — KATOVI 10–12','▶ POSTGAME — FLOORS 10–12']
};
var TILE_I18N={likovi:['Likovi','Characters'],zbirka:['Zbirka','Collection'],postignuca:['Postignuća','Achievements'],statistika:['Statistika','Statistics'],postavke:['Postavke','Settings']};
function applyLanguage(){
 var en=curLang()==='en',i=en?1:0;
 document.documentElement.lang=en?'en':'hr';
 Object.keys(I18N).forEach(function(id){var b=$(id);if(b){b.innerHTML=modeIconHtml(id)+iconLabel(I18N[id][i]);b.dataset.menu3=I18N[id][i];}});
 Object.keys(TILE_I18N).forEach(function(id){var b=$('menuTile-'+id);if(b){var lb=b.querySelector('.lb');if(lb)lb.textContent=TILE_I18N[id][i];b.setAttribute('aria-label',TILE_I18N[id][i]);}});
 var si=$('seedInput');if(si)si.placeholder=en?'Seed (empty = random)':'Sjeme (prazno = slučajno)';
 var il=$('installLine');if(il)il.textContent=en?'Installed app also works offline 📴':'Instalirana app radi i offline 📴';
 var lb=$('menuLangBtn');if(lb)lb.textContent=en?'🌐 Language: EN':'🌐 Jezik: HR';
 var xb=$('smExitBtn');if(xb){xb.textContent=en?'✕ EXIT':'✕ IZLAZ';
  xb.setAttribute('aria-label',en?'Exit to main menu':'Izlaz u glavni izbornik');
  xb.title=en?'Exit to main menu':'Izlaz u glavni izbornik';}
 var mega=$('megaPanel');if(mega){var sum=mega.querySelector('summary');if(sum)sum.innerHTML=(en?'⚖ Mutators ':'⚖ Mutatori ')+'<span id="megaMutCount"></span>';}
}
function toggleLanguage(){
 try{localStorage.setItem(LANG_KEY,curLang()==='en'?'hr':'en');}catch(e){}
 applyLanguage();
}
window.SMORING_LANG={get:curLang,set:function(l){try{localStorage.setItem(LANG_KEY,l==='en'?'en':'hr');}catch(e){}applyLanguage();},apply:applyLanguage};

function declutter(){
  var ov=$('ovStart');if(!ov)return false;
  ['moreMenu','menuIntro','menuGroups'].forEach(function(id){var n=$(id);if(n)n.remove();});
  if(!$('menuSimple')){
    var wrap=document.createElement('div');wrap.id='menuSimple';
    var anchor=$('smTagline')||ov.querySelector('h2.big');
    if(anchor&&anchor.parentNode===ov)anchor.after(wrap);else ov.appendChild(wrap);
    var modes=document.createElement('div');modes.className='menuModes';modes.id='menuModes';
    var tiles=document.createElement('div');tiles.className='menuTiles';tiles.id='menuTiles';
    MENU_TILES.forEach(function(t){
      var b=document.createElement('button');b.type='button';b.className='menuTile';
      b.id='menuTile-'+t[0];b.setAttribute('aria-label',t[2]);
      b.innerHTML='<span class="ic"><img src="assets/menu-icons/icon_'+t[1]+'.png" alt=""></span><span class="lb">'+t[2]+'</span>';
      b.onclick=function(){
        var open=$('menuPanel-'+t[0])&&$('menuPanel-'+t[0]).classList.contains('open');
        MENU_TILES.forEach(function(x){
          var p=$('menuPanel-'+x[0]);if(p)p.classList.remove('open');
          var tb=$('menuTile-'+x[0]);if(tb)tb.classList.remove('on');});
        if(!open){var p=$('menuPanel-'+t[0]);if(p)p.classList.add('open');b.classList.add('on');}
      };
      tiles.appendChild(b);
    });
    wrap.appendChild(modes);wrap.appendChild(tiles);
    MENU_TILES.forEach(function(t){menuPanel(t[0]);});
  }
  var wrap=$('menuSimple'),modes=$('menuModes'),tiles=$('menuTiles');
  /* redoslijed: PLAY, continue/postgame, 3 moda, Daily, ikone, paneli */
  [['playBtn','▶ IGRAJ'],['continueBtn','▶ NASTAVI'],['postBtn','▶ NASTAVAK']].forEach(function(x){
    var b=shortLabel($(x[0]),x[1]);if(b)wrap.insertBefore(b,modes);});
  [['christmasBtn','Božić'],['descentBtn','Silazak'],['survivingBtn','Preživljavanje']]
    .forEach(function(x){var b=shortLabel($(x[0]),x[1]);if(b)modes.appendChild(b);});
  var daily=shortLabel($('dailyBtn'),'Dnevna');
  if(daily)wrap.insertBefore(daily,tiles);
  var dl=$('dailyLine');if(dl)wrap.insertBefore(dl,tiles);
  /* LIKOVI */
  putPanel('likovi',menuBtn('menuCharBtn','👥 Odaberi lika',
    function(){var b=$('playBtn');if(b)b.click();}),null,true);
  putPanel('likovi',menuBtn('menuMakerBtn','🎨 Stvaralac likova',expOpen('maker')));
  putPanel('likovi',menuBtn('menuMasteryBtn','🏆 Majstorstvo',expOpen('mastery')));
  putPanel('likovi',menuBtn('menuQuestsBtn','📜 Zadaci',expOpen('quests')));
  putPanel('likovi',menuBtn('menuRelBtn','💛 Odnosi',expOpen('rel')));
  /* ZBIRKA */
  putPanel('zbirka',$('expBtn'),'📖 Zbirka svega',true);
  putPanel('zbirka',menuBtn('menuLoreBtn','📚 Priča',expOpen('lore')));
  putPanel('zbirka',menuBtn('menuReplayBtn','▶ Runovi',expOpen('replay')));
  putPanel('zbirka',menuBtn('menuWeeklyBtn','🗓 Tjedni',expOpen('weekly')));
  /* POSTIGNUCA */
  putPanel('postignuca',$('smStatsBtn-ach'),'★ Postignuća',true);
  putPanel('postignuca',$('achBtn'),'★ Polica',true);
  /* STATISTIKA */
  putPanel('statistika',$('smStatsBtn-stats'),'📊 Statistika',true);
  ['bestLine','smMasteryLine','activeSlotLine','megaStatsLine']
    .forEach(function(id){putPanel('statistika',$(id),null,true);});
  /* POSTAVKE */
  putPanel('postavke',menuBtn('menuLangBtn',curLang()==='en'?'🌐 Language: EN':'🌐 Jezik: HR',toggleLanguage),null,true);
  putPanel('postavke',$('savesBtn'),'🗄 Save');
  putPanel('postavke',$('smStatsBtn-help'),'❓ Kako igrati');
  putPanel('postavke',menuBtn('menuSoundBtn','🔊 Zvuk',
    function(){var b=$('muteBtn');if(b)b.click();}));
  putPanel('postavke',$('smStatsBtn-credits'),'✨ Zasluge');
  putPanel('postavke',$('installBtn'),'📱 App');
  putPanel('postavke',$('pcDownloadBtn'),'💻 PC ZIP');
  var seedRow=$('seedInput')?$('seedInput').parentNode:null;
  if(seedRow&&seedRow.id!=='menuSimple'){seedRow.id='menuSeedRow';
    shortLabel($('seedBtn'),'🌱 Seed');
    var si=$('seedInput');if(si)si.placeholder='Seed';
    putPanel('postavke',seedRow,null,true);}
  var mega=$('megaPanel');
  if(mega){var sum=mega.querySelector('summary');
    if(sum&&sum.dataset.menu3!=='1'){sum.dataset.menu3='1';
      sum.innerHTML='⚖ Mutatori <span id="megaMutCount"></span>';}
    putPanel('postavke',mega,null,true);}
  if(!$('menuOpts')&&window.SMORING_MASTERY&&SMORING_MASTERY.optsHtml){
    var opts=document.createElement('div');opts.id='menuOpts';opts.className='wide';
    var renderOpts=function(){opts.innerHTML=SMORING_MASTERY.optsHtml();
      SMORING_MASTERY.bindOpts(opts,renderOpts);};
    renderOpts();putPanel('postavke',opts,null,true);
  } else putPanel('postavke',$('menuOpts'),null,true);
  putPanel('postavke',$('installLine'),null,true);
  putPanel('postavke',ov.querySelector('.keys'),null,true);
  putPanel('postavke',ov.querySelector('.ovtext'),null,true);
  Array.prototype.forEach.call(ov.querySelectorAll('.megaCredits'),function(n){putPanel('postavke',n,null,true);});
  /* smStatsRow se NE brise: stats.js ga inace ponovno ubaci. Samo sakrij. */
  var sr=$('smStatsRow');if(sr&&!sr.children.length)sr.style.display='none';
  Array.prototype.forEach.call(ov.querySelectorAll(':scope > .btnrow'),function(r){if(!r.children.length)r.remove();});
  applyLanguage();
  return true;
}
/* stats/expansion/mastery ubacuju gumbe na DOMContentLoaded; pokreni
   poslije njih i ponovi par puta za kasna ubacivanja. Idempotentno. */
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

/* ---------- GLOBAL EXIT: always-visible top button in every mode ----------
   Matija: "opet se ne moze izac iz modova" — one labeled button, top-left,
   shown whenever anything but the main menu is up. Closes whichever mode
   root is open and lands back on the main menu. */
function exitVisible(el){return !!el&&el.style.display!=='none'&&el.offsetParent!==null||(!!el&&getComputedStyle(el).position==='fixed'&&el.style.display!=='none'&&el.getClientRects().length);}
function modeUp(){
  try{
    if(exitVisible($('odred')))return true;
    if(exitVisible($('survRoot')))return true;
    if(exitVisible($('descentRoot')))return true;
    if(document.querySelector('.expOv.on'))return true;
    var ov=$('ovStart');
    if(ov&&!ov.classList.contains('show'))return true;
    if(typeof state!=='undefined'&&state!=='menu')return true;
  }catch(e){}
  return false;
}
function exitToMenu(){
  try{if(window.SMORING_EXPANSION&&SMORING_EXPANSION.close)SMORING_EXPANSION.close();}catch(e){}
  try{if(window.ODRED&&ODRED.close)ODRED.close();}catch(e){}
  try{if(window.SURVIVING&&SURVIVING.close)SURVIVING.close();}catch(e){}
  try{if(window.DESCENT&&DESCENT.close)DESCENT.close();}catch(e){}
  try{
    if(typeof quitToMenu==='function')quitToMenu();
    else{if(typeof state!=='undefined')state='menu';
      if(typeof showOverlay==='function')showOverlay('ovStart');}
  }catch(e){}
  sfx('back');
}
function addExit(){
  if($('smExitBtn'))return;
  var st=document.createElement('style');
  st.textContent='#smExitBtn{position:fixed;z-index:100000;'
    +'top:calc(env(safe-area-inset-top,0px) + 8px);left:calc(env(safe-area-inset-left,0px) + 8px);'
    +'display:none;align-items:center;gap:6px;min-height:52px;padding:10px 18px;'
    +'border:3px solid #d4af37;border-radius:14px;cursor:pointer;touch-action:manipulation;'
    +'background:linear-gradient(180deg,#8c1d2c,#4a0d16);color:#ffe97a;'
    +'font:700 18px/1 "Space Grotesk",system-ui,sans-serif;letter-spacing:.03em;'
    +'box-shadow:0 4px 0 rgba(0,0,0,.6),0 0 18px rgba(200,40,50,.4)}'
    +'#smExitBtn.on{display:inline-flex}'
    +'#smExitBtn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.6)}'
    /* make room for it inside the mode headers / campaign HUD */
    +'body.sm-exit-on #odred .top h1{margin-left:142px}'
    +'body.sm-exit-on #odred .btop .bt{margin-left:142px}'
    +'body.sm-exit-on .hudTL{margin-top:60px}'
    +'@media (max-width:820px){body.sm-exit-on #odred .top h1{margin-left:126px}'
    +'body.sm-exit-on #odred .btop .bt{margin-left:126px}#smExitBtn{font-size:16px;padding:9px 14px;min-height:48px}}';
  document.head.appendChild(st);
  var b=document.createElement('button');
  b.id='smExitBtn';b.type='button';
  var en0=curLang()==='en';
  b.textContent=en0?'✕ EXIT':'✕ IZLAZ';
  b.setAttribute('aria-label',en0?'Exit to main menu':'Izlaz u glavni izbornik');
  b.title=en0?'Exit to main menu':'Izlaz u glavni izbornik';
  b.onclick=exitToMenu;
  document.body.appendChild(b);
  var tick=function(){var up=modeUp();b.classList.toggle('on',up);
    document.body.classList.toggle('sm-exit-on',up);};
  tick();setInterval(tick,250);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addExit);else addExit();

window.SMORING_CORE={__v:1,SAVE_KEYS:SAVE_KEYS,lsGet:lsGet,lsSet:lsSet,
  readJSON:readJSON,writeJSON:writeJSON,toast:toast,once:once,popupQuiet:popupQuiet,popupAllowed:popupAllowed,
  recordStat:recordStat,ach:ach,sfx:sfx,declutter:declutter,
  animReport:animReport,airKind:airKind,
  probe:function(){
    var ov=$('ovStart');
    var tiles=MENU_TILES.map(function(t){var el=$('menuTile-'+t[0]);
      var p=$('menuPanel-'+t[0]);
      return {id:t[0],tile:!!el,panelButtons:p?p.querySelectorAll('button').length:0};});
    return {core:1,reduced:REDUCED,
      menuButtons:ov?ov.querySelectorAll('button').length:0,
      moreMenuGone:!$('moreMenu')&&!$('menuGroups'),
      simple:!!$('menuSimple'),
      tiles:tiles,
      modes:['christmasBtn','descentBtn','survivingBtn'].every(function(id){
        var b=$(id);return !!b&&b.parentNode.id==='menuModes';}),
      noLongDesc:ov?!ov.querySelector('.menuDesc'):false,
      primaryVisible:['playBtn','dailyBtn','menuMakerBtn','expBtn','savesBtn',
        'smStatsBtn-stats','smStatsBtn-help','smStatsBtn-ach']
        .every(function(id){var b=$(id);return !!b&&!!b.closest('#menuSimple');}),
      animMissing:animReport.missing.slice(),
      sfxReady:['click','hover','denied','levelup','unlock','pause','page','chest','door','win','over']
        .filter(function(n){addSfx();return typeof SFX!=='undefined'&&!!SFX[n];})};
  }
};
})();
