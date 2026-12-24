// Regenera dist/toy-atlas.png y .json a partir del render 3D.
// Uso: node tools/bake-atlas.js   (necesita Playwright con Chromium)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const dist=path.join(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
const server=http.createServer((q,r)=>{const f=path.join(dist,q.url==='/'?'index.html':path.normalize(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(e?'':d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));await p.goto('http://localhost:'+server.address().port);await p.waitForFunction(()=>window.toy3D);
  const old=JSON.parse(fs.readFileSync(path.join(dist,'toy-atlas.json')));
  const res=await p.evaluate(old=>{
   const CELL=192,ids=Object.keys(old).filter(k=>!k.startsWith('h:')),out={},c=document.createElement('canvas');c.width=CELL*8;c.height=CELL*9;const g=c.getContext('2d');
   const place=(id,i,unit,img)=>{const x=i%8*CELL,y=Math.floor(i/8)*CELL;g.putImageData(img,x,y);out[id]={x,y,scale:CELL/unit}};
   state='paused';
   ids.forEach((id,i)=>{const [k,name]=[id[0],id.slice(2)];
    if(k==='e'){const boss=name.startsWith('boss-');place(id,i,boss?86:70,toy3D.bake('enemy',{type:boss?'boss':name,bossKind:name.slice(5),bossPhase:1,x:0,y:0,r:23,phase:1,hit:0,frozen:0,armor:3,cargo:true},CELL,boss?86:70))}
    else{const r={normal:8,bumper:23,triangle:23,spinner:24,target:21,multiball:24,blastpeg:14,icepeg:14,bankpeg:14}[name]||10;place(id,i,73,toy3D.bake('peg',{kind:name,x:0,y:0,r,dir:1,angle:0,storage:[],pulse:0,disabled:0,cooldown:0},CELL,73))}});
   ['normal','rapid','impact'].forEach((h,i)=>place('h:'+h,64+i,58,toy3D.bake('hero',{id:h},CELL,58)));
   return [out,c.toDataURL('image/png')]},old);
  fs.writeFileSync(path.join(dist,'toy-atlas.json'),JSON.stringify(res[0]));fs.writeFileSync(path.join(dist,'toy-atlas.png'),Buffer.from(res[1].split(',')[1],'base64'));
  console.log('ok',Object.keys(res[0]).length,'figuras',fs.statSync(path.join(dist,'toy-atlas.png')).size,'bytes');
 }finally{await b.close();server.close()}
});
