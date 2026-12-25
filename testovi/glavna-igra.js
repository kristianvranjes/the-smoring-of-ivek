/* Glavna igra: ucita se bez gresaka, krene obican run i igra se 6 sekundi. */
const broken=await ev("[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')).length"); if(broken)errors.push('slomljenih slika: '+broken);
await ev("startGame()"); await sleep(300); const x=await ev("player.x");
await ev("keys['d']=true"); await sleep(6000); const s=await ev("JSON.stringify({state:typeof state==='string'?state:'?',hp:player.hp,x:player.x,rooms:Object.keys(curFloor().rooms).length})"); await shot('glavna-igra.png');
console.log('prije x',x,'poslije',s); if(JSON.parse(s).x===x)errors.push('lik se ne mice');
