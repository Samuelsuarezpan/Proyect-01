import * as T from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const host=document.getElementById('game'), original=document.getElementById('canvas');
const probe=document.createElement('canvas');
let gl=null;try{gl=probe.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})}catch{}
if(gl){try{initRenderer()}catch(e){document.getElementById('toy-webgl')?.remove();console.warn('Modo visual de respaldo activo',e)}}
function initRenderer(){
const renderer=new T.WebGLRenderer({canvas:probe,context:gl,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.domElement.id='toy-webgl'; renderer.domElement.setAttribute('aria-hidden','true');
host.insertBefore(renderer.domElement,original);
renderer.setClearColor(0x101f33,1);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=.92; // keeps toy plastic saturated
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,420,0,-958,.1,1800);
camera.position.set(0,0,700); camera.lookAt(0,0,0);
scene.add(new T.HemisphereLight(0xfff5df,0x4167a0,1.65));
const key=new T.DirectionalLight(0xffedc5,3.6);key.position.set(-220,180,440);scene.add(key);
const fill=new T.DirectionalLight(0x9fe5ff,1.65);fill.position.set(410,-390,240);scene.add(fill);
const geo={
 round:new RoundedBoxGeometry(1,1,1,3,.18),
 box:new T.BoxGeometry(1,1,1),
 orb:new T.SphereGeometry(.5,16,12),
 drum:new T.CylinderGeometry(.5,.5,1,32,1).rotateX(Math.PI/2),
 ring:new T.TorusGeometry(.39,.11,10,28),
 gem:new T.OctahedronGeometry(.66),
 wedge:(()=>{const p=new T.Shape();p.moveTo(-.5,-.5);p.lineTo(.5,-.5);p.lineTo(-.5,.5);p.closePath();let g=new T.ExtrudeGeometry(p,{depth:.38,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,steps:1});g.translate(0,0,-.19);return g})(),
 wedgeMirror:(()=>{const p=new T.Shape();p.moveTo(.5,-.5);p.lineTo(-.5,-.5);p.lineTo(.5,.5);p.closePath();let g=new T.ExtrudeGeometry(p,{depth:.38,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,steps:1});g.translate(0,0,-.19);return g})(),
 shadow:new T.CircleGeometry(.5,20)
};
const plastic=new T.MeshStandardMaterial({color:0xffffff,roughness:.34,metalness:.10});
const shiny=new T.MeshStandardMaterial({color:0xffffff,roughness:.21,metalness:.48});
const glow=new T.MeshBasicMaterial({color:0xffffff});
const shadowMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.27,depthWrite:false});
const ghostMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,transparent:true,opacity:.52,depthWrite:false});
const sizes={round:2400,box:1000,orb:1800,drum:1600,ring:1000,gem:1200,wedge:400,wedgeMirror:400,shadow:1000};
const batches=new Map(), dummy=new T.Object3D(),color=new T.Color();
function batch(shape,style){
 const id=shape+':'+style;if(batches.has(id))return batches.get(id);
 let mat=style==='metal'?shiny:style==='light'?glow:style==='shadow'?shadowMat:style==='ghost'?ghostMat:plastic;
 let mesh=new T.InstancedMesh(geo[shape],mat,sizes[shape]);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.renderOrder=style==='shadow'?1:style==='ghost'?5:0;scene.add(mesh);let b={mesh,n:0,cap:sizes[shape]};batches.set(id,b);return b
}
function part(shape,x,y,z,sx,sy,sz,c,rot=0,style='plastic',tilt=0){
 const b=batch(shape,style);if(b.n>=b.cap)return;
 dummy.position.set(x,-y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(tilt,0,-rot);dummy.updateMatrix();
 b.mesh.setMatrixAt(b.n,dummy.matrix);color.set(c);b.mesh.setColorAt(b.n,color);b.n++;
}
function shadow(x,y,w,h){part('shadow',x+3,y+5,.8,w,h,1,0x102e35,0,'shadow')}
const palettes={
 bud:[0x60cba1,0x217e74],mini:[0xf6cb67,0xb58132],runner:[0xffa35a,0xac533b],splitter:[0xf9bd57,0xb76f29],tank:[0xa296e4,0x65549f],shield:[0x9ab8d8,0x466481],healer:[0x99de87,0x4b8c5d],protector:[0x70cde3,0x297eab],cryo:[0xa5e6f4,0x4789b7],ember:[0xf57e43,0xae4a3c],magnetic:[0xf185a2,0xa14566],explosive:[0xff7959,0x9d3e48],cog:[0xd8b477,0x896a46],zigzag:[0x72bcfa,0x386f9c],skater:[0x69d7cd,0x278c99],crab:[0xf2a36f,0x9d5842],sweeper:[0x6ac9c7,0x3c7c97],artillery:[0xeeb26e,0x8e584c],saboteur:[0xce8be5,0x743c9b],ghost:[0xd9c4fa,0x8879bb],jumper:[0xd3e96f,0x72954b],regen:[0x76c778,0x388452],shell:[0x9eaebf,0x52667c],brute:[0xab5976,0x643a59],deflector:[0xe7bd68,0x977243],breeder:[0xeaaa84,0x99585b],thief:[0x957acb,0x503d7c],carrier:[0xe9c971,0x9b784b],pusher:[0xe6a66f,0x9b6755],fuser:[0xd6a2df,0x9264aa],fused:[0xba70c7,0x6b438f],shard:[0xf18a65,0xa1434b],builder:[0x63bfb0,0x357c77],breaker:[0xe58a65,0xa84b43],linked:[0xbd97ec,0x7358a1],generator:[0x62c2ed,0x337892],commander:[0xe7ae54,0x98702e],crystalline:[0x68d8c6,0x318d8f],chameleon:[0xd6b3ec,0x8b63ab],parasite:[0xe49eaa,0xa55c7c]
};
const armor=new Set(['tank','shield','protector','shell','brute','deflector','boss']);
const fast=new Set(['runner','zigzag','skater','sweeper']);
function robot(e,t){
 let {x,y,r,type}=e,[body,side]=palettes[type]||palettes.bud;
 const blink=(t+e.phase*1.7)%3.6<.11,angry=type!=='boss'&&y-r<warnY;
 if(type==='boss'){body=({frost:0x91d9f6,tar:0x9edb73,breaker:0xf79470,split:0xd9a3ed})[e.bossKind]||0xa4e4cb;side=0x5b537d;if(e.bossPhase>=2)body=e.bossPhase===3?0xff796d:0xefad66}
 if(e.hit>.17)body=0xffefc6; if(e.frozen>0)body=0xa4ecff;
 let style=type==='ghost'&&e.phaseOut>0?'ghost':'plastic',w=Math.sin(t*9+e.phase)*r*.09;
 shadow(x,y,r*2.15,r*1.8);
 // Toys squash when hit and hop while they march (visual only; colliders do not move).
 const squash=Math.max(0,(e.hit||0)-.08)*.9,sx0=1+squash,sy0=1-squash;if(e.frozen<=0&&type!=='boss')y-=Math.abs(Math.sin(t*5+e.phase))*r*.10;
 const P=(kind,dx,dy,z,sx,sy,sz,c,rot=0,mat=style,tilt=0)=>part(kind,x+dx*r*sx0,y+dy*r*sy0,z*r,sx*r*sx0,sy*r*sy0,sz*r,c,rot,mat,tilt);
 // Distinct toy silhouettes: runners, critters, tracked units and specialist robots.
 const face=(dy=-.12,wide=1,eye=0xfff7db)=>{
  P('round',0,dy,1.27,wide,.48,.18,0x14283c,0,'metal');
  P('round',0,dy-.15,1.38,wide*.81,.055,.04,0x83a4bb,0,'light');
  for(let d of [-1,1])P('round',d*wide*.25,dy+.02,1.40,.19,blink?.05:.29,.08,angry?0xff5a5a:eye,angry?d*.35:0,'light');
 };
 const foot=(d)=>P('round',d*.51,.69+d*w/r,.30,.55,.49,.59,side);
 if(type==='boss'){
  for(let d of [-1,1]){
   P('round',d*.64,.65,.42,.75,.66,.85,0x26374d);
   P('round',d*.88,.06,.65,.55,1.35,.90,side);
   P('orb',d*.87,-.57,.82,.67,.68,.67,body);
   P('wedge',d*.65,-.99,.64,.54,.67,.68,0xffcb76,d>0?Math.PI/2:-Math.PI/2,'metal');
   P('drum',d*.90,.44,1.20,.34,.34,.3,0xffc971,0,'metal');
  }
  P('round',0,0,.68,1.75,1.77,1.02,side);
  P('round',0,-.24,1.02,1.48,1.24,.64,body);
  P('round',0,.66,1.05,1.22,.31,.42,0x31405b);
  P('gem',0,.43,1.39,.40,.48,.32,body,0,'light');
  face(-.28,1.20,0xfff0a2);
  P('round',0,-.92,.94,.46,.40,.52,side);P('drum',0,-1.03,1.30,.35,.35,.32,0xffcc79,0,'metal');
 }else if(type==='bud'||type==='mini'||type==='regen'||type==='breeder'){
  foot(-1);foot(1);
  P('orb',0,-.03,.63,1.90,1.76,1.17,side);
  P('orb',0,-.17,.92,1.75,1.48,.86,body);
  for(let d of [-1,1])P('orb',d*.72,-.63,.65,.54,.68,.57,body,d*.32);
  P('orb',0,.43,1.19,.79,.38,.19,0xc3ebbe);
  face(-.13,1.15);
 }else if(armor.has(type)){
  for(let d of [-1,1]){
   P('round',d*.78,.18,.40,.61,1.56,.74,0x273b4d);
   for(let i=0;i<3;i++)P('round',d*.79,-.30+i*.48,.86,.48,.15,.14,0x8c9fac,0,'metal');
  }
  P('round',0,-.05,.69,1.54,1.69,1.05,side);
  P('round',0,-.18,.99,1.40,1.44,.58,body);
  P('round',0,.52,1.20,1.12,.34,.24,0x33465a);
  P('drum',0,.52,1.40,.27,.27,.13,0xffd184,0,'metal');
  face(-.20,1.10);
  if(type==='shield'||type==='deflector')P('wedge',0,-.73,1.25,1.25,.33,.32,0xe4c990,Math.PI/4,'metal');
 }else if(fast.has(type)){
  for(let d of [-1,1]){
   P(d>0?'wedgeMirror':'wedge',d*.69,.21,.53,.80,1.45,.79,side);
   P('round',d*.61,.52,1.02,.35,.50,.23,0xffd675,0,'light');
  }
  P('orb',0,-.10,.77,1.47,1.78,1.07,body);
  P('round',0,-.62,1.20,.23,.41,.13,0xffe6c4,0,'metal');
  face(-.09,1.15,0xc4fff6);
 }else if(type==='crab'){
  for(let d of [-1,1]){
   for(let i=0;i<2;i++)P('round',d*.77,.30+i*.36,.36,.53,.22,.35,side,d*.35);
   P('round',d*.80,-.08,.55,.40,.77,.45,side,d*.35);
   P('orb',d*.84,-.56,.81,.65,.70,.74,body);
   P('wedge',d*.92,-.83,1.04,.42,.53,.45,body,d*.52);
  }
  P('orb',0,.02,.78,1.47,1.4,.91,body);face(-.15,.93);
 }else if(type==='ghost'){
  P('orb',0,-.22,.67,1.74,1.72,1.10,body);
  for(let i=-1;i<=1;i++)P('orb',i*.49,.49,.49,.64,.79,.64,body);
  face(-.18,1.12,0xa8efff);
 }else if(type==='crystalline'||type==='shard'){
  foot(-1);foot(1);P('orb',0,.13,.62,1.56,1.23,.85,side);
  for(let i=-1;i<=1;i++)P('gem',i*.47,-.37+(i? .22:0),.80,.62,.86,.82,body,i*.32,'metal');
  face(.14,.95);
 }else{
  foot(-1);foot(1);
  P('round',0,-.02,.60,1.73,1.65,1.05,side);
  P('round',0,-.17,.91,1.55,1.35,.67,body);
  for(let d of [-1,1]){P('drum',d*.83,.04,.68,.43,.43,.60,side,0,'metal');P('drum',d*.83,.04,1.03,.24,.24,.14,0xf5bd77,0,'metal')}
  P('round',0,.45,1.25,.80,.27,.13,0x293d54);
  for(let i=-1;i<=1;i++)P('round',i*.19,.45,1.34,.10,.10,.07,0xfbcf81,0,'light');
  face(-.12,1.10);
  if(['splitter','fuser','carrier','linked'].includes(type)){
   for(let d of [-1,1])P('orb',d*.52,-.72,.75,.61,.58,.61,body);
  }else if(['artillery','explosive','breaker'].includes(type)){
   P('round',0,-.82,.81,.55,.64,.58,0x35455e);P('drum',0,-1.0,1.08,.39,.39,.31,0xffbf79,0,'metal');P('drum',0,-1,1.27,.20,.20,.08,0x182b3f);
  }else if(['healer','protector','generator','cryo','magnetic','thief','builder','commander'].includes(type)){
   P('drum',0,-.77,1.05,.53,.53,.24,side,0,'metal');P('gem',0,-.77,1.24,.32,.32,.22,body,0,'light');
  }else{
   P('round',0,-.80,.64,.15,.40,.19,side);P('orb',0,-1.03,.69,.27,.27,.27,0xffd991);
  }
 }
 if(type==='shell')for(let i=0;i<3;i++)P('round',(i-1)*.43,-.73,1.24,.34,.26,.12,i<e.armor?0xe4e9e9:side,0,'metal');

}
const pegCol={normal:0xa8b5bd,boost:0xe9c382,fragile:0xa3aaba,crystal:0x6bd5c3,multiplier:0xe6c57f,elastic:0x92bde1,divider:0xc2a2eb,magnet:0xe598b5,elemental:0xf0cd91,teleport:0xa291e8,blastpeg:0xf18a51,icepeg:0x7ed2f0,bankpeg:0xe3b46e};
function peg(p,t){
 let {x,y,r,kind}=p,base=p.disabled>0?0x637581:pegCol[kind]||0xaaaebd,hot=p.pulse>0;
 shadow(x,y,r*2.0,r*1.65);
 let P=(kind,dx,dy,z,sx,sy,sz,c,rot=0,style='plastic')=>part(kind,x+dx,y+dy,z,sx,sy,sz,p.disabled>0?0x627785:c,rot,style);
 if(kind==='triangle'){P(p.dir===1?'wedge':'wedgeMirror',0,-3,9,38,34,27,p.dir===1?0x8476d8:0xa591ef,0,'plastic');P('round',-p.dir*7,8,18,11,4,3,0xf0ddff);return}
 if(kind==='spinner'){P('ring',0,0,4,r*2,r*2,3,0x79a9b3,0,'metal');P('round',0,0,11,48,12,11,hot?0xe4f8e9:0x339fa9,p.angle);P('drum',0,0,20,13,13,7,0xf3cb7c,0,'metal');return}
 if(kind==='target'){P('round',0,0,7,40,14,14,p.lit?0xffde81:0xe19243);P('round',0,-1,15,32,7,4,p.lit?0xfff1b1:0xfbd08d);P('orb',0,-13,5,8,8,8,p.lit?0xffe97d:0x6a563e,0,p.lit?'light':'plastic');return}
 if(kind==='bumper'){P('drum',0,0,7,r*2,r*2,12,0x943751,0,'metal');P('drum',0,0,14,r*1.81,r*1.81,10,hot?0xffefab:0xe95064);P('ring',0,0,20,r*1.62,r*1.62,7,0xfff2d3,0,'metal');P('orb',0,0,21,r*.99,r*.99,r*.55,hot?0xffffff:0xffb565);return}
 if(kind==='multiball'){P('drum',0,0,9,r*2,r*2,17,p.cooldown>0?0x65788f:0x2f91ba,0,'metal');P('drum',0,0,18,r*1.5,r*1.5,4,0x243b62);P('ring',0,0,20,r*1.62,r*1.62,4,0xa3e4ef,0,'metal');for(let i=0;i<3;i++)P('orb',(i-1)*11,0,22,10,10,8,i<p.storage.length?0xffec94:0x132c45,0,i<p.storage.length?'light':'plastic');return}
 if(kind==='deflect'){P('round',0,0,8,14,24,12,hot?0xfff1c0:0xc0a1e6,-p.dir*.55);return}
 P('drum',0,0,4,r*2.08,r*2.08,7,0x253d52,0,'metal');P('ring',0,0,8,r*1.94,r*1.94,4,0x9babbc,0,'metal');P('orb',0,0,9,r*1.53,r*1.53,r*.85,hot?0xffedb5:base,0,'metal');
 if(kind==='crystal')P('gem',0,0,13,10,12,9,0xc0fff0,.15);
 if(kind==='teleport')P('ring',0,0,14,r*1.17,r*1.17,4,0xe9d9ff,0,'light');
}
function ball(b){let c=b.explosive?0xff7a45:b.frost?0x7fdcff:b.venom?0x9be23f:b.split||b.child?0xcb82ff:b.electric?0xffe02e:b.heavy?0xc1ccda:0xffdf6b;
 shadow(b.x,b.y,b.r*1.6,b.r*1.3);part('orb',b.x,b.y,90,b.r*2.25,b.r*2.25,b.r*2.25,c)}
function buildBoard(s){
 const {H,FLOOR,DANGER,gunX,t,shot,caliber,spread}=s,mid=(DANGER+FLOOR)/2;
 const th=s.theme;
 part('box',210,mid,-3,402,FLOOR-DANGER,4,th.base);
 for(let i=0;i<6;i++)part('box',48+i*65,mid,-.60,64,FLOOR-DANGER,1,i%2?th.b:th.a);
 // The printed playmat travels with the toys, like a conveyor belt.
 const step=84,travel=(t*15.6)%(step*2);
 for(let k=0;;k++){const y=DANGER-travel+k*step;if(y>FLOOR+step)break;
  for(let i=0;i<6;i++){const x=48+i*65,c=i%2?th.a:th.b,odd=(i+k)%2;if(y<DANGER+17||y>FLOOR-17)continue;
   if(odd)part('drum',x,y,.05,30,30,.4,c);else part('round',x,y,.05,25,25,.4,c,Math.PI/4)}
 }
 for(let x of [18,402])part('box',x,mid,1,2,FLOOR-DANGER,1,th.light,0,'light');
 // milled rails and metal edge details, no gameplay obstruction
 part('round',13,mid,5,9,FLOOR-DANGER,11,th.rim,0,'metal');part('round',407,mid,5,9,FLOOR-DANGER,11,th.rim,0,'metal');
 for(let y=DANGER+24;y<FLOOR-12;y+=76){for(let x of [13,407])part('drum',x,y,12,4,4,2,0xf3cb7c,0,'metal')}
 // The rail sits above the board so pieces leaving through the top slide under it.
 part('round',210,85,47,405,41,12,th.cab);
 part('round',210,85,55,382,11,13,th.rim,0,'metal');
 for(let i=0;i<6;i++)part('orb',40+i*68,85,63,5,5,4,0xffd79c);
 part('round',gunX,82,64,46,32,22,0xc2413f);
 part('round',gunX,80,75,38,24,12,0xffc52e);
 part('drum',gunX,80,84,13,13,8,0xffdb84,0,'metal');
 part('round',gunX,94-shot*10,78,20+caliber*2.2,22-shot*25,12,0x95c6d6,0,'metal');
 if(spread)for(let i=0;i<spread;i++)part('round',gunX+(spread===1?17:i===0?-17:17),95,75,7,15,9,0xe9c97e);
}
let warnY=0,lastW=0,lastH=0,failed=false;
renderer.domElement.addEventListener('webglcontextlost',()=>{failed=true;renderer.domElement.style.display='none'});
window.toy3D={render(s){
 if(failed)return false;
 try{
  const w=Math.min(original.width,720),h=Math.max(1,Math.round(w*original.height/original.width));
  if(w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}
  camera.right=420;camera.bottom=-s.H;camera.updateProjectionMatrix();
  for(let b of batches.values())b.n=0;
  warnY=s.warn;renderer.setClearColor(s.theme.cab,1);buildBoard(s);
  for(let g of s.gems){if(g.gone||g.y<s.DANGER||g.y>s.FLOOR)continue;let r=g.rare?13:g.value>=5?12:g.value>=2?9:7;shadow(g.x,g.y,r*1.2,r);part('gem',g.x,g.y+Math.sin(s.t*3+g.phase)*1.6,6,r,r*1.28,r,g.rare?0xffd477:0x54dbc8,s.t*.9+g.phase,'metal')}
  for(let p of s.pegs)if(!p.broken&&p.y+p.r>s.DANGER&&p.y-p.r<s.FLOOR)peg(p,s.t);
  for(let e of s.enemies)if(!e.dead&&e.y+e.r>s.DANGER&&e.y-e.r<s.FLOOR)robot(e,s.t);
  for(let b of s.balls)if(!b.captured)ball(b);
  for(let b of batches.values()){b.mesh.count=b.n;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true}
  renderer.render(scene,camera);return true
 }catch(err){console.warn('Toy Attack: 2D fallback',err);failed=true;renderer.domElement.style.display='none';return false}
}};
window.toy3DVersion=T.REVISION;

}
