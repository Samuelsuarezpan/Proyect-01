/* Reparto de piezas: en cada campo se elige una formación de runas (algunas se mueven) y se rellenan los huecos con
   piezas especiales por lotes. Nada se pisa ni toca un muro en ningún momento de su recorrido, y se evitan las
   formaciones de las últimas partidas ('toy-attack-fields-v1').
   Posición de una pieza: x en unidades del tablero e y de 0 a 1 dentro de su franja (ver Board.y). */
const Layout=(()=>{
 const KEY='toy-attack-fields-v1',C=210;
 let memo={forms:[],start:''};try{const m=JSON.parse(localStorage.getItem(KEY)||'{}');memo={forms:Array.isArray(m.forms)?m.forms:[],start:m.start||''}}catch{}
 let mine=null;const guest=v=>{if(v){mine||=memo;memo={forms:[],start:''}}else if(mine){memo=mine;mine=null}};
 const save=()=>{if(!mine)try{localStorage.setItem(KEY,JSON.stringify(memo))}catch{}};
 const pick=a=>a[Math.floor(Math.random()*a.length)],mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const both=(x,y)=>[[C-x,y],[C+x,y]],ring=(cx,cy,r,n,w)=>Array.from({length:n},(_,i)=>[cx,cy,{r,w,a:i*2*Math.PI/n}]);
 // n: runas; s: huecos para piezas especiales. Un tercer dato es el movimiento: vuelta {r,w,a} o vaivén {dx,w}.
 const open={
  rombo:()=>({n:[[C,0],...both(65,.25),...both(130,.5),...both(65,.75),[C,1]],s:[[C,.5],...both(150,.08),...both(150,.95)]}),
  zigzag:()=>({n:[...both(130,.05),...both(65,.27),[C,.05],...both(65,.85)],s:[[C,.52],...both(135,.55),[C,1],...both(150,.98)]}),
  uve:()=>({n:[...both(130,0),...both(88,.25),...both(46,.5),[C,.76]],s:[[C,.14],...both(140,.55),...both(80,.95)]}),
  arco:()=>({n:[[C,.05],...both(62,.13),...both(110,.35),...both(130,.65)],s:[[C,.5],...both(65,.85),[C,1],...both(155,.05)]}),
  columnas:()=>({n:[...both(65,.05),...both(65,.42),...both(65,.8)],s:[[C,.22],[C,.62],...both(142,.24),...both(142,.62),[C,1]]}),
  escalera:()=>({n:[0,1,2,3,4,5].map(i=>[80+i*52,i*.2]),s:[[285,.08],[345,.4],[75,.6],[135,.95],[210,.82]]}),
  cruz:()=>({n:[[C,0],[C,.98],...both(65,.49),...both(130,.49)],s:[[C,.49],...both(100,.1),...both(100,.9)]}),
  trios:()=>({n:[...[[95,.12],[325,.12],[C,.7]].flatMap(([x,y])=>[[x,y],[x-26,y+.2],[x+26,y+.2]])],s:[[C,.2],...both(130,.68),...both(80,1)]}),
  estrellas:()=>{const p=[];for(let k=0;k<400&&p.length<13;k++){const q=[70+Math.random()*280,Math.random()];if(p.every(o=>Math.hypot(o[0]-q[0],(o[1]-q[1])*330)>62))p.push(q)}return {n:p.slice(0,7),s:p.slice(7)}},
  noria:()=>({move:1,n:ring(C,.45,82,6,pick([-.4,.4])),s:[[C,.45],...both(150,.1),...both(150,.75),[C,1]]}),
  gemelas:()=>({move:1,n:[...ring(112,.4,44,4,.5),...ring(308,.4,44,4,-.5)],s:[[C,.08],[C,.5],[C,.95],...both(110,.98)]}),
  vaiven:()=>({move:1,n:[...[-1,1].map(s=>[C+s*85,.04,{dx:42,w:.8}]),...[-1,0,1].map(s=>[C+s*88,.48,{dx:-38,w:.8}]),...[-1,1].map(s=>[C+s*85,.92,{dx:42,w:.8}])],s:[[C,.25],...both(130,.26),[C,.72],...both(130,.7)]})};
 // Por cada lado de un campo partido: centro en 0 y ancho de media calle en h.
 const half={
  pares:()=>({n:[[-1,0],[1,0],[-1,.42],[1,.42]],s:[[0,.21],[0,.64],[0,.95]]}),
  punta:()=>({n:[[0,0],[-1,.22],[1,.22],[0,.7]],s:[[0,.45],[0,.95]]}),
  salto:()=>({n:[[-1,.02],[1,.24],[-1,.46],[1,.68]],s:[[0,.95]]}),
  copa:()=>({n:[[-1,.25],[1,.25],[0,.52]],s:[[0,.02],[0,.76],[0,1]]}),
  rueda:()=>({move:1,n:ring(0,.3,34,4,.6),s:[[0,.68],[0,.95]]}),
  peine:()=>({move:1,n:[[0,.05,{dx:26,w:1}],[0,.4,{dx:-26,w:1}],[0,.75,{dx:26,w:1}]],s:[[0,.22],[0,.58],[0,.97]]})};
 const third={
  hilo:()=>({n:[[0,0],[0,.45],[0,.9]],s:[[0,.22],[0,.68]]}),
  cierre:()=>({n:[[0,.25],[0,.7]],s:[[0,.02],[0,.47],[0,.95]]}),
  par:()=>({n:[[-1,.04],[1,.04],[0,.5]],s:[[0,.27],[0,.78]]}),
  vela:()=>({move:1,n:[[0,.1,{dx:20,w:1.1}],[0,.6,{dx:-20,w:1.1}]],s:[[0,.35],[0,.88]]})};
 // Lotes: qué piezas especiales van juntas. Las dianas necesitan tres y los portales, dos.
 const lots=['b','bb','mm','cc','ddd','ddd','ss','xx','ii','kk','ff','vv','ee','ll','rr','aa','tt','pp','u','g','o','oo','h'];
 const big={b:23,t:26,s:24,d:21,u:24,o:16,x:14,i:14,k:14,f:14},radius=k=>k==='n'?9:big[k]||13,sided=new Set(['k','t','f']);
 const at=(p,t)=>{const m=p.m,H=band();let x=p.x,y=p.y*H;if(m)if(m.r){const a=m.a+t*m.w;x+=Math.cos(a)*m.r;y+=Math.sin(a)*m.r}else x+=m.dx*Math.sin(t*m.w);return [x,y]};
 const band=()=>(FLOOR-DANGER)*.54;
 const times=Array.from({length:60},(_,i)=>i*.25);
 // Distancia libre para que siempre quepa una bola entre dos piezas o entre pieza y muro: depende del tamaño de la bola
 // del héroe. En el reto de hoy es fija, para que el tablero sea el mismo con todos.
 let gap=16;const measure=()=>{gap=Daily.on?20:clamp(Math.ceil(Style.size()*2)+3,16,30)};
 function fits(p,done,walls){const r=radius(p.k),H=FLOOR-DANGER;
  for(let i=0;i<times.length;i++){if(i&&!p.m&&!walls.live&&!done.some(q=>q.m))break;const t=times[i],[x,y]=at(p,t);if(x<LEFT+r+gap||x>RIGHT-r-gap||y<-12)return false;
   for(const q of done){if(i&&!p.m&&!q.m)continue;const [u,v]=at(q,t);if(Math.hypot(x-u,y-v)<r+radius(q.k)+gap)return false}
   for(const w of walls[i]){const Y=y+48,ax=w.x2-w.x,ay=(w.y2-w.y)*H,k=clamp(((x-w.x)*ax+(Y-w.y*H)*ay)/(ax*ax+ay*ay||1),0,1);if(Math.hypot(x-w.x-ax*k,Y-w.y*H-ay*k)<r+w.r+gap)return false}}
  return true}
 // Si no cabe donde toca, prueba un poco al lado.
 function put(p,done,walls){for(const [dx,dy] of p.m?[[0,0]]:[[0,0],[-18,0],[18,0],[0,-.07],[0,.07],[-34,0],[34,0],[0,.13]]){const q={...p,x:p.x+dx,y:Math.max(0,Math.min(1,p.y+dy))};if(fits(q,done,walls)){done.push(q);return q}}return null}
 function spread(shape){const z=shape.zones;if(!z)return null;const set=z.length>2?third:half,w=z.length>2?22:30,still=Learn.points<2,ids=Object.keys(set),a=pick(ids),same=Math.random()<.4;
  const out={n:[],s:[]},used=[];z.forEach((q,i)=>{let id=same&&z.length<3?a:pick(ids.filter(o=>!used.includes(o)));let f=set[id]();if(still&&f.move)f=set[ids[0]]();used.push(id);const c=(q[0]+q[1])/2,m=Math.random()<.5?-1:1;for(const k of ['n','s'])for(const [x,y,g] of f[k])out[k].push([c+(g?x:x*w*m),y,g])});out.name=used.join('+');return out}
 function forms(shape){if(shape.zones)return Array.from({length:6},()=>()=>spread(shape));
  const ids=mix(Object.keys(open)).filter(k=>!(Learn.points<1&&k!=='rombo'&&k!=='columnas'&&k!=='uve'));ids.sort((a,b)=>memo.forms.lastIndexOf(a)-memo.forms.lastIndexOf(b));return ids.map(k=>()=>{const f=open[k](),m=Math.random()<.5;if(m)for(const g of ['n','s'])for(const q of f[g])q[0]=2*C-q[0];return {...f,name:k}})}
 function build(f,walls,hasWalls){const done=[];for(const [x,y,m] of f.n)put({k:'n',x,y,m},done,walls);const runes=done.length;
  // Los huecos se agrupan por parejas simétricas para que los lotes de dos queden equilibrados.
  let left=f.s.map(([x,y])=>({x,y}));const bag=mix(lots).filter(l=>Learn.piece(l[0])&&(l[0]!=='h'||hasWalls)),used=new Set();if(hasWalls&&Math.random()<.45)bag.sort((a,b)=>(b==='h')-(a==='h'));
  for(const l of bag){if(!left.length)break;if(used.has(l[0])||l.length>left.length)continue;const n=l.length,spots=mix(left),chosen=[];
   if(n===2){const a=spots.find(q=>left.some(o=>o!==q&&Math.abs(o.x+q.x-2*C)<4&&Math.abs(o.y-q.y)<.02));if(a)chosen.push(a,left.find(o=>o!==a&&Math.abs(o.x+a.x-2*C)<4&&Math.abs(o.y-a.y)<.02))}
   if(n===1){const c=spots.find(q=>Math.abs(q.x-C)<4);if(c)chosen.push(c)}
   for(const q of spots)if(chosen.length<n&&!chosen.includes(q))chosen.push(q);
   if(sided.has(l[0])&&chosen.some(q=>Math.abs(q.x-C)<30))continue;
   const back=done.length,ok=chosen.every(q=>put({k:l[0],x:q.x,y:q.y},done,walls));if(!ok){done.length=back;continue}used.add(l[0]);left=left.filter(q=>!chosen.includes(q))}
  return {done,runes,extra:done.length-runes}}
 function make(shape,wallsAt){measure();const walls=times.map(t=>wallsAt(t)),has=walls[0].length>0;walls.live=JSON.stringify(walls[0])!==JSON.stringify(walls[7]);let best=null;
  for(const f of forms(shape)){const g=f(),r=build(g,walls,has),score=Math.min(r.runes,6)*3+Math.min(r.extra,5)*2;r.name=g.name;if(!best||score>best.score){best=r;best.score=score}if(r.runes>=5&&r.extra>=4)break}
  if(!shape.zones){memo.forms.push(best.name);memo.forms=memo.forms.slice(-6)}save();
  return {name:best.name,pieces:best.done.sort((a,b)=>a.y-b.y)}}
 // Campo de un jefe: piezas fijas; la que aún no se conoce sale como runa. Las telas no estorban a las piezas.
 function arena(a,wallsAt){measure();const walls=times.map(t=>wallsAt(t).filter(w=>!w.web)),done=[];walls.live=JSON.stringify(walls[0])!==JSON.stringify(walls[7]);for(const [k,x,y,m] of a.pieces)put({k:Learn.piece(k)?k:'n',x,y,m},done,walls);return {name:a.name,pieces:done.sort((p,q)=>p.y-q.y)}}
 // Primer campo de la partida: uno abierto, distinto del de la última vez. En la primera partida, el Claro.
 function first(ids){if(Learn.points<1)return 'claro';const can=ids.filter(i=>i!==memo.start),id=pick(can.length?can:ids);memo.start=id;save();return id}
 function wipe(){memo={forms:[],start:''};try{localStorage.removeItem(KEY)}catch{}}
 return {guest,make,arena,first,at,wipe,open,half,third,get memo(){return memo}};
})();
