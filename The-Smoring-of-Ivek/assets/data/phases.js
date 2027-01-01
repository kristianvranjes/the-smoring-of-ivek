/* All-phases polish + deep UI/i18n pass: HR/EN descriptions, zero-overlap
   gothic UI consistency, Utvrda atmosphere, accessibility, legacy alerts.
   Preserves art/photos/names/VFX; only presentation + text.
   i18n model: EN is the base, HR is the toggle (localStorage smoring-lang).
   EXACT = whole description sentences [hr,en]; PAIRS = phrase fragments for
   composite/dynamic text. Original node text is remembered (WeakMap) so
   toggling back and forth never double-translates or drifts. */
(function(){
'use strict';
var VERSION='v69-allphases';
function lang(){try{return localStorage.getItem('smoring-lang')==='hr'?'hr':'en';}catch(e){return 'en';}}
function toast(m){try{if(window.SMORING_CORE&&SMORING_CORE.toast)return SMORING_CORE.toast(m);}catch(e){}
 var d=document.createElement('div');d.className='smPhaseToast';d.textContent=m;document.body.appendChild(d);
 setTimeout(function(){d.classList.add('on');},10);setTimeout(function(){d.remove();},4200);}
/* legacy Descent alert() -> toast, never blocking */
window.alert=function(m){toast(String(m==null?'':m));};

/* ---------- EXACT descriptions [hr, en] ---------- */
var EXACT_PAIRS=[
/* characters */
['Original. Uravnotežena brzina i suze — i deblja sa svakim zalogajem.','The original. Balanced speed and tears — and he gets fatter with every single bite.'],
['Mačak KANDŽA. Samo udarci izbliza — pola dometa, teška šteta kandžama koje se produžuju pri svakom zamahu. Skupi 5 predmeta i kandže počnu PUCATI SUZE s vrhova. I dvije dodatne bombe.','The CLAW cat. Melee swipes only — half range, heavy claw damage, claws that extend on every swipe. Pick up 5 items and his claws start SHOOTING TEARS from their tips. Two extra bombs too.'],
["Ivekov izgled, Fanta-žuta majica. Bez suza — drži za punjenje, otpusti kratki debeli NARANČASTI MINI-BRIMSTONE čija kugla raste u mrlju; izbliza TOPI neprijatelje u lokve.","Ivek's look, Fanta-yellow shirt. No tears — hold to charge, release a short, thick ORANGE MINI-BRIMSTONE whose ball grows into a blob; up close it MELTS enemies into puddles."],
['Crna trenirka, bijele pruge, sunčane naočale. NOGOMETNA lopta koja se odbija od zidova sa zvijezdom udara — plus dva mačja pratioca, narančasti i crno-bijeli, koji grebu neprijatelje umjesto njega.','Black tracksuit, white stripes, sunglasses. A FOOTBALL shot that bounces off walls with an impact star — plus two cat familiars, a ginger and a tuxedo, who scratch his enemies for him.'],
['🔒 ZAKLJUČANO — pobijedi Kralja kafane na 12. katu da igraš s njim (igra se nastavlja do 15. kata). Kuhača uključena.','🔒 LOCKED — beat the Kafana King on Floor 12 to play as him (the run itself now continues to Floor 15). Ladle included.'],
['🎄 BOŽIĆNI UPDATE. Djedova kapa, crvena majica, cigareta. 3 srca. Napad: DIM IZ CIGARETE — puše oblačiće dima. Pasiv BLAGDANSKI DUH: očišćene sobe ponekad ispuste poklon.','🎄 CHRISTMAS UPDATE. Santa hat, red shirt, cigarette. 3 hearts. Attack: DIM IZ CIGARETE — he blows smoke puffs. Passive BLAGDANSKI DUH: cleared rooms sometimes drop a gift pickup.'],
['Dodirni borca za početak. Tipke 1 – 6 također rade.','Tap a fighter to start the run. Keys 1 – 6 work too.'],
/* campaign item descriptions */
['Ispad bossa! SMEĐE suze + LET — preleti preko šiljaka!','Boss drop! TEARS: BROWN tears + FLIGHT — fly over spikes!'],
['Ispad bossa! BRIMSTONE: drži napad za PUNJENJE, otpusti debelu kremasto-smeđu zraku.','Boss drop! BRIMSTONE: hold attack to CHARGE, release to fire a thick creamy-brown beam.'],
['Ispad bossa! +1.6 DMG, +1 srce, masne moćne suze! ⚠ LOŠA STRANA — TROVANJE HRANOM: svakih 30 sekundi ubode te za pola srca.','Boss drop! +1.6 DMG, +1 heart, greasy mighty tears! ⚠ DOWNSIDE — FOOD POISONING: every 30 seconds it stings you for half a heart.'],
['SUZE: suze postaju mali ćevapi. +0.8 DMG. ⚠ LOŠA STRANA — TEŽAK ŽELUDAC: sve to meso te usporava (−brzina).','TEARS: tears become little ćevapi sausages. +0.8 DMG. ⚠ DOWNSIDE — HEAVY STOMACH: all that meat slows you down (−speed).'],
['SUZE: suze od kupusa DIJELE se na dvoje pri pogotku. +1 srce.','TEARS: cabbage tears SPLIT in two on hit. +1 heart.'],
['SUZE: ZLATNE suze od meda. +brzina paljbe, +brzina.','TEARS: GOLDEN honey tears. +fire rate, +speed.'],
['SUZE: kremaste suze koje same traže radnike.','TEARS: creamy HOMING tears that chase workers.'],
['SUZE: EKSPLOZIVNE suze od paprike — šteta u krugu! ⚠ LOŠA STRANA — MASNE RUKE: otprilike 1 od 5 hitaca sklizne i skrene.','TEARS: EXPLOSIVE pepper tears — splash damage! ⚠ DOWNSIDE — GREASY HANDS: about 1 in 5 shots slips and veers off aim.'],
['SUZE: pijane vatrene suze koje se ljuljaju. +0.8 DMG, klimavo nišanjenje. ⚠ LOŠA STRANA — PROLJEV: svakih 7 sekundi iznenada nekontrolirano JURIŠ i ostaviš sklisku lokvu. Drži se čvrsto.','TEARS: drunk wobbling fire tears. +0.8 DMG, wobbly aim. ⚠ DOWNSIDE — DIARRHEA: every 7 seconds you suddenly DASH uncontrollably and drop a slippery puddle. Hold on tight.'],
['SUZE: suze od graha ODBIJAJU se od zidova jednom.','TEARS: bean tears BOUNCE off walls once.'],
['SUZE: ogromne teške suze od krumpira. +0.8 DMG, veće suze.','TEARS: huge heavy potato tears. +0.8 DMG, bigger tears.'],
['SUZE: TROSTRUKE suze od sira — tri odjednom!','TEARS: TRIPLE cheese tears — three at once!'],
['SUZE: OTROVNE suze — radnici se tope s vremenom. +brzina.','TEARS: POISON tears — workers melt over time. +speed.'],
['SUZE: slatke suze u SPIRALI.','TEARS: SPIRALLING sweet tears.'],
['SUZE: ledene suze od luka rasplaču radnike — USPORENI.','TEARS: icy onion tears make workers cry — SLOWED.'],
['Ispad bossa! SUZE: probijajuće mega-kobasice. +1.2 DMG.','Boss drop! TEARS: piercing mega-sausages. +1.2 DMG.'],
['Ispad bossa! SUZE: kotrljajuće suze koje prolaze kroz neprijatelje.','Boss drop! TEARS: rolling tears that keep going through enemies.'],
['Ispad bossa! SUZE: ljepljive suze od BOMBONA usporavaju + ostavljaju slatke lokve. +brzina.','Boss drop! TEARS: sticky CANDY tears slow + leave sweet puddles. +speed.'],
['Ispad bossa! SUZE: otopljene suze od LAVE + vatrene lokve pri pogotku. +0.8 DMG.','Boss drop! TEARS: molten LAVA tears + fire pools on hit. +0.8 DMG.'],
['SUZE: plosnate široke suze, ogroman odbijanac.','TEARS: flat wide tears, huge knockback.'],
['+brzina, +osjećaj dometa, suze od benzina kapaju vatru.','+speed, +range feel, petrol tears drip fire.'],
['Pekarske suze: lisnate, višestruki pogodak.','Bakery tears: flaky multi-hit.'],
['+brzina paljbe, +brzina, suze s iskrom MUNJE.','+fire rate, +speed, LIGHTNING spark tears.'],
['+1 srce, mekane iscjeljujuće suze.','+1 heart, soft healing tears.'],
['Ispad bossa! SUZE: službene papirnate suze koje probijaju + stvaraju KM. +1.2 DMG.','Boss drop! TEARS: official paper tears that pierce + spawn KM. +1.2 DMG.'],
['Ispad bossa! SUZE: suze od crnog vina prskaju i ostavljaju ljepljive lokve. +1.2 DMG, +brzina.','Boss drop! TEARS: red-wine splash tears leave sticky pools. +1.2 DMG, +speed.'],
['Ispad bossa! SUZE: suze od graha + povremeni prasak juhe oko tebe. +1.6 DMG, +1 srce.','BOSS DROP! TEARS: bean tears + periodic soup-splash burst around you. +1.6 DMG, +1 heart.'],
['PRATILAC: Plavo-sivi prijatelj Govno prati te, X-oči, blokira hice i povremeno ispusti kovanice.','FAMILIAR: Blue-grey Poop buddy follows you, X-eyes, blocks shots & drops occasional coins.'],
['Ispad bossa! SUZE: blatnjave suze od SLUZI ostavljaju lokve koje usporavaju. +1.0 DMG.','Boss drop! TEARS: muddy SLIME tears leave slowing puddles. +1.0 DMG.'],
['Ispad bossa! SUZE: blijede KOŠTANO-bijele ovjerene suze povremeno MRVE za duplu štetu. +1.0 DMG.','Boss drop! TEARS: pale BONE-white stamped tears occasionally CRUSH for double damage. +1.0 DMG.'],
['Ispad bossa! SUZE: DUGA glazbene suze pulsiraju u ritmu — povremeni mini udarni val. +1.6 DMG, +brzina. Pobjeda nad Kraljem otključava i igrajućeg Pasulj Filipa!','BOSS DROP! TEARS: RAINBOW musical tears pulse with the beat — periodic mini shockwave. +1.6 DMG, +speed. Beating the King also unlocks playable Pasulj Filip!'],
['Ispad bossa! SUZE: teške KAMENE suze — veće, jače udaraju, ogroman odbijanac. +1.4 DMG.','Boss drop! TEARS: heavy STONE tears — bigger, harder-hitting, huge knockback. +1.4 DMG.'],
['Ispad bossa! SUZE: pobjedničke suze ODBIJAJU se od još jednog zida. +1.6 DMG, +brzina.','Boss drop! TEARS: victorious tears BOUNCE off one extra wall. +1.6 DMG, +speed.'],
['ZADNJI ISPAD BOSSA! SUZE: blagoslovljene ZLATNE suze gozbe + udarni val gozbe prasne oko tebe svakih nekoliko sekundi. +2 DMG, +1 srce.','FINAL BOSS DROP! TEARS: blessed GOLDEN feast tears + a feast shockwave bursts around you every few seconds. +2 DMG, +1 heart.'],
['SUZE: tamne suze od šljive iz SJENE. Još klimavije, jače pijane suze. ⚠ LOŠA STRANA — ŽGARAVICA: svaki 40. hitac opeče TEBE za pola srca.','TEARS: dark SHADOW plum tears. Even wobblier, stronger drunk tears. ⚠ DOWNSIDE — HEARTBURN: every 40th shot burns YOU for half a heart.'],
['PREDMET POGODBE — MATIJA. SUZE: odbijaju se od zidova do 3 puta kao udarena lopta, s DUPLIM odbijancem. +0.7 DMG.','DEAL ITEM — MATIJA DEAL. TEARS: bounce off walls up to 3 times like a struck football, with DOUBLE knockback. +0.7 DMG.'],
['PREDMET POGODBE — MATIJA. SUZE: PROBIJAJU svakog neprijatelja u liniji. +2 SREĆA, a Oko otkriva tajnu sobu na minimapi.','DEAL ITEM — MATIJA DEAL. TEARS: PIERCE through every enemy in a line. +2 LUCK, and the Eye reveals the secret room on your minimap.'],
['PREDMET POGODBE — MATIJA. +1.2 DMG, +3 SREĆA, brže suze, a OBJE šanse pogodbe rastu do kraja igre.','DEAL ITEM — MATIJA DEAL. +1.2 DMG, +3 LUCK, faster tears, and BOTH deal chances rise for the rest of the run.'],
['PREDMET POGODBE — MATIJA. +0.8 DMG i magnet za kovanice toliko jak da se KM praktički sam isplati.','DEAL ITEM — MATIJA DEAL. +0.8 DMG and a coin magnet so strong the KM practically pays for itself.'],
['PREDMET POGODBE — ISUS. SUZE: postaju SVETE, +1.0 DMG, +35% štete bossovima, a stup svjetla udara najbližeg neprijatelja svakih nekoliko sekundi.','DEAL ITEM — JESUS DEAL. TEARS: turn HOLY, +1.0 DMG, +35% damage against bosses, and a pillar of light smites your nearest enemy every few seconds.'],
['PREDMET POGODBE — ISUS. +1 MAKS. SRCE. Biblija kruži oko tebe, blokira neprijateljske hice i udara sve što dotakne.','DEAL ITEM — JESUS DEAL. +1 MAX HEART. The Bible orbits you, blocking enemy shots and smiting anything it touches.'],
['PREDMET POGODBE — ISUS. LET, dvostruko dulja neranjivost nakon pogotka i goruća aura koja ozljeđuje bliske neprijatelje.','DEAL ITEM — JESUS DEAL. FLIGHT, double-length invulnerability after a hit, and a burning aura that hurts enemies who come close.'],
['PREDMET POGODBE — ISUS. +0.6 DMG, +1 SREĆA, a milost obnavlja štit svakih 18 sekundi.','DEAL ITEM — JESUS DEAL. +0.6 DMG, +1 LUCK, and grace restores your shield every 18 seconds.'],
['Ponudeno u sobi pogodbe.','Offered in a deal room.'],
['Jak predmet s pravom lošom stranom…','A strong item with a real downside…'],
['Još nije kušano…','Not tasted yet…'],
/* foods */
['Lisnati spiralni klasik. +DMG, liječi 1 srce. Sinergija: Jogurt.','Flaky spiral classic. +DMG, heals 1 heart. Synergy: Jogurt.'],
['Prsti od mljevene govedine s roštilja. +DMG. Sinergija: Somun.','Grilled beef fingers. +DMG. Synergy: Somun.'],
['Plosnati div s roštilja. +DMG i suze dobivaju ogroman odbijanac. Sinergija: Ajvar.','Flat grill giant. +DMG and tears gain huge knockback. Synergy: Ajvar.'],
['Ljuta suha kobasica. +DMG, brži hici.','Spicy dry sausage. +DMG, faster shots.'],
['Na ražnju i oštro. +DMG, puno brži hici.','Skewered and sharp. +DMG, much faster shots.'],
['Dimljena kobasica. +DMG, +brzina.','Smoky sausage. +DMG, +speed.'],
['Topla presavijena utjeha. Liječi 1.5 srca.','Warm folded comfort. Heals 1.5 hearts.'],
['Čvrst blok sira. Malo liječenje, +DMG, štit 10 s.','A solid cheese block. Small heal, +DMG, 10s shield.'],
['Kremasta magija. Suze nauče same tražiti metu.','Creamy magic. Your tears learn to home in.'],
['Kiselo i osvježavajuće. Odmah puni aktivni predmet (Q). Sinergija: Burek.','Sour and refreshing. Instantly recharges your active (Q). Synergy: Burek.'],
['Vatra pečene paprike. Suze pale radnike. Sinergija: Pljeskavica.','Roasted pepper fire. Tears set workers burning. Synergy: Pljeskavica.'],
['Zagrlijaj u kupusu. +1 maks. srce, liječi. Sinergija: Grah.','Cabbage-wrapped hug. +1 max heart, heals. Synergy: Grah.'],
['Pošten grah. Liječi 1 srce. Sinergija: Sarma.','Honest bean stew. Heals 1 heart. Synergy: Sarma.'],
['Vruća juha. Liječi i kratko regenerira.','Hot soup. Heals and regenerates briefly.'],
['Snaga graha. Liječi, malo +DMG.','Bean power. Heals, tiny +DMG.'],
['Bijes ljutog gulaša: +DMG na 20 s.','Spicy stew rage: +DMG for 20s.'],
['Punjena paprika. Liječi, +brzina.','Stuffed pepper. Heals, +speed.'],
['Duple punjene paprike. Liječenje + DMG.','Double stuffed peppers. Heal + DMG.'],
['Hrskavo zlato. +6 KM u džepu.','Crunchy gold. +6 KM in your pocket.'],
['Oklop od slanine. Štit 25 s koji pojede jedan pogodak.','Bacon armour. 25s shield that eats one hit.'],
['Elegancija sušena na vjetru. +DMG, +brzina.','Wind-dried elegance. +DMG, +speed.'],
['Magnetizam ljutog kulena. Kovanice lete k tebi s veće daljine.','Spicy kulen magnetism. Coins fly to you from farther away.'],
['LEGENDARNO pečenje. +1 maks. srce, veliko liječenje, +DMG, ozbiljan rast.','LEGENDARY roast. +1 max heart, big heal, +DMG, serious growth.'],
['Nježna janjetina. Veliko liječenje, +DMG, velik rast.','Tender lamb. Big heal, +DMG, big growth.'],
['Teletina ispod peke. Liječi, +DMG, +brzina.','Veal under the bell. Heal, +DMG, +speed.'],
['LEGENDARNI miješani roštilj. +DMG i bijes roštilja 25 s.','LEGENDARY mixed grill. +DMG and a 25s grill-rage.'],
['Mekani somun. Malo liječenje. Sinergija: Ćevapi.','Soft flatbread. Small heal. Synergy: Ćevapi.'],
['Okrugli kruh. Malo liječenje, +brzina.','Round loaf. Small heal, +speed.'],
['Malo pecivo, velika sreća: 50% šanse za bonus ključ.','Little roll, big luck: 50% chance of a bonus key.'],
['Slatka krafna. +1 bomba.','Sweet doughnut. +1 bomb.'],
['Slojevi meda. Liječi, regenerira, brži hici. Sinergija: Tulumba.','Honey layers. Heals, regenerates, faster shots. Synergy: Tulumba.'],
['Raketa od sirupa: +brzina na 20 s. Sinergija: Baklava.','Syrup rocket: +speed burst for 20s. Synergy: Baklava.'],
/* mutators / weekly */
['Neprijatelji +35% HP, boss +20% HP → puno više KM i majstorstva.','Enemies +35% HP, boss +20% HP → much more KM and mastery.'],
['Neprijatelji +18% brzine i brže pucaju → više KM.','Enemies +18% speed and shoot faster → more KM.'],
['Svaki udarac boli +½ srca → sobe češće bacaju KM/liječenje.','Every hit hurts +½ heart → rooms drop KM/heals more often.'],
['Neprijatelji −20% HP, ali manje KM. Za mirniji prolaz.','Enemies −20% HP, but less KM. For a calmer run.'],
['Neprijatelji +15% HP, +25% novčića','Enemies +15% HP, +25% coins'],
['Elite češće, bolji plijen','Elites more often, better loot'],
['Svi sporiji, +XP','Everyone slower, +XP'],
['Bossovi jači, majstorstvo x2','Bosses stronger, mastery x2'],
/* descent buildings & upgrades */
['Regrutiraj likove. Viša razina = jeftiniji regrut + manje stresa.','Recruit characters. Higher level = cheaper recruit + less stress.'],
['+šteta i +HP svim likovima po razini.','+damage and +HP to all characters per level.'],
['Oružje/relikvije: +šteta, krit i šansa odbijanja.','Weapons/relics: +damage, crit and ricochet chance.'],
['Kupuj cigarete, rakiju i hranu prije ekspedicije.','Buy cigarettes, rakija and food before the expedition.'],
['Liječi ozlijeđene i skida stres.','Heals the injured and removes stress.'],
['Biraj ekspediciju i težinu.','Choose the expedition and difficulty.'],
['+kapacitet resursa i +zlato na kraju prolaza.','+resource capacity and +gold at the end of the run.'],
['Otključava zgrade i više razine.','Unlocks buildings and higher levels.'],
['Otkriveni neprijatelji, bossovi, predmeti, izazovi.','Discovered enemies, bosses, items, challenges.'],
['Proizvodi rakiju/zlato pri povratku + malo kroz vrijeme.','Produces rakija/gold on return + a little over time.'],
['Proizvodi hranu pri povratku + malo kroz vrijeme.','Produces food on return + a little over time.'],
['Pokazuje više detalja na karti (elite/misteriozne nagrade).','Shows more detail on the map (elite/mystery rewards).'],
['Faze 1-3, boss: KOTAO. Za početak.','Stages 1-3, boss: KOTAO. For starters.'],
['Više elitnih soba, bolje nagrade. Boss: KAFANA KING.','More elite rooms, better rewards. Boss: KAFANA KING.'],
['Zadnji spust. Boss: GAZDA TAME. Trofej zagarantiran.','The final descent. Boss: GAZDA TAME. Trophy guaranteed.'],
['Dim oko tebe šteti neprijateljima blizu.','Smoke around you damages nearby enemies.'],
['Suze pale (gorenje). S dimom = gorući oblak!','Tears burn. With smoke = a burning cloud!'],
['Suze usporavaju i ponekad zalede.','Tears slow and sometimes freeze.'],
['+15% šansa krita, krit = 2x šteta.','+15% crit chance, crit = 2x damage.'],
['Ubijeni neprijatelji ponekad eksplodiraju.','Killed enemies sometimes explode.'],
['+12% brzina kretanja.','+12% movement speed.'],
['+25 maks. HP i liječi 25.','+25 max HP and heal 25.'],
['+50% zlata iz soba.','+50% gold from rooms.'],
['Suze se odbijaju na sljedeću metu.','Tears ricochet to the next target.'],
['+1 projektil po pucnju.','+1 projectile per shot.'],
['Ubojstva ponekad liječe 2 HP.','Kills sometimes heal 2 HP.'],
['Štit blokira jedan udarac, puni se svaku sobu.','Shield blocks one hit, recharges every room.'],
['+25% štete, ali +stres kroz vrijeme.','+25% damage, but +stress over time.'],
['Stres raste 50% sporije.','Stress grows 50% slower.'],
['Skupljalice lete prema tebi.','Pickups fly toward you.'],
['Neprijatelji koji te dodirnu prime štetu.','Enemies that touch you take damage.'],
['+20% brzina napada.','+20% attack speed.'],
['Bolje nagrade i rjeđe nadogradnje.','Better rewards and rarer upgrades.'],
['+20% štete.','+20% damage.'],
['Suze se odbijaju od zidova jednom.','Tears bounce off walls once.'],
['Zadaci + elitni regrutni bazen.','Quests + elite recruit pool.'],
['+brzina ekipi, jeftinija hrana.','+speed for the crew, cheaper food.'],
['Izrađuj potrošno/napitke.','Craft consumables/potions.'],
['Izradi/nadogradi oružja, ponovno baci.','Craft/upgrade weapons, reroll.'],
['Trofeji daju trajne bonuse.','Trophies give permanent bonuses.'],
['Posjeti pale; -stres, priča, plijen.','Visit the fallen; -stress, lore, loot.'],
['+kapacitet resursa.','+resource capacity.'],
['Dnevni/tjedni izazov, NG+, modovi.','Daily/weekly challenge, NG+, modes.'],
['Zmajevi: jaja, hranjenje, evolucija.','Dragons: eggs, feeding, evolution.'],
['Više mjesta za regrute + osvježenje.','More recruit slots + refresh.'],
/* expansion: fusions, events, paro, maker, quests */
['Kružna vatrena aura + eksplozije, gorenje.','Circular fire aura + explosions, burn.'],
['Orbitalna gozba koja liječi.','Orbital feast that heals.'],
['Lopta-munja skače i udara.','Lightning ball bounces and strikes.'],
['Oluja noževa i papuča.','Storm of knives and slippers.'],
['Mreža ćevapa vuče hordu.','A net of ćevapi drags the horde.'],
['Zvono + vječni plamen.','Bell + eternal flame.'],
['Eksplozivni vatromet.','Explosive fireworks.'],
['Ep + gemišt: val koji opija.','Epic + gemišt: a wave that intoxicates.'],
['Neprijatelji sporiji, klizav pod.','Enemies slower, slippery floor.'],
['Munje udaraju označena područja (telegraf).','Lightning strikes marked areas (telegraph).'],
['Smanjena vidljivost.','Reduced visibility.'],
['Neprijatelji gore.','Enemies burn.'],
['Svi sporiji, snijeg.','Everyone slower, snow.'],
['Više elite, veći plijen.','More elites, bigger loot.'],
['Pukotine tresu arenu, šteta hordi.','Cracks shake the arena, damage the horde.'],
['Više dragulja i novčića.','More gems and coins.'],
['Izaberi nagradu: novci / ključ / bomba.','Choose a reward: coins / key / bomb.'],
['Škrinja bježi — uhvati je za plijen.','The chest runs away — catch it for loot.'],
['Rijetka ponuda po posebnoj cijeni.','A rare offer at a special price.'],
['Kockanje za dupli plijen.','Gambling for double loot.'],
['Zamjena HP-a za bonus.','Trade HP for a bonus.'],
['NPC traži pomoć, daje zadatak.','An NPC asks for help, gives a quest.'],
['Privremeni bonus hrane.','Temporary food buff.'],
['Kopija igrača kao neprijatelj.','A copy of the player as an enemy.'],
['Posebno liječenje ili prokletstvo.','Special heal or curse.'],
['Otključava sinergiju hrane.','Unlocks a food synergy.'],
['Nasumični rezultat.','Random result.'],
['Bonus plijen iza vrata.','Bonus loot behind the door.'],
['Paro spava u tajnoj sobi svakog kata. Jednom probuđen nestaje do kraja prolaza. Tiho uzmi sitniš, ali uzimanje Parinog jointa (crvene oči, chill) ga budi — i buka ga budi, a budan je jači od bossa, ali joint ispadne i tad.','Paro sleeps in the secret room of every floor. Once woken he is gone for the rest of the run. Quietly take the small loot, but taking Paro\u2019s joint (red eyes, chill) wakes him — noise wakes him too, and awake he is stronger than a boss, but the joint drops even then.'],
['Dvostruki udarac','Double strike'],
['Šteta + debuff','Damage + debuff'],
['Napad koji krade život','Lifesteal attack'],
['Probija oklop','Armor break'],
['Veliki udarac na jednu metu','Big single-target'],
['Liječenje + šteta','Heal + damage'],
['Skupi 500 ubojstava ukupno','Collect 500 kills total'],
['Pobijedi 3 bossa (kampanja)','Defeat 3 bosses (campaign)'],
['Otkrj 10 predmeta/hrane','Discover 10 items/foods'],
['Dosegni val 50 (finalni boss) u Preživljavanju','Reach wave 50 (final boss) in Surviving'],
['Dosegni Veteran rang majstorstva','Reach Veteran mastery rank'],
['Značka hrane','Food badge'],
['Titula kostima','Costume title'],
['Početni bonus','Starting bonus'],
['Posebna titula','Special title'],
['Titula zlatnog skina','Golden skin title'],
['Balansiran','Balanced'],
['+HP, sporiji','+HP, slower'],
['Brz, krhak','Fast, fragile'],
['Kuhača, +HP','Ladle, +HP'],
['Osobina regeneracije','Regen trait'],
['Noževi, +12% štete','Knives, +12% damage'],
['Valovi, +HP i šteta','Waves, +HP and damage'],
['+18% brzina, krhak','+18% speed, fragile'],
['Orbitalni bureci, tenk','Orbital bureks, tank'],
['Munje ⚡ +15% štete','Lightning ⚡ +15% damage'],
['Rakija molotov, vatra','Rakija molotov, fire'],
['Mreže usporavaju hordu','Nets slow the horde'],
['Ajvar aura, otrov','Ajvar aura, poison'],
['Plamenovi koji traže metu, +HP','Homing flames, +HP'],
['Ćevapi na ražnju, bijes','Ćevapi on skewers, rage'],
['Kandža oluja','Claw storm'],
/* odred chapters & clash choices */
['Netko jede zalihe. Siđi i vidi tko.','Someone is eating the supplies. Go down and see who.'],
['Voda je došla do prvog kata, a som do pregovora.','The water reached the first floor, and the catfish came to negotiate.'],
['Deda Mraz je popio pola šanka i ne ide kući.','Santa drank half the bar and is not going home.'],
['Izuj se. Odmah.','Take your shoes off. Now.'],
['Mostarina se plaća. U krvi ili u kovanicama.','The bridge toll must be paid. In blood or in coins.'],
['Stol je rezerviran na tvoje ime.','The table is reserved in your name.'],
['Veliki Gazda čeka. Račun plaća onaj tko izgubi.','The Big Boss is waiting. The loser pays the bill.'],
['Tri su ujutro. Sljedeći tramvaj vozi ravno na tebe.','It is three in the morning. The next tram drives straight at you.'],
['Netko je gore ostavio upaljen televizor. Prije trideset godina.','Someone upstairs left the TV on. Thirty years ago.'],
['Nedjeljni ručak se predomislio i sad on jede goste.','Sunday lunch changed its mind and now it eats the guests.'],
['Imaš broj 8.412. Trenutno je na redu 11.','Your number is 8,412. Now serving 11.'],
['Gore imaju popis svega što si pojeo. Dug je.','Upstairs they have a list of everything you ate. It is long.'],
['Selo je izgubilo janje. Ti si izgubio tlo pod nogama.','The village lost a lamb. You lost the ground under your feet.'],
['Spomenik je sišao sa stupa i traži protivnika.','The monument climbed down from its pillar and seeks an opponent.'],
['Iza nje nema ničega. Zato svi ostaju do jutra.','Behind it there is nothing. That is why everyone stays until morning.'],
['Kovanica odlučuje: velika nagrada ili kazna.','The coin decides: big reward or punishment.'],
['Plaćaš unaprijed, ishod je siguran.','You pay up front, the outcome is certain.'],
['Svi gube života, ali nagrada je sigurna.','Everyone loses health, but the reward is certain.'],
['Bez kocke i bez cijene.','No gamble and no price.'],
['Je li tko rekao lazanje?','Did someone say lasagna?'],
/* surviving weapons / passives / mechanics / evolutions / pets */
['Auto-oblačići dima na najbližeg neprijatelja.','Auto smoke puffs at the nearest enemy.'],
['Bureci kruže oko Iveka i mlate sve što dotaknu.','Bureks orbit Ivek and beat everything they touch.'],
['Ljuta aura oko Iveka: šteta + usporavanje neprijatelja unutra.','Spicy aura around Ivek: damage + slow to enemies inside.'],
['Baca boce rakije koje gore na podu (AoE).','Throws rakija bottles that burn on the floor (AoE).'],
['Lopta se odbija od neprijatelja do neprijatelja.','The ball bounces from enemy to enemy.'],
['Munja udara neprijatelje, skače na susjede.','Lightning strikes enemies, jumps to neighbours.'],
['Baca noževe u smjeru kretanja.','Throws knives in the movement direction.'],
['Zvučni valovi oko Iveka guraju i ranjavaju hordu.','Sound waves around Ivek push and wound the horde.'],
['Snop koji probija liniju neprijatelja.','A beam that pierces a line of enemies.'],
['Bumerang papuča: leti i vraća se, udara dvaput.','Boomerang slipper: flies out and back, hits twice.'],
['Široki luk kuhače ispred Iveka, jak odbijanac.','Wide ladle arc in front of Ivek, strong knockback.'],
['Baca mreže koje usporavaju i ranjavaju grupu.','Throws nets that slow and wound a group.'],
['Eksplozivne petarde u svim smjerovima.','Explosive firecrackers in all directions.'],
['Plamenovi sami traže neprijatelje i probijaju.','Flames seek enemies themselves and pierce.'],
['Ražnjevi ćevapa u smjeru kretanja, probijaju hordu.','Ćevapi skewers in the movement direction, pierce the horde.'],
['Baca gemišt: lokva usporava i pali grupu (kontrola horde).','Throws gemišt: the puddle slows and ignites a group (horde control).'],
['+10% brzina kretanja.','+10% movement speed.'],
['+15% štete svih oružja.','+15% damage of all weapons.'],
['-10% hlađenje oružja.','-10% weapon cooldown.'],
['+45% radijus skupljanja XP-a.','+45% XP pickup radius.'],
['-2 primljene štete (min 1).','-2 damage taken (min 1).'],
['+0.6 HP/s regeneracija.','+0.6 HP/s regeneration.'],
['+10% šansa za 2x krit.','+10% chance for 2x crit.'],
['+1 projektil (dim, noževi, lopte).','+1 projectile (smoke, knives, balls).'],
['+12% šansa za 4. kartu i bolje škrinje.','+12% chance for a 4th card and better chests.'],
['+12% XP iz dragulja.','+12% XP from gems.'],
['Ubojstva liječe malo HP.','Kills heal a little HP.'],
['+20% novčića.','+20% coins.'],
['-18% hlađenje dasha.','-18% dash cooldown.'],
['+14% radijus oružja/aure.','+14% weapon/aura radius.'],
['Kontakt vraća štetu neprijatelju.','Contact returns damage to the enemy.'],
['+1 štit koji blokira udarac (obnavlja se).','+1 shield that blocks a hit (regenerates).'],
['MEHANIKA: dash ostavlja vatreni trag koji pali hordu.','MECHANIC: dash leaves a fire trail that ignites the horde.'],
['MEHANIKA: ubojstva pune bombu — puna eksplodira oko Iveka.','MECHANIC: kills charge a bomb — full, it explodes around Ivek.'],
['MEHANIKA: stajanje puni štetu (do +60%), kretanje je prazni.','MECHANIC: standing still charges damage (up to +60%), moving drains it.'],
['MEHANIKA: kretanje gradi brzinu (do +35%), stajanje je gubi.','MECHANIC: moving builds speed (up to +35%), standing loses it.'],
['MEHANIKA: ispod 50% HP aura ozljeđuje i liječi Iveka.','MECHANIC: below 50% HP the aura wounds enemies and heals Ivek.'],
['MEHANIKA: skupljeni XP dragulji ponekad eksplodiraju.','MECHANIC: collected XP gems sometimes explode.'],
['MEHANIKA: ubojstva blizu ljubimca liječe Iveka.','MECHANIC: kills near your pet heal Ivek.'],
['MEHANIKA: kritovi ponekad izbace mini burek (liječenje).','MECHANIC: crits sometimes drop a mini burek (heal).'],
['MEHANIKA: ispod 30% HP +8% štete i +4% brzine po razini.','MECHANIC: below 30% HP +8% damage and +4% speed per level.'],
['MEHANIKA: svakih ~11s kolo val oko Iveka gura i ranjava hordu.','MECHANIC: every ~11s a kolo wave around Ivek pushes and wounds the horde.'],
['MEHANIKA: ubojstva ponekad izbace hranu (liječenje), elite uvijek.','MECHANIC: kills sometimes drop food (heal), elites always.'],
['MEHANIKA: skupljeni novčići pune +šteta bonus (do 5 slojeva).','MECHANIC: collected coins charge a +damage buff (up to 5 stacks).'],
['MEHANIKA: dash kroz neprijatelje ih ranjava i usporava.','MECHANIC: dashing through enemies wounds and slows them.'],
['+1 projektil svim oružjima.','+1 projectile to all weapons.'],
['Radijus magneta x3.','Magnet radius x3.'],
['Kritovi eksplodiraju (AoE).','Crits explode (AoE).'],
['Dupli novci iz svega.','Double money from everything.'],
['Jednom oživiš s 50% HP.','Revive once with 50% HP.'],
['+50% radijus aure i orbitalnih bureca.','+50% aura and orbital burek radius.'],
['+50% XP (rast).','+50% XP (growth).'],
['-3 primljene štete, +1 HP/s regen.','-3 damage taken, +1 HP/s regen.'],
['+25% brzina, dash bez hlađenja svaki 3. put.','+25% speed, dash without cooldown every 3rd time.'],
['+40% štete ispod 50% HP.','+40% damage below 50% HP.'],
['Štit se obnavlja 3x brže, +2 maks. štita.','Shield regenerates 3x faster, +2 max shields.'],
['Svaka razina daje i nasumični +1 pasiv.','Every level-up also gives a random +1 passive.'],
['+5% štete / rang','+5% damage / rank'],
['+10 maks. HP / rang','+10 max HP / rank'],
['+3% brzina / rang','+3% speed / rank'],
['+15% magnet / rang','+15% magnet / rank'],
['+4% sreća / rang','+4% luck / rank'],
['+5% XP / rang','+5% XP / rank'],
['-1 šteta / rang','-1 damage / rank'],
['+1 ponovno bacanje u prolazu / rang','+1 reroll in a run / rank'],
['Oživi jednom s 50% HP','Revive once with 50% HP'],
['Čist prolaz.','Clean run.'],
['Neprijatelji +20% HP i +15% brzina, ali +40% novčića.','Enemies +20% HP and +15% speed, but +40% coins.'],
['Neprijatelji +25% štete, ali +35% XP.','Enemies +25% damage, but +35% XP.'],
['Sve jače: +35% HP, +20% štete — dupli novčići i +20% XP.','Everything stronger: +35% HP, +20% damage — double coins and +20% XP.'],
['Lakše: -20% HP i štete neprijatelja, -30% novčića.','Easier: -20% enemy HP and damage, -30% coins.'],
['Klasik. Balansirana horda.','Classic. Balanced horde.'],
['Snijeg, sobovi, pokloni.','Snow, reindeer, gifts.'],
['Hrana te napada. Brza horda.','Food attacks you. Fast horde.'],
['Močvara, duhovi, teleporterke.','Swamp, ghosts, teleporters.'],
['Vatra i eksploderi.','Fire and exploders.'],
['Krajnji test skaliranja snage.','The ultimate powerscaling test.'],
['Grebe najbližeg (jak krit). Pasiv: +5% krit.','Scratches the nearest (strong crit). Passive: +5% crit.'],
['Magnetni puls skuplja dragulje. Pasiv: +25% magnet, +10% novci.','Magnet pulse collects gems. Passive: +25% magnet, +10% coins.'],
['Lavež: AoE odbijanac + omamljivanje. Pasiv: +10 maks. HP.','Bark: AoE knockback + stun. Passive: +10 max HP.'],
['Zalet probija neprijatelje. Pasiv: +12% XP, škrinje na minimapi.','Charge pierces enemies. Passive: +12% XP, chests on the minimap.'],
['Rovi: iskopa novce/liječenje. Pasiv: +10% novci.','Digs: unearths coins/heals. Passive: +10% coins.'],
['Kljuca i snese jaje (liječenje). Pasiv: +0.4 HP/s.','Pecks and lays an egg (heal pickup). Passive: +0.4 HP/s.'],
['Otrovni ugriz: šteta kroz vrijeme. Pasiv: +8% štete.','Poison bite: damage over time. Passive: +8% damage.'],
['Zavijanje: +šteta/+brzina bonus. Pasiv: +5% brzina.','Howl: +damage/+speed buff. Passive: +5% speed.'],
['Kopira tvoj dim (slabije). Pasiv: +10% sreća za kartu.','Copies your smoke (weaker). Passive: +10% card luck.'],
['Juriša glavom kroz hordu. Pasiv: -8% hlađenje dasha.','Charges head-first through the horde. Passive: -8% dash cooldown.'],
['🏹 Samo Stand Arrow ga budi. Rijedak ispad: boss / škrinja / tajna.','🏹 Only the Stand Arrow wakes it. Rare drop: boss / chest / secret.'],
['Šteta ljubimca +28%.','Pet damage +28%.'],
['Sposobnost ljubimca -14% hlađenje.','Pet ability -14% cooldown.'],
['Ljubimac se brže kreće i prati te.','Pet moves faster and follows you.'],
['Liječi 40 HP i +20 🪙.','Heal 40 HP and +20 🪙.'],
/* overlays: saves / win / over / dex */
['Tri spremljene igre žive u trezoru. Otključavanja, zbirke i statistika spremaju se čim se dogode. Iz pauze, Spremi i izađi sprema i trenutni prolaz da nastaviš kasnije — novi prolaz zamjenjuje spremljeni prolaz te datoteke.','Three save files live in the vault. Unlocks, collections and stats autosave the moment they happen. From the pause menu, Save & Quit also stores your current run so you can continue it later — starting a new run replaces that file\u2019s saved run.'],
['Likovima se uzvratilo i pobijedili su ovu rundu. Otresi mrvice i idi ponovno.','The lads fought back and won this round. Shake off the crumbs and go again.'],
['Burek let, Jogurt brimstone, Kruna pečenja, papirnate suze Premijera Andreja Plenkovića koje probijaju, suze od vina Predsjednika Zorana Milanovića koje prskaju, vlastita Kuhača Pasulj Filipa, dugin ritam Krune kafane — i na kraju vlastiti Prsten Velikog Gazde, poslužen za Nebeskim stolom. Ivek je pojeo cijelo carstvo, svih petnaest katova, i odlazi kao legenda, nekoliko veličina veći.','Burek flight, Jogurt brimstone, the Pečenje Crown, Premijera Andreja Plenkovića piercing paper tears, Predsjednika Zorana Milanovića splashing wine tears, Pasulj Filip\u2019s own Ladle, the Kafana Crown\u2019s rainbow beat — and finally Veliki Gazda\u2019s own Ring, served at the Heavenly Table. Ivek ate the whole empire, all fifteen floors of it, and waddles out a legend, several sizes larger.'],
['Pasulj Filip otključan je još kod čišćenja 12. kata — tvoj je za igranje!','Pasulj Filip was unlocked back at the Floor 12 clear — he\u2019s yours to play!']
];

/* source-spelling aliases: game data often writes HR without diacritics and
   with loanwords (damage/loot/heal); alias key = verbatim source string. */
EXACT_PAIRS.push(
['Neprijatelji +35% HP, boss +20% HP → puno više KM i masteryja.','Enemies +35% HP, boss +20% HP → much more KM and mastery.'],
['Svaki udarac boli +½ srca → sobe češće bacaju KM/heal.','Every hit hurts +½ heart → rooms drop KM/heals more often.'],
['Neprijatelji −20% HP, ali manje KM. Za mirniji run.','Enemies −20% HP, but less KM. For a calmer run.'],
['Recruit likove. Visa razina = jeftiniji recruit + manje stresa.','Recruit characters. Higher level = cheaper recruit + less stress.'],
['+damage i +HP svim likovima po razini.','+damage and +HP to all characters per level.'],
['Oruzje/relikvije: +damage, crit i ricochet sansa.','Weapons/relics: +damage, crit and ricochet chance.'],
['+kapacitet resursa i +gold na kraju runa.','+resource capacity and +gold at the end of the run.'],
['Otkriveni neprijatelji, bossovi, itemi, izazovi.','Discovered enemies, bosses, items, challenges.'],
['Proizvodi rakiju/gold pri povratku + malo kroz vrijeme.','Produces rakija/gold on return + a little over time.'],
['Pokazuje vise detalja na mapi (elite/mystery nagrade).','Shows more detail on the map (elite/mystery rewards).'],
['Stage 1-3, boss: KOTAO. Za pocetak.','Stages 1-3, boss: KOTAO. For starters.'],
['Vise elite soba, bolje nagrade. Boss: KAFANA KING.','More elite rooms, better rewards. Boss: KAFANA KING.'],
['Zadnji spust. Boss: GAZDA TAME. Trofej garantiran.','The final descent. Boss: GAZDA TAME. Trophy guaranteed.'],
['Suze pale (burn). S dimom = goruci oblak!','Tears burn. With smoke = a burning cloud!'],
['+15% crit sansa, crit = 2x damage.','+15% crit chance, crit = 2x damage.'],
['+25 max HP i heal 25.','+25 max HP and heal 25.'],
['+50% gold iz soba.','+50% gold from rooms.'],
['Killovi ponekad lijece 2 HP.','Kills sometimes heal 2 HP.'],
['+25% damage, ali +stres kroz vrijeme.','+25% damage, but +stress over time.'],
['Pickupi lete prema tebi.','Pickups fly toward you.'],
['Neprijatelji koji te dodirnu prime damage.','Enemies that touch you take damage.'],
['Bolje nagrade i rijede upgradei.','Better rewards and rarer upgrades.'],
['Skupi 500 killova ukupno','Collect 500 kills total'],
['Porazi 3 bossa (campaign)','Defeat 3 bosses (campaign)'],
['Otkrj 10 itema/hrane','Discover 10 items/foods'],
['Dosegni wave 50 (final boss) u Survivingu','Reach wave 50 (final boss) in Surviving'],
['Dosegni Veteran mastery rang','Reach Veteran mastery rank'],
['Golden skin titula','Golden skin title'],
['Kružna vatrena aura + eksplozije, burn.','Circular fire aura + explosions, burn.'],
['Munje udaraju označena područja (telegraph).','Lightning strikes marked areas (telegraph).'],
['Više elite, veći loot.','More elites, bigger loot.'],
['Više gemova i novčića.','More gems and coins.'],
['Škrinja bježi — uhvati je za loot.','The chest runs away — catch it for loot.'],
['Kockanje za dupli loot.','Gambling for double loot.'],
['NPC traži pomoć, daje quest.','An NPC asks for help, gives a quest.'],
['Privremeni food buff.','Temporary food buff.'],
['Poseban heal ili curse.','Special heal or curse.'],
['Otključava food synergy.','Unlocks a food synergy.'],
['Bonus loot iza vrata.','Bonus loot behind the door.'],
['Paro spava u secret roomu svakog kata. Jednom probuđen nestaje do kraja runa. Tiho uzmi sitniš, ali uzimanje Parinog jointa (crvene oči, chill) ga budi — i buka ga budi, a budan je jači od bossa, ali joint dropa i tad.','Paro sleeps in the secret room of every floor. Once woken he is gone for the rest of the run. Quietly take the small loot, but taking Paro\u2019s joint (red eyes, chill) wakes him — noise wakes him too, and awake he is stronger than a boss, but the joint drops even then.'],
['Veliki single-target','Big single-target'],
['Elite češće, bolji loot','Elites more often, better loot'],
['Bossovi jači, mastery x2','Bosses stronger, mastery x2'],
['Noževi, +12% damage','Knives, +12% damage'],
['Valovi, +HP i damage','Waves, +HP and damage'],
['Orbitalni bureci, tank','Orbital bureks, tank'],
['Munje ⚡ +15% damage','Lightning ⚡ +15% damage'],
['Homing plamenovi, +HP','Homing flames, +HP'],
['+speed ekipi, jeftinija hrana.','+speed for the crew, cheaper food.'],
['Craft/upgrade oruzja, reroll.','Craft/upgrade weapons, reroll.'],
['Posjeti pale; -stres, lore, loot.','Visit the fallen; -stress, lore, loot.'],
['Daily/weekly challenge, NG+, modovi.','Daily/weekly challenge, NG+, modes.'],
['Vise recruit slotova + refresh.','More recruit slots + refresh.'],
['Auto-puffovi dima na najblizeg neprijatelja.','Auto smoke puffs at the nearest enemy.'],
['Ljuta aura oko Iveka: damage + slow neprijateljima unutra.','Spicy aura around Ivek: damage + slow to enemies inside.'],
['Siroki luk kuhace ispred Iveka, jak knockback.','Wide ladle arc in front of Ivek, strong knockback.'],
['Plamenovi sami traze neprijatelje (homing) i probijaju.','Flames seek enemies themselves and pierce.'],
['+15% damage svih oruzja.','+15% damage of all weapons.'],
['-10% cooldown oruzja.','-10% weapon cooldown.'],
['-2 primljenog damagea (min 1).','-2 damage taken (min 1).'],
['+10% sansa za 2x crit.','+10% chance for 2x crit.'],
['+12% XP iz gemova.','+12% XP from gems.'],
['Killovi lijecce malo HP.','Kills heal a little HP.'],
['Kontakt vraca damage neprijatelju.','Contact returns damage to the enemy.'],
['MEHANIKA: killovi pune bombu — puna eksplodira oko Iveka.','MECHANIC: kills charge a bomb — full, it explodes around Ivek.'],
['MEHANIKA: stajanje puni damage (do +60%), kretanje ga prazni.','MECHANIC: standing still charges damage (up to +60%), moving drains it.'],
['MEHANIKA: skupljeni XP gemovi ponekad eksplodiraju.','MECHANIC: collected XP gems sometimes explode.'],
['MEHANIKA: killovi blizu peta liječe Iveka.','MECHANIC: kills near your pet heal Ivek.'],
['MEHANIKA: critovi ponekad izbace mini burek (heal).','MECHANIC: crits sometimes drop a mini burek (heal).'],
['MEHANIKA: ispod 30% HP +8% damage i +4% brzina po levelu.','MECHANIC: below 30% HP +8% damage and +4% speed per level.'],
['MEHANIKA: svakih ~11s kolo val oko Iveka gura i ranjjava hordu.','MECHANIC: every ~11s a kolo wave around Ivek pushes and wounds the horde.'],
['MEHANIKA: killovi ponekad izbace hranu (heal), elite uvijek.','MECHANIC: kills sometimes drop food (heal), elites always.'],
['MEHANIKA: skupljeni novcici pune +damage buff (do 5 stackova).','MECHANIC: collected coins charge a +damage buff (up to 5 stacks).'],
['MEHANIKA: dash kroz neprijatelje ih ranjjava i usporava.','MECHANIC: dashing through enemies wounds and slows them.'],
['Magnet radijus x3.','Magnet radius x3.'],
['Critovi eksplodiraju (AoE).','Crits explode (AoE).'],
['-3 primljenog damagea, +1 HP/s regen.','-3 damage taken, +1 HP/s regen.'],
['+25% brzina, dash bez cooldowna svaki 3. put.','+25% speed, dash without cooldown every 3rd time.'],
['+40% damage ispod 50% HP.','+40% damage below 50% HP.'],
['Štit se obnavlja 3x brze, +2 max stita.','Shield regenerates 3x faster, +2 max shields.'],
['Svaki level-up daje i random +1 pasiv.','Every level-up also gives a random +1 passive.'],
['+1 reroll u runu / rank','+1 reroll in a run / rank'],
['Neprijatelji +25% damage, ali +35% XP.','Enemies +25% damage, but +35% XP.'],
['Sve jace: +35% HP, +20% damage — dupli novcici i +20% XP.','Everything stronger: +35% HP, +20% damage — double coins and +20% XP.'],
['Lakse: -20% HP i damage neprijatelja, -30% novcica.','Easier: -20% enemy HP and damage, -30% coins.'],
['Krajnji powerscaling test.','The ultimate powerscaling test.'],
['Grebe najblizeg (jak crit). Pasiv: +5% crit.','Scratches the nearest (strong crit). Passive: +5% crit.'],
['Magnet puls skuplja gemove. Pasiv: +25% magnet, +10% novci.','Magnet pulse collects gems. Passive: +25% magnet, +10% coins.'],
['Lavez: AoE knockback + stun. Pasiv: +10 max HP.','Bark: AoE knockback + stun. Passive: +10 max HP.'],
['Rovi: iskopa novce/heal. Pasiv: +10% novci.','Digs: unearths coins/heals. Passive: +10% coins.'],
['Kljuca i snese jaje (heal pickup). Pasiv: +0.4 HP/s.','Pecks and lays an egg (heal pickup). Passive: +0.4 HP/s.'],
['Otrovni ugriz: damage kroz vrijeme. Pasiv: +8% damage.','Poison bite: damage over time. Passive: +8% damage.'],
['Zavijanje: +damage/+brzina buff. Pasiv: +5% brzina.','Howl: +damage/+speed buff. Passive: +5% speed.'],
['Kopira tvoj dim (slabije). Pasiv: +10% sreca za kartu.','Copies your smoke (weaker). Passive: +10% card luck.'],
['Jurisa glavom kroz hordu. Pasiv: -8% dash cooldown.','Charges head-first through the horde. Passive: -8% dash cooldown.'],
['🏹 Samo Stand Arrow ga budi. Rijedak drop: boss / škrinja / tajna.','🏹 Only the Stand Arrow wakes it. Rare drop: boss / chest / secret.'],
['Pet sposobnost -14% cooldown.','Pet ability -14% cooldown.'],
['Pet se brze krece i prati te.','Pet moves faster and follows you.'],
['Heal 40 HP i +20 🪙.','Heal 40 HP and +20 🪙.'],
['Samo Christmas: neprijatelji −35% HP, Deda Mraz −25% HP, dulja neosjetljivost nakon udarca.','Christmas only: enemies −35% HP, Santa −25% HP, longer invulnerability after a hit.'],
['Božić lakši','Easier Christmas']
);
var EXACT={};
function normKey(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[\u2019\u2018]/g,"'")
 .replace(/\s+/g,' ').trim().toLowerCase();}
EXACT_PAIRS.forEach(function(p){EXACT[normKey(p[0])]=p;EXACT[normKey(p[1])]=p;});

/* ---------- phrase fragments [hr, en], longest applied first ---------- */
var PAIRS=[
['ODABERI BORCA','CHOOSE YOUR FIGHTER'],['TKO JE',"WHO'S"],['GLADAN?','HUNGRY?'],['TREZOR','TREASURE'],['BLAGA','VAULT'],['POLICA','SHELF'],['OKUSA','TASTE'],['KNJIGA','BOOK'],['PUN!','FULL!'],['TKO JE GLADAN?','WHO\u2019S HUNGRY?'],["WHO'S HUNGRY?",'TKO JE GLADAN?'],
['SPREMLJENE IGRE','SAVE FILES'],['TREZOR BLAGA','TREASURE VAULT'],['POLICA OTKLJUČAVANJA','UNLOCK SHELF'],
['ENCYKLOPEDIJA HRANE','FOOD ENCYCLOPEDIA'],['KNJIGA OKUSA','TASTE BOOK'],['SVIH 15 KATOVA OČIŠĆENO!','ALL 15 FLOORS CLEARED!'],
['IVEK JE PUN!','IVEK IS FULL!'],['IVEK JE PUN… KRAJ','IVEK JE PUN… KRAJ'],
['Kako igrati','How to play'],['Odaberi lika','Choose character'],['Stvaralac likova','Character Maker'],
['Majstorstvo','Mastery'],['Zadaci','Quests'],['Odnosi','Relationships'],['Zbirka svega','Full Collection'],
['Priča','Lore'],['Tjedni','Weekly'],['Postignuća','Achievements'],['Statistika','Statistics'],
['Postavke','Settings'],['Likovi','Characters'],['Zbirka','Collection'],['Zasluge','Credits'],
['Puni zaslon','Fullscreen'],['Mutatori','Mutators'],['Preživljavanje','Surviving'],['Silazak','Descent'],
['Božić','Christmas'],['Dnevna','Daily'],['IGRAJ PONOVNO','PLAY AGAIN'],['POKUŠAJ PONOVNO','TRY AGAIN'],
['IGRAJ','PLAY'],['NASTAVI','CONTINUE'],['NASTAVAK','POSTGAME'],['SPREMI I IZAĐI','SAVE & QUIT'],
['PONOVNO','RESTART'],['IZLAZ U MENI','QUIT TO MENU'],['NATRAG','BACK'],['IZLAZ','EXIT'],['Izlaz','Quit'],
['Zvuk','Sound'],['Jezik','Language'],['Utvrda','Fortress'],['Odred','Squad'],['Pomoć','Help'],
['Razgovaraj','Talk'],['Gradi ovdje','Build here'],['Uđi','Enter'],['Četvrti','Districts'],
['Kafanska ekipa','Kafana crew'],['Regruti','Recruits'],['Verzije Iveka','Ivek versions'],
['Napadač','Attacker'],['Podrška','Support'],['Ometač','Disruptor'],['Iscjelitelj','Healer'],
['Gost','Guest'],['Stalni gost','Regular'],['Faca','Face'],['Meraklija','Meraklija'],['Legenda','Legend'],
['živci','nerves'],['Živci','Nerves'],['snaga','power'],['Snaga','Power'],['štit','shield'],['Štit','Shield'],
['liječenje','healing'],['Liječenje','Healing'],['krvarenje','bleeding'],['otrov','poison'],['Otrov','Poison'],
['Neprijatelj','Enemy'],['neprijatelji','enemies'],['Neprijatelji','Enemies'],['neprijatelja','enemies'],
['borba','battle'],['Borba','Battle'],['pobjeda','victory'],['Pobjeda','Victory'],['poraz','defeat'],['Poraz','Defeat'],
['Kupi','Buy'],['Prodaj','Sell'],['Cijena','Price'],['cijena','price'],['zlato','gold'],['Zlato','Gold'],
['žetoni','tokens'],['Žetoni','Tokens'],['žeton','token'],['kovanice','coins'],['Kovanice','Coins'],
['novčića','coins'],['novčići','coins'],['Razina','Level'],['razina','level'],['Iskustvo','Experience'],
['Predmet','Item'],['predmeti','items'],['predmeta','items'],['Oružje','Weapon'],['oružja','weapons'],
['Val','Wave'],['valovi','waves'],['valova','waves'],['Kat','Floor'],['kat','floor'],['katova','floors'],['katu','floor'],
['Soba','Room'],['soba','room'],['sobe','rooms'],['Blago','Treasure'],['Trgovina','Shop'],['Tajna soba','Secret room'],
['tajna soba','secret room'],['Započni','Start'],['Započni igru','Start game'],['Odustani','Cancel'],
['Potvrdi','Confirm'],['Zatvori','Close'],['Otvori','Open'],['Spremi','Save'],['Učitaj','Load'],
['Obriši','Delete'],['Izvezi','Export'],['Uvezi','Import'],['Pauza','Pause'],['PAUZIRANO','PAUSED'],
['Nastavi','Resume'],['Kreni','Go'],['Nemaš','You have no'],['Nemas','You have no'],['Treba','You need'],
['aktivno','active'],['Aktivan','Active'],['zaključano','locked'],['Zaključano','Locked'],
['ZAKLJUČANO','LOCKED'],['otključano','unlocked'],['dostupno','available'],['Gradnja','Construction'],
['Nadogradi','Upgrade'],['Nadogradnja','Upgrade'],['Zgrada','Building'],['zgrade','buildings'],
['Ekspedicija','Expedition'],['ekspedicije','expeditions'],['Poglavlje','Chapter'],['poglavlja','chapters'],
['Karta','Card'],['karte','cards'],['Sudar','Clash'],['sudari','clashes'],['Ošamućen','Staggered'],
['ošamućen','staggered'],['Ozljeda','Injury'],['ozljede','injuries'],['Zdravlje','Health'],
['život','health'],['Život','Health'],['šteta','damage'],['Šteta','Damage'],['štete','damage'],
['brzina','speed'],['Brzina','Speed'],['sreća','luck'],['Sreća','Luck'],['domet','range'],
['ljubimac','pet'],['Ljubimac','Pet'],['ljubimca','pet'],['evolucija','evolution'],['Evolucija','Evolution'],
['spajanje','fusion'],['Spajanje','Fusion'],['prokletstvo','curse'],['blagoslov','blessing'],
['Dnevni izazov','Daily challenge'],['Tjedni mutator','Weekly mutator'],['Rekord','Best'],['rekord','best'],
['Ukupno','Total'],['ukupno','total'],['Vrijeme','Time'],['vrijeme','time'],['Smrti','Deaths'],
['Pobjede','Wins'],['Porazi','Losses'],['Igrano','Played'],['Odigraj','Play'],['Upute','Instructions'],
['Kontrole','Controls'],['Tipkovnica','Keyboard'],['Miš','Mouse'],['Dodir','Touch'],['Upravljač','Controller'],
['Glasnoća','Volume'],['Glazba','Music'],['Smanjeno kretanje','Reduced motion'],
['Intenzitet efekata','Effects intensity'],['Telegrafi visokog kontrasta','High-contrast telegraphs'],
['Novi','New'],['Nova','New'],['Novo','New'],['Stari','Old'],['Veliki','Big'],['Mali','Small'],
['Zlatni','Golden'],['Crveni','Red'],['Plavi','Blue'],['Zeleni','Green'],['Crni','Black'],
['hrana','food'],['Hrana','Food'],['piće','drink'],['Priručnik','Handbook'],['Stari Descent','Legacy Descent'],
['Bez fajronta','No Last Call'],['Deda Mraz','Santa Claus'],['Božićni Ivek','Christmas Ivek'],
['Veliki Gazda','Big Boss'],['Sjeme','Seed'],['slučajno','random'],['prazno','empty'],
['Instalirana app radi i offline','Installed app also works offline'],['Sve faze','All phases'],
['gradi','build'],['likovi','characters'],['novi lik','new character'],['pravila','rules'],
['Sljedeće','Next'],['Preporučena','Recommended'],['tvoj odred','your squad'],
['ispod kafane','under the kafana'],['Verzija','Version'],['Ažurirano na','Updated to'],
/* dynamic / composite fragments */
['hrane otkriveno','foods discovered'],['otkriveno','discovered'],['očišćeno','cleared'],
['SOBA BOSSA','BOSS ROOM'],['BOSS SOBA','BOSS ROOM'],['predmeti složeni','items stacked'],
['PREDMETI SLOŽENI','ITEMS STACKED'],['SOBE OČIŠĆENE','ROOMS CLEARED'],['VRIJEME ČIŠĆENJA','CLEAR TIME'],
['KONAČNA DEBLJINA','FINAL FATNESS'],['DEBLJINA','FATNESS'],['SKUPLJENI KM','KM COLLECTED'],
['BRZINA HICA','SHOT SPEED'],['SUZE / SEK','TEARS / SEC'],['AKTIVNI PREDMET','ACTIVE ITEM'],
['ŠANSA MATIJA','MATIJA CHANCE'],['ŠANSA ISUS','JESUS CHANCE'],['SJEME PROLAZA','RUN SEED'],
['VELIČINA','SIZE'],['SPREMNO','READY'],['UKLJUČENO','ON'],['ISKLJUČENO','OFF'],
['AUTOMATSKI','AUTO'],['OKRENI','ROTATE'],['ZVUK:','SOUND:'],['DODIR:','TOUCH:'],
['Očisti sobe da otključaš vrata.','Clear rooms to unlock doors.'],
['besplatni predmet na postolju','free item on a pedestal'],
['postolja s cijenama u KM, razgovaraj s prodavačem','pedestals with KM prices, talk to the shopkeeper'],
['stani na podni otvor','step on the floor hatch'],
['ispadne na postolju','drops itself on a pedestal'],
['potpuno skrivena — bez vrata, bez točke na minimapi','completely hidden — no door, no minimap blip'],
['dotiče točno 3 sobe i samo je','it touches exactly 3 rooms and only a'],
['bomba uz njezin zid','bomb placed against its wall'],
['otvara (krivi zidovi ne rade ništa)','opens it (wrong walls do nothing)'],
['Transformacije','Transformations'],
['bilo koja 3 predmeta jednog seta u istom prolazu mijenjaju te zauvijek (setovi su u Zbirci)','any 3 items of one set in the same run change you for good (sets are in the Collection)'],
['Nakon smrti bossa može se pojaviti','After a boss dies, a'],
['portal pogodbe','deal portal'],['može pojaviti','may appear'],
['Matija pogodba','Matija Deal'],['Isus pogodba','Jesus Deal'],
['jaki predmeti plaćeni spremnicima srca, kupi koliko se usudiš','strong items paid in heart containers, buy as many as you dare'],
['Ne izgubi crvena srca na katu i gotovo uvijek se otvara','Lose no red hearts on a floor and it almost always opens'],
['jedan besplatan dar, ali samo ako si vidio vrata Matija pogodbe i nikad nisi kupio tamo','one free gift, but only if you have seen the Matija Deal door and never bought there'],
['Neke sobe bossova imaju','Some boss rooms have a'],['drugi put dolje','second way down'],
['na drugi put, za cijenu','to another path, for a price'],
['Srca:','Hearts:'],
['duhovna i crna srca čuvaju crvena (crno eksplodira), vječna polovica postaje puni spremnik na sljedećem katu, zlatno isplaćuje KM kad pukne, koštano je dodatni spremnik koji se mrvi','soul and black hearts guard your red ones (black explodes), an eternal half becomes a full container on the next floor, gold pays out KM when it breaks, bone is an extra container that crumbles'],
['Ograničenje predmeta:','Item cap:'],['najviše','at most'],['predmeta na 1. katu','items on Floor 1'],
['predmeta na svakom kasnijem katu','items on every later floor'],
['blago + trgovina + nagrada bossa; predmeti pogodbe i hrana se ne broje','treasure + shop + boss reward; deal items and foods don\u2019t count'],
['iznad ograničenja postolja s predmetima jednostavno se ne pojavljuju','past the cap, item pedestals simply don\u2019t appear'],
['Neki jaki predmeti nose','Some strong items carry a'],['LOŠU STRANU','DOWNSIDE'],
['proljev, trovanje hranom, masne ruke…','diarrhea, food poisoning, greasy hands…'],
['uvijek je napisano u opisu predmeta','it is always written in the item\u2019s description'],
['Zlatne škrinje trebaju ključ, šiljci bole osim ako letiš','Gold chests need a key, spikes hurt unless you\u2019re flying'],
['aktivni predmet (punjenje čišćenjem soba)','active item (recharges by clearing rooms)'],
['Faze bossa mijenjaju se na 66% i 33% HP','Boss phases change at 66% & 33% HP'],
['Minimap:','Minimap:'],['trgovina','shop'],['blago','treasure'],['podrum','celler'],
['svijetlo = istraženo, tamno = neistraženo','bright = explored, dim = unexplored'],
['Tajna soba nikad se ne pojavljuje na minimapi dok se bombom ne probiješ unutra','A secret room never appears on the minimap until you have bombed your way inside it'],
['Jedan neprekidni prolaz kroz 15 katova, svaki put s drugim bossevima.','One continuous run through 15 floors, with different bosses every time.'],
['Nakon nekih bosseva otvara se drugi put dolje: plati cijenu i idi kroz kanalizaciju, kutiju, bakinu kuću, svemir, katedralu ili pakao.','After some bosses a second way down opens: pay the price and go through the sewer, the box, grandma\u2019s house, space, the cathedral or hell.'],
['Sve što pokupiš slaže se i vidi na tvom liku.','Everything you pick up stacks and shows on your character.'],
['Pobijedi','Beat'],['na 9. katu i nastavi kroz poplavljenu Savu, Formalno podzemlje i Zadnju kafanu — očisti','on Floor 9 and continue through the flooded Sava, the Formal Underground and the Last Kafana — clear'],
['12. kat','Floor 12'],['da otključaš Pasulj Filipa — zatim prijeđi Stari most, osvoji Kalemegdan i suoči se s','to unlock Pasulj Filip — then cross the Old Bridge, take Kalemegdan and face'],
['za Nebeskim stolom na 15. katu.','at the Heavenly Table on Floor 15.'],
['Karte, pilule i sitnice pune ti džepove, a neki jaki predmeti imaju pravu lošu stranu — čitaj prije zalogaja!','Cards, pills and trinkets fill your pockets, and some strong items have a real downside — read before you bite!'],
['kretanje','move'],['pucaj','shoot'],['bomba','bomb'],['aktivni','active'],['karta / pilula','card / pill'],
['utišaj','mute'],['Strelice / Miš','Arrows / Mouse'],
['Dodir: lijevi štapić kreće • desni nišani i puca','Touch: left stick moves • right stick aims & shoots'],
['Kampanja: 15 katova, postolja, tajne. WASD/strelice + miš, dodir na mobitelu.','Campaign: 15 floors, pedestals, secrets. WASD/arrows + mouse, touch sticks on mobile.'],
['Božićni kat 16: lakše, Deda Mraz u 3 faze.','Christmas Floor 16: easier, Deda Mraz in 3 phases.'],
['Silazak: gradi Ivekovu Utvrdu, kartaške borbe odreda, sudari i EGO.','Descent: build Ivekova Utvrda, squad card battles, clashes and EGO.'],
['Preživljavanje: automatska borba, 50 valova, dash Space/Shift.','Surviving: auto-attack horde, 50 waves, dash with Space/Shift.'],
['Dnevna: jedan seeded prolaz dnevno.','Daily: one seeded run per day.'],
/* surviving / odred / expansion UI vocabulary */
['Odaberi kartu','Choose a card'],['Odaberi nagradu','Choose a reward'],['Razina gore','Level up'],
['Nova razina','New level'],['Evolucija dostupna','Evolution available'],['Škrinja','Chest'],
['Elita','Elite'],['Finalni boss','Final boss'],['Pauziraj','Pause'],['Nastavi igru','Resume game'],
['Izađi u meni','Quit to menu'],['Ponovno baci','Reroll'],['Preskoči','Skip'],['Ukloni','Remove'],
['Sposobnost','Ability'],['Pasiv','Passive'],['Oružja','Weapons'],['Karte','Cards'],
['Ekspedicije','Expeditions'],['Zgrade','Buildings'],['Likovi odreda','Squad characters'],
['Tura za lika','Character pull'],['Recke','Shards'],['recke','shards'],['Garantirana Legenda','Guaranteed Legend'],
['Šanse','Odds'],['šanse','odds'],['Težina','Difficulty'],['težina','difficulty'],
['Normalno','Normal'],['Teško','Hard'],['Noćna mora','Nightmare'],['Lako','Easy'],
['Pobjeda!','Victory!'],['Poraz!','Defeat!'],['Nagrade','Rewards'],['nagrade','rewards'],
['Plijen','Loot'],['plijen','loot'],['Stres','Stress'],['stres','stress'],['Zalihe','Supplies'],
['Hrana i piće','Food and drink'],['Kafana','Kafana'],['kafana','kafana'],
['Otključaj','Unlock'],['otključaj','unlock'],['Zaključaj','Lock'],
['Kupi za','Buy for'],['Prodaj za','Sell for'],['Nedovoljno','Not enough'],
['dovoljno zlata','enough gold'],['dovoljno KM','enough KM'],
['slobodno mjesto','free slot'],['mjesto','slot'],['Mjesto','Slot'],
['napada','attacks'],['napadaju','attack'],['napad','attack'],['obrane','defense'],['kritičnog','critical'],['kartaške','card'],['gosti','guests'],['elitu','elite'],['elite','elites'],['Napad','Attack'],['obrana','defense'],['Obrana','Defense'],
['kritični','critical'],['krit','crit'],['hlađenje','cooldown'],['Hlađenje','Cooldown'],
['radijus','radius'],['trajanje','duration'],['Trajanje','Duration'],
['gorenje','burn'],['Gorenje','Burn'],['usporavanje','slow'],['omamljivanje','stun'],
['probijanje','piercing'],['odbijanac','knockback'],['eksplozija','explosion'],
['val','wave'],['SUZE','TEARS'],['suze','tears'],['Ispad bossa','Boss drop'],['Pristupačnost','Accessibility'],['Pomoć (-šteta)','Help (-damage)'],['Veći tekst','Bigger text'],['Manje tresenja','Less shake']
];
PAIRS.sort(function(a,b){return Math.max(b[0].length,b[1].length)-Math.max(a[0].length,a[1].length);});
var reCache={};
function escRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function replaceFrag(out,from,to){
 if(!from||out.indexOf(from)<0)return out;
 if(from.length<=4){ /* short fragments only on word boundaries: Kat 16 yes, katedrala no */
  try{var re=reCache[from]||(reCache[from]=new RegExp('(?<![\\p{L}\\p{N}])'+escRe(from)+'(?![\\p{L}\\p{N}])','gu'));
   return out.replace(re,to);}catch(e){return out.split(from).join(to);}
 }
 return out.split(from).join(to);
}
function translateText(t,en){
 var out=t;
 for(var i=0;i<PAIRS.length;i++){
  out=replaceFrag(out,en?PAIRS[i][0]:PAIRS[i][1],en?PAIRS[i][1]:PAIRS[i][0]);
 }
 return out;
}
/* remember each node's ORIGINAL text; re-derive from it on every toggle */
var nodeOrig=new WeakMap(),attrOrig=new WeakMap(),translating=false;
function translateNode(node,en){
 var cur=node.nodeValue;if(!cur||!/[A-Za-zČĆĐŠŽčćđšž]/.test(cur))return;
 var rec=nodeOrig.get(node),src=(rec&&cur===rec.a)?rec.o:cur;
 var lead=(src.match(/^\s*/)||[''])[0],trail=(src.match(/\s*$/)||[''])[0],core=src.trim();
 var ex=EXACT[normKey(core)],out=ex?lead+(en?ex[1]:ex[0])+trail:translateText(src,en);
 nodeOrig.set(node,{o:src,a:out});
 if(out!==cur)node.nodeValue=out;
}
function translateAttrs(el,en){
 if(!el.getAttribute)return;
 var rec=attrOrig.get(el)||{};
 ['title','aria-label','placeholder'].forEach(function(a){
  var cur=el.getAttribute(a);if(!cur)return;
  var r=rec[a],src=(r&&cur===r.a)?r.o:cur;
  var ex=EXACT[normKey(src)],out=ex?(en?ex[1]:ex[0]):translateText(src,en);
  rec[a]={o:src,a:out};if(out!==cur)el.setAttribute(a,out);
 });
 attrOrig.set(el,rec);
}
function translateTree(root){
 if(translating||!root)return;translating=true;
 try{var en=lang()==='en';
  if(root.nodeType===3){translateNode(root,en);translating=false;return;}
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var p=n.parentNode;if(!p)return NodeFilter.FILTER_REJECT;
   var tag=p.tagName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='CANVAS'||tag==='TEXTAREA')return NodeFilter.FILTER_REJECT;
   if(p.closest&&p.closest('[data-no-i18n],#smVersionTag'))return NodeFilter.FILTER_REJECT;
   return n.nodeValue&&n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  var nodes=[],n;while((n=walker.nextNode()))nodes.push(n);
  nodes.forEach(function(node){translateNode(node,en);});
  if(root.querySelectorAll)root.querySelectorAll('[title],[aria-label],[placeholder]').forEach(function(el){translateAttrs(el,en);});
  if(root.getAttribute)translateAttrs(root,en);
 }catch(e){}translating=false;
}
var pending=new Set(),deb=null;
function scheduleTranslate(node){
 if(node)pending.add(node);
 clearTimeout(deb);deb=setTimeout(function(){
  var list=Array.from(pending);pending.clear();
  if(!list.length){translateTree(document.body);return;}
  list.forEach(function(n){if(n.isConnected!==false)translateTree(n.nodeType===3?n:(n.parentNode&&n.nodeType!==1?n:n));});
 },90);
}

