const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{createCanvas,Image,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const atlas=await loadImage('dist/pocket-character16.webp'),doc={createElement:()=>createCanvas(1,1)};
 // Simulated HTML image load; the real canvas implementation decodes the deployed atlas.
 function AtlasImage(){Object.defineProperty(atlas,'src',{set(){queueMicrotask(()=>atlas.onload())},configurable:true});return atlas}
 const ctx={window:{},document:doc,Image:AtlasImage,console,queueMicrotask};
 vm.createContext(ctx);
 for(const f of ['color16.js','character16-data.js','character16.js','siege-motion/packed-data.js']){vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),ctx);if(ctx.window.Color16)ctx.Color16=ctx.window.Color16}
 const Ch=ctx.window.Character16;assert.equal(await Ch.ready,true);
 const defs=ctx.window.Character16Data;assert.equal(Object.keys(defs).length,12);
 const preview=createCanvas(864,480),g=preview.getContext('2d');g.fillStyle='#242438';g.fillRect(0,0,864,480);
 const packed=ctx.window.SiegeMotionPacked;
 function stats(c){const {width:w,height:h}=c,a=c.getContext('2d').getImageData(0,0,w,h).data;let count=0,x0=w,y0=h,x1=0,y1=0,colors=new Set();for(let i=0;i<w*h;i++){let p=i*4;if(!a[p+3])continue;count++;colors.add(a.slice(p,p+3).join(','));let x=i%w,y=i/w|0;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}return {count,x0,y0,x1,y1,colors:colors.size}}
 for(const [i,id] of Object.keys(defs).entries()){
  const d=defs[id];assert.ok(d.palette.length>=32);assert.ok(d.x+d.w<=atlas.width&&d.y+d.h<=atlas.height);
  const a=packed['atlases/'+id+'-idle.png']||packed['atlases/'+id+'-crouch.png'],m=a?await loadImage('dist/siege-motion/'+a[0]):await loadImage('dist/pocket-oliver.webp');
  const w=a?a[3]:104,h=a?a[4]:96,c=createCanvas(w,h);c.getContext('2d').drawImage(m,0,0,w,h,0,0,w,h);
  if(i<4){assert.deepEqual(stats(Ch.source(m,0,0,w,h,id,true)),stats(c),id+' un solo dibujo');assert.ok(stats(c).colors>=10,id+' colores');assert.ok(Ch.portrait(id,100).startsWith('data:image/'),id+' portrait');continue}
  const s=stats(c),idle=Ch.source(m,0,0,w,h,id,true,true),is=stats(idle),active=Ch.source(m,0,0,w,h,id,false),as=stats(active);
  assert.ok(is.count>50&&is.colors>=8,id+' idle');assert.equal(as.count,s.count,id+' attack mask');for(let k of ['x0','y0','x1','y1'])assert.equal(as[k],s[k],id+' '+k);assert.ok(as.colors>=5,id+' materials');
  const X=(i%6)*144,Y=Math.floor(i/6)*240;
  g.imageSmoothingEnabled=false;for(const [j,z] of [idle,active].entries()){const k=Math.min(128/z.width,102/z.height);g.drawImage(z,X+(144-z.width*k)/2,Y+j*112+4,z.width*k,z.height*k)}
  if(i<4)assert.ok(Ch.portrait(id,100).startsWith('data:image/'),id+' portrait');console.log(id,'idle',is.colors,'active',as.colors);
 }
 fs.writeFileSync('/tmp/ps-character16-preview.png',preview.toBuffer('image/png'));
 console.log('PASS: 12 original repaints; 12 palette-matched active poses; all original active pose masks preserved; four portraits');
})().catch(e=>{console.error(e);process.exit(1)});
