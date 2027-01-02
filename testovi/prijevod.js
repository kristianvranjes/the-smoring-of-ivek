/* Prijevod: cijele rečenice umjesto riječ po riječ, brojevi se prepisuju, promjena jezika vraća izvornik. */
const ok=(n,c,d)=>{ if(d!==undefined){ if(c!==d)console.log('   ',c); c=c===d; } console.log(c?'ok  ':'BAD ',n); if(!c)errors.push('nije proslo: '+n); };
const en=s=>ev(`SMORING_I18N.translateEN(${JSON.stringify(s)})`), hr=s=>ev(`SMORING_I18N.translateHR(${JSON.stringify(s)})`);
/* svaki par iz prijevod.js daje baš svoj prijevod, a gotov prijevod ostaje kakav jest */
ok('svi parovi vrijede',await ev(`(()=>{const I=SMORING_I18N,P=PRIJEVOD,lose=[];for(const [l,f] of [['en',I.translateEN],['hr',I.translateHR]]){const z={};P[l].forEach(p=>z[p[0]]=p[1]);for(const s in z)if(f(s)!==z[s])lose.push(l+': '+s+' -> '+f(s));}return lose.slice(0,25).join('\\n')})()`),'');
ok('parovi imaju oba teksta',await ev(`[...PRIJEVOD.en,...PRIJEVOD.hr].every(p=>p.length===2&&p[0].trim()&&p[1].trim())`));
ok('broj se prepisuje',await en('Dosegni kat 7'),'Reach floor 7');
ok('dio teksta i simboli',await en('🔒 Fali ti još 30 KM. Zaradi ih u ekspediciji.'),'🔒 You still need 30 KM. Earn them on an expedition.');
ok('dijelovi spojeni točkom',await en('Napadač, razina 3 · Debela kora'),'Attacker, level 3 · Thick crust');
ok('velika slova',await hr('🔥 TRAPDOOR OPEN!'),'🔥 OTVOR U PODU JE OTVOREN!');
ok('kat i naziv',await hr('FLOOR 6 — THE FEAST DEPTHS'),'KAT 6 — DUBINE GOZBE');
/* nepoznata duga rečenica ostaje u izvorniku, a ne postaje mješavina */
const n='Tko ga uhvati prije zore, taj više nikad ne plaća tuđi račun u onoj staroj birtiji.'; ok('nepoznata rečenica ostaje cijela',await en(n),n);
/* promjena jezika u oba smjera vraća izvorni tekst */
await ev(`localStorage.setItem('smoring-lang','en')`); await sleep(600);
await ev(`(()=>{const d=document.createElement('div');d.id='pt';d.innerHTML='<b title="Zatvori">Prvi put ovdje?</b><i>SNACK AISLE</i>';document.body.appendChild(d)})()`); await sleep(100);
const sad=()=>ev(`(()=>{const d=document.getElementById('pt');return [d.children[0].textContent,d.children[0].title,d.children[1].textContent].join('|')})()`);
ok('engleski',await sad(),'First time here?|Close|SNACK AISLE');
await ev(`localStorage.setItem('smoring-lang','hr')`); await sleep(900); ok('hrvatski',await sad(),'Prvi put ovdje?|Zatvori|RED S GRICKALICAMA');
await ev(`localStorage.setItem('smoring-lang','en')`); await sleep(900); ok('opet engleski',await sad(),'First time here?|Close|SNACK AISLE');
/* na engleskom se u poteznom Descentu ne vidi hrvatski, osim imena */
await ev(`ODRED.open();ODRED._t.meta().tut=true`); const ime=/Željko|Ćevap|ćevap|Šljivovica|Plenković|Milanović|Gemišt|gemišt|Jalovec/g, ost=new Set();
for(const t of ['grad','put','odred','tura','knjiga']){ await ev(`ODRED._t.act.tab('${t}')`); await sleep(250); for(const r of (await ev(`document.querySelector('#odred').innerText`)).split('\n'))if(/[čćđšžČĆĐŠŽ]/.test(r.replace(ime,'')))ost.add(t+': '+r.slice(0,120)); }
ok('Descent na engleskom',[...ost].join('\n'),'');
ok('seed se ne prevodi',await en('📊 Neprijatelji sad: HP x1.5 · oklop 3% · mutator BEZ MUTATORA · 🌱 SMORING-O200-ivek-kafana-normal-macka-none'),'📊 Enemies now: HP x1.5 · armour 3% · mutator NO MUTATOR · 🌱 SMORING-O200-ivek-kafana-normal-macka-none');
