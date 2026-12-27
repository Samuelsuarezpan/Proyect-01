/* Peso de los golpes: tres sonidos según la fuerza, y vibración donde el móvil la permite (iPhone no la ofrece a las
   páginas web). La vibración se quita en Ajustes: localStorage 'toy-attack-buzz'. */
const Feel=(()=>{
 const can=typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'&&matchMedia('(pointer:coarse)').matches;
 let on=true,at=0;try{on=localStorage.getItem('toy-attack-buzz')!=='0'}catch{}
 // gap: segundos mínimos desde la anterior, para que no sea un zumbido continuo.
 function buzz(p,gap=0){const t=performance.now()/1000;if(!can||!on||t-at<gap)return;at=t;try{navigator.vibrate(p)}catch{}}
 // Fuerza de 0 a 2: flojo, medio o fuerte. Cuenta tanto lo que quita como lo que duele al enemigo.
 const weight=(e,n)=>e.type==='boss'?(n>damage*2.2?2:1):e.hp<=0&&e.r>=20||n/e.max>=.5&&n>damage*1.15?2:n>damage*1.25||n/e.max>=.3?1:0;
 function hit(e,n){const w=weight(e,n);Chip.hit(w);if(w===2)buzz(e.type==='boss'?18:12,.22);return w}
 return {can,buzz,hit,weight,toggle(){on=!on;try{localStorage.setItem('toy-attack-buzz',on?'1':'0')}catch{}if(on)buzz(25)},get on(){return on}};
})();
