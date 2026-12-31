/* Render actual gameplay drawing functions and packed art in a controlled dense board scene.
   Preview is not an interactive device screenshot. Tests exercise colour, grayscale and two CVD simulations. */
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const atlas=await loadImage('dist/pocket-character16.webp'),doc={createElement:()=>createCanvas(1,1)};
 function AtlasImage(){Object.defineProperty(atlas,'src',{set(){queueMicrotask(()=>atlas.onload())},configurable:true});return atlas}
 const z={window:{},document:doc,Image:AtlasImage,console,queueMicrotask};vm.createContext(z);
 for(const f of ['color16.js','art16.js','character16-data.js','character16.js','gameplay-color.js','pocket.js','pocket-pegs.js']){
  vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),z);Object.assign(z,z.window)
 }
 await z.Character16.ready;const G=z.GameplayColor,P=z.Pocket,art={enemies54:JSON.parse(fs.readFileSync('dist/pocket-enemies54.json')),cast:JSON.parse(fs.readFileSync('dist/pocket-cast.json')),enemies54Sheet:await loadImage('dist/pocket-enemies54.webp'),castSheet:await loadImage('dist/pocket-cast.webp')};z.window.cartoonArt=art;
 const grid=await loadImage('dist/pocket-floors.webp'),F=JSON.parse(fs.readFileSync('dist/pocket-frames.json')).floors,W=420,H=710;
 const floor=createCanvas(grid.width,grid.height),fg=floor.getContext('2d');fg.drawImage(grid,0,0);let fd=fg.getImageData(0,0,grid.width,F.height);G.groundPixels(fd.data);fg.putImageData(fd,0,0);
 const luminance=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const simulations=[['Normal',[[1,0,0],[0,1,0],[0,0,1]]],['Protanopia',[[.152,1.053,-.205],[.115,.786,.099],[-.004,-.048,1.052]]],['Deuteranopia',[[.367,.861,-.228],[.28,.673,.047],[-.012,.043,.969]]],['Escala de grises',[[.213,.715,.072],[.213,.715,.072],[.213,.715,.072]]]];
 const cv=(rgb,m)=>m.map(r=>Math.max(0,Math.min(255,r.reduce((a,v,i)=>a+v*rgb[i],0))));
 // Test maximum background luminance against friendly ball glint, danger line and aim in all four render modes.
 const unique=new Set();for(let i=0;i<fd.data.length;i+=4)unique.add((fd.data[i]<<16)|(fd.data[i+1]<<8)|fd.data[i+2]);
 for(const [name,m] of simulations){let min=Infinity,aim=Infinity;
  for(const color of unique){let bg=luminance(cv([color>>16,(color>>8)&255,color&255],m));min=Math.min(min,contrast(bg,luminance(cv(hex(G.C.paper),m))));aim=Math.min(aim,contrast(bg,luminance(cv(hex(G.C.aim),m))))}
  assert.ok(min>=4.5,name+' paper '+min);assert.ok(aim>=3,name+' sight '+aim);
  console.log(name,'minimum paper contrast',min.toFixed(2),'sight contrast',aim.toFixed(2));
 }
 assert.notDeepEqual(G.peg({kind:'normal'}),G.peg({kind:'normal',lamp:true}));
 assert.notDeepEqual(G.peg({kind:'normal'}),G.peg({kind:'normal',disabled:1}));
 const scene=(biome)=>{let c=createCanvas(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle=G.C.ink;g.fillRect(0,0,W,H);g.fillStyle='#41455e';g.fillRect(0,29,W,91);
  for(let y=116;y<H-35;y+=F.height){g.drawImage(floor,biome*F.cell,0,F.cell,F.height,12,y,W-24,F.height)}
  for(let y=116;y<H-35;y+=F.wallH){g.drawImage(grid,biome*F.cell,F.height,F.wall,F.wallH,0,y,12,F.wallH);g.drawImage(grid,biome*F.cell+F.wall,F.height,F.wall,F.wallH,W-12,y,12,F.wallH)}
  // Hero and data strip, composed using the actual game atlas / rendering methods.
  const h=z.Character16Data.rapid;g.drawImage(atlas,h.x,h.y,h.w,h.h,176,35,68,82);
  g.fillStyle=G.C.paper;g.font='bold 14px monospace';g.fillText('02:47',12,20);g.fillText('♥ ♥ ♡',90,20);g.fillText('◆ 128',180,20);g.fillText('NIV 4',332,20);g.fillStyle=G.C.aim;g.fillRect(12,26,247,3);
  for(let x=0;x<W;x+=21){g.fillStyle='#25263b';g.fillRect(x,108,15,12);g.fillStyle='#999bad';g.fillRect(x+1,109,13,3)}
  G.dangerLine(g,12,216,W-24);g.fillStyle=G.C.ink;g.fillRect(315,201,83,14);g.fillStyle=G.C.danger;g.font='bold 11px monospace';g.fillText('PELIGRO',324,212);
  for(let y=126;y<260;y+=15)G.sight(g,210,y,1.8);
  const pegRows=[['normal','bumper','multiball','normal'],['boost','crystal','divider','blastpeg'],['normal','icepeg','magnet','normal']];
  pegRows.forEach((row,j)=>row.forEach((kind,i)=>{let x=54+i*102,y=282+j*89+(i%2?10:-10);P.pegs(g,{kind,x,y,r:kind==='bumper'?17:13,lamp:j===0&&i===0,disabled:j===2&&i===3?1:0,cooldown:0,hits:3,storage:[{}],pulse:j===1&&i===2?.8:0,dir:1},1, {time:2.5,calm:true,triangle:()=>[]})}));
  const enemies=[['e:bud',62,192,15,.8],['e:breaker',350,245,21,.24],['e:healer',109,348,18,.8],['e:artillery',310,436,18,.35],['e:bee',57,518,15,.9],['e:ghost',197,508,17,.4],['e:chameleon',355,526,17,.75],['e:turtle',112,617,19,.65],['e:cryo',270,628,17,.9]];
  for(let [id,x,y,r,hp] of enemies){P.shade(g,x,y+r,r,1);P.sprite(g,art,id,0,x,y+r+2,1);G.health(g,x-r,y+r+5,r*2,5,hp)}
  const shots=[[210,180,{}],[170,320,{frost:true}],[242,369,{explosive:true}],[310,481,{electric:true}],[140,460,{venom:true}],[260,565,{split:true}]];
  for(const [x,y,b] of shots)P.ball(g,{x,y,r:7,trail:[[x-12,y-39],[x-8,y-27],[x-4,y-15]],chainHits:0,...b},1);
  G.hostile(g,275,225,10,-70,-180);
  const GEM=['..00000..','.0333220.','033322220','000000000','.0322210.','..02210..','...010...','....0....'];for(const [x,y] of [[92,450],[330,579],[157,561]])P.bitmap(g,'fx:gem',()=>GEM,x,y,1,G.P.loot);
  g.fillStyle=G.C.ink;g.fillRect(0,H-35,W,35);g.fillStyle=G.C.paper;g.font='bold 13px monospace';g.fillText('PODER',12,H-13);g.fillStyle=G.C.gold;g.fillRect(68,H-24,224,14);g.fillStyle=G.C.ink;g.fillRect(240,H-22,50,10);g.fillStyle=G.C.paper;g.fillText('A',315,H-13);return c;
 };
 const board=scene(0),preview=createCanvas(W*2,H*2),pg=preview.getContext('2d');for(let i=0;i<4;i++)pg.drawImage(scene(i),i%2*W,Math.floor(i/2)*H);
 fs.writeFileSync(process.argv[2]||'/tmp/pocket-gameplay-biomes.png',preview.toBuffer('image/png'));
 const cvd=createCanvas(W*2,H*2),cg=cvd.getContext('2d');for(const [i,[name,m]] of simulations.entries()){cg.drawImage(board,i%2*W,Math.floor(i/2)*H);let d=cg.getImageData(i%2*W,Math.floor(i/2)*H,W,H);for(let j=0;j<d.data.length;j+=4)d.data.set(cv([...d.data.slice(j,j+3)],m),j);cg.putImageData(d,i%2*W,Math.floor(i/2)*H);cg.fillStyle='#191b32';cg.fillRect(i%2*W,Math.floor(i/2)*H+H-34,W,34);cg.fillStyle='#fff4db';cg.font='bold 15px monospace';cg.fillText(name,i%2*W+12,Math.floor(i/2)*H+H-12)}
 fs.writeFileSync(process.argv[3]||'/tmp/pocket-gameplay-cvd.png',cvd.toBuffer('image/png'));console.log('PASS: 4 biome compositions + 4 simulated visual modes');
})().catch(e=>{console.error(e);process.exit(1)});
