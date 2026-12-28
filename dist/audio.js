/* Sonido de consola portátil: dos voces de pulso, un bajo de onda triangular y ruido.
   Todo se genera al vuelo (no hay archivos de audio) y la música es propia del juego.
   Modos: 0 música y efectos · 1 solo efectos · 2 mudo. */
const Chip=(()=>{
 const semi={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return semi[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)},hz=m=>440*2**((m-69)/12);
 const chord=n=>{const m=/^([A-G][#b]?)(m?)$/.exec(n),r=midi(m[1]+'3');return [r,r+(m[2]?3:4),r+7]};
 // Melodía: nota-duración en semicorcheas; cada compás suma 16. Bajo y acompañamiento salen de los acordes.
 const songs={
  menu:{bpm:118,duty:.5,ch:'Dm Bb C Dm Gm Dm A A Dm F C Gm Bb C Dm A',bass:'0...0.7.0...7.0.',arp:'0.1.2.3.2.1.2.1.',drum:'k...s..kk...s.s.',
   lead:'D5-4 A4-2 D5-2 F5-4 E5-2 D5-2|D5-6 F5-2 Bb5-4 A5-4|G5-4 E5-2 G5-2 C6-4 Bb5-2 G5-2|A5-12 r-4|Bb5-4 A5-2 G5-2 D5-4 G5-4|F5-4 E5-2 D5-2 A4-4 D5-4|E5-4 C#5-2 E5-2 A5-4 G5-4|E5-12 r-4|A5-6 F5-2 D5-4 F5-4|C6-6 A5-2 F5-4 A5-4|G5-4 E5-4 C5-4 E5-4|Bb5-6 A5-2 G5-8|F5-4 D5-4 Bb4-4 D5-4|E5-4 G5-4 C6-4 E6-4|D6-6 C6-2 A5-4 F5-4|E5-8 C#5-4 E5-4'},
  bosque:{bpm:130,duty:.25,ch:'G C D G Em C D D C D Bm Em C G D D',bass:'0...7...0...7...',arp:'..1.2.1...1.2.1.',drum:'k.h.s.h.k.hks.h.',
   lead:'D5-2 G5-2 B5-4 A5-2 G5-2 D5-4|E5-2 G5-2 C6-4 B5-2 A5-2 G5-4|A5-2 F#5-2 D5-4 F#5-2 A5-2 C6-4|B5-8 G5-4 r-4|B5-2 G5-2 E5-4 G5-2 B5-2 E6-4|D6-2 C6-2 G5-4 E5-2 G5-2 C6-4|A5-2 B5-2 A5-2 F#5-2 D5-4 F#5-4|A5-12 r-4|C6-6 B5-2 A5-4 G5-4|A5-6 B5-2 D6-4 A5-4|B5-6 A5-2 F#5-4 B5-4|G5-8 E5-4 r-4|E5-2 G5-2 C6-4 E6-4 C6-4|D6-4 B5-4 G5-4 B5-4|A5-2 F#5-2 D5-2 F#5-2 A5-2 C6-2 D6-4|F#5-8 A5-4 r-4'},
  cripta:{bpm:94,duty:.5,ch:'Am Am F E Am Dm E E F G Am Am Dm Am E E',bass:'0.......0.....7.',arp:'0..1..2..3..2.1.',drum:'k.......s.....h.',
   lead:'A4-6 C5-2 E5-4 D#5-4|E5-8 C5-4 A4-4|F4-4 A4-4 C5-4 B4-4|G#4-12 r-4|A4-6 C5-2 E5-4 A5-4|F5-6 E5-2 D5-4 A4-4|B4-4 D5-4 G#4-4 B4-4|E4-12 r-4|C5-4 F5-4 A5-4 F5-4|B4-4 D5-4 G5-4 D5-4|C5-2 B4-2 A4-4 E5-8|D#5-4 E5-4 C5-4 A4-4|F5-4 D5-4 A4-4 D5-4|E5-4 C5-4 A4-4 C5-4|B4-4 G#4-4 E4-4 G#4-4|B4-12 r-4'},
  volcan:{bpm:146,duty:.25,ch:'Em F Em Dm Em F G F Am G F Em Am G F B',bass:'0.0.0.0.0.0.7.0.',arp:'0.2.1.2.0.2.1.2.',drum:'k.h.s.h.kkh.s.hh',
   lead:'E5-2 E5-2 r-2 E5-2 G5-2 F5-2 E5-4|F5-2 F5-2 r-2 A5-2 C6-2 A5-2 F5-4|E5-2 E5-2 r-2 G5-2 B5-2 G5-2 E5-4|D5-2 F5-2 A5-4 G5-2 F5-2 D5-4|E5-2 E5-2 r-2 E5-2 G5-2 F5-2 E5-4|F5-2 A5-2 C6-4 A5-4 F5-4|G5-2 B5-2 D6-4 B5-4 G5-4|F5-4 A5-4 C6-4 r-4|C6-6 B5-2 A5-4 E5-4|B5-6 A5-2 G5-4 D5-4|A5-6 G5-2 F5-4 C5-4|G5-4 F5-4 E5-8|A5-2 C6-2 E6-4 C6-4 A5-4|G5-2 B5-2 D6-4 B5-4 G5-4|F5-2 A5-2 C6-4 A5-4 F5-4|D#5-4 F#5-4 B5-4 r-4'},
  cumbre:{bpm:108,duty:.5,ch:'D A Bm G D A G A Bm F#m G D G A D A',bass:'0.......7.......',arp:'0123212301232123',drum:'k.....h.s.....h.',
   lead:'F#5-8 A5-4 D6-4|C#6-8 A5-4 E5-4|D6-6 C#6-2 B5-4 F#5-4|G5-8 B5-4 r-4|A5-8 F#5-4 D5-4|E5-8 A5-4 C#6-4|B5-4 D6-4 G5-4 B5-4|A5-12 r-4|B5-4 D6-4 F#6-8|C#6-4 A5-4 F#5-8|B5-4 G5-4 D5-4 G5-4|F#5-8 A5-4 D6-4|D6-4 B5-4 G5-4 B5-4|C#6-4 A5-4 E5-4 A5-4|F#5-4 A5-4 D6-8|E5-8 C#6-4 r-4'},
  // Caja de música del desenlace.
  recuerdo:{bpm:72,duty:.5,ch:'G Em C D G Em Am D C G Am Em C D G G',bass:'0.......7.......',arp:'0.1.2.1.3.1.2.1.',drum:'................',
   lead:'D5-6 G5-2 B5-8|A5-6 G5-2 E5-8|C5-4 E5-4 G5-8|F#5-12 r-4|D5-6 G5-2 B5-8|D6-6 B5-2 G5-8|A5-4 C6-4 E5-8|D5-12 r-4|E5-6 G5-2 C6-8|B5-6 A5-2 G5-8|A5-4 G5-4 E5-8|G5-12 r-4|C5-4 E5-4 G5-4 A5-4|F#5-8 D5-8|G5-16|r-16'},
  // Un tema por jefe. El de The Forgotten es la caja de música del final, en menor. lapidas y aventura: escenas.
  'j-tar':{bpm:150,duty:.50,ch:'Cm Cm G Cm Fm Cm G Cm',bass:'0.0.7.0.0.0.7.7.',arp:'..1...2...1.3.2.',drum:'k...s...k.k.s...',
   lead:'C5-2 r-2 Eb5-2 r-2 G5-2 F#5-2 G5-4|C5-2 r-2 Eb5-2 r-2 C5-2 B4-2 C5-4|D5-2 r-2 F5-2 r-2 B5-4 G5-4|Eb5-4 G5-4 C5-4 r-4|Ab5-2 G5-2 F5-2 r-2 C5-4 F5-4|G5-2 F5-2 Eb5-2 r-2 C5-4 Eb5-4|D5-4 G5-4 F5-2 D5-2 B4-4|C5-8 r-8'},
  'j-tree':{bpm:120,duty:.25,ch:'Em Em C D Em Am B Em',bass:'0...0.7.0...0.7.',arp:'0.1.2.1.0.1.2.1.',drum:'k.....k.s.......',
   lead:'E5-6 F#5-2 G5-4 B5-4|A5-4 G5-4 E5-8|C5-4 E5-4 G5-6 E5-2|F#5-4 A5-4 D5-8|E5-6 F#5-2 G5-4 B5-4|C6-4 B5-4 A5-4 E5-4|D#5-4 F#5-4 B5-4 A5-4|G5-4 F#5-4 E5-8'},
  'j-split':{bpm:156,duty:.25,ch:'Bm Bm G F# Bm Em F# Bm',bass:'0.0...0.0.0...7.',arp:'0.2.1.2.3.2.1.2.',drum:'k.hhs.h.k.hhs.hh',
   lead:'B4-2 C#5-2 D5-2 r-2 F#5-2 r-2 D5-4|B4-2 C#5-2 D5-2 r-2 B5-2 r-2 F#5-4|G5-2 F#5-2 G5-2 r-2 D5-2 r-2 B4-4|A#4-4 C#5-4 F#5-4 E5-4|D5-2 E5-2 F#5-2 r-2 B5-4 A5-4|G5-2 F#5-2 E5-2 r-2 B5-4 G5-4|F#5-2 E5-2 C#5-2 A#4-2 C#5-4 F#5-4|B4-8 r-8'},
  'j-lich':{bpm:124,duty:.50,ch:'Gm Eb Cm D Gm Eb A D',bass:'0.....0.7.....0.',arp:'0121012101210121',drum:'k.......s.....k.',
   lead:'G5-4 Bb5-4 D6-6 C6-2|Bb5-4 G5-4 Eb5-8|C5-4 Eb5-4 G5-4 Eb5-4|F#5-8 D5-8|D6-4 C6-2 Bb5-2 G5-8|G5-4 Bb5-4 Eb6-4 Bb5-4|C#6-4 A5-4 E5-4 G5-4|F#5-4 A5-4 D5-8'},
  'j-breaker':{bpm:172,duty:.25,ch:'Am Am G Am F G E Am',bass:'0.000.000.000.7.',arp:'0...1...2...1...',drum:'k.kks.k.k.kks.ks',
   lead:'A4-2 A4-2 C5-2 A4-2 E5-4 D5-4|A4-2 A4-2 C5-2 E5-2 A5-4 E5-4|G4-2 G4-2 B4-2 D5-2 G5-4 D5-4|C5-4 B4-4 A4-4 r-4|F5-4 A5-2 F5-2 C5-4 F5-4|G5-4 B5-2 G5-2 D5-4 G5-4|G#5-4 B5-4 E5-4 D5-4|C5-4 B4-4 A4-8'},
  'j-lava':{bpm:132,duty:.25,ch:'Fm Fm Db Eb Fm Bbm C Fm',bass:'0.0.0...0.0.0.7.',arp:'0.1.2.1.3.1.2.1.',drum:'k...s.k.k...s.ss',
   lead:'F4-4 F4-2 Ab4-2 C5-4 B4-4|C5-4 Ab4-4 F4-8|Db5-4 F5-4 Ab5-4 F5-4|Eb5-4 G5-4 Bb4-8|F5-4 F5-2 Ab5-2 C6-4 B5-4|Bb5-4 F5-4 Db5-8|E5-4 G5-4 C6-4 Bb5-4|Ab5-4 G5-4 F5-8'},
  'j-frost':{bpm:148,duty:.50,ch:'F#m D A E F#m D Bm C#',bass:'0...7...0...7.0.',arp:'0123212301232123',drum:'k.h.s.h.k.h.s.h.',
   lead:'F#5-4 A5-4 C#6-6 B5-2|A5-4 F#5-4 D5-8|E5-4 A5-4 C#6-4 E6-4|B5-8 G#5-4 E5-4|C#6-4 D6-2 C#6-2 A5-4 F#5-4|D6-4 A5-4 F#5-4 A5-4|B5-4 D6-4 F#6-4 D6-4|C#6-4 G#5-4 F5-4 r-4'},
  'j-yeti':{bpm:138,duty:.50,ch:'Dm C Bb A Dm F Gm A',bass:'0...0...0.0.0...',arp:'....1.2.....1.2.',drum:'k...k...s...k.s.',
   lead:'D5-4 r-2 D5-2 F5-4 D5-4|E5-4 r-2 C5-2 G5-8|F5-4 D5-4 Bb4-4 D5-4|C#5-4 E5-4 A4-8|D5-4 r-2 F5-2 A5-4 D6-4|C6-6 A5-2 F5-8|Bb5-4 G5-4 D5-4 G5-4|A5-4 E5-4 C#5-4 r-4'},
  'j-forgotten':{bpm:132,duty:.50,ch:'Gm Eb Cm D Gm Eb F D',bass:'0.0.0.0.0.0.7.7.',arp:'0.1.2.1.3.1.2.1.',drum:'k.......k...s...',
   lead:'D5-6 G5-2 Bb5-8|Bb5-6 G5-2 Eb5-8|C5-4 Eb5-4 G5-8|F#5-12 r-4|D5-6 G5-2 Bb5-8|Eb6-6 Bb5-2 G5-8|A5-4 C6-4 F5-8|D5-4 F#5-4 A5-8'},
  'lapidas':{bpm:66,duty:.50,ch:'Em C G D Em Am B Em',bass:'0.......7.......',arp:'0...1...2...1...',drum:'................',
   lead:'B4-6 E5-2 G5-8|E5-6 G5-2 C5-8|D5-4 G5-4 B5-8|A5-12 r-4|G5-6 F#5-2 E5-8|C5-4 E5-4 A5-8|F#5-4 D#5-4 B4-8|E5-12 r-4'},
  'aventura':{bpm:112,duty:.25,ch:'G D Em C G D C D',bass:'0...0...7...0...',arp:'0.1.2.1.0.1.2.1.',drum:'k...s...k...s.s.',
   lead:'G4-4 D5-4 G5-6 A5-2|F#5-4 D5-4 A4-8|G5-4 B5-4 E5-6 F#5-2|G5-4 E5-4 C5-8|B5-4 A5-2 G5-2 D5-8|A5-4 F#5-4 D5-8|E5-4 G5-4 C6-4 B5-4|A5-12 r-4'},
  jefe:{bpm:164,duty:.25,ch:'Dm Dm Eb Dm Dm Bb Eb A Gm Gm Dm Dm Bb C A A',bass:'0.00.00.0.00.07.',arp:'0.1.2.1.0.1.2.1.',drum:'k.hks.h.k.kks.ss',
   lead:'D5-2 r-2 D5-2 F5-2 G#5-4 A5-4|D5-2 r-2 D5-2 F5-2 A5-4 D6-4|Eb5-2 r-2 Eb5-2 G5-2 Bb5-4 G5-4|A5-4 F5-4 D5-4 r-4|D5-2 r-2 D5-2 F5-2 G#5-4 A5-4|Bb5-4 F5-4 D5-4 F5-4|G5-4 Bb5-4 Eb6-4 Bb5-4|C#6-4 A5-4 E5-4 r-4|D6-6 Bb5-2 G5-4 D5-4|G5-2 A5-2 Bb5-4 D6-4 G5-4|A5-6 F5-2 D5-4 A4-4|D5-2 E5-2 F5-4 A5-4 D5-4|D6-4 Bb5-4 F5-4 Bb5-4|E5-4 G5-4 C6-4 E6-4|C#6-2 A5-2 E5-2 A5-2 C#6-2 E6-2 A5-4|C#5-4 E5-4 A5-4 r-4'}};
 // Avisos cortos: [nota, inicio y duración en ms]. Bajan la música un momento.
 const jingles={golpe:'A3 0 60|E2 40 420',traga:'E5 0 120|C5 120 120|G#4 240 120|E4 360 120|C4 480 160|G#3 640 700',off:'B4 0 40|E4 45 60|A2 110 260',tear:'E6 0 30|B6 35 90',start:'D5 0 80|A5 80 80|D6 160 300',level:'G5 0 70|C6 70 70|E6 140 70|G6 210 260',relic:'D4 0 260|A4 260 260|D5 520 260|F#5 780 160|A5 940 160|D6 1100 160|F#6 1260 620',chest:'D4 280 60|D4 520 50|D#4 640 50|E4 760 50|F4 880 50|G5 1050 80|B5 1130 80|D6 1210 80|G6 1290 420',life2:'A5 0 80|D6 80 80|F#6 160 80|A6 240 520',record:'C5 0 110|E5 110 110|G5 220 110|C6 330 220|G5 550 110|C6 660 600',
  over:'A4 0 200|G4 200 200|F4 400 200|E4 600 700',life:'E5 0 90|D#5 90 90|D5 180 90|C#5 270 260',boss:'D4 0 130|D#4 150 130|D4 300 130|G#4 450 420',win:'D5 0 90|F#5 90 90|A5 180 90|D6 270 180|A5 450 90|D6 540 480',ready:'A5 0 70|E6 70 200',buy:'B5 0 70|E6 70 220',pick:'E6 0 50|B6 50 120',door:'A3 0 180|E4 180 180|A4 360 180|C5 540 420'};
 const parsed={};for(const [k,s] of Object.entries(songs)){const lead={};let at=0;s.lead.split('|').forEach((bar,i)=>{at=i*16;for(const q of bar.split(' ')){const [n,l]=q.split('-');if(n!=='r')lead[at]=[midi(n),+l];at+=+l}});parsed[k]={...s,lead,chords:s.ch.split(' ').map(chord),bars:s.lead.split('|').length}}
 let ac=null,O,mode=0,song=null,step=0,next=0,duckTo=1,lastTone={},busy=[];
 try{mode=localStorage.getItem('toy-attack-muted')==='1'?2:localStorage.getItem('toy-attack-music')==='0'?1:0}catch{}
 // Mesa de mezclas; sirve igual para sonar en directo que para comprobar una canción sin altavoz.
 function rig(c){const master=c.createGain(),lim=c.createDynamicsCompressor(),music=c.createGain(),fx=c.createGain();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.12;master.gain.value=1.4;music.gain.value=.5;music.connect(master);fx.connect(master);master.connect(lim);lim.connect(c.destination);
  const wave=d=>{const n=24,re=new Float32Array(n),im=new Float32Array(n);for(let i=1;i<n;i++){re[i]=2/(i*Math.PI)*Math.sin(2*Math.PI*i*d);im[i]=2/(i*Math.PI)*(1-Math.cos(2*Math.PI*i*d))}return c.createPeriodicWave(re,im)};
  const noise=c.createBuffer(1,c.sampleRate,c.sampleRate),d=noise.getChannelData(0);let r=0x7fff,v=1;for(let i=0;i<d.length;i++){if(i%3===0){const b=(r^r>>1)&1;r=r>>1|b<<14;v=r&1?.6:-.6}d[i]=v}
  return {c,master,music,fx,noise,p12:wave(.125),p25:wave(.25),p50:wave(.5)}}
 function voice(R,to,t,len,f,vol,w,f2){const o=R.c.createOscillator(),g=R.c.createGain();if(w)o.setPeriodicWave(w);else o.type='triangle';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.linearRampToValueAtTime(vol*.55,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(to);o.start(t);o.stop(t+len+.02)}
 function hiss(R,to,t,len,vol,rate=1){const s=R.c.createBufferSource(),g=R.c.createGain();s.buffer=R.noise;s.loop=true;s.playbackRate.value=rate;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(g);g.connect(to);s.start(t);s.stop(t+len+.02)}
 function play(R,s,n,t,dt){const i=n%16,chord=s.chords[(n>>4)%s.bars],full=[...chord,chord[0]+12],l=s.lead[n%(s.bars*16)],w=s.duty===.5?R.p50:R.p25;
  if(l){const len=l[1]*dt*.92;voice(R,R.music,t,len,hz(l[0]),.2,w);voice(R,R.music,t+dt*3,len*.7,hz(l[0]),.05,w)} // eco clásico de consola
  const a=s.arp[i];if(a!=='.')voice(R,R.music,t,dt*.9,hz(full[+a]+12),.07,R.p12);
  if(s.bass[i]!=='.'){let e=1;while(i+e<16&&s.bass[i+e]==='.'&&e<4)e++;voice(R,R.music,t,dt*e*.85,hz(chord[0]-12+(+s.bass[i])),.34)}
  const d=s.drum[i];if(d==='k')voice(R,R.music,t,.09,150,.4,null,45);else if(d==='s')hiss(R,R.music,t,.1,.13,.8);else if(d==='h')hiss(R,R.music,t,.03,.05,2.6)}
 // Qué toca ahora: cada mundo tiene su tema y los jefes el suyo.
 function wanted(){if(state==='scene'&&!Scene.within)return Scene.song;if(state==='menu')return 'menu';if(state==='end'||state==='splash')return null;const b=enemies.find(e=>e.type==='boss'&&!e.dead);if(b||Bosses.intro>0)return songs['j-'+b?.bossKind]?'j-'+b.bossKind:'jefe';return ['bosque','cripta','volcan','cumbre'][roomIndex()]}
 const level=()=>mode?0:state==='pause'?.18:state==='upgrade'||state==='relic'?.28:.5;
 function tick(){if(!ac||ac.state!=='running')return;const t=ac.currentTime,w=mode?null:wanted();
  O.music.gain.setTargetAtTime(level()*Math.min(duckTo,low?.3:1),t,low||t<ease?.3:.05);
  if(w!==song){song=w;step=0;next=t+.12}
  if(!song)return;if(next<t-.2)next=t+.05;
  const s=parsed[song],hurry=state==='play'&&typeof danger==='number'&&danger>.6?1.14:1,dt=60/s.bpm/4/hurry;
  while(next<t+.22){play(O,s,step,next,dt);step=(step+1)%(s.bars*16);next+=dt}}
 function start(){if(mode===2)return;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();O=rig(ac);setInterval(tick,50)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}}
 // Efecto genérico: tono de pulso que cae; los graves llevan ruido, como un golpe de consola.
 function tone(f=400,vol=.025,len=.06){if(mode===2||!ac||ac.state!=='running')return;const t=ac.currentTime,k=Math.round(f/40);if(t-(lastTone[k]??-1)<.045)return;lastTone[k]=t;busy=busy.filter(q=>q>t);if(busy.length>=10&&vol<.05)return;busy.push(t+len);
  const v=Math.min(.32,vol*2.2+.01);if(f<=150){hiss(O,O.fx,t,Math.max(.08,len),v*.8,f<100?.22:.45);voice(O,O.fx,t,len,f*1.6,v,null,f*.5)}else voice(O,O.fx,t,Math.max(.04,len),f,v,f>600?O.p25:O.p50,f*.55)}
 // Golpes de bola: 0 toque seco · 1 golpe · 2 mazazo grave. Cada fuerza espera un poco para no amontonarse.
 const hitAt=[0,0,0];
 function smack(R,w,t){const r=1+(Math.random()-.5)*.12;if(!w)return voice(R,R.fx,t,.08,430*r,.05,R.p25,250);if(w===1){hiss(R,R.fx,t,.05,.07,1.1*r);return voice(R,R.fx,t,.09,250*r,.17,null,105)}hiss(R,R.fx,t,.15,.16,.42*r);voice(R,R.fx,t,.24,165*r,.42,null,40);voice(R,R.fx,t,.05,760*r,.07,R.p25,190)}
 function hit(w){if(mode===2||!ac||ac.state!=='running')return;const t=ac.currentTime;if(t-hitAt[w]<[.07,.09,.16][w]||w<2&&t-hitAt[2]<.09)return;hitAt[w]=t;smack(O,w,t)}
 // Campanilla: arranca de golpe y se apaga sola, como el pulso de una consola al encenderse.
 function bell(R,t,len,f,vol){const o=R.c.createOscillator(),g=R.c.createGain();o.setPeriodicWave(R.p50);o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.002);for(let i=1;i<16;i++)g.gain.setValueAtTime(vol*(1-i/15),t+len*i/15);o.connect(g);g.connect(R.fx);o.start(t);o.stop(t+len+.02)}
 function jingle(R,name,t){let end=0;if(name==='ding'){bell(R,t,.075,hz(midi('C6')),.17);bell(R,t+.075,1.1,hz(midi('C7')),.17);return 1200}for(const q of jingles[name].split('|')){const [n,a,l]=q.split(' ');voice(R,R.fx,t+a/1000,l/1000,hz(midi(n)),.2,R.p25);voice(R,R.fx,t+a/1000,l/1000,hz(midi(n)-12),.14);end=Math.max(end,+a+ +l)}return end}
 let duck=0,low=false,ease=0;
 // Mientras Oliver para la partida para hablar, la música baja poco a poco y luego vuelve igual.
 const soft=v=>{if(low&&!v&&ac)ease=ac.currentTime+1.2;low=v};
 function fx(name){if(mode===2||!ac||ac.state==='closed')return;const end=jingle(O,name,ac.currentTime+.01);duckTo=.35;clearTimeout(duck);duck=setTimeout(()=>duckTo=1,end)}
 function setMode(m){mode=m;try{localStorage.setItem('toy-attack-muted',m===2?'1':'0');localStorage.setItem('toy-attack-music',m?'0':'1')}catch{}if(m!==2){start();tone(660,.05,.1)}if(ac)O.fx.gain.value=m===2?0:1;if(ac&&m)O.music.gain.setTargetAtTime(0,ac.currentTime,.02)}
 // El móvil corta el audio al cambiar de aplicación: se detiene al salir y vuelve al tocar.
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else start()});
 for(const e of ['pointerup','keydown'])window.addEventListener(e,()=>{if(ac&&ac.state!=='running')start()});
 return {start,tone,fx,hit,soft,get low(){return low},setMode,songs,jingles,parsed,get mode(){return mode},get song(){return song},get state(){return ac?ac.state:'none'},label:()=>['Música','Efectos','Mudo'][mode],icon:()=>['music','soundOn','soundOff'][mode],
  async render(name,sec){const c=new OfflineAudioContext(1,44100*sec,44100),R=rig(c);if(parsed[name]){const s=parsed[name],dt=60/s.bpm/4;for(let i=0;i*dt<sec;i++)play(R,s,i%(s.bars*16),i*dt+.01,dt)}else if(/^golpe\d$/.test(name))smack(R,+name[5],.01);else jingle(R,name,.01);return (await c.startRendering()).getChannelData(0)}}
})();
