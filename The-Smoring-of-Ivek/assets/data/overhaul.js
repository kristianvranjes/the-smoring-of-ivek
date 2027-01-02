/* =====================================================================
   MASTER QUALITY OVERHAUL (v93; village mode removed 2027-01-02)
   - English-by-default UI layer for Descent/Surviving (HR kept when the
     player switches language in Settings).
   - Menu: mode icons always visible (3 modes, as before).
   - Campaign guard: no Stand companion/awakening UI in the base game.
   ===================================================================== */
(function(){
'use strict';
function $(id){return document.getElementById(id);}
function lang(){try{return window.SMORING_LANG?SMORING_LANG.get():'en';}catch(e){return 'en';}}
function T(hr,en){return lang()==='hr'?hr:en;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ---------------- menu icon fix ---------------- */
var css=''
+'.menuModeIcon{width:28px!important;height:28px!important;object-fit:contain}'
+'.menuTile .ic img{width:36px!important;height:36px!important;object-fit:contain}';
var st=document.createElement('style');st.id='smOverhaulCss';st.textContent=css;document.head.appendChild(st);


/* no Stand in the base game: kill any leftover awakening overlay when a
   campaign run starts, and never let it sit over campaign/Christmas */
['startGame','startChristmas39','startDaily37'].forEach(function(n){
  var orig=window[n];
  if(typeof orig==='function'&&!orig.__standGuard){
    var wrapped=function(){var el=$('standAwake');if(el)el.remove();return orig.apply(this,arguments);};
    wrapped.__standGuard=true;window[n]=wrapped;
  }
});

/* ---------------- EN UI layer for Descent / Surviving ---------------- */
var DICT={
 'Utvrda':'Fortress','gradi':'build','Put':'Journey','ekspedicije':'expeditions','Odred':'Squad','likovi':'heroes',
 'Tura':'Round','novi lik':'new hero','Pomoć':'Help','pravila':'rules','Pripremi se':'Get ready','Sljedeće:':'Next:',
 'Kreni u ekspediciju':'Start expedition','Promijeni':'Change','Obična':'Normal','Jelovnik poglavlja':'Chapter menu',
 'Bez fajronta':'No last call','Boss za bossom':'Boss after boss','Prijeđeno':'Cleared','Razina':'Level',
 'Prijeđi prethodno poglavlje':'Clear the previous chapter','Koga ćeš sresti':'Who you will meet',
 'Potez':'Turn','Kreni':'Go','Predloži':'Suggest','Obrana':'Guard','Izvan borbe':'Out of the fight',
 'Ošamućen, preskače potez':'Staggered, skips turn','Potez se odigrava…':'Turn playing out…','Sudar dobiven':'Clash won',
 'Sudar izgubljen':'Clash lost','štit':'shield','Ošamućen!':'Staggered!','Promašaj':'Miss','Ustaje!':'Gets up!',
 'Stižu novi!':'New foes arrive!','BOSS JE PAO':'BOSS DOWN','je pao':'is down','ELITA — nosi žeton':'ELITE — carries a token',
 'Cijeli odred je ošamućen.':'Whole squad is staggered.','Panika! Netko preskače potez.':'Panic! Someone skips a turn.',
 'ODABERI RUN':'CHOOSE YOUR RUN','Lik':'Hero','Mapa':'Map','Težina':'Difficulty','Pet':'Pet','Bez peta':'No pet',
 'Stand':'Stand','Bez standa':'No stand','BEZ STANDA':'NO STAND','Solo. Bez duha iza leđa.':'Solo. No ghost behind you.',
 'ODABERI':'CHOOSE','KRENI':'START','Nastavi':'Continue','Natrag':'Back','Zatvori':'Close','Pauza':'Pause',
 'Kraj runa':'Run over','Pobjeda':'Victory','Poraz':'Defeat','Val':'Wave','Razina lika':'Hero level'
};
var dictKeys=Object.keys(DICT).sort(function(a,b){return b.length-a.length;});
function translateNode(root){
  if(lang()==='hr'||!root)return;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),n,list=[];
  while((n=walker.nextNode()))list.push(n);
  list.forEach(function(t){
    var v=t.nodeValue;if(!v||!/[A-Za-zČĆĐŠŽčćđšž]/.test(v))return;
    var out=v;
    dictKeys.forEach(function(k){
      if(out.indexOf(k)>=0)out=out.split(k).join(DICT[k]);
    });
    if(out!==v)t.nodeValue=out;
  });
}
var translating=false;
function watchI18n(){
  var obs=new MutationObserver(function(muts){
    if(translating||lang()==='hr')return;
    translating=true;
    try{muts.forEach(function(m){
      var t=m.target.nodeType===1?m.target:m.target.parentElement;
      if(t&&(t.closest&&t.closest('.od,#survRoot')))translateNode(t.closest('.od,#survRoot'));
    });}catch(e){}
    translating=false;
  });
  obs.observe(document.body,{childList:true,subtree:true,characterData:true});
}
if(document.body)watchI18n();else document.addEventListener('DOMContentLoaded',watchI18n);
})();
