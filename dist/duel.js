/* Base común de los duelos de jefe: dureza según el mundo, golpe al héroe, respiro tras un golpe y la franja rayada
   que avisa en la muralla. Cada jefe pone sus actos en su propio módulo. */
const Duel=(()=>{
 let safe=0;const T=['#102c20','#35603b','#8bac50','#c7d98b'],box=(c,x,y,w,h)=>{ctx.fillStyle=T[c];ctx.fillRect(x,y,w,h)};
 // 0 en el primer mundo (se aprende) y 1 a partir del sexto.
 const hard=()=>clamp(Math.floor(time/ROOM_TIME)/5,0,1),act=e=>4-clamp(e.lives,1,3);
 // Un corazón menos. Después hay un respiro para que dos avisos seguidos no cuenten doble.
 function pain(){if(safe>0)return;safe=2.4;life-=1;Relics.phoenix();flash=.3;breach=.55;Chip.fx('life');addLabel(gunX,DANGER+26,'-1','heart');if(life<=0)return finish(false);power=Math.min(100,power+25)}
 function climbed(b){if(b.y-b.r>=DANGER)return false;b.rise=0;b.y=bossStopY();pain();shake=.5;return true}
 // Franja en el borde de la muralla: despacio mientras apunta, deprisa cuando ya va a caer.
 function stripe(x0,w,lock,posts=true){const on=calmMotion||Math.floor(time*(lock?14:6))%2===0;
  ctx.save();ctx.beginPath();ctx.rect(x0,DANGER-3,w,15);ctx.clip();box(lock&&on?3:0,x0,DANGER-3,w,15);ctx.fillStyle=T[lock&&on?0:3];for(let x=-20+(calmMotion?0:time*40%20);x<w+20;x+=20){ctx.beginPath();ctx.moveTo(x0+x,DANGER+12);ctx.lineTo(x0+x+10,DANGER+12);ctx.lineTo(x0+x+20,DANGER-3);ctx.lineTo(x0+x+10,DANGER-3);ctx.fill()}ctx.restore();
  if(posts)for(const s of [x0,x0+w-4])for(let y=44;y<DANGER-3;y+=14){box(0,s-1,y-1,6,10);box(lock||on?3:2,s,y,4,8)}}
 return {T,box,hard,act,pain,climbed,stripe,reset(){safe=0},tick(dt){safe=Math.max(0,safe-dt)},get safe(){return safe}};
})();
