/* Dragón de hielo: su aliento. 1 Chorro: toma aire con la boca abierta; unos golpes a tiempo lo atragantan. Si no, el
   chorro persigue al héroe por la muralla. 2 Vuelo: cruza el cielo soltando carámbanos; hay que derribarlo a golpes.
   3 Cerco: el hielo avanza desde los lados y solo se rompe atragantándolo otra vez. */
const IceDragon=(()=>{
 const {hard,pain,T,box,poly,strike,stripe,make,shard,pips}=Duel,BEAM=25;
 let jet=null,wall=0;
 const clear=()=>{jet=null;wall=0},CHOKE=()=>3+Math.round(hard()),KNOCK=()=>6+Math.round(3*hard());
 function enter(e,n){clear();e.bossWind=0;e.n=0;e.k=0;e.m=n===2?'rise':'walk';e.q=n===2?1.1:1.5;e.fly=0}
 function inhale(e,v,t){if(e.n>=CHOKE()){e.bossWind=0;IceDragon.unlock(e,5.4-hard(),'¡Atragantado!');return true}return (e.q-=v)<=0}
 // ---- Acto 1 ----
 function breath(e,dt,v){
  if(e.m!=='blow'&&Duel.climb(e,dt,e.m==='walk'?80:0)&&state==='end')return;
  if(e.m==='walk'){if((e.q-=v)<=0){e.m='gulp';e.n=0;e.q=e.all=3.4-.7*hard();sound(480,.05,.3)}return}
  if(e.m==='gulp'){if(inhale(e,v)){e.m='blow';e.n=0;jet={x:gunX,t:1.05-.2*hard(),run:1.9};sound(210,.08,.4)}return}
  if(e.m==='blow'){if(jet.t>0){jet.t-=v;if(jet.t<=0){shake=.3;sound(90,.14,.6)}return}jet.run-=v;const m=(70+24*hard())*v;jet.x+=clamp(gunX-jet.x,-m,m);if(Math.abs(gunX-jet.x)<BEAM){pain();if(state==='end')return}if(jet.run<=0){jet=null;e.m='walk';e.q=1.7-.5*hard()}}}
 // ---- Acto 2 ----
 function flight(e,dt,v){
  if(e.m==='rise'){const y=DANGER+205;e.y+=clamp(y-e.y,-150*dt,150*dt);if(Math.abs(e.y-y)<2&&(e.q-=v)<=0){e.m='fly';e.fly=Math.asin(clamp((e.x-210)/140,-1,1));e.q=1.2;e.n=0}return}
  if(e.m==='fall'){e.v+=900*dt;e.y=Math.min(bossStopY(),e.y+e.v*dt);if(e.y>=bossStopY()){e.rise=0;shake=.55;sound(50,.17,.55);for(const d of [-1,1])smoke(e.x+d*36,e.y+e.r,14);IceDragon.unlock(e,5.6-hard(),'¡Derribado!')}return}
  if(e.n>=KNOCK()){e.m='fall';e.v=0;sound(900,.06,.2);return}
  e.fly+=(1.15+.45*hard())*v;e.x=210+Math.sin(e.fly)*140;e.y=DANGER+205+Math.sin(e.fly*2)*14;
  if((e.q-=v)<=0){const aim=++e.k%3===0;strike({x:clamp(aim?gunX:e.x,36,384),w:31,t:1.15-.25*hard(),kind:'ice',stay:.5,sx:e.x,sy:e.y-e.r*.6,arc:10});e.q=1.6-.4*hard()}}
 // ---- Acto 3 ----
 const EDGE=()=>126+10*hard();
 function siege(e,dt,v){
  if(Duel.climb(e,dt,0)&&state==='end')return;wall=Math.min(EDGE(),wall+(9+4*hard())*v);
  if(gunX<LEFT+wall-6||gunX>RIGHT-wall+6){pain();if(state==='end')return}
  if((e.k-=v)<=0){strike({x:clamp(gunX,LEFT+wall+10,RIGHT-wall-10),w:26,t:1.35-.3*hard(),kind:'ice',stay:.25,sx:e.x,sy:e.y-e.r,arc:10});e.k=2.9-.7*hard()}
  if(e.m==='walk'){if((e.q-=v)<=0){e.m='gulp';e.n=0;e.q=e.all=3.8-.7*hard();sound(480,.05,.3)}}
  else if(inhale(e,v)){e.m='walk';e.q=1.6-.4*hard();wall=Math.min(EDGE(),wall+16);shake=.3;sound(90,.12,.4)}}
 function danger(e,n){const o=[];if(jet)o.push({x:jet.x,w:BEAM+(jet.t>0?0:30),t:Math.max(0,jet.t),lock:true});if(wall>8)o.push({x:LEFT+wall/2-6,w:wall/2+6,t:0,lock:true},{x:RIGHT-wall/2+6,w:wall/2+6,t:0,lock:true});return o}
 // Boca abierta: aro que se cierra y los golpes que faltan.
 function maw(e){const k=e.q/e.all,y=e.y-e.r*.35;Duel.ring(e.x,y,16+34*k,4);pips(e.x,e.y+e.r+20,e.n,CHOKE())}
 function top(e,n){
  if(e.m==='gulp')maw(e);if(n===2&&e.m==='fly')pips(e.x,e.y+e.r+20,e.n,KNOCK());
  if(jet){const x=jet.x;if(jet.t>0)stripe(x-BEAM,BEAM*2,jet.t<.5);else{const y0=e.y-e.r*.45,w=BEAM,j=calmMotion?0:Math.sin(time*40)*2;poly([[e.x-7,y0],[x-w-4+j,DANGER+10],[x+w+4+j,DANGER+10],[e.x+7,y0]],0);poly([[e.x-4,y0],[x-w+j,DANGER+10],[x+w+j,DANGER+10],[e.x+4,y0]],2);poly([[e.x-1.5,y0],[x-w*.5+j,DANGER+10],[x+w*.4+j,DANGER+10],[e.x+1.5,y0]],3);for(let i=0;i<4;i++)shard(x-w+i*w*.66,24+(calmMotion?0:Math.floor(time*12+i*3)%3*7),8)}}
  if(wall>4)for(const s of [-1,1]){const n2=Math.ceil(wall/14);for(let i=0;i<n2;i++){const x=s<0?LEFT+i*14+3:RIGHT-i*14-3;if(s<0?x>LEFT+wall:x<RIGHT-wall)continue;shard(x,26+i*7%16+(i===n2-1?6:0),8)}const x=s<0?LEFT+wall:RIGHT-wall;for(let y=56;y<DANGER+6;y+=13){box(0,x-3,y-1,6,10);box(3,x-2,y,4,8)}}}
 return make({hp:1,say:['¡DERRÍBALO!','¡ROMPE EL CERCO!'],enter,clear,acts:[breath,flight,siege],top,danger,busy:e=>e.m==='fall',
  hit(e,n){if(e.m==='gulp'||e.m==='fly'){e.n++;sound(420+e.n*60,.03,.08);if(e.m==='gulp')shake=Math.max(shake,.12)}},extra:{get jet(){return jet},get wall(){return wall}}})})();
