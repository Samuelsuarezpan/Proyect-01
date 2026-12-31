/* Efectos dibujados píxel a píxel con los cuatro tonos: explosiones, rayos, hielo, muertes, gemas y ambiente.
   Solo pintan: no tocan la partida ni gastan números al azar, así que las simulaciones salen iguales. */
const Fx=(()=>{
 const TAU=Math.PI*2,hash=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
 const T=Pocket.tones,scale=()=>canvas.width/W;
 const map=(key,w,h,f,x,y,p)=>Pocket.bitmap(ctx,key,()=>Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>f(i+.5-w/2,j+.5-h/2)).join('')),x,y,scale(),p);
 const box=(X,Y,w,h,c)=>{const n=scale();ctx.fillStyle=T[c]||c;ctx.fillRect(X/n,Y/n,w/n,h/n)};
 const at=v=>Math.round(v*scale());
 // Explosión: bola de luz, nube de ocho bultos que se abre por dentro y bocanadas que se apagan.
 const BLAST=8;
 function blast(x,y,r,k){const R=Math.max(8,Math.min(40,Math.round(r*scale()/4)*4)),f=Math.min(BLAST-1,Math.floor(k*BLAST)),s=R*2+6;
  const grow=[.45,.74,.88,.93,.96,.98,.99,1][f],lobe=[0,.34,.36,.35,.24,.19,.13,.07][f]*R,D=grow*R-lobe,open=f>3;
  map('blast:'+R+':'+f,s,s,(a,b)=>{const d=Math.hypot(a,b);if(!f)return d>grow*R?'.':d>grow*R-1.6?0:3;
   let q=1e9,mx=0,my=0;for(let i=0;i<8;i++){const w=i*TAU/8+.2,X=Math.cos(w)*D,Y=Math.sin(w)*D,v=Math.hypot(a-X,b-Y)-lobe*(i%2?.8:1.05);if(v<q){q=v;mx=a-X;my=b-Y}}
   if(!open)q=Math.min(q,d-D);if(q>0)return '.';if(q>-1.4)return 0;
   if(open)return mx+my>lobe*.3?2:3;return d<D*[0,.8,.55,0][f]?3:mx+my>lobe*.45&&d>D*1.05?1:f<3||d>D*.9?2:3},x,y)}
 // Onda: un aro de píxel que se abre y se afina. Hielo y veneno llevan además sus propias piezas.
 function ring(o,k){const R=o.r*(1-(1-k)*(1-k)),n=scale();if(R*n<3||k>.78)return;ctx.lineWidth=Math.max(1,Math.round(3.2*(1-k*.8)))/n;ctx.strokeStyle=GameplayColor.C.ink;ctx.lineWidth+=1.5/n;ctx.beginPath();ctx.arc(o.x,o.y,R,0,TAU);ctx.stroke();ctx.lineWidth=Math.max(1,Math.round(2*(1-k*.7)))/n;ctx.strokeStyle=FIRE.has(o.c)?GameplayColor.P.fire[2]:ICE.has(o.c)?GameplayColor.P.frost[2]:TOXIC.has(o.c)?GameplayColor.P.venom[2]:GameplayColor.C.gold;ctx.stroke()}
 // Pavesas que suben de cada explosión.
 function embers(o,k){for(let i=0;i<6;i++){const v=hash(i+o.x),a=i*TAU/6+v,r=o.r*(.5+.7*k),z=k<.5?3:2;if(k<.9)box(at(o.x+Math.cos(a)*r),at(o.y+Math.sin(a)*r*.8-k*k*26*(.5+v)),z,z,k<.4?'#ffe08e':i%2?'#ff9860':'#e8842f')}}
 const SHARD=['..0..','.030.','03320','03320','.020.','..0..'];
 const FIRE=new Set(['#ffba87','#ff9b67','#ffb35c','#ffb07b']),ICE=new Set(['#b3edff','#c3e9ff','#c1efff']),TOXIC=new Set(['#b8e889']);
 function rings_(){let big=0;for(const o of rings){const k=1-o.t/o.max;if(o.soft)continue;
   if(calmMotion||!FIRE.has(o.c)||++big>5)ring(o,k);else{glow(o.x,o.y,o.r*1.6,'fire',1.2*(1-k));blast(o.x,o.y,o.r*.85,k);embers(o,k)}
   if(calmMotion)continue;if(ICE.has(o.c)&&o.r<200)for(let i=0;i<6;i++){const a=i*TAU/6+.5,q=o.r*(.25+.7*k);if(k<.85)Pocket.bitmap(ctx,'fx:shard',()=>SHARD,o.x+Math.cos(a)*q,o.y+Math.sin(a)*q,scale())}
   if(TOXIC.has(o.c))for(let i=0;i<5;i++)bubble(o.x+(hash(i+o.x)-.5)*o.r*1.3,o.y+(hash(i+o.y)-.5)*o.r-k*18,3-Math.floor(k*3))}}
 function bubble(x,y,s){if(s<1)return;const w=s*2+1;Pocket.bitmap(ctx,'bub:'+s,()=>Array.from({length:w},(_,j)=>Array.from({length:w},(_,i)=>{const d=Math.hypot(i+.5-w/2,j+.5-w/2);return d>s+.4?'.':d>s-.8?0:3}).join('')),x,y,scale(),GameplayColor.P.venom)}
 // Rayo: quebrado, cambia de forma tres veces y va fino por dentro, oscuro por fuera.
 function bolts(){for(const a of arcs.slice(-8)){const n=scale(),x=at(a.x),y=at(a.y),X=at(a.x2),Y=at(a.y2),L=Math.hypot(X-x,Y-y)||1,parts=Math.max(2,Math.round(L/9)),seed=x*3+Y*7+(calmMotion?0:Math.floor(a.t*18)*31),pts=[];
   for(let i=0;i<=parts;i++){const k=i/parts,o=i&&i<parts?(hash(seed+i)-.5)*13:0;pts.push([x+(X-x)*k-(Y-y)/L*o,y+(Y-y)*k+(X-x)/L*o])}
   for(const [w,c] of [[3,0],[1,3]])for(let i=0;i<parts;i++){const [p,q]=pts[i],[u,v]=pts[i+1],m=Math.max(1,Math.ceil(Math.max(Math.abs(u-p),Math.abs(v-q))));for(let j=0;j<=m;j++){ctx.fillStyle=c===0?GameplayColor.C.ink:GameplayColor.P.electric[3];ctx.fillRect((Math.round(p+(u-p)*j/m)-(w>>1))/n,(Math.round(q+(v-q)*j/m)-(w>>1))/n,w/n,w/n)}}
   for(const [u,v] of [[x,y],[X,Y]])map('node',7,7,(a,b)=>{const d=Math.abs(a)+Math.abs(b);return d>4?'.':d>2.6?0:3},u/n,v/n)}}
 // Hielo: cristal de tres picos con brillos en diagonal. El enemigo se ve dentro.
 function ice(e){const s=Math.round(e.r*scale()*1.12),w=s*2+1,h=Math.round(s*2.3),Y=h/2,X=w/2,top=a=>{const u=a/X;return -Y+(u<-.35?Math.abs(u+.62)*s*.75+s*.3:u<.4?Math.abs(u-.02)*s*.8:Math.abs(u-.68)*s*.75+s*.42)};
  map('ice:'+s,w,h,(a,b)=>{const t=b-top(a),side=X-Math.abs(a)-Math.max(0,b-Y+4)*.8,low=Y-b,q=Math.min(t,side,low);if(q<0)return '.';if(q<1.2)return 0;if(t<3.4&&b<-s*.55)return 3;const d=a+b*.8;return Math.abs(d+s*.75)<1.3&&a<-s*.1||Math.abs(d-s*.95)<.8&&a>s*.35?3:'.'},e.x,e.y-e.r*.22)}
 function venom(e){if(calmMotion){bubble(e.x+e.r*.7,e.y-e.r,2);return}for(let i=0;i<2;i++){const k=(time*.9+i*.5+hash(Math.floor(e.phase*9)))%1;bubble(e.x+(i?-.55:.6)*e.r,e.y-e.r*.3-k*20,k<.2?1:k<.75?2:1)}}
 // Muertes por naturaleza: baba, huesos, ceniza, nieve o humo. Pocas piezas y caída limpia.
 const slime=new Set(['bud','mini','splitter','fused','fuser']),bone=new Set(['cog','linked','pusher','mummy']),ash=new Set(['ember','explosive','lizard','fused']),snow=new Set(['snowman','cryo','penguin']),rock=new Set(['crystalline','carrier','shard','turtle','shield','shell','deflector','protector']);
 const BITS={slime:[['.000.','02330','02220','01220','.000.'],['.00.','0320','0220','.00.']],bone:[['.0...0.','0300030','0333330','0300030','.0...0.'],['.0000.','033330','030030','033330','.0000.']],snow:[['.000.','03330','03330','03320','.000.'],['.00.','0330','0330','.00.']],rock:[['.000.','02210','02110','.0110','..00.'],['000.','0210','0110','.00.']]};
 function puff(x,y,s,c,p){if(s<2)return;map('puff:'+s+c,s*2+1,s*2+1,(a,b)=>{const d=Math.hypot(a,b);return d>s+.3?'.':d>s-1?0:a+b>s*.7?1:a+b<-s*.5?3:2},x,y,p)}
 function death(d,art){const age=time-d.born,q=age/d.ttl,n=scale(),k=slime.has(d.type)?'slime':bone.has(d.type)?'bone':snow.has(d.type)?'snow':rock.has(d.type)?'rock':ash.has(d.type)?'ash':'smoke',s0=d.x*3.1+d.r,P=Hue.of(d.key);
  if(calmMotion)return;scatter(d,age,P);
  if(d.boss){for(let i=0;i<4;i++){const t=(age-i*.17)/.5;if(t>=0&&t<1)blast(d.x+[0,-26,28,0][i],d.y+[-18,10,6,-4][i],i===3?62:40,t)}return}
  if(q<.2){const f=Pocket.feet(art,d.key,d.y,d.r,n);Pocket.sprite(ctx,art,d.key,art.cast.loop+art.cast.hit,d.x,f,n);return}
  const g=(q-.2)/.8,feet=d.y+d.r*.8;
  if(BITS[k]){if(k==='slime'){const a=Math.round(d.r*n*(1+.35*g)),b=Math.max(1,Math.round(a*.34*(1-g)));map('pud:'+a+':'+b,a*2+1,b*2+1,(x,y)=>{const v=(x/a)**2+(y/b)**2;return v>1.1?'.':v>.72?0:2},d.x,feet,P)}
   for(let i=0;i<5;i++){const v=hash(s0+i),a=(i-2)*.42,t=g*.42,x=d.x+Math.sin(a)*(70+50*v)*t*1.7,y=Math.min(feet+3,d.y-(150+60*v)*t+620*t*t);if(g<.82||i%2)Pocket.bitmap(ctx,'bit:'+k+(i%2),()=>BITS[k][i%2],x,y,n,P)}}
  else if(k==='ash'){for(let i=0;i<3;i++){const h=Math.max(0,(1-g)*(i===1?1.5:1));flame(d.x+(i-1)*d.r*.55,feet,Math.round(d.r*n*h))}for(let i=0;i<4;i++){const z=g<.6?2:1;box(at(d.x+(hash(s0+i)-.5)*d.r*2+Math.sin(g*6+i)*3),at(d.y-g*34-hash(s0+i*3)*10),z,z,i%2?'#e8842f':'#ffe08e')}}
  else for(let i=0;i<3;i++){const a=i*TAU/3-1.57+(1-g)*.4,m=d.r*(.25+.55*g);puff(d.x+Math.cos(a)*m,d.y+Math.sin(a)*m*.8-g*12,Math.round(d.r*n*[.62,.5,.45][i]*(1-g*g)),3,P)}}
 function flame(x,y,h){if(h<4)return;const w=Math.max(5,Math.round(h*.62)|1);map('fl:'+h,w,h,(a,b)=>{const t=(b+h/2)/h,z=w/2*Math.sin(Math.min(1,t*1.15)*Math.PI*.62)*(t>.85?.9:1),d=z-Math.abs(a+Math.sin(t*5)*1.1*(1-t));return d<0?'.':d<1.1?0:t>.5&&d>2?3:2},x,y-h/2/scale())}
 // Cicatriz de los meteoritos, polvo de los pasos pesados y gemas que vuelan al marcador.
 let scars=[],flying=[];
 function scar(x,y){scars.push({x,y,t:time});if(scars.length>9)scars.shift()}
 const GEM=['..00000..','.0333220.','033322220','000000000','.0322210.','..02210..','...010...','....0....'],RICH=['...00000...','..0333220..','.033322220.','03332222210','00000000000','.032222210.','..0322210..','...02210...','....010....','.....0.....'],
  // Moneda: gira en cuatro anchos.
  COIN=[['..00000..','.0333330.','033000330','030333030','030333020','033000220','.0332220.','..00000..'],['.00000.','0333330','0330020','0330020','0330020','0330020','0332220','.00000.'],['.000.','03330','03020','03020','03020','03020','03220','.000.'],['.00.','0330','0320','0320','0320','0320','0320','.00.']];
 const coin=(x,y,t)=>{const i=calmMotion?0:[0,0,1,2,3,2,1][Math.floor(t*9)%7];Pocket.bitmap(ctx,'fx:coin'+i,()=>COIN[i],x,y,scale())};
 function gem(g){const n=scale(),big=g.xp&&g.value>=2,huge=g.xp&&g.value>=5,pop=calmMotion||g.fly?0:Math.max(0,1-g.age/.3),y=g.y-Math.sin(pop*Math.PI)*12+(calmMotion||g.fly?0:Math.round(Math.sin(time*3+g.phase)*1.4));
  if(g.fly){for(let i=1;i<3;i++){const k=i*.014*(g.v||0),dx=gunX-g.x,dy=DANGER-14-g.y,d=Math.hypot(dx,dy)||1;box(at(g.x-dx/d*k),at(g.y-dy/d*k),3-i,3-i,i>1?1:0)}}else Pocket.shade(ctx,g.x,g.y+9,big?8:6,n);
  if(!g.xp){coin(g.x,y,time+g.phase);return}
  if(huge)map('halo',19,19,(a,b)=>{const d=Math.abs(a)+Math.abs(b);return d>8.6&&d<10?1:'.'},g.x,y);Pocket.bitmap(ctx,big?'fx:rich':'fx:gem',()=>big?RICH:GEM,g.x,y,n);if(!g.fly)shine(g)}
 // Objetos del suelo: su icono sobre un disco que late; avisan antes de irse.
 function item(g){if(g.age>19&&!calmMotion&&Math.sin(time*14)<-.2)return;const n=scale(),y=g.y+(calmMotion?0:Math.round(Math.sin(time*3+g.phase)*2)),r=calmMotion?0:Math.floor(time*3)%2;Pocket.shade(ctx,g.x,g.y+18,13,n);map('disc'+r,29,29,(a,b)=>{const d=Math.hypot(a,b);return d>14.2-r?'.':d>12.6-r?0:3},g.x,y);Pocket.mini(ctx,window.cartoonArt,'i:'+Loot.items[g.rare],g.x,y,n,20/n)}
 function collect(x,y){if(flying.length<10&&!calmMotion)flying.push({x,y,t:time})}
 function flights(){flying=flying.filter(g=>time>=g.t&&time-g.t<.5);for(const g of flying){const k=(time-g.t)/.5,q=k*k*(3-2*k);coin(g.x+(api.goal[0]-g.x)*q+Math.sin(k*Math.PI)*(g.x<210?26:-26),g.y+(api.goal[1]-g.y)*q,time*2)}}
 function shine(g){if(calmMotion)return;const k=(time*.55+hash(Math.floor(g.x)))%1;if(k<.12)map('spark'+(k<.04||k>.08?1:2),7,7,k<.04||k>.08?(a,b)=>Math.abs(a)+Math.abs(b)<1.6?0:'.':(a,b)=>(Math.abs(a)<.6&&Math.abs(b)<3.6||Math.abs(b)<.6&&Math.abs(a)<3.6)?0:'.',g.x+6,g.y-7)}
 function under(){scars=scars.filter(s=>time>=s.t&&time-s.t<1.8);for(const s of scars){const k=(time-s.t)/1.8,a=Math.round(20*(1-k*.35)),b=Math.round(8*(1-k*.5));map('scar:'+a+':'+b,a*2+1,b*2+1,(x,y)=>{const v=(x/a)**2+(y/b)**2;return v>1?'.':v>.62?(Math.floor(x+y)%3?2:'.'):k<.45?1:2},s.x,s.y+8)}
  if(calmMotion)return;for(const e of enemies){if(e.dead||e.grave>0||e.frozen>0||e.y-e.r>FLOOR)continue;const k=Troops.landed(e);if(k<0)continue;const z=k<.5?2:1;for(const s of [-1,1]){const x=at(e.x+s*(e.r*.8+k*9)),y=at(e.y+e.r*.85-k*3);box(x-1,y-1,z+1,z,DUST[roomIndex()])}}lamps_()}
 const DUST=['#7f9a62','#8a82bd','#c07a54','#dcebf5'];
 /* Luz: discos escalonados que se suman a lo que hay debajo. Los llevan el fuego, las runas encendidas y las explosiones. */
 const halos=new Map(),GLOW={fire:'#ff8a3c',gold:'#ffc85a',ice:'#7fd0ff',venom:'#9be05a',electric:'#ffe86a',magic:'#c98af0'};
 function glow(x,y,r,kind,k=1){const n=scale(),R=Math.max(4,Math.round(r*n/4)*4),id=R+kind;let c=halos.get(id);if(!c){c=document.createElement('canvas');c.width=c.height=R*2;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=GLOW[kind];for(const q of [1,.76,.52,.3]){g.globalAlpha=.10;for(let y=-R;y<R;y+=2){const h=Math.floor(Math.sqrt(Math.max(0,(R*q)**2-(y+1)**2))/2)*2;if(h)g.fillRect(R-h,R+y,h*2,2)}}if(halos.size>90)halos.clear();halos.set(id,c)}
  const a=ctx.globalAlpha,o=ctx.globalCompositeOperation;ctx.globalAlpha=Math.max(0,Math.min(1,k));ctx.globalCompositeOperation='lighter';ctx.drawImage(c,Math.round(x*n-R)/n,Math.round(y*n-R)/n,R*2/n,R*2/n);ctx.globalAlpha=a;ctx.globalCompositeOperation=o}
 const HOT=new Set(['ember','explosive','lizard']);
 function lamps_(){let m=14;for(const p of pegs)if(p.lamp&&p.fixed&&!p.broken&&p.y>DANGER&&p.y<FLOOR&&m-->0)glow(p.x,p.y,p.r*2.6,'gold',.75+.25*Math.sin(time*3+p.x));
  for(const e of enemies)if(HOT.has(e.type)&&!e.dead&&!(e.grave>0)&&e.y<FLOOR&&m-->0)glow(e.x,e.y+e.r*.4,e.r*2,'fire',.7+.3*Math.sin(time*7+e.phase*5));
  for(const b of balls)if(!b.captured&&!b.child&&m>0){const k=b.explosive?'fire':b.frost?'ice':b.venom?'venom':b.electric?'electric':'';if(k){m--;glow(b.x,b.y,b.r*3,k)}}
  for(const q of meteors)glow(q.x,q.y+6,64,'fire',1-q.t/q.max)}
 // Un cuadrado con borde oscuro, para que la chispa se vea sobre cualquier suelo.
 const dot=(x,y,z,c)=>{const X=at(x)-(z>>1),Y=at(y)-(z>>1);if(z>2)box(X-1,Y-1,z+2,z+2,0);box(X,Y,z,z,c)};
 // Trocitos del color de la criatura, que saltan y caen. Los jefes sueltan además confeti dorado.
 function scatter(d,age,P){const m=d.boss?18:6,L=d.boss?1:.5,k=age/L;if(k>=1)return;if(d.boss)glow(d.x,d.y,110,'gold',1-k);const s=d.x*1.7+d.y;for(let i=0;i<m;i++){const a=i*TAU/m+hash(s+i)*.8,v=(d.boss?150:75)*(.6+hash(s+i*3)*.8),x=d.x+Math.cos(a)*v*age,y=d.y+Math.sin(a)*v*age-(d.boss?90:55)*age+260*age*age,z=Math.round((d.boss?6:4)*(1-k*k));if(z>1&&x>LEFT&&x<RIGHT&&y<FLOOR)dot(x,y,z,d.boss&&i%3===0?'#f8b840':P[i%2?3:2])}}
 // Por encima de todo: chispazo al dar a un enemigo, destello del pivote tocado y fogonazo al disparar.
 function over(){if(calmMotion)return;let m=10;
  for(const e of enemies){if(e.dead||m<=0||!(e.popAt>=0))continue;const k=(time-e.popAt)/.2;if(k<0||k>=1)continue;m--;const P=Hue.of(enemyKey(e)),s=Math.floor(e.popAt*60),R=e.r*(.7+.75*k);for(let i=0;i<5;i++){const a=i*TAU/5+hash(s)*TAU;dot(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R*.85,Math.round(4*(1-k))+1,i%2?P[3]:'#fff2cf')}}
  m=10;for(const p of pegs){if(!(p.pulse>.05)||p.broken||!p.fixed||m--<=0)continue;const k=1-Math.min(1,p.pulse),c=GameplayColor.pegIn(p,Pocket.place),n=scale(),r0=p.r+3+k*13,L=Math.round(5*(1-k))+1;
   for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16;for(let j=0;j<L;j++)box(at(p.x+Math.cos(a)*(r0+j*1.4)),at(p.y+Math.sin(a)*(r0+j*1.4)),2,2,j<L/2?c[3]:c[2])}}
  if(shot>.03&&state==='play'){const z=shot>.09?4:shot>.06?3:2,y=DANGER+11;for(const [a,b] of [[0,0],[-z*1.6,0],[z*1.6,0],[0,z*1.8]])dot(gunX+a,y+b,a||b?z-1:z+2,a||b?'#f8b840':'#fff2cf')}}
 // Ambiente de cada mundo: ocho motas en el tono del suelo, para dar vida sin estorbar.
 const LEAF=['..11','.121','121.','11..'],LEAF2=['11..','121.','.121','..11'];
 function ambient(){if(calmMotion||state==='menu')return;const w=roomIndex(),hgt=FLOOR-DANGER,n=scale();for(let i=0;i<9;i++){const a=hash(i+3),b=hash(i*5+1),c=hash(i*9+7);
   if(w===0){const v=(time*(16+a*12)/hgt+b)%1,x=((c*402+time*(6+Worlds.wind*.25)*(.6+a)+Math.sin(time*1.3+i)*14)%402+402)%402+9;Pocket.bitmap(ctx,'leaf'+(Math.floor(time*2+i)%2),()=>Math.floor(time*2+i)%2?LEAF2:LEAF,x,DANGER+v*hgt,n,i%3?['#211d36','#4b8850','#c4e66a','#c4e66a']:['#211d36','#b4582f','#f8b840','#f8b840'])}
   else if(w===1){const x=c*402+9+Math.sin(time*.5+i)*18,y=DANGER+((b-time*(.012+a*.01))%1+1)%1*hgt;if(Math.sin(time*1.2+i*2)>-.2)box(at(x),at(y),a>.5?3:2,a>.5?3:2,a>.6?'#d8a9dc':'#7ea0db')}
   else if(w===2){if(i>5)continue;const k=(time*(.09+a*.06)+b)%1,x=c*402+9+Math.sin(time*1.6+i*2)*10;Pocket.bitmap(ctx,'brasa'+(k<.5?1:2),()=>k<.5?['..1..','.131.','13331','.131.','..1..']:['.1.','131','.1.'],x,FLOOR-k*hgt,n)}
   else{const k=(time*(.05+a*.05)+b)%1,x=c*402+9+Math.sin(time*.9+i*1.7)*20,z=a>.55?3:2;box(at(x),at(DANGER+k*hgt),z,z,'#e3f1ff');if(z===3){box(at(x)+1,at(DANGER+k*hgt)-1,1,5,'#e3f1ff');box(at(x)-1,at(DANGER+k*hgt)+1,5,1,'#e3f1ff')}}}}
 // Restos: cuadros enteros que se encogen, sin giros.
 function bits(){for(const f of fx){const z=Math.round(Math.min(4,f.r)*Math.min(1,f.l/f.max*1.6)*.9);if(z>0&&f.s!==3){const q=f.l/f.max,c=Hue.spark(f.color);if(z>2)box(at(f.x)-(z>>1)-1,at(f.y)-(z>>1)-1,z+2,z+2,0);box(at(f.x)-(z>>1),at(f.y)-(z>>1),z,z,c[q>.7?0:q>.3?1:2])}}}
 const api={goal:[114,44],over,glow,gem,item,rings:rings_,bolts,ice,venom,death,scar,collect,flights,under,ambient,bits,blast,reset(){scars=[];flying=[]}};return api;
})();
