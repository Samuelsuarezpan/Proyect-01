/* Rey Lich: engaña. 1 Trileros: enseña la vela, se mezcla con dos copias y hay que acertar al verdadero; una copia
   maldice. 2 Portales: solo se le puede dar cuando sale, y sale del portal lleno. 3 Ritual: muestra en orden las zonas
   a salvo y luego descarga en ese orden; hay que recordarlo. Después queda agotado. */
const LichKing=(()=>{
 const {hard,T,box,strike,ring,things,puppet,make}=Duel,SLOT=[84,210,336];
 let twins=[],swap=null,gates=[],rite=null;
 const clear=e=>{if(e)e.veil=false;for(const a of twins)a.dead=true;twins=[];swap=null;gates=[];rite=null};
 const curse=(e,t=1.5-.35*hard(),x=gunX)=>strike({x:clamp(x,40,380),w:36,t,sx:e.x,sy:e.y-30,kind:'skull',stay:.2});
 function enter(e,n){e.n=0;e.q=.6;e.m=n===1?'gather':n===2?'gone':'rest';e.bolt=2.6;e.found=false}
 // ---- Acto 1 ----
 function trick(e,dt,v){
  if((e.bolt-=v)<=0){curse(e);e.bolt=3.4-.8*hard()}
  for(const a of twins)if(!a.dead){a.kx=a.ky=0;if(e.m!=='pick')a.hp=a.max=1e9}
  if(e.m==='gather'){if(Duel.climb(e,dt)&&state==='end')return;if((e.q-=v)<=0&&Math.abs(e.y-bossStopY()+e.rise)<3){const s=[...SLOT].sort(()=>Math.random()-.5);e.x=s[0];twins=s.slice(1).map(x=>puppet(e,x,e.y,e.r,1e9,null,{skin:enemyKey(e),twin:1,veil:true,bossKind:'lich',phase:e.phase}));for(const x of s)particle(x,e.y,'#d8cbff',12);sound(620,.05,.3);e.m='show';e.q=1.7;e.y0=e.y;e.veil=true}return}
  if(e.m==='show'){if((e.q-=v)<=0){e.m='mix';e.n=3+Math.round(2*hard())}return}
  if(e.m==='mix'){const all=[e,...twins];if(!swap){if(!e.n--){e.m='pick';e.q=9;for(const a of twins)a.hp=a.max=damage*.5;return}const s=all.sort(()=>Math.random()-.5);swap={a:s[0],b:s[1],ax:s[0].x,bx:s[1].x,k:0};sound(420,.04,.12)}
   swap.k=Math.min(1,swap.k+v/(.95-.4*hard()));const k=swap.k*swap.k*(3-2*swap.k),h=Math.sin(swap.k*Math.PI)*34;swap.a.x=swap.ax+(swap.bx-swap.ax)*k;swap.b.x=swap.bx+(swap.ax-swap.bx)*k;swap.a.y=e.y0-h;swap.b.y=e.y0+h;for(const o of all)if(o!==swap.a&&o!==swap.b)o.y=e.y0;if(swap.k>=1){for(const o of all)o.y=e.y0;swap=null}return}
  if(e.m==='pick'){if(e.found)return LichKing.unlock(e,5.6-1.2*hard(),'¡Es él!');
   for(const a of twins)if(a.dead&&!a.gone){a.gone=1;curse(e,1.25-.2*hard());particle(a.x,a.y,'#d8cbff',18);sound(150,.09,.35)}
   twins=twins.filter(a=>!a.dead);if((e.q-=v)<=0){clear(e);enter(e,1)}}}
 // ---- Acto 2 ----
 function portals(e,dt,v){
  if(e.m==='gone'){e.phased=true;const free=SLOT.filter(x=>Math.abs(x-e.x)>40||!e.n),x=free[Math.floor(Math.random()*free.length)],y=()=>DANGER+[150,215,275][Math.floor(Math.random()*3)];gates=[{x,y:y(),real:1}];const o=SLOT.filter(q=>q!==x);gates.push({x:o[Math.floor(Math.random()*o.length)],y:y()});if(hard()>.5)gates.push({x:SLOT.find(q=>!gates.some(g=>g.x===q)),y:y()});e.m='wait';e.q=e.all=1.9-.4*hard();e.n++;sound(300,.06,.3);return}
  if(e.m==='wait'){if((e.q-=v)<=0){const g=gates[0];e.x=g.x;e.y=g.y;e.phased=false;e.soft=true;gates=[];e.m='out';e.q=2.7-.6*hard();e.k=0;rings.push({x:e.x,y:e.y,r:90,t:.4,max:.4,c:'#d8cbff'});sound(240,.06,.3)}return}
  if(e.m==='out'){e.q-=v;if(e.k<2+Math.round(hard())&&e.q<2.4-.6*hard()-e.k*.65){e.k++;curse(e,1.35-.25*hard())}if(e.q<=0){e.soft=false;particle(e.x,e.y,'#d8cbff',20);e.m='gone'}}}
 // ---- Acto 3 ----
 const third=132,mid=i=>LEFT+third*(i+.5);
 function ritual(e,dt,v){
  if(Duel.climb(e,dt)&&state==='end')return;
  if(e.m==='rest'){if((e.q-=v)>0)return;const n=3+Math.round(hard()),o=[];while(o.length<n){const z=Math.floor(Math.random()*3);if(z!==o[o.length-1])o.push(z)}rite={o,i:0,q:.95-.25*hard(),show:true};e.m='rite';return}
  rite.q-=v;if(rite.q>0)return;
  if(rite.show){rite.i++;if(rite.i<rite.o.length){rite.q=.95-.25*hard();sound(500+rite.o[rite.i]*140,.05,.25);return}rite.show=false;rite.i=-1;rite.q=.5;return}
  rite.i++;if(rite.i>=rite.o.length)return LichKing.unlock(e,5-hard(),'¡Agotado!');
  const beat=1.5-.35*hard();for(let z=0;z<3;z++)if(z!==rite.o[rite.i])strike({x:mid(z),w:third/2,t:beat,see:.5,kind:'skull',stay:.22,drop:1,r:14});rite.q=beat+.3}
 const candle=(x,y,on)=>{box(0,x-10,y-10,20,30);box(on?3:1,x-7,y-7,14,24);box(on?2:0,x+3,y-7,4,24);box(0,x-1.5,y-13,3,6);if(on){const f=calmMotion?0:Math.floor(time*8)%2*3;ellipse(x,y-24-f/2,11,15+f/2,T[0]);ellipse(x,y-23-f/2,7.5,11+f/2,'#f08436');ellipse(x,y-21,4.5,7,'#ffe670')}};
 // Chapa redonda con un signo, igual sobre los tres.
 const badge=(x,y,s)=>{circle(x,y,16,T[3]);circle(x,y,13,T[0]);txt(s,x+1,y+1,17,T[3],'center',900)};
 function top(e,n){
  if(n===1&&e.m==='show'){const up=Bosses.lift(e),y=e.y-e.r-up-22+(calmMotion?0:Math.sin(time*7)*3);candle(e.x,y,true);ring(e.x,e.y-up*.6,e.r+12+(calmMotion?0:Math.sin(time*7)*3))}
  if(n===1&&e.m==='pick')for(const o of [e,...twins]){badge(o.x,e.y-e.r-Bosses.lift(e)-20+(calmMotion?0:Math.sin(time*5+o.x)*3),'?')}
  if(n===2)for(const g of gates){const k=1-e.q/e.all,t=calmMotion?0:time;if(g.real){circle(g.x,g.y,34,T[3]);circle(g.x,g.y,30,T[0]);circle(g.x,g.y,26*k,T[2]);for(let i=0;i<4;i++){const a=t*3.4+i*Math.PI/2;circle(g.x+Math.cos(a)*34,g.y+Math.sin(a)*34,6,T[3]);circle(g.x+Math.cos(a)*34,g.y+Math.sin(a)*34,3.6,T[0])}}else for(let i=0;i<8;i++)ring(g.x,g.y,30,3,i*Math.PI/4-t*.8,i*Math.PI/4-t*.8+.42)}
  // Ritual: la vela marca dónde estar; los puntos, en qué paso va.
  if(n===3&&rite){const show=rite.show,i=Math.max(0,rite.i);for(let z=0;z<3;z++){const x=mid(z),on=show&&rite.i<rite.o.length&&rite.o[i]===z&&rite.q>.12;if(on){box(3,x-third/2+4,DANGER-5,third-8,17);box(0,x-third/2+7,DANGER-2,third-14,11);candle(x,DANGER-28,true)}else if(show)candle(x,DANGER-28,false)}
   for(let j=0;j<rite.o.length;j++){const x=e.x+(j-(rite.o.length-1)/2)*18,y=e.y+e.r+22,done=show?j<=rite.i:j<rite.i,now=j===rite.i;circle(x,y,now?9:7,T[3]);circle(x,y,now?6.5:4.5,T[0]);if(done)circle(x,y,2.5,T[3])}}}
 const king=make({hp:.95,say:['¡MIRA LOS PORTALES!','¡RECUERDA EL ORDEN!'],enter,clear,acts:[trick,portals,ritual],top,
  hit(e,n){if(n===1&&e.m==='pick')e.found=true},hidden:(e)=>e.phased||['show','mix','pick'].includes(e.m)&&!(e.open>0),busy:e=>e.phased,
  // El orden recordado también cuenta como peligro para las pruebas.
  aims:(e,n)=>n===2?(e.phased?[gates[0]||e]:[e]):n===3&&rite&&!rite.show&&rite.i>=0?[{x:mid(rite.o[Math.min(rite.i,rite.o.length-1)])}]:[e],
  extra:{get twins(){return twins},get gates(){return gates},get rite(){return rite},mid}});
 return king})();
