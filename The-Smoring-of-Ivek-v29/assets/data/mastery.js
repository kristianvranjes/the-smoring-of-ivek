/* Shared mastery/meta layer across ALL modes (campaign, Christmas, Descent/odred, Daily, Surviving).
   Lessons: mastery = adaptation + agency + recognition (Grid Sage), stand out via identity (Main Quest),
   USP = agency vs RNG (Cryptical Path), eight rules audit (John Harris). */
window.SMORING_MASTERY=(function(){
var KEY='smoring-mastery-meta';
var RANKS=[[0,'🍺 Gost'],[50,'🥟 Stalni gost'],[150,'🎻 Kafanski majstor'],[350,'👑 Gazdin čovjek'],[700,'🏆 Legenda kafane'],[1200,'☠ Veliki Gazda']];
var meta={points:{},chars:{},ach:{},opts:{assist:false,bigText:false,lessShake:false},rituals:0,perfectDash:0,noHitWaves:0};
try{var m=JSON.parse(localStorage.getItem(KEY)||'null');if(m){for(var k in m)meta[k]=m[k];}}catch(e){}
if(!meta.opts)meta.opts={assist:false,bigText:false,lessShake:false};
function save(){try{localStorage.setItem(KEY,JSON.stringify(meta));}catch(e){}}
function total(){var t=0;for(var k in meta.points)t+=meta.points[k]||0;return t;}
function rankFor(p){var r=RANKS[0][1];RANKS.forEach(function(x){if(p>=x[0])r=x[1];});return r;}
function nextRank(p){for(var i=0;i<RANKS.length;i++)if(p<RANKS[i][0])return RANKS[i];return null;}
function toast(msg,raw){if(!raw&&window.SMORING_CORE&&SMORING_CORE.toast)return SMORING_CORE.toast(msg);
  var d=document.createElement('div');d.className='smMasteryToast';d.textContent=msg;document.body.appendChild(d);
  setTimeout(function(){d.classList.add('on');},30);setTimeout(function(){d.classList.remove('on');setTimeout(function(){d.remove();},400);},3400);}
function record(mode,pts,charId,label){
  if(!pts)return;var before=rankFor(total());
  meta.points[mode]=(meta.points[mode]||0)+pts;
  if(charId)meta.chars[charId]=(meta.chars[charId]||0)+pts;
  save();var after=rankFor(total());
  if(after!==before)toast('🏆 MASTERY RANK UP: '+after+' ('+total()+' bodova)');
  /* label bodovi se ne toastaju svaki put (spam) — samo rank up */
}
function charRank(charId){var p=meta.chars[charId]||0;return rankFor(p)+' · '+p+' bodova';}
function line(){var t=total(),n=nextRank(t);return '🏆 Mastery: <b>'+rankFor(t)+'</b> · '+t+' bodova'+(n?' · sljedeći rang na '+n[0]:' · MAX RANG');}
function optsHtml(){var o=meta.opts;
  function b(k,txt){return '<button type="button" class="smOptBtn" data-smopt="'+k+'" aria-pressed="'+!!o[k]+'">'+(o[k]?'✔ ':'')+txt+'</button>';}
  return '<div class="smOpts"><span>♿ Pristupačnost:</span>'+b('assist','Pomoć (-šteta)')+b('bigText','Veći tekst')+b('lessShake','Manje tresenja')+'</div>';}
function applyOpts(){document.body.classList.toggle('sm-bigtext',!!meta.opts.bigText);}
function bindOpts(root,after){if(!root)return;Array.prototype.forEach.call(root.querySelectorAll('[data-smopt]'),function(btn){
  btn.onclick=function(){var k=btn.getAttribute('data-smopt');meta.opts[k]=!meta.opts[k];save();applyOpts();if(after)after();};});}
var css='.smMasteryToast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);z-index:9999;'
 +'background:linear-gradient(180deg,#3a1020,#1d0a12);color:#ffe9b8;border:2px solid #d4af37;border-radius:14px;padding:10px 18px;'
 +'font:700 15px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.6);opacity:0;transition:.35s;pointer-events:none;max-width:92vw;text-align:center}'
 +'.smMasteryToast.on{opacity:1;transform:translate(-50%,0)}'
 +'.smOpts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-size:14px;color:#e8cf8a}'
 +'.smOptBtn{background:#2a1420;color:#f0ddbb;border:2px solid rgba(212,175,55,.65);border-radius:10px;padding:8px 14px;font:700 14px system-ui;cursor:pointer;min-height:42px}'
 +'.smOptBtn[aria-pressed="true"]{background:#4a2a10;color:#ffe97a;border-color:#ffe97a}'
 +'body.sm-bigtext .survPanel,body.sm-bigtext .overlay{font-size:118%}'
 +'body.sm-bigtext .survPanel p,body.sm-bigtext .ovtext{line-height:1.65}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
applyOpts();
/* Stand-out identity on main menu (Main Quest: oversimplify the message, hero first) */
document.addEventListener('DOMContentLoaded',function(){
  var ov=document.getElementById('ovStart');if(!ov||document.getElementById('smTagline'))return;
  var tag=document.createElement('div');tag.id='smTagline';
  tag.style.cssText='flex:none;font:800 15px system-ui;letter-spacing:.14em;color:#ffe97a;text-shadow:0 2px 12px rgba(212,175,55,.45);margin:2px 0';
  tag.textContent='🍺 BALKANSKI KAFANA ROGUELIKE 🥟';
  var h=ov.querySelector('h2.big');if(h&&h.nextSibling)ov.insertBefore(tag,h.nextSibling);else ov.appendChild(tag);
  var ml=document.createElement('div');ml.className='bestline';ml.style.cssText='flex:none;font-size:13px;line-height:1.3';ml.id='smMasteryLine';ml.innerHTML=line();
  var bl=document.getElementById('bestLine');['bestLine','dailyLine','activeSlotLine','installLine'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.flex='none';});if(bl&&bl.parentNode)bl.parentNode.insertBefore(ml,bl.nextSibling);else ov.appendChild(ml);
});
return {meta:meta,record:record,rankFor:rankFor,charRank:charRank,line:line,optsHtml:optsHtml,bindOpts:bindOpts,
  opts:function(){return meta.opts;},total:total,toast:toast,save:save};
})();
