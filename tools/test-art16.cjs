const assert=require('node:assert/strict'),fs=require('fs'),sharp=require('sharp');
(async()=>{const j=JSON.parse(fs.readFileSync('dist/pocket-enemies54.json')),f=JSON.parse(fs.readFileSync('dist/pocket-frames.json')).floors,old=JSON.parse(fs.readFileSync('arte/pocket-enemies54/masters.json'));
 const m=await sharp('dist/pocket-enemies54.webp').metadata(),raw=await sharp('dist/pocket-enemies54.webp').ensureAlpha().raw().toBuffer();
 assert.equal(j.scale,2);assert.equal(j.color16,true);assert.equal(Object.keys(j.index).length,48);
 let min=1000,max=0;
 for(const [id,e] of Object.entries(j.index)){assert.equal(e.f.length,240,id);assert.ok(e.w<=Math.ceil(old[id.slice(2)].width*2/1.5)+1);assert.ok(e.h<=Math.ceil(old[id.slice(2)].height*2/1.5)+1);
  for(let i=0;i<e.f.length;i+=6){const [x,y,w,h,ox,oy]=e.f.slice(i,i+6);assert.ok(x>=0&&y>=0&&x+w<=m.width&&y+h<=m.height&&w>0&&h>0,id);assert.ok(Number.isInteger(ox)&&Number.isInteger(oy));}
  const [x,y,w,h]=e.f;let colors=new Set(),a=0;for(let Y=y;Y<y+h;Y++)for(let X=x;X<x+w;X++){let i=(Y*m.width+X)*4;if(raw[i+3]){colors.add(raw.slice(i,i+3).toString('hex'));a++}}assert.ok(a>40&&colors.size>=8,id);min=Math.min(min,colors.size);max=Math.max(max,colors.size)
 }
 const floor=await sharp('dist/pocket-floors.webp').metadata();assert.ok(f.color16);assert.equal(floor.width,f.cell*4);assert.equal(floor.height,f.height+f.wallH);
 const html=fs.readFileSync('dist/index.html','utf8');for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new Function(m[1]);assert.ok(html.indexOf('art16.js')<html.indexOf('pocket.js'));
 console.log('PASS: 48 enemies, 1,920 valid frames, '+min+'–'+max+' colours per idle sprite; original bounds; 4 terrain sheets; inline code syntax');
})().catch(e=>{console.error(e);process.exit(1)});
