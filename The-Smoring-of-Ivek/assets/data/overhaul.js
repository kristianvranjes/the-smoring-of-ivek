/* =====================================================================
   MASTER QUALITY OVERHAUL (v93; village mode removed 2027-01-02)
   - Menu: mode icons always visible (3 modes, as before).
   - Campaign guard: no Stand companion/awakening UI in the base game.
   ===================================================================== */
(function(){
'use strict';
function $(id){return document.getElementById(id);}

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
})();
