/* Campo propio de cada jefe: sale del suelo cuando entra y se hunde cuando cae. El centro queda libre para poder darle.
   walls(t): cápsulas como las de divide.js (y de 0 a 1), con su material en `skin`; web: tela que frena la bola en vez de pararla.
   pieces: [pieza, x, y, movimiento] como en layout.js. Una pieza que aún no se ha aprendido sale como runa. */
const Arenas=(()=>{
 const two=(k,x,y,m)=>[[k,210-x,y,m],[k,210+x,y,m&&{...m,dx:-(m.dx||0)}]];
 const pair=q=>[q,{...q,x:420-q.x,x2:420-q.x2}],line=(x,y,x2,y2,r,skin,o)=>pair({x,y,x2,y2,r,skin,...o});
 const arm=(x,y,l,a,r,skin)=>{const w=Math.cos(a)*l,h=Math.sin(a)*l/(FLOOR-DANGER);return {x:x-w,x2:x+w,y:y-h,y2:y+h,r,skin}},step=a=>Math.round(a/Math.PI*20)*Math.PI/20;
 return {
  // Rey Slime: charca elástica, con almohadillas y setas que lanzan la bola al centro.
  tar:{name:'Charca',walls:()=>line(24,.13,84,.21,11,'slime'),pieces:[...two('n',70,.02),...two('b',112,.42),...two('n',60,.3),...two('n',150,.78)]},
  // Viejo Roble: raíces que asoman por los lados.
  tree:{name:'Raíces',walls:()=>[...line(14,.1,80,.14,11,'bark'),...line(80,.14,122,.25,8,'bark')],pieces:[...two('n',62,0),...two('n',145,.42),...two('n',74,.62),...two('e',142,.8)]},
  // Reina Araña: telas en las esquinas. Atraviesan, pero la bola sale despacio.
  split:{name:'Telarañas',walls:()=>[...line(12,.06,96,.26,1,'web',{web:1}),...line(12,.26,96,.26,1,'web',{web:1}),...line(12,.16,54,.16,1,'web',{web:1}),...line(54,.16,54,.26,1,'web',{web:1}),...line(96,.26,96,.32,1,'web',{web:1})],pieces:[...two('n',58,.05),...two('n',108,.42),...two('n',98,.62),...two('c',118,.88)]},
  // Lich: lápidas que suben y bajan, y portales.
  lich:{name:'Cementerio',walls:t=>[0,1].map(i=>{const x=i?352:68,y=.2+.07*Math.sin(t*.8+i*Math.PI);return {x,y,x2:x,y2:y+.08,r:14,skin:'rock'}}),pieces:[...two('n',58,.02),...two('p',150,.66),...two('n',100,.22),...two('n',104,.48)]},
  // Minotauro: columnata de piedra.
  breaker:{name:'Coliseo',walls:()=>[...line(70,.12,70,.27,12,'brick'),...line(128,.24,128,.38,12,'brick')],pieces:[...two('n',56,0),...two('n',98,.02),...two('k',140,.66),...two('n',62,.68)]},
  // Coloso de lava: aspas al rojo, explosivos y morteros.
  lava:{name:'Fragua',walls:t=>[arm(104,.24,40,step(t*.55),9,'rock'),arm(316,.24,40,step(-t*.55),9,'rock')],pieces:[...two('n',52,.02),...two('x',146,.7),...two('n',96,.44),...two('o',86,.7),...two('n',150,.95)]},
  // Dragón de hielo: placas que resbalan a los lados.
  frost:{name:'Lago helado',walls:t=>[.15,.31].flatMap((y,i)=>[-1,1].map(s=>{const x=210+s*(140+16*Math.sin(t*.9+i*2.2));return {x:x-34,x2:x+34,y,y2:y,r:10,skin:'ice'}})),pieces:[...two('n',52,0),...two('n',104,.44),...two('i',150,.6),...two('n',96,.74)]},
  // Yeti: carámbanos que salen y se esconden por turnos.
  yeti:{name:'Ventisca',walls:t=>[[78,0],[342,1.6],[136,3.1],[284,4.7]].map(([x,p])=>{const k=.5+.5*Math.sin(t*.8+p);return {x,y:.1,x2:x,y2:.13+.17*k,r:9,skin:'ice'}}),pieces:[...two('n',48,.02),...two('n',104,.62),...two('a',148,.62),...two('n',62,.66),...two('n',146,.92)]},
  // The Forgotten: no queda nada, solo las runas, que dan vueltas despacio.
  forgotten:{name:'Vacío',walls:()=>[],pieces:[0,1].flatMap(s=>[0,1,2].map(i=>['n',s?318:102,.36,{r:42,w:s?-.35:.35,a:i*Math.PI*2/3}]))}
 };
})();