/* ---------- zero-overlap + gothic consistency CSS (all modes) ---------- */
var css=document.createElement('style');css.id='smPhasesCss';css.textContent=[
'*,*::before,*::after{box-sizing:border-box}',
'html,body{max-width:100vw;overflow-x:hidden}',
'body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}',
'button:focus-visible,[tabindex]:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #ffd76a;outline-offset:2px}',
'img,canvas{max-width:100%}',
/* panels/cards in every mode: never wider/taller than the screen, scroll inside */
'.menuPanel,.panel,.card,.modal,[class*="panel"],[class*="Panel"]{max-width:min(96vw,760px);max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 16px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#c9a227 rgba(20,6,7,.6)}',
'#menuSimple .menuPanel{max-height:none;overflow:visible}', /* menu panel flows with overlay scroll */
'[class*="tooltip"],[class*="Tooltip"]{max-width:min(88vw,340px);overflow-wrap:anywhere;z-index:9999;line-height:1.4}',
/* readability: descriptions everywhere */
'p,small,.cdesc,.idesc,.ovtext,.plegend{line-height:1.5;text-wrap:pretty}',
'h1,h2,h3,.big,.cname{text-wrap:balance}',
'.charcard .cdesc{font-size:13px}',
'.dexcell{font-size:12px;line-height:1.35;overflow-wrap:anywhere}',
'.iteminfo{width:min(62vw,220px);line-height:1.45;backdrop-filter:blur(3px)}',
'.itemtoast{width:min(90vw,430px);backdrop-filter:blur(3px)}',
'.itemtoast .idesc{font-size:12.5px;line-height:1.45}',
'.hudStatus{max-width:min(52vw,340px);line-height:1.4}',
'.bosshp .bname{overflow-wrap:anywhere}',
'.bossQuote{max-width:min(92vw,560px);white-space:normal;text-align:center;line-height:1.25}',
'.roomtag{max-width:92vw;overflow:hidden;text-overflow:ellipsis}',
/* mode roots share the gothic type rhythm without touching their layout */
'#odred,#survRoot,#descentRoot,.expOv{line-height:1.4}',
'#odred button,#survRoot button,#descentRoot button,.expOv button{overflow-wrap:anywhere;line-height:1.2}',
'#odred img,#survRoot img,#descentRoot img,.expOv img{image-rendering:pixelated}',
/* form controls in gothic gold, not browser blue */
'input[type="range"],input[type="checkbox"],input[type="radio"]{accent-color:#d4af37}',
'input[type="range"]{min-height:28px;cursor:pointer}',
'select,input[type="text"],input[type="number"]{max-width:100%}',
'.smPhaseToast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translate(-50%,16px);max-width:min(92vw,520px);background:linear-gradient(180deg,#2a1018,#170810);color:#ffe9b8;border:1px solid #d4af37;border-radius:12px;padding:11px 16px;z-index:100000;opacity:0;transition:.25s;font:600 14px/1.45 "Space Grotesk",system-ui,sans-serif;text-align:center;box-shadow:0 10px 34px #000c,inset 0 1px 0 rgba(255,233,168,.25);pointer-events:none}',
'.smPhaseToast.on{opacity:1;transform:translate(-50%,0)}',
'#smVersionTag{position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:40;color:rgba(203,178,122,.55);font:11px "Space Grotesk",system-ui,sans-serif;letter-spacing:.04em;pointer-events:none}',
'#vilwrap{position:relative}',
'#smUtvrdaFx{position:absolute;pointer-events:none;z-index:3}',
'@media (max-height:500px){.menuTile{min-height:52px}.menubtn{padding-top:6px;padding-bottom:6px}#ovStart .big::after{display:none}}',
'@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}',
'html.sm-cb-telegraph canvas{filter:saturate(1.15) contrast(1.08)}',
'#smPhaseSettings{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:center;padding:10px 8px}',
'#smPhaseSettings label{font-size:13.5px;color:#e8d9ae;display:inline-flex;gap:8px;align-items:center;min-height:32px}'
].join('\n');document.head.appendChild(css);

