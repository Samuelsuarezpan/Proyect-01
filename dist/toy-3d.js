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
scene.add(new T.HemisphereLight(0xfff5df,0x4167a0,1.15));
// Studio reflections baked once: soft boxes that give the plastic its shine.
{const env=new T.Scene(),lamp=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 env.background=new T.Color(0x3a4470);lamp(-5,6,6,6,3,0xffffff,9);lamp(7,2,5,2,6,0xbfe6ff,4);lamp(0,-7,4,8,2,0xffb3d1,2);
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;scene.environmentIntensity=.75;pm.dispose()}
const key=new T.DirectionalLight(0xffedc5,3.6);key.position.set(-220,180,440);scene.add(key);
const fill=new T.DirectionalLight(0x9fe5ff,1.65);fill.position.set(410,-390,240);scene.add(fill);
const geo={
 round:new RoundedBoxGeometry(1,1,1,3,.18),
 box:new T.BoxGeometry(1,1,1),
 orb:new T.SphereGeometry(.5,16,12),
 drum:new T.CylinderGeometry(.5,.5,1,32,1).rotateX(Math.PI/2),
 ring:new T.TorusGeometry(.39,.11,10,28),
 gem:new T.OctahedronGeometry(.66),
 cone:new T.ConeGeometry(.5,1,14),
 wedge:(()=>{const p=new T.Shape();p.moveTo(-.5,-.5);p.lineTo(.5,-.5);p.lineTo(-.5,.5);p.closePath();let g=new T.ExtrudeGeometry(p,{depth:.38,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,steps:1});g.translate(0,0,-.19);return g})(),
 wedgeMirror:(()=>{const p=new T.Shape();p.moveTo(.5,-.5);p.lineTo(-.5,-.5);p.lineTo(.5,.5);p.closePath();let g=new T.ExtrudeGeometry(p,{depth:.38,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,steps:1});g.translate(0,0,-.19);return g})(),
 shadow:new T.CircleGeometry(.5,20)
};
const plastic=new T.MeshStandardMaterial({color:0xffffff,roughness:.24,metalness:0});
const shiny=new T.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:.35});
const glow=new T.MeshBasicMaterial({color:0xffffff});
const shadowMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false});
const ghostMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,transparent:true,opacity:.52,depthWrite:false});
const sizes={round:2400,box:1000,orb:1800,drum:1600,ring:1000,gem:1200,cone:1600,wedge:400,wedgeMirror:400,shadow:1000};
// Cartoon ink: the same instances drawn again, back faces only, pushed outwards and behind the toy.
const ink=new T.MeshBasicMaterial({color:0x1d1238,side:T.BackSide,toneMapped:false});
ink.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
 vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(transformed,1.);
 mat3 im=mat3(instanceMatrix);vec3 nn=im*(normal/vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2])));
 mvPosition.xy+=nn.xy/max(length(nn.xy),1e-4)*2.1;mvPosition.z-=16.;gl_Position=projectionMatrix*mvPosition;`)};
// Hard-edged shapes need continuous normals or their ink splits at the corners.
const inkGeo={};for(const k of ['gem','cone','wedge','wedgeMirror']){const g=geo[k].clone(),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i))||1;n.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}inkGeo[k]=g}
const batches=new Map(), dummy=new T.Object3D(),color=new T.Color();
function batch(shape,style){
 const id=shape+':'+style;if(batches.has(id))return batches.get(id);
 let mat=style==='metal'?shiny:style==='light'?glow:style==='shadow'?shadowMat:style==='ghost'?ghostMat:plastic;
 let mesh=new T.InstancedMesh(geo[shape],mat,sizes[shape]);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.renderOrder=style==='shadow'?1:style==='ghost'?5:0;scene.add(mesh);let outline=null;
 if(style!=='shadow'&&style!=='light'&&style!=='ghost'&&shape!=='box'){outline=new T.InstancedMesh(inkGeo[shape]||geo[shape],ink,sizes[shape]);outline.instanceMatrix=mesh.instanceMatrix;outline.frustumCulled=false;outline.count=0;scene.add(outline)}
 let b={mesh,outline,n:0,cap:sizes[shape]};batches.set(id,b);return b
}
function part(shape,x,y,z,sx,sy,sz,c,rot=0,style='plastic',tilt=0){
 const b=batch(shape,style);if(b.n>=b.cap)return;
 dummy.position.set(x,-y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(tilt,0,-rot);dummy.updateMatrix();
 b.mesh.setMatrixAt(b.n,dummy.matrix);color.set(c);b.mesh.setColorAt(b.n,color);b.n++;
}
function shadow(x,y,w,h){part('shadow',x+3,y+6,-38,w,h,1,0x0a0820,0,'shadow')}
const palettes={
 bud:[0x5fd45a,0x2c8f45],mini:[0x5fc8f0,0x2c78b8],runner:[0x9ccc4a,0x5f8a2c],splitter:[0xff8fc0,0xc04a86],tank:[0xa296e4,0x65549f],shield:[0x9ab8d8,0x466481],healer:[0xe8504a,0xf6d9b0],protector:[0x70cde3,0x297eab],cryo:[0xa5e6f4,0x4789b7],ember:[0xf57e43,0xae4a3c],magnetic:[0xf185a2,0xa14566],explosive:[0xff7959,0x9d3e48],cog:[0xd8b477,0x896a46],zigzag:[0x9a6be0,0x5c3a9e],skater:[0x69d7cd,0x278c99],crab:[0xf2a36f,0x9d5842],sweeper:[0x6ac9c7,0x3c7c97],artillery:[0xeeb26e,0x8e584c],saboteur:[0xb7cf4a,0x8a3a9b],ghost:[0xd9c4fa,0x8879bb],jumper:[0xd3e96f,0x72954b],regen:[0x76c778,0x388452],shell:[0x9eaebf,0x52667c],brute:[0xab5976,0x643a59],deflector:[0xe7bd68,0x977243],breeder:[0xb06be0,0xf0d8c0],thief:[0x7fbf6a,0x4d7f3c],carrier:[0xe9c971,0x9b784b],pusher:[0xe6a66f,0x9b6755],fuser:[0xd6a2df,0x9264aa],fused:[0xb765e0,0x7a3aa8],shard:[0xf18a65,0xa1434b],builder:[0x6fc48a,0x3a7a58],breaker:[0xe58a65,0xa84b43],linked:[0xbd97ec,0x7358a1],generator:[0x62c2ed,0x337892],commander:[0xe7ae54,0x98702e],crystalline:[0x68d8c6,0x318d8f],chameleon:[0xd6b3ec,0x8b63ab],parasite:[0xe49eaa,0xa55c7c]
};
// Every combat type wears the body of one creature family; its palette tells variants apart.
const family={bud:'slime',mini:'slime',splitter:'slime',fuser:'slime',fused:'slime',regen:'slime',runner:'goblin',thief:'goblin',saboteur:'goblin',builder:'goblin',zigzag:'bat',jumper:'bat',skater:'bat',cog:'bones',linked:'bones',pusher:'bones',tank:'orc',brute:'orc',breaker:'orc',shield:'knight',shell:'knight',protector:'knight',deflector:'knight',healer:'shroom',breeder:'shroom',ghost:'ghost',parasite:'ghost',chameleon:'ghost',commander:'mage',generator:'mage',magnetic:'mage',cryo:'mage',artillery:'mage',explosive:'imp',ember:'imp',crab:'spider',sweeper:'spider',crystalline:'golem',shard:'golem',carrier:'mimic'};
function robot(e,t){
 let {x,y,r,type}=e,[body,side]=palettes[type]||palettes.bud;
 const blink=(t+e.phase*1.7)%3.6<.11,angry=type!=='boss'&&y-r<warnY;
 if(type==='boss'){body=({frost:0x5cc4f2,tar:0x7fd64a,breaker:0xb8683c,split:0xa45ae0})[e.bossKind]||0x5cc4f2;side=({frost:0x2a6cb0,tar:0x3f8f3a,breaker:0x7a3f28,split:0x54289a})[e.bossKind]||0x2a6cb0;if(e.bossPhase>=2)body=e.bossPhase===3?0xff796d:0xefad66}
 if(e.hit>.17)body=0xffefc6; if(e.frozen>0)body=0xa4ecff;
 let style=type==='ghost'&&e.phaseOut>0?'ghost':'plastic',w=Math.sin(t*9+e.phase)*r*.09;
 shadow(x,y,r*2.15,r*1.8);
 // Toys squash when hit and hop while they march (visual only; colliders do not move).
 const squash=Math.max(0,(e.hit||0)-.08)*.9,sx0=1+squash,sy0=1-squash;if(e.frozen<=0&&type!=='boss')y-=Math.abs(Math.sin(t*5+e.phase))*r*.10;
 const P=(kind,dx,dy,z,sx,sy,sz,c,rot=0,mat=style,tilt=0)=>part(kind,x+dx*r*sx0,y+dy*r*sy0,z*r,sx*r*sx0,sy*r*sy0,sz*r,c,rot,mat,tilt);
 const dark=0x1c1226,white=0xfff8ea,look=-.05;
 // Cartoon eyes: big whites, pupils raised towards the hero; red when they are about to break in.
 const eyes=(dy,sep,q,z,iris=dark)=>{for(let d of [-1,1]){
  if(blink){P('round',d*sep,dy,z,q,q*.22,.08,dark,0,'light');continue}
  P('orb',d*sep,dy,z,q,q*1.18,.22,angry?0xffd0c4:white,0,'light');P('orb',d*sep*.93,dy+look,z+.12,q*.55,q*.66,.14,angry?0xd8202c:iris,0,'light');
  if(angry)P('round',d*sep,dy-q*.62,z+.16,q*1.25,q*.26,.10,dark,d*-.45,'light')}};
 const glare=(dy,sep,q,z,c)=>{for(let d of [-1,1])P('orb',d*sep,dy,z,q,blink?q*.2:q,.12,angry?0xff4434:c,0,'light')};
 const mouth=(dy,wide,z,h=.16)=>P('round',0,dy,z,wide,h,.08,dark,0,'light');
 const teeth=(dy,sep,z,up=1,q=.16)=>{for(let d of [-1,1])P('cone',d*sep,dy,z,q,q*1.5,q,white,up>0?0:Math.PI)};
 const foot=d=>P('round',d*.42,.80+d*w/r,.30,.50,.36,.55,side);
 const kind=type==='boss'?({frost:'dragon',tar:'king',breaker:'minotaur',split:'queen'})[e.bossKind]||'dragon':family[type]||'slime';
 const wob=Math.sin(t*6+e.phase)*.05;
 if(kind==='slime'||kind==='king'){
  P('orb',0,.62,.35,2.1+wob,.72,1.0,side);P('orb',0,.10,.60,1.86-wob,1.72+wob,1.2,body);P('orb',-.42,-.36,1.12,.42,.22,.12,0xffffff,-.5,'light');P('orb',.55,.45,1.08,.22,.22,.12,0xffffff,0,'light');
  if(type==='splitter')for(let d of [-1,1])P('orb',d*.52,-.62,.62,.72,.72,.7,body);
  if(type==='fused')for(let i=-1;i<2;i++)P('orb',i*.48,-.72+(i?.12:0),.62,.58,.58,.6,side);
  if(type==='regen')for(let d of [-1,1])P('orb',d*.22,-.92,.6,.28,.62,.2,0x4fbf4a,d*.55);
  if(type==='bud'||type==='mini'||type==='fuser')P('cone',0,-.78,.6,.55,.55,.55,body);
  eyes(.02,.36,.40,1.18);mouth(.42,.44,1.18);if(type==='fused'||kind==='king')teeth(.44,.14,1.24,-1,.14);
  if(kind==='king'){P('round',0,-.80,.95,1.10,.28,.8,0xffc52e,0,'metal');for(let i=-1;i<2;i++){P('cone',i*.42,-1.10,.95,.34,.52,.4,0xffc52e,0,'metal');P('orb',i*.42,-1.36,.95,.17,.17,.17,0xff4d6d,0,'light')}P('gem',0,-.80,1.38,.26,.28,.16,0xff4d6d,0,'light')}
 }else if(kind==='goblin'){
  foot(-1);foot(1);P('round',0,.42,.55,1.02,.80,.8,0x7a4a2c);P('round',0,.52,.98,1.06,.16,.1,0xe0ab45,0,'metal');
  for(let d of [-1,1])P('cone',d*.98,-.30,.60,.46,1.02,.3,body,d*1.35);
  P('orb',0,-.22,.80,1.52,1.28,1.05,body);P('orb',0,-.02,1.36,.26,.34,.3,side);eyes(-.24,.34,.38,1.28);mouth(.22,.52,1.26,.12);teeth(.18,.17,1.32,-1,.13);
  if(type==='thief'){P('round',0,-.62,1.0,1.36,.34,.8,0x33234f);P('orb',.80,.42,.5,.72,.80,.6,0xb98a4e)}
  else if(type==='builder')P('orb',0,-.66,.86,1.30,.70,.9,0xffc52e,0,'metal');
  else if(type==='saboteur')P('cone',0,-.98,.80,1.05,.95,.8,side);
  P('round',.78,.42,1.05,.13,.34,.13,0x5b341f,.5);P('cone',.98,.06,1.05,.24,.68,.12,0xdfe8f2,.5,'metal');
 }else if(kind==='bat'){
  const f=Math.sin(t*13+e.phase)*.34;for(let d of [-1,1]){P(d>0?'wedgeMirror':'wedge',d*.92,-.10-f*.5,.40,1.05,.95,.3,side,d*(Math.PI*.5+f));P('cone',d*.40,-.86,.70,.40,.66,.3,body,d*.25);P('round',d*.28,.76,.5,.16,.30,.2,side)}
  P('orb',0,0,.70,1.36,1.42,1.1,body);P('orb',0,.34,1.10,.80,.62,.3,mixInk(body));eyes(-.14,.30,.40,1.22);mouth(.26,.36,1.26,.12);teeth(.33,.12,1.32,-1,.15);
 }else if(kind==='bones'){
  const bone=0xf3ead2,sh=0xb9a98a;for(let d of [-1,1]){P('round',d*.30,.80+d*w/r,.4,.20,.44,.25,bone);P('round',d*.66,.36,.55,.18,.62,.22,bone,d*-.35)}
  P('round',0,.44,.50,.66,.66,.5,side);for(let i=0;i<3;i++)P('round',0,.24+i*.19,.85,.74-i*.12,.10,.16,bone);
  P('orb',0,-.36,.80,1.36,1.22,1.05,bone);P('round',0,.14,.95,.76,.34,.6,sh);for(let i=-1;i<2;i++)P('round',i*.18,.16,1.28,.12,.20,.06,white,0,'light');
  for(let d of [-1,1])P('orb',d*.31,-.30,1.24,.42,.46,.16,dark,0,'light');glare(-.28,.31,.19,1.36,type==='linked'?0xc9a2ff:0xffd23f);P('cone',0,-.04,1.34,.14,.16,.08,dark,0,'light');
  P('round',0,-.74,.82,1.42,.30,.98,body,0,'metal');P('orb',0,-.92,.80,1.14,.56,.85,body,0,'metal');if(type==='pusher')for(let d of [-1,1])P('cone',d*.72,-1.04,.8,.28,.66,.3,white,d*.5);
 }else if(kind==='orc'||kind==='minotaur'){
  const big=kind==='minotaur',skin=big?body:type==='tank'?0x7fbf58:type==='brute'?0xc7665a:0x6fae8a;
  for(let d of [-1,1]){P('round',d*.46,.80+d*w/r,.4,.56,.40,.6,dark);P('orb',d*.88,.16,.62,.64,.92,.7,skin);P('orb',d*.80,-.22,.85,.72,.58,.72,big?0x5b3a2a:body,0,'metal');P('cone',d*.90,-.56,.85,.24,.42,.26,white)}
  P('round',0,.26,.70,1.42,1.16,.95,big?0x8a4a30:side);P('round',0,.60,1.18,1.36,.20,.12,0x5b341f);P('drum',0,.60,1.30,.36,.36,.12,0xffc52e,0,'metal');
  P('round',0,-.34,1.04,1.18,.98,.8,skin);if(big){P('orb',0,.02,1.42,.86,.54,.5,0xe9b48c);for(let d of [-1,1])P('orb',d*.17,.0,1.72,.13,.16,.1,dark,0,'light');P('ring',0,.18,1.74,.34,.34,.2,0xffc52e,0,'metal')}
  else{mouth(.04,.62,1.46,.14);teeth(-.04,.26,1.54,1,.19)}
  eyes(-.40,.29,.33,1.46);P('round',0,-.62,1.44,.92,.13,.14,dark);
  if(big||type!=='brute')for(let d of [-1,1]){P('cone',d*(big?.92:.74),big?-.92:-.84,1.0,.36,big?1.0:.62,.36,white,d*(big?.55:.6))}
  if(type==='brute'||type==='breaker'){P('round',1.02,.30,1.2,.15,1.25,.16,0x5b341f);P('round',1.02,-.36,1.25,.62,.44,.4,0x8f9bb0,0,'metal')}
 }else if(kind==='knight'){
  foot(-1);foot(1);for(let d of [-1,1])P('orb',d*.78,.10,.70,.62,.62,.68,body,0,'metal');
  P('round',0,.34,.66,1.24,1.0,.9,side,0,'metal');P('orb',0,-.36,.95,1.26,1.20,1.0,body,0,'metal');P('round',0,-.30,1.38,.98,.30,.14,dark,0,'light');glare(-.30,.24,.20,1.48,0x9ff0ff);P('round',0,-.06,1.40,.13,.52,.16,0xffc52e,0,'metal');
  P('cone',0,-1.10,.85,.34,.80,.4,type==='deflector'?0xffc52e:0xe8405a);
  if(type==='shell')for(let i=0;i<3;i++)P('round',(i-1)*.44,.36,1.24,.36,.62,.14,i<e.armor?0xe4e9e9:0x5b627d,0,'metal');
  else{P('drum',type==='shield'?0:-.52,type==='shield'?-.86:.40,1.55,type==='shield'?1.45:.98,type==='shield'?.52:.98,.2,side,0,'metal');P('gem',type==='shield'?0:-.52,type==='shield'?-.86:.40,1.72,.34,.36,.2,0xffd23f,0,'light')}
 }else if(kind==='shroom'){
  P('orb',0,.40,.55,1.22,1.18,.95,0xfbe9c8);P('orb',0,-.42,.75,2.06,1.26,1.2,body);P('orb',0,-.04,.78,1.94,.40,1.1,side);
  for(const [x,yy,q] of [[-.52,-.50,.38],[.12,-.78,.42],[.60,-.36,.32],[-.10,-.30,.22]])P('orb',x,yy,1.24,q,q*.86,.16,white,0,'light');eyes(.30,.25,.31,1.05);mouth(.60,.24,1.06,.12);
  if(type==='breeder')for(let d of [-1,1]){P('orb',d*.80,.66,.7,.46,.50,.45,0xfbe9c8);P('orb',d*.80,.46,.8,.66,.42,.5,body)}
 }else if(kind==='ghost'){
  P('orb',0,-.18,.67,1.66,1.66,1.1,body);P('round',0,.32,.62,1.62,.86,.9,body);for(let i=-1;i<=1;i++)P('orb',i*.52,.72+Math.sin(t*7+i*2+e.phase)*.08,.60,.58,.62,.7,body);for(let d of [-1,1])P('orb',d*.86,.14,.9,.38,.46,.4,body,d*.6);
  for(let d of [-1,1])P('orb',d*.30,-.24,1.22,.36,blink?.08:.50,.12,dark,0,'light');glare(-.32,.27,.13,1.34,0xffffff);P('orb',0,.20,1.22,.30,.38,.1,dark,0,'light');
  if(type==='parasite')for(let d of [-1,1])P('cone',d*.50,-1.0,.7,.3,.5,.3,side,d*.3);
 }else if(kind==='mage'){
  P('cone',0,.22,.60,1.90,1.80,1.0,side);P('round',0,.84,.70,1.62,.22,.9,0xe0ab45,0,'metal');P('orb',0,-.22,.90,1.10,1.02,.8,dark);glare(-.18,.23,.25,1.36,type==='cryo'?0xa8f0ff:0xffe04a);
  P('orb',0,-.56,.95,1.72,.36,1.0,body);P('cone',.06,-1.08,.95,1.10,1.16,.9,body,.12);P('round',0,-.68,1.24,1.06,.16,.3,0xe0ab45,0,'metal');
  P('round',.90,.20,1.1,.13,1.50,.14,0x7a4a2c);P(type==='generator'?'orb':'gem',.90,-.70,1.15,.46,.52,.4,body,t*2,'light');
 }else if(kind==='imp'){
  for(let d of [-1,1]){P('cone',d*.62,-.80,.8,.34,.76,.34,0xffe2b0,d*.45);P(d>0?'wedgeMirror':'wedge',d*.98,.10,.35,.70,.70,.3,side,d*Math.PI*.5)}foot(-1);foot(1);
  P('orb',0,.06,.75,1.54,1.60,1.15,body);P('orb',0,.46,1.12,.92,.70,.3,0xffc47a);eyes(-.14,.32,.38,1.26);mouth(.26,.60,1.30,.16);teeth(.25,.20,1.38,-1,.14);
  if(type==='explosive'){P('orb',0,.62,1.40,.72,.72,.5,0x2c2536);P('round',.24,.22,1.45,.10,.26,.1,0xc9a26a,.5);P('orb',.32,.06,1.5,.24+wob,.24+wob,.2,0xffe04a,0,'light')}
  else for(let i=-1;i<2;i++)P('cone',i*.26,-.92-(i?0:.18)+wob,.75,.36,.76,.4,i?0xff8a2c:0xffd23f,i*.2,'light');
 }else if(kind==='spider'||kind==='queen'){
  for(let d of [-1,1])for(let i=0;i<4;i++){const a=Math.sin(t*10+i*1.6+d+e.phase)*.10;P('round',d*.78,-.40+i*.32+a,.45,.86,.15,.2,side,d*(-.5+i*.32));P('round',d*1.12,-.36+i*.38+a,.40,.14,.46,.18,side,d*-.25)}
  P('orb',0,.34,.62,1.50,1.32,1.1,body);P('gem',0,.44,1.22,.42,.56,.2,kind==='queen'?0xff4d6d:side,0,'light');P('orb',0,-.42,.90,1.12,.94,.9,body);eyes(-.46,.25,.36,1.36);for(let d of [-1,1]){P('orb',d*.52,-.62,1.2,.18,.18,.16,white,0,'light');P('cone',d*.17,-.04,1.32,.18,.34,.18,white,Math.PI)}
  if(kind==='queen')for(let i=-1;i<2;i++)P('cone',i*.32,-1.02-(i?0:.10),1.0,.28,.58,.3,0xffc52e,i*.18,'metal');
 }else if(kind==='golem'){
  foot(-1);foot(1);for(let d of [-1,1])P('round',d*.88,.20,.7,.48,.76,.6,side,d*.2);P('round',0,.14,.62,1.44,1.28,1.0,side,.04);
  for(const [x,yy,q,a] of [[-.52,-.62,.80,-.4],[0,-.84,1.0,0],[.52,-.60,.78,.4]])P('gem',x,yy,.85,q*.62,q,.6,body,a,'metal');P('round',0,.0,1.12,1.0,.42,.14,dark);glare(.0,.26,.26,1.24,body);mouth(.44,.5,1.14,.1);
 }else if(kind==='mimic'){
  P('round',0,.46,.62,1.84,.92,1.1,0x9a5c30);P('round',0,.04,.72,1.70,.40,.9,dark);P('orb',0,.20,1.18,.56,.50,.3,0xff6b81);P('round',0,-.46,.70,1.88,.84,1.15,0xb56f38,wob);
  for(let d of [-1,1]){P('round',d*.70,.46,1.18,.20,.96,.14,0xffc52e,0,'metal');P('round',d*.70,-.46,1.24,.20,.88,.14,0xffc52e,0,'metal')}for(let i=0;i<5;i++){P('cone',-.64+i*.32,.03,1.32,.24,.26,.14,white,Math.PI,'light');if(i<4)P('cone',-.48+i*.32,.26,1.34,.22,.24,.14,white,0,'light')}eyes(-.46,.30,.38,1.32);
 }else{ // dragon
  const f=Math.sin(t*4)*.12;for(let d of [-1,1]){P(d>0?'wedgeMirror':'wedge',d*1.12,-.34-f,.30,1.25,1.30,.3,side,d*(Math.PI*.5+f));P('cone',d*.46,-1.10,.9,.32,.86,.34,0xfff0d0,d*.4);P('round',d*.52,.90,.6,.60,.34,.7,side);P('cone',d*.92,-.20,.45,.2,.4,.2,0xfff0d0,d*.8)}
  P('orb',0,.34,.62,1.62,1.46,1.1,body);for(let i=0;i<4;i++)P('round',0,.26+i*.20,1.16,.92-i*.10,.15,.14,0xffe9b0);
  P('orb',0,-.46,.98,1.40,1.12,1.0,body);P('orb',0,-.14,1.40,.92,.56,.56,body);for(let d of [-1,1])P('orb',d*.18,-.24,1.70,.12,.12,.1,dark,0,'light');mouth(.04,.66,1.66,.09);teeth(.10,.24,1.72,-1,.15);eyes(-.56,.36,.38,1.46,0xe07a00);for(let i=-1;i<2;i++)P('cone',i*.2,-1.04,.95,.22,.40,.2,side,i*.25);
 }
}
function mixInk(c){return color.set(c).lerp(new T.Color(0xffffff),.45).getHex()}
// The hero stands on the wall facing the invasion.
function hero(x,y,id,t,shot=0,aim=0,extra=0){
 const q=19,lean=Math.max(-.22,Math.min(.22,aim*.005)),kick=shot*22,bob=Math.sin(t*5)*.5,P=(k,dx,dy,z,sx,sy,sz,c,rot=0,style='plastic')=>part(k,x+dx*q,y+dy*q-bob,60+z*q,sx*q,sy*q,sz*q,c,rot+lean,style),rogue=id==='rapid',war=id==='impact';
 const cloak=rogue?0x2f9e58:war?0xd23c3c:0x5b4be0,trim=0xffc52e,skin=0xffd0a0,dark=0x1c1226;
 for(let d of [-1,1])P('orb',d*.62,.50,.7,.44,.44,.5,skin);
 P('cone',0,.42,.4,1.75,1.45,1.0,cloak);P('round',0,.88,.6,1.45,.20,.8,trim,0,'metal');P('orb',0,-.10,.9,1.18,1.04,.9,skin);
 for(let d of [-1,1]){P('orb',d*.24,-.02,1.34,.19,.27,.1,dark,0,'light');P('orb',d*.40,.17,1.28,.20,.12,.08,0xff9a8a,0,'light')}
 if(war){P('orb',0,-.42,.92,1.30,.86,1.0,0xb9c6d8,0,'metal');P('round',0,-.20,1.38,.14,.42,.1,0xb9c6d8,0,'metal');for(let d of [-1,1])P('cone',d*.72,-.72,.9,.32,.66,.3,0xfff0d0,d*.55)}
 else if(rogue){P('orb',0,-.40,.88,1.36,.92,1.0,cloak);P('cone',.10,-.86,.8,.9,.72,.7,cloak,.35);P('cone',.55,-.88,1.2,.18,.72,.12,0xff5a5a,.6)}
 else{P('orb',0,.30,1.2,.72,.62,.3,0xffffff);P('orb',0,-.42,1.0,1.84,.34,1.0,cloak);P('cone',.05,-.90,.95,1.12,1.10,.9,cloak,.14);P('round',0,-.54,1.30,1.08,.16,.3,trim,0,'metal');P('gem',0,-.55,1.5,.24,.26,.1,0x7ff0ff,0,'light')}
 const n=1+extra;for(let i=0;i<n;i++){const off=(i-(n-1)/2)*.62,hx=.92+off*(n>1?.5:0);
  if(war){P('round',hx,.42-kick/q,1.4,.16,1.2,.16,0x7a4a2c);P('round',hx,1.02-kick/q,1.5,.66,.40,.4,0x9fb0c6,0,'metal')}
  else if(rogue){P('ring',hx,.55-kick/q,1.4,.85,1.25,.2,0x9a5c30);P('round',hx,.65-kick/q,1.5,.10,1.0,.1,0xffffff)}
  else{P('round',hx,.38-kick/q,1.4,.13,1.45,.14,0x7a4a2c);P('orb',hx,1.05-kick/q,1.5,.50+shot*2,.50+shot*2,.4,0x7ff0ff,0,'light')}}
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
// Illustrated floor, one per room, painted once on a canvas that tiles vertically.
const TILE=402;
function paintMat(i){
 const c=document.createElement('canvas');c.width=c.height=TILE*2;const g=c.getContext('2d');g.scale(2,2);g.lineCap=g.lineJoin='round';
 const each=f=>{for(const o of [-TILE,0,TILE]){g.save();g.translate(0,o);f();g.restore()}};
 const star=(x,y,q,col,rot=0,n=5,inner=.48)=>{g.beginPath();for(let k=0;k<n*2;k++){const a=rot-Math.PI/2+k*Math.PI/n,d=k%2?q*inner:q;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fillStyle=col;g.fill()};
 const dot=(x,y,q,col)=>{g.beginPath();g.arc(x,y,q,0,7);g.fillStyle=col;g.fill()};
 const box=(x,y,w,h,q,col)=>{g.beginPath();g.roundRect(x,y,w,h,q);g.fillStyle=col;g.fill()};
 const mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
 const lanes=(a,b)=>{for(let k=0;k<6;k++){g.fillStyle=k%2?a:b;g.fillRect(k?6+k*65:0,0,k===5?80:65+(k?0:6),TILE)}};
 const seed=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
 if(i===0){ // forest: trail, tufts, roots and tiny mushrooms
  lanes('#4a9a56','#43904f');
  for(const [w,col] of [[84,'#3a7d45'],[74,'#a88452'],[56,'#b8935e']])each(()=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(130,-10);g.bezierCurveTo(130,110,290,110,290,201);g.bezierCurveTo(290,300,130,300,130,412);g.stroke()});
  each(()=>{
   for(let k=0;k<26;k++){const y=k*15.4,x=210-80*Math.cos(y/402*6.283)+(seed(k)-.5)*46;dot(x,y,2+seed(k+9)*3.5,'#8d6c42')}});
  g.strokeStyle='#74c26a';g.lineWidth=2.8;for(let k=0;k<60;k++){const x=seed(k+1)*390+6,y=seed(k+77)*380+10;if(Math.abs(x-(210-80*Math.cos(y/402*6.283)))<46)continue;g.beginPath();g.moveTo(x-6,y-5);g.lineTo(x,y+4);g.lineTo(x+1,y-9);g.moveTo(x,y+4);g.lineTo(x+7,y-5);g.stroke()}
  const bush=(x,y,k)=>{for(const [a,b,q] of [[-16,4,15],[14,5,16],[0,-7,19]])dot(x+a*k,y+b*k+4,q*k,'#2c6b3a');for(const [a,b,q] of [[-16,4,13],[14,5,14],[0,-7,17]])dot(x+a*k,y+b*k,q*k,'#3b8548');for(const [a,b] of [[-8,-12],[6,-2],[-16,2]])dot(x+a*k,y+b*k,3.5*k,'#5cab5f')};
  each(()=>{bush(36,60,1.1);bush(372,30,1);bush(360,300,1.2);bush(40,225,1);bush(205,200,.75);bush(210,395,.7);
   g.globalAlpha=.6;for(const [x,y] of [[70,130],[340,130],[60,330],[330,385]]){box(x-3,y,6,10,3,'#f3e2c0');g.beginPath();g.arc(x,y+1,9,Math.PI,0);g.fillStyle='#d8544a';g.fill();dot(x-3,y-3,1.6,'#fff');dot(x+3,y-4,1.6,'#fff')}g.globalAlpha=1});
 }else if(i===1){ // crypt: worn slabs, rune circle and bones
  g.fillStyle='#37315a';g.fillRect(0,0,TILE,TILE);
  for(let row=0;row<6;row++)for(let k=-1;k<5;k++){const x=k*100.5+(row%2?50:0),y=row*67,v=seed(row*9+(k+5)%4);box(x+2,y+2,96.5,63,7,mix('#5b5488','#6a6399',v));box(x+5,y+4,90,5,2.5,'#ffffff16');if(v>.6){g.strokeStyle='#3d3764';g.lineWidth=2.4;g.beginPath();g.moveTo(x+30,y+3);g.lineTo(x+42,y+24);g.lineTo(x+34,y+38);g.lineTo(x+50,y+58);g.stroke()}}
  each(()=>{g.strokeStyle='#a98bff70';g.lineWidth=4;g.beginPath();g.arc(201,200,82,0,7);g.stroke();g.lineWidth=2.5;g.beginPath();g.arc(201,200,66,0,7);g.stroke();g.beginPath();for(let k=0;k<9;k++){const a=k*3*Math.PI/4;g.lineTo(201+Math.cos(a)*66,200+Math.sin(a)*66)}g.stroke();for(let k=0;k<8;k++)dot(201+Math.cos(k*.785)*74,200+Math.sin(k*.785)*74,4,'#cbb6ffa0');
   const skull=(x,y,k)=>{g.globalAlpha=.42;dot(x,y,15*k,'#d8cfe6');box(x-8*k,y+7*k,16*k,12*k,3*k,'#d8cfe6');dot(x-5.5*k,y+1*k,4*k,'#37315a');dot(x+5.5*k,y+1*k,4*k,'#37315a');g.globalAlpha=1};skull(52,45,1);skull(352,370,.9);skull(345,60,.75)});
 }else if(i===2){ // volcano: basalt plates over lava
  g.fillStyle='#ff8a2c';g.fillRect(0,0,TILE,TILE);g.fillStyle='#ffd04a';for(let k=0;k<40;k++)g.fillRect(seed(k)*402,seed(k+40)*402,18,5);
  const n=6,pt=(a,b)=>[a*67+(a%n===0?0:(seed((a%n)*13+((b%n+n)%n)*7)-.5)*34),b*67+(seed((a%n)*5+((b%n+n)%n)*17)-.5)*34];
  for(let a=0;a<n;a++)for(let b=-1;b<=n;b++){const q=[pt(a,b),pt(a+1,b),pt(a+1,b+1),pt(a,b+1)],cx=q.reduce((v,p)=>v+p[0],0)/4,cy=q.reduce((v,p)=>v+p[1],0)/4,v=seed(a*3+((b+n)%n)*11);
   for(const [k,col] of [[.96,'#b8401f'],[.91,mix('#5a3036','#6d3d40',v)]]){g.beginPath();for(const p of q)g.lineTo(cx+(p[0]-cx)*k,cy+(p[1]-cy)*k);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=col;g.lineWidth=3;g.stroke()}
   g.strokeStyle='#8a5350';g.lineWidth=2.5;g.beginPath();g.moveTo(cx-14,cy-10);g.lineTo(cx-2,cy-15);g.lineTo(cx+9,cy-11);g.stroke()}
 }else{ // frozen peak: ice sheet, snow drifts and frost runes
  lanes('#5b93c4','#5288b9');
  each(()=>{g.strokeStyle='#a9d6f080';g.lineWidth=2.6;for(let k=0;k<9;k++){let x=seed(k+3)*400,y=seed(k+31)*400;g.beginPath();g.moveTo(x,y);for(let q=0;q<4;q++){x+=(seed(k*5+q)-.5)*70;y+=18+seed(k+q*3)*20;g.lineTo(x,y)}g.stroke()}
   const snow=(x,y,k)=>{for(const [a,b,q] of [[-30,5,20],[0,-3,27],[32,6,19]])dot(x+a*k,y+b*k+5,q*k,'#3f73a4');for(const [a,b,q] of [[-30,5,20],[0,-3,27],[32,6,19]])dot(x+a*k,y+b*k,q*k,'#c6e2f2')};g.globalAlpha=.75;snow(20,90,1.1);snow(388,215,1.2);snow(30,330,1);g.globalAlpha=1;
   const flake=(x,y,q)=>{g.strokeStyle='#dff5ff80';g.lineWidth=q*.12;for(let k=0;k<6;k++){g.save();g.translate(x,y);g.rotate(k*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-q);g.moveTo(-q*.25,-q*.85);g.lineTo(0,-q*.6);g.lineTo(q*.25,-q*.85);g.stroke();g.restore()}};flake(205,110,42);flake(120,235,20);flake(300,330,28);flake(320,40,16)});
 }
 g.globalAlpha=1;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t;
}
const mats=[],planes=[0,1].map(k=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({toneMapped:false,transparent:k===1,depthWrite:k===0}));m.position.z=-41+k;m.renderOrder=k-10;m.frustumCulled=false;scene.add(m);return m});
function playmat(s){
 const h=s.FLOOR-s.DANGER,mid=(s.DANGER+s.FLOOR)/2,rep=h/TILE,off=1-rep-(s.t*15.6/TILE)%1;
 const show=(p,i,a)=>{p.visible=a>0;if(!p.visible)return;const m=mats[i]||(mats[i]=paintMat(i));if(p.material.map!==m){p.material.map=m;p.material.needsUpdate=true}p.material.opacity=a;p.scale.set(402,h,1);p.position.x=210;p.position.y=-mid;m.repeat.set(1,rep);m.offset.set(0,off)};
 show(planes[0],s.room.k<1?s.room.prev:s.room.i,1);show(planes[1],s.room.i,s.room.k<1?s.room.k:0);
}
function buildBoard(s){
 const {H,FLOOR,DANGER,gunX,t,shot,caliber,spread}=s,mid=(DANGER+FLOOR)/2;
 const th=s.theme;
 playmat(s);
 for(let x of [18,402])part('box',x,mid,1,2,FLOOR-DANGER,1,th.light,0,'light');
 // milled rails and metal edge details, no gameplay obstruction
 part('round',13,mid,5,9,FLOOR-DANGER,11,th.rim,0,'metal');part('round',407,mid,5,9,FLOOR-DANGER,11,th.rim,0,'metal');
 for(let y=DANGER+24;y<FLOOR-12;y+=76){for(let x of [13,407]){const on=s.calm||(Math.floor(t*2)+Math.round(y/76))%3===0;part('orb',x,y,13,6.5,6.5,5,on?0xffe27a:0xff7a1c,0,'light')}}
 // Castle wall: it sits above the board so pieces leaving through the top slide under it.
 part('round',210,85,40,406,42,12,0x5d5560);
 for(let row=0;row<3;row++)for(let i=0;i<9;i++){const x=29+i*46-(row%2?23:0);if(x>14&&x<406)part('round',x,71+row*14,47,43,12,6,(i+row)%3?0x9c9198:0x877c86)}
 hero(gunX,84,s.starter,t,shot,s.aim,spread);
}
// Slow phones lose resolution first and the ink outline last.
let quality=2,slowFrames=0,lastFrame=0;
function adapt(){const n=performance.now(),d=n-lastFrame;lastFrame=n;if(window.toyQuality!==undefined){quality=window.toyQuality;return}if(d>250)return;slowFrames=d>27?slowFrames+1:Math.max(0,slowFrames-.6);if(slowFrames>75&&quality>0){quality--;slowFrames=0}}
let warnY=0,lastW=0,lastH=0,failed=false;
renderer.domElement.addEventListener('webglcontextlost',()=>{failed=true;renderer.domElement.style.display='none'});
window.toy3D={render(s){
 if(failed)return false;
 try{
  adapt();const w=Math.min(original.width,quality===2?900:600),h=Math.max(1,Math.round(w*original.height/original.width));
  if(w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}
  camera.right=420;camera.bottom=-s.H;camera.updateProjectionMatrix();
  for(let b of batches.values())b.n=0;
  warnY=s.warn;renderer.setClearColor(s.theme.cab,1);buildBoard(s);
  for(let g of s.gems){if(g.gone||g.y<s.DANGER||g.y>s.FLOOR)continue;let r=g.rare?13:g.value>=5?12:g.value>=2?9:7;shadow(g.x,g.y,r*1.2,r);part('gem',g.x,g.y+Math.sin(s.t*3+g.phase)*1.6,6,r,r*1.28,r,g.rare?0xffd477:0x54dbc8,s.t*.9+g.phase,'metal')}
  for(let p of s.pegs)if(!p.broken&&p.y+p.r>s.DANGER&&p.y-p.r<s.FLOOR)peg(p,s.t);
  for(let e of s.enemies)if(!e.dead&&e.y+e.r>s.DANGER&&e.y-e.r<s.FLOOR)robot(e,s.t);
  for(let b of s.balls)if(!b.captured)ball(b);
  for(let b of batches.values()){b.mesh.count=b.n;if(b.outline)b.outline.count=quality>0?b.n:0;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true}
  renderer.render(scene,camera);return true
 }catch(err){console.warn('Toy Attack: 2D fallback',err);failed=true;renderer.domElement.style.display='none';return false}
}};
// Used by tools/bake-atlas.js: draws one figure alone so the 2D fallback and menus match the 3D art.
window.toy3D.bake=(kind,o,px,unitsWide)=>{
 const cam=new T.OrthographicCamera(-unitsWide/2,unitsWide/2,unitsWide/2,-unitsWide/2,.1,1800),shots=[];cam.position.z=700;for(const p of planes)p.visible=false;renderer.setSize(px,px,false);lastW=0;
 for(const c of [0x000000,0xffffff]){for(let b of batches.values())b.n=0;quality=2;warnY=-1e9;if(kind==='enemy')robot(o,.4);else if(kind==='peg')peg(o,0);else hero(0,0,o.id,.4);
  for(const [id,b] of batches){b.mesh.count=id.endsWith('shadow')?0:b.n;if(b.outline)b.outline.count=b.n;b.mesh.instanceMatrix.needsUpdate=true;if(b.mesh.instanceColor)b.mesh.instanceColor.needsUpdate=true}
  renderer.setClearColor(c,1);renderer.render(scene,cam);const k=document.createElement('canvas');k.width=k.height=px;const g=k.getContext('2d');g.drawImage(renderer.domElement,0,0);shots.push(g.getImageData(0,0,px,px))}
 const [a,b]=shots;for(let i=0;i<a.data.length;i+=4){const al=255-Math.max(0,b.data[i]-a.data[i],b.data[i+1]-a.data[i+1],b.data[i+2]-a.data[i+2]);for(let j=0;j<3;j++)a.data[i+j]=al?Math.min(255,a.data[i+j]*255/al):0;a.data[i+3]=al}return a};
window.toy3DVersion=T.REVISION;window.toy3DInfo=()=>({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,quality});

}
