/* PRIMERA PARTIDA GUIADA. Antes del asedio, cinco pasos en el propio tablero: deslizar, ponerse encima, coger la gema,
   defender y el botón rojo. Cada uno espera a que se haga; aquí no se pierden corazones ni corre el mundo. Al acabar, la
   partida empieza de cero. Solo sale la primera vez; se repite desde «Cómo jugar» y se quita en la pausa. */
const Lesson=(()=>{
 const T=['#102c20','#35603b','#8bac50','#c7d98b'],arrow=['....000000000....','....033333330....','....033333330....','....033333330....','....033333330....','0000033333330000.','0333333333333330.','0033333333333300.','.00333333333300..','..003333333300...','...0033333300....','....00333300.....','.....003300......','......0000.......'].map(r=>r.padEnd(17,'.'));
 let on=false,ask=false,n=0,t=0,good=0,goals=[],foes=[],again=false;
 const mid=k=>DANGER+(FLOOR-DANGER)*k;
 const foe=(type,lane,y,hits,walk=0)=>{const e=laneEnemy(type,y,lane);e.hp=e.max=damage*hits;e.pin=y;e.walk=walk;foes.push(e);return e};
 const alive=()=>foes.filter(e=>!e.dead),gem=()=>gems.find(g=>g.xp&&!g.gone&&!g.fly);
 // a: qué hacer · b: por qué · go: prepara el paso · ok: hecho · at: qué señala la flecha
 const steps=[
  {a:'DESLIZA',b:'Lleva al héroe hasta la marca',go(){goals=gunX>210?[80,335]:[335,80]},ok(){if(goals.length&&Math.abs(gunX-goals[0])<24){goals.shift();sound(880,.04,.12)}return !goals.length}},
  {a:'PONTE ENCIMA',b:'Dispara él solo. ¡Dale!',go(){foe('bud',gunX>210?1:4,mid(.4),3)},ok:()=>!alive().length,at:()=>alive()[0]},
  {a:'COGE LA GEMA',b:'Ponte encima: así subes de nivel',go(){gems=[];Loot.xpGem(gunX>210?80:340,mid(.4),1);for(const g of gems)g.lesson=1},ok:()=>!gems.some(g=>g.lesson&&!g.gone),end(){xp=need},at:gem},
  {a:'¡DEFIENDE!',b:'Si uno llega arriba, pierdes un corazón',go(){again=false;for(const [lane,y] of [[1,.5],[3,.62],[4,.74]])foe('bud',lane,mid(y),3,13)},ok:()=>!alive().length,at:()=>alive().sort((a,b)=>a.y-b.y)[0]},
  {a:'BOTÓN ROJO',b:'Tu poder se carga con cada baja. ¡Tócalo!',go(){for(const [lane,y] of [[0,.4],[1,.5],[2,.4],[3,.5],[4,.4],[5,.5]])foe('bud',lane,mid(y),40);power=100},ok(){if(!cast&&!good)power=100;return !!cast},at:()=>({x:powerButton().x,y:FLOOR+16})},
  {a:'¡A DEFENDER!',b:'Aguanta todo lo que puedas',go(){},ok:()=>t>(calmMotion?1.4:2.2)&&!cast&&!meteors.length&&!arrows.length}];
 function next(){n++;if(n>=steps.length)return finish();t=good=0;steps[n].go()}
 function begin(){on=!Practice.on&&!Resume.going&&(ask||!Coach.done.lesson&&!Coach.done.move&&starter==='normal');ask=false;if(!on)return;n=-1;foes=[];enemies=[];fireTimer=1;next()}
 // Todo lo de la práctica se borra: el asedio empieza a los cero segundos, con la carta que se haya elegido.
 function finish(){on=false;for(const id of ['lesson','move','aim','gems','power','wall'])Coach.learn(id);for(const e of foes)e.dead=true;foes=[];initPegs();time=Depart.from;waveTime=held=0;comboSeen={};kills=xp=power=powerUses=0;gems=[];nextHorde=Depart.room?time+rnd(27,40):rnd(105,118);spawnTimer=Troops.send(Depart.room?Troops.choose():Troops.squads[0],false,false);plannedBlock=planNextBlock(spawnTimer)}
 function update(dt){if(!on)return;t+=dt;spawnTimer=doorTimer=9;nextHorde=time+99;held=time-Depart.from;life=MAX_LIFE;const s=steps[n];
  enemies=enemies.filter(e=>foes.includes(e));
  if(n===0)fireTimer=Math.max(fireTimer,.25);
  // Nada desvía la bola en las columnas de los monstruos: ponerse encima tiene que funcionar a la primera.
  if(n>0&&n<4)pegs=pegs.filter(p=>!foes.some(e=>!e.dead&&Math.abs(p.x-e.x)<p.r+16&&p.y<e.y+e.r));
  for(const e of foes)if(!e.dead){e.kx=e.ky=0;e.frozen=0;e.pin-=e.walk*dt;
   // Si uno llega arriba, no duele: vuelve abajo y se intenta otra vez.
   if(e.pin-e.r<DANGER+16){e.pin=mid(.72);e.hp=e.max;again=true;t=0;shake=.2;sound(110,.06,.2)}e.y=e.pin}
  if(good){if((good-=dt)<=0){s.end?.();next()}return}
  if(t>.5&&s.ok()){good=n===steps.length-1?.01:.7;if(n<steps.length-1)Chip.fx('buy')}}
 function draw(){if(!on||state!=='play')return;const s=steps[n],k=canvas.width/W,w=canvas.width,box=(x,y,a,b,c)=>{ctx.fillStyle=T[c];ctx.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
  ctx.save();ctx.setTransform(1,0,0,1,0,0);const beat=calmMotion?0:Math.floor(performance.now()/260)%2;
  const point=(x,y)=>Pocket.bitmap(ctx,'lesson-arrow',()=>arrow,Math.round(x*k),Math.round(y*k)+(calmMotion?0:Math.round(Math.sin(performance.now()/140)*3)),1);
  // Marca en la muralla: esquinas que laten y flecha.
  if(goals.length&&n===0){const x=goals[0]*k,y=HERO_Y*k,a=30+beat*2,h=52;for(const [e,c] of [[1,0],[0,3]])for(const d of [-1,1]){const X=x+d*a;box(X-2-e,y-h-e,4+e*2,12+e*2,c);box(X-2-e,y-12-e,4+e*2,12+e*2,c);box((d<0?X-2:X-8)-e,y-h-e,10+e*2,4+e*2,c)}point(goals[0],HERO_Y-34);const dir=Math.sign(goals[0]-gunX),hx=gunX*k;if(Math.abs(goals[0]-gunX)>60)for(let j=0;j<3;j++)for(let i=0;i<7;i++)box(hx+dir*(34+j*11+i+beat*3),HERO_Y*k-26-(6-i),1,(6-i)*2+1,3)}
  // Cartel: abajo, lejos de la muralla y de lo que se señala. Letra grande para la orden y pequeña para el porqué.
  const text=good&&n<5?['¡Muy bien!']:Scene.lines(again&&n===3?'¡Casi! Que no llegue arriba':s.b,Math.floor((w-36)/8)),h=36+text.length*12,y=Math.round(FLOOR*k)-h-(n===4?26:8);
  box(9,y-1,w-18,h+2,3);box(10,y,w-20,h,0);Pocket.text(ctx,s.a,w/2,y+15,32,T[3],'center',1);text.forEach((q,i)=>Pocket.text(ctx,q,w/2,y+33+i*12,8,T[good?3:2],'center',1));
  for(let i=0;i<5;i++)box(w/2-26+i*11,y-8,8,5,0),box(w/2-25+i*11,y-7,6,3,i<n||i===n&&good?3:1);
  const p=!good&&s.at?.();if(p)point(p.x,p.y-(p.r||8)-22);
  ctx.restore()}
 function stop(){if(on)finish()}
 return {begin,update,draw,stop,steps,repeat(){ask=true;start()},get on(){return on},/* Una sola carta en la práctica. */get full(){return on&&upgradeCount>0},get step(){return n}}
})();
