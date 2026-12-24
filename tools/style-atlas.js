// Genera en arte/ el atlas de estilo y las láminas para trabajar el arte con otra IA.
// Uso: node tools/style-atlas.js   (necesita Playwright con Chromium)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const dist=path.join(__dirname,'../dist'),out=path.join(__dirname,'../arte'),mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
const E=(id,n)=>['enemy',id,n],B=(id,n)=>['boss',id,n],H=(id,n)=>['hero',id,n],P=(id,n)=>['peg',id,n];
// Orden fijo: de izquierda a derecha y de arriba abajo.
const sheets={
 '01-heroes-jefes':{cols:4,rows:3,items:[H('normal','Mago'),H('rapid','Pícaro'),H('impact','Guerrero'),B('frost','Dragón'),B('tar','Rey Slime'),B('breaker','Minotauro'),B('split','Reina Araña'),E('crab','Araña'),E('sweeper','Araña azul'),E('crystalline','Gólem de cristal'),E('shard','Gólem de lava'),E('carrier','Cofre mimo')]},
 '02-slimes-goblins':{cols:4,rows:3,items:[E('bud','Slime'),E('mini','Slime pequeño'),E('splitter','Slime divisor'),E('fuser','Slime fusor'),E('fused','Slime fusionado'),E('regen','Slime planta'),E('runner','Goblin'),E('thief','Goblin ladrón'),E('saboteur','Goblin saboteador'),E('builder','Goblin constructor'),E('explosive','Diablillo bomba'),E('ember','Diablillo de fuego')]},
 '03-murcielagos-huesos-orcos':{cols:4,rows:3,items:[E('zigzag','Murciélago'),E('jumper','Murciélago verde'),E('skater','Murciélago turquesa'),E('cog','Esqueleto'),E('linked','Esqueleto maldito'),E('pusher','Esqueleto con cuernos'),E('tank','Orco'),E('brute','Orco bruto'),E('breaker','Orco demoledor'),E('ghost','Fantasma'),E('parasite','Fantasma parásito'),E('chameleon','Fantasma camaleón')]},
 '04-caballeros-magos':{cols:4,rows:3,items:[E('shield','Caballero escudo'),E('shell','Caballero acorazado'),E('protector','Caballero protector'),E('deflector','Caballero dorado'),E('healer','Seta curandera'),E('breeder','Seta madre'),E('commander','Mago comandante'),E('generator','Mago de rayos'),E('magnetic','Mago magnético'),E('cryo','Mago de hielo'),E('artillery','Mago artillero')]},
 '05-piezas':{cols:5,rows:4,items:[['normal','Pivote'],['boost','Impulso'],['fragile','Frágil'],['crystal','Cristal'],['multiplier','Multiplicador'],['elastic','Elástico'],['divider','Divisor'],['magnet','Imán'],['elemental','Elemental'],['teleport','Portal'],['blastpeg','Explosivo'],['icepeg','Hielo'],['bankpeg','Banco'],['triangle','Rampa'],['spinner','Girador'],['target','Diana'],['bumper','Rebotador'],['multiball','Multiorbe'],['deflect','Desviador']].map(a=>P(...a))}
};
const icons=['damage','speed','caliber','spread','wave','impact','explosive','electric','frost','split','venom','metal','rebound','shards','echo','heavy','light','sniper','gemMagnet','miner','collector','gemBlast','gemSplit','heal','gem','skull','flag','trophy','clock','cannon'];
const KEY='#ff00ff',worlds=['Bosque','Cripta','Volcán','Cumbre Helada'];
const save=(n,u)=>fs.writeFileSync(path.join(out,n),Buffer.from(u.split(',')[1],'base64'));
const server=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(dist,u==='/'?'index.html':path.normalize(u));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})}).listen(0,async()=>{
 const url='http://localhost:'+server.address().port,b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const open=async()=>{const p=await b.newPage({viewport:{width:420,height:860},deviceScaleFactor:2});p.on('pageerror',e=>console.error(e.message));await p.addInitScript(()=>{window.toyQuality=2});await p.goto(url);await p.waitForFunction(()=>window.toy3D);await p.waitForTimeout(1200);return p};
  const [p,w]=await Promise.all([open(),open()]);
  // Láminas: cada figura centrada en su celda, sin texto y con fondo liso para recortar.
  const res=await p.evaluate(([sheets,icons,KEY])=>{
   state='paused';const art={},png={},clipped=[];
   for(const [name,s] of Object.entries(sheets)){
    const CELL=name.startsWith('05')?384:512,c=document.createElement('canvas');c.width=s.cols*CELL;c.height=s.rows*CELL;const g=c.getContext('2d');g.fillStyle=KEY;g.fillRect(0,0,c.width,c.height);
    s.items.forEach(([k,id],i)=>{
     const r={normal:8,bumper:23,triangle:23,spinner:24,target:21,multiball:24,blastpeg:14,icepeg:14,bankpeg:14}[id]||10,big=k==='peg'?Math.max(36,r*3.4):k==='hero'?80:k==='boss'?110:98,px=CELL*2;
     const o=k==='hero'?{id}:k==='peg'?{kind:id,x:0,y:0,r,dir:1,angle:0,storage:[],pulse:0,disabled:0,cooldown:0}:{type:k==='boss'?'boss':id,bossKind:id,bossPhase:1,x:0,y:0,r:23,phase:1,hit:0,frozen:0,armor:3,cargo:true};
     const img=toy3D.bake(k==='boss'?'enemy':k,o,px,big);let x0=px,y0=px,x1=0,y1=0;for(let y=0;y<px;y++)for(let x=0;x<px;x++)if(img.data[(y*px+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
     if(x0<2||y0<2||x1>px-3||y1>px-3)clipped.push(id);
     const t=document.createElement('canvas');t.width=t.height=px;t.getContext('2d').putImageData(img,0,0);const bw=x1-x0+1,bh=y1-y0+1,q=Math.min(CELL*.84/bw,CELL*.84/bh),dw=bw*q,dh=bh*q;g.imageSmoothingQuality='high';
     g.drawImage(t,x0,y0,bw,bh,i%s.cols*CELL+(CELL-dw)/2,Math.floor(i/s.cols)*CELL+(CELL-dh)/2,dw,dh);
     const a=document.createElement('canvas');a.width=Math.ceil(bw/2);a.height=Math.ceil(bh/2);const ag=a.getContext('2d');ag.imageSmoothingQuality='high';ag.drawImage(t,x0,y0,bw,bh,0,0,a.width,a.height);art[k+':'+id]=a.toDataURL()});
    png[name]=c.toDataURL()}
   const c=document.createElement('canvas');c.width=6*256;c.height=5*256;const g=c.getContext('2d');g.fillStyle=KEY;g.fillRect(0,0,c.width,c.height);
   icons.forEach((id,i)=>{const o=document.createElement('canvas'),get=HTMLCanvasElement.prototype.getContext;/* mismo dibujo del juego, ampliado */
    const make=document.createElement.bind(document);document.createElement=t=>{const e=make(t);if(t==='canvas'){let real=e.getContext.bind(e);e.getContext=(...a)=>{const k=real(...a);if(e.width===144){e.width=e.height=432;const sc=k.scale.bind(k);let first=true;k.scale=(x,y)=>{if(first){first=false;sc(x*3,y*3)}else sc(x,y)}}return k}}return e};
    delete iconCache[id];const im=iconBitmap(id);document.createElement=make;delete iconCache[id];g.imageSmoothingQuality='high';g.drawImage(im,i%6*256+20,Math.floor(i/6)*256+20,216,216);art['icon:'+id]=im.toDataURL()});
   png['06-iconos']=c.toDataURL();return {art,png,clipped}},[sheets,icons,KEY]);
  for(const [n,u] of Object.entries(res.png))save(n+'.png',u);
  if(res.clipped.length)console.log('AVISO recortadas:',res.clipped.join(' '));
  // Mundos vacíos y una partida real.
  const boards=[];await w.evaluate(()=>{document.querySelector('#overlay').style.display='none';document.body.style.background='#000'});
  const clip=await w.evaluate(()=>{const r=canvas.getBoundingClientRect(),k=r.width/W;return {x:r.x+6*k,y:r.y+64*k,width:408*k,height:(FLOOR-64)*k}});
  for(let i=0;i<4;i++){await w.evaluate(i=>{state='menu';enemies=[];pegs=[];balls=[];fx=[];labels=[];time=i*ROOM_TIME+30;gunX=targetX=210;draw()},i);await w.waitForTimeout(500);boards.push('data:image/png;base64,'+(await w.screenshot({clip})).toString('base64'))}
  await w.reload();await w.waitForFunction(()=>window.toy3D);await w.waitForTimeout(800);await w.click('#go');
  await w.evaluate(()=>{hasDragged=true;while(time<24&&state!=='end'){if(state==='upgrade'){chooseCannonUpgrade(cannonOffer.at(-1));continue}const e=enemies.filter(e=>!e.dead&&e.y<FLOOR).sort((a,b)=>a.y-b.y)[0];if(e)targetX=clamp(e.x,27,393);update(1/120);if(time>9&&state==='play'&&enemies.filter(e=>e.y<FLOOR-20).length>11)break}state='paused';draw()});
  await w.waitForTimeout(400);const game='data:image/png;base64,'+(await w.screenshot()).toString('base64');
  const q=await b.newPage({viewport:{width:1200,height:900},deviceScaleFactor:2});await q.goto(url+'/toy-atlas.json');
  const css='<style>@font-face{font-family:G;src:url('+url+'/vendor/germania-one.woff2)}*{box-sizing:border-box;margin:0}body{font-family:G;background:#4a2c20;color:#ffd766}img{display:block}</style>';
  await q.setContent(css+'<div style="display:flex;width:1200px;height:900px;background:#120b12;gap:8px;padding:8px">'+boards.map(x=>'<div style="flex:1;overflow:hidden;border-radius:10px"><img src="'+x+'" style="width:100%;height:100%;object-fit:cover;object-position:top"></div>').join('')+'</div>');await q.evaluate(()=>document.fonts.ready);await q.screenshot({path:path.join(out,'07-mundos.png')});
  // Atlas de estilo: todo en una sola imagen.
  const fig=(k,n,h)=>'<figure style="width:'+(h+22)+'px;text-align:center"><div style="height:'+h+'px;display:flex;align-items:flex-end;justify-content:center"><img src="'+res.art[k]+'" style="max-height:100%;max-width:100%;filter:drop-shadow(0 5px 3px #0006)"></div><figcaption style="font-size:16px;color:#fff1cf;margin-top:5px;white-space:nowrap">'+n+'</figcaption></figure>';
  const box=(t,x,st='')=>'<section style="background:#2c1a16;border:2px solid #e0ab45;border-radius:14px;padding:12px 14px;'+st+'"><h2 style="font-weight:400;font-size:21px;margin-bottom:8px">'+t+'</h2>'+x+'</section>',row=(x,j='space-between')=>'<div style="display:flex;justify-content:'+j+';flex-wrap:wrap;gap:8px 4px">'+x+'</div>';
  const pals=[['Contorno','#1d1238'],['Madera','#5a3724'],['Oro','#e0ab45'],['Pergamino','#efd6a2'],['Slime','#5fd45a'],['Hielo','#5cc4f2'],['Fuego','#ff5a36'],['Magia','#a45ae0'],['Bosque','#3f8f58'],['Cripta','#5a5487'],['Volcán','#6b3a3a'],['Cumbre','#4a7fae']];
  const fam=[['enemy:bud','Slime'],['enemy:runner','Goblin'],['enemy:tank','Orco'],['enemy:cog','Esqueleto'],['enemy:zigzag','Murciélago'],['enemy:ghost','Fantasma'],['enemy:shield','Caballero'],['enemy:commander','Mago oscuro'],['enemy:healer','Seta'],['enemy:explosive','Diablillo'],['enemy:crab','Araña'],['enemy:crystalline','Gólem'],['enemy:carrier','Cofre mimo'],['enemy:fused','Variante']];
  await q.setViewportSize({width:1600,height:1200});
  await q.setContent(css+'<div id="s" style="width:1600px;height:1200px;padding:18px;display:grid;grid-template-columns:1fr 440px;gap:14px;background:repeating-linear-gradient(90deg,#0000 0 78px,#1a0d0a66 78px 80px),linear-gradient(#5a3724,#331d17)"><div style="display:flex;flex-direction:column;gap:12px;justify-content:space-between"><h1 style="font-weight:400;font-size:46px;line-height:1">Toy Attack · Atlas de estilo</h1><div style="display:flex;gap:12px">'+box('Héroes',row(fig('hero:normal','Mago',112)+fig('hero:rapid','Pícaro',112)+fig('hero:impact','Guerrero',112)),'flex:1')+box('Jefes',row(fig('boss:frost','Dragón',128)+fig('boss:tar','Rey Slime',118)+fig('boss:breaker','Minotauro',118)+fig('boss:split','Reina Araña',118)),'flex:1.5')+'</div>'+box('Criaturas',row(fam.map(a=>fig(a[0],a[1],118)).join('')))+
   box('Piezas del tablero',row([['normal','Pivote'],['crystal','Cristal'],['teleport','Portal'],['blastpeg','Explosivo'],['icepeg','Hielo'],['bumper','Rebotador'],['spinner','Girador'],['triangle','Rampa'],['multiball','Multiorbe']].map(a=>fig('peg:'+a[0],a[1],74)).join('')))+
   box('Iconos de habilidad',row(icons.slice(0,24).map(i=>'<img src="'+res.art['icon:'+i]+'" width="70" style="margin:0 8px">').join('')))+
   box('Paleta',row(pals.map(([n,c])=>'<div style="text-align:center;font-size:14px;color:#fff1cf"><div style="width:76px;height:42px;border-radius:8px;border:3px solid #1d1238;background:'+c+'"></div>'+n+'<br><span style="font:12px monospace">'+c+'</span></div>').join('')))+'</div><div style="display:flex;flex-direction:column;gap:12px">'+box('En el juego','<div style="height:700px;display:flex;justify-content:center"><img src="'+game+'" style="height:100%;border-radius:8px"></div>')+box('Mundos','<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'+boards.map((x,i)=>'<div style="text-align:center;font-size:14px;color:#fff1cf"><img src="'+x+'" style="width:100%;height:290px;object-fit:cover;object-position:top;border-radius:6px;margin-bottom:4px">'+worlds[i]+'</div>').join('')+'</div>','flex:1')+'</div></div>');
  await q.evaluate(async()=>{await document.fonts.load('20px G');await document.fonts.ready});await q.waitForTimeout(300);
  console.log('desborde',await q.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
  await q.screenshot({path:path.join(out,'00-atlas-estilo.png')});
  fs.writeFileSync(path.join(out,'orden.json'),JSON.stringify({fondo:KEY,laminas:{...Object.fromEntries(Object.entries(sheets).map(([k,s])=>[k,{columnas:s.cols,filas:s.rows,orden:s.items.map(([t,id,n])=>({tipo:t,id,nombre:n}))}])),'06-iconos':{columnas:6,filas:5,orden:icons.map(id=>({tipo:'icon',id}))}}},null,1));
  console.log(fs.readdirSync(out).map(f=>f+' '+Math.round(fs.statSync(path.join(out,f)).size/1024)+'K').join('\n'));
 }finally{await b.close();server.close()}
});
