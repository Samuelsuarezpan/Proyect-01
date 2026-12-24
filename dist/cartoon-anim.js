/* Cartoon visual timing only. Does not read or modify the simulation. */
window.CartoonMotion=(()=>{
 const slime=new Set(['bud','mini','splitter','fuser','fused','regen']);
 const flyer=new Set(['zigzag','jumper','skater','ghost','parasite','chameleon','explosive','ember']);
 const heavy=new Set(['tank','brute','breaker','shell','shield','protector','deflector','crystalline','shard','carrier']);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function enemy(e,t,calm){
  const frozen=e.frozen>0,hit=clamp((e.hit||0)/.28,0,1),p=(e.phase||0)+t*(e.type==='boss'?4:heavy.has(e.type)?5:flyer.has(e.type)?9:7);
  const a=Math.sin(p),b=Math.cos(p),jump=Math.abs(a);
  let sx=1,sy=1,dy=0,rot=0;
  if(!calm&&!frozen){
   if(slime.has(e.type)){let k=Math.sin(p*1.05);sx=1-.12*k;sy=1+.14*k;dy=-Math.max(0,k)*e.r*.12;rot=.035*b}
   else if(flyer.has(e.type)){sx=1+.07*a;sy=1-.10*a;dy=-e.r*(.10+.12*b);rot=.065*a}
   else if(e.type==='boss'){sx=1+.045*a;sy=1-.035*a;dy=-e.r*.035*jump;rot=.028*b;if(e.bossWind>0){const wind=clamp(e.bossWind/1.05,0,1);sx*=1+.14*(1-wind);sy*=1-.09*(1-wind);rot+=.04*Math.sin(t*23)}}
   else {let amp=heavy.has(e.type)?.035:.065;sx=1+amp*b;sy=1-amp*b;dy=-e.r*.08*jump;rot=amp*a}
   const impact=hit*hit;sx*=1+.16*impact;sy*=1-.2*impact;dy+=e.r*.13*impact;rot+=.06*impact*Math.sign(e.kx||1);
  }
  return {sx,sy,dy,rot,alpha:e.type==='ghost'&&e.phaseOut>0?.48:1,flash:hit>.70};
 }
 function peg(p,calm){
  const hit=clamp((p.pulse||0)*6,0,1);
  return {sx:calm?1:1+.08*hit,sy:calm?1:1-.06*hit,flash:hit>.72,alpha:p.disabled>0?.42:1};
 }
 function hero(t,shot,fireTimer,aim,calm){
  const recoil=clamp(shot/.13,0,1);const ready=fireTimer<.12&&fireTimer>=0;
  return {frame:shot>0?2:ready?1:0,sx:calm?1:1+recoil*.13,sy:calm?1:1-recoil*.12,dy:calm?0:Math.sin(t*5)*.8-recoil*4,rot:calm?0:clamp(aim/150,-.12,.12),flash:false};
 }
 function death(k,calm,boss){k=clamp(k,0,1);return {alpha:Math.max(0,1-k),sx:calm?1:1+.25*Math.sin(k*Math.PI)-k*.6,sy:calm?1:1-.7*k,dy:calm?0:-14*k*(boss?1.5:1),rot:calm?0:k*.25,flash:k<.18}}
 return {enemy,peg,hero,death};
})();