/* ---------- Utvrda atmosphere overlay (old houses/chars untouched) ---------- */
function attachUtvrda(){
 var cv=document.getElementById('vilcv');if(!cv||document.getElementById('smUtvrdaFx'))return;
 var wrap=cv.parentNode;if(!wrap)return;wrap.style.position='relative';
 var fx=document.createElement('canvas');fx.id='smUtvrdaFx';fx.setAttribute('aria-hidden','true');wrap.appendChild(fx);
 var ctx=fx.getContext('2d'),t0=performance.now(),smoke=[];
 var lamps=[[.18,.22],[.5,.16],[.82,.24],[.3,.55],[.68,.52],[.5,.82],[.15,.8],[.86,.78]];
 function frame(now){
  if(!document.body.contains(fx))return;
  var r=cv.getBoundingClientRect(),wr=wrap.getBoundingClientRect();if(r.width<10){requestAnimationFrame(frame);return;}fx.style.left=(r.left-wr.left)+'px';fx.style.top=(r.top-wr.top)+'px';fx.style.width=r.width+'px';fx.style.height=r.height+'px';
  if(fx.width!==Math.round(r.width)||fx.height!==Math.round(r.height)){fx.width=Math.round(r.width);fx.height=Math.round(r.height);}
  var W=fx.width,H=fx.height,t=(now-t0)/1000;ctx.clearRect(0,0,W,H);
  lamps.forEach(function(L,i){var x=L[0]*W,y=L[1]*H,rad=Math.min(W,H)*(.13+.015*Math.sin(t*2.2+i*1.7));
   var g=ctx.createRadialGradient(x,y,2,x,y,rad);g.addColorStop(0,'rgba(255,190,90,.34)');g.addColorStop(.45,'rgba(255,150,60,.13)');g.addColorStop(1,'rgba(255,140,50,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rad,0,6.29);ctx.fill();
   ctx.fillStyle='rgba(255,220,150,.95)';ctx.beginPath();ctx.arc(x,y,2.4,0,6.29);ctx.fill();});
  if(smoke.length<36&&Math.random()<.25)smoke.push({x:W*(.25+Math.random()*.5),y:H*.3,r:3+Math.random()*5,vy:-.25-Math.random()*.3,vx:.08+Math.random()*.15,a:.20});
  smoke=smoke.filter(function(s){s.x+=s.vx;s.y+=s.vy;s.r+=.05;s.a*=.992;
   ctx.fillStyle='rgba(200,195,210,'+s.a.toFixed(3)+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.29);ctx.fill();return s.a>.015&&s.y>-20;});
  var fog=ctx.createLinearGradient(0,H*.62,0,H);fog.addColorStop(0,'rgba(170,180,220,0)');fog.addColorStop(1,'rgba(170,180,220,.13)');
  ctx.fillStyle=fog;ctx.fillRect(0,H*.62,W,H*.38);
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.72);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(5,3,12,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}

/* ---------- mode-entry one-time cards (toast, non-blocking) ---------- */
var MODE_INFO={
 playBtn:['Campaign: 15 floors, pedestals, secrets. WASD/arrows + mouse, touch sticks on mobile.','Kampanja: 15 katova, postolja, tajne. WASD/strelice + miš, dodir na mobitelu.'],
 christmasBtn:['Christmas Floor 16: easier, Deda Mraz in 3 phases.','Božićni kat 16: lakše, Deda Mraz u 3 faze.'],
 descentBtn:['Descent: build Ivekova Utvrda, squad card battles, clashes and EGO.','Silazak: gradi Ivekovu Utvrdu, kartaške borbe odreda, sudari i EGO.'],
 survivingBtn:['Surviving: auto-attack horde, 50 waves, dash with Space/Shift.','Preživljavanje: automatska borba, 50 valova, dash Space/Shift.'],
 dailyBtn:['Daily: one seeded run per day.','Dnevna: jedan seeded run dnevno.']};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button');if(!b||!MODE_INFO[b.id])return;
 var key='smoring-mode-seen-'+b.id;try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch(err){}
 toast(MODE_INFO[b.id][lang()==='en'?0:1]);
},true);

