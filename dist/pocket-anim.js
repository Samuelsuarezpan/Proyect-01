/* V0.42 Pocket — visual state machine. Simulation is intentionally independent. */
window.CartoonMotion=(()=>{
 const slime=new Set(['bud','mini','splitter','fuser','fused','regen']);
 const flyer=new Set(['zigzag','jumper','skater','ghost','parasite','chameleon','explosive','ember']);
 const heavy=new Set(['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier']);
 const spider=new Set(['crab','sweeper']);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),q=v=>Math.round(v*16)/16;
 function enemy(e,t,calm){const frozen=e.frozen>0,hit=clamp((e.hit||0)/.28,0,1);
  const family=slime.has(e.type)?'slime':flyer.has(e.type)?'flyer':spider.has(e.type)?'spider':heavy.has(e.type)?'heavy':e.type==='boss'?'boss':'walk';
  const hz=family==='heavy'?9:family==='boss'?10:14.2857,frame=calm||frozen?0:Math.floor(t*hz+(e.phase||0)*2)%16;
  const a=Math.sin(frame*Math.PI/8),b=Math.cos(frame*Math.PI/8),wind=e.bossWind>0;
  let sx=1,sy=1,dy=0,rot=0,step=0;
  if(!calm&&!frozen){
   if(family==='slime'){sx=1-.10*a;sy=1+.14*a;dy=-Math.max(0,a)*e.r*.14}
   else if(family==='flyer'){sx=1+.09*a;sy=1-.07*a;dy=-e.r*(.10+.12*b);step=a}
   else if(family==='spider'){step=a;sx=1+.04*a;dy=-e.r*.06*Math.abs(a)}
   else if(family==='boss'){sx=1+.045*a;sy=1-.035*a;dy=-e.r*.035*Math.abs(a);if(wind){sx*=1.13;sy*=.91;dy+=e.r*.05}}
   else {step=a;dy=-e.r*.09*Math.abs(a);sx=1+.035*b;sy=1-.035*b}
   sx*=1+.18*hit;sy*=1-.20*hit;dy+=e.r*.13*hit;
  }
  return {frame,style:family,step:calm||frozen?0:step,sx:q(sx),sy:q(sy),dy:Math.round(dy/2)*2,rot,alpha:e.type==='ghost'&&e.phaseOut>0?.48:1,flash:hit>.70,wind,frozen};
 }
 function peg(p,calm){const h=clamp((p.pulse||0)*6,0,1);return {sx:calm?1:1+.08*h,sy:calm?1:1-.06*h,flash:h>.72,alpha:p.disabled>0?.42:1}}
 function hero(t,shot,fireTimer,aim,calm,rate){const recoil=clamp(shot/.13,0,1),ready=fireTimer<.16&&fireTimer>=0,elapsed=Math.max(0,rate-fireTimer);
  const phase=calm?0:shot>0?Math.min(11,7+Math.floor((1-recoil)*4)):elapsed<.30?Math.min(15,9+Math.floor(elapsed*20)):ready?Math.min(6,3+Math.floor((.16-fireTimer)*20)):Math.floor(t*6)%3;
  return {motionFrame:phase,frame:shot>0?2:ready?1:0,sx:calm?1:q(1+recoil*.13),sy:calm?1:q(1-recoil*.12),dy:calm?0:-Math.round(recoil*2)*2,rot:0,flash:false}
 }
 function death(k,calm,boss){k=clamp(k,0,1);const t=Math.floor(k*8)/8;return {alpha:Math.max(0,1-t),sx:calm?1:1+.25*Math.sin(t*Math.PI)-t*.6,sy:calm?1:1-.7*t,dy:calm?0:-Math.round(7*t*(boss?1.5:1))*2,rot:0,flash:t<.18}}
 return {enemy,peg,hero,death};
})();
window.PocketPixel={
 palette:[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],
 lcd(ctx,canvas){const img=ctx.getImageData(0,0,canvas.width,canvas.height),d=img.data,P=this.palette;for(let i=0;i<d.length;i+=4){const y=(d[i]*54+d[i+1]*183+d[i+2]*19)>>8,c=P[y<59?0:y<115?1:y<177?2:3];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}ctx.putImageData(img,0,0)}
};