/* ---------- accessibility settings in Settings panel ---------- */
function settings(){
 var panel=document.getElementById('menuPanel-postavke');if(!panel||document.getElementById('smPhaseSettings'))return;
 var en=lang()==='en',box=document.createElement('div');box.id='smPhaseSettings';box.className='wide';
 var fx=100,cb=false;try{fx=+localStorage.getItem('smoring-fx-intensity')||100;cb=localStorage.getItem('smoring-cb-telegraph')==='1';}catch(e){}
 box.innerHTML='<label>'+(en?'Effects intensity':'Intenzitet efekata')+' <input id="smFxRange" type="range" min="30" max="100" step="10" value="'+fx+'"></label>'+
  '<label><input id="smCbTg" type="checkbox" '+(cb?'checked':'')+'> '+(en?'High-contrast telegraphs':'Telegrafi visokog kontrasta')+'</label>';
 panel.appendChild(box);
 document.documentElement.classList.toggle('sm-cb-telegraph',cb);
 box.querySelector('#smFxRange').addEventListener('input',function(ev){
  try{localStorage.setItem('smoring-fx-intensity',ev.target.value);}catch(e){}
  window.SMORING_FX_INTENSITY=+ev.target.value/100;});
 box.querySelector('#smCbTg').addEventListener('change',function(ev){
  try{localStorage.setItem('smoring-cb-telegraph',ev.target.checked?'1':'0');}catch(e){}
  document.documentElement.classList.toggle('sm-cb-telegraph',ev.target.checked);});
 window.SMORING_FX_INTENSITY=fx/100;
}

/* ---------- version tag + update toast ---------- */
function version(){
 if(!document.getElementById('smVersionTag')){var v=document.createElement('div');v.id='smVersionTag';v.textContent=VERSION;document.body.appendChild(v);}
 try{if(localStorage.getItem('smoring-version-seen')!==VERSION){localStorage.setItem('smoring-version-seen',VERSION);
  setTimeout(function(){toast((lang()==='en'?'Updated to ':'Ažurirano na ')+VERSION);},900);}}catch(e){}
}

function init(){translateTree(document.body);attachUtvrda();settings();version();
 new MutationObserver(function(muts){
  muts.forEach(function(m){
   if(m.type==='characterData'){var rec=nodeOrig.get(m.target);
    if(rec&&m.target.nodeValue===rec.a)return; /* our own write */
    scheduleTranslate(m.target);return;}
   m.addedNodes&&m.addedNodes.forEach(function(n){
    if(n.nodeType===1||n.nodeType===3)scheduleTranslate(n);});
  });
  attachUtvrda();settings();
 }).observe(document.body,{childList:true,subtree:true,characterData:true});
 var lb=document.getElementById('menuLangBtn');
 if(lb&&!lb.dataset.phaseI18n){lb.dataset.phaseI18n='1';lb.addEventListener('click',function(){
  setTimeout(function(){pending.clear();translateTree(document.body);},60);});}
 /* lessons may rebuild the language button later; watch for it once */
 document.addEventListener('click',function(e){
  if(e.target&&e.target.id==='menuLangBtn')setTimeout(function(){translateTree(document.body);},80);
 },true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.SMORING_PHASES={version:VERSION,translate:translateTree,toast:toast,
 exactCount:EXACT_PAIRS.length,pairCount:PAIRS.length,
 translateText:function(t){return translateText(t,lang()==='en');}};
})();
