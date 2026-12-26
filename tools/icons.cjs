/* Approved four-tone Pocket Siege item artwork.
 * Usage: node tools/icons.cjs
 * Rebuild the 63 icons at 18/36px and the 11 relics at 72px from the
 * native-pixel source, preserving hero portraits, atlas indices and unused cells.
 */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..','dist'),S=path.join(__dirname,'..','arte','pocket-refresh','icon-art.png');
const palette=new Set(['16,44,32','53,96,59','139,172,80','199,217,139']);
const raw=f=>sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});
(async()=>{
 const spec=JSON.parse(fs.readFileSync(path.join(D,'pocket-icons.json')));
 const [old,art]=await Promise.all([raw(path.join(D,'pocket-icons.webp')),raw(S)]);
 if(old.info.width!==432||old.info.height!==548||art.info.width!==792||art.info.height!==396)throw Error('Atlas dimensions changed; update the source mapping first');
 const out=Buffer.from(old.data),W=old.info.width,SW=art.info.width;
 let count=0;
 for(const [id,e] of Object.entries(spec.index)){
  if(!id.startsWith('i:')||id.startsWith('i:face-'))continue;
  if(e.x+e.w>432||e.y+e.h>324)throw Error('Invalid icon coordinates: '+id);
  for(let y=0;y<e.h;y++){const start=((e.y+y)*SW+e.x)*4;art.data.copy(out,((e.y+y)*W+e.x)*4,start,start+e.w*4)}
  count++;
 }
 if(count!==126)throw Error('Expected 126 icon cells; got '+count);
 const relics=art.data.subarray(324*SW*4);
 for(const buf of [out,relics])for(let i=0;i<buf.length;i+=4){if(buf[i+3]!==0&&buf[i+3]!==255)throw Error('Partial alpha');if(buf[i+3]&&!palette.has([...buf.subarray(i,i+3)].join(',')))throw Error('Palette mismatch')}
 // Encode into memory first, so sharp never reads and writes the same file.
 const [icons,large]=await Promise.all([
  sharp(out,{raw:{width:432,height:548,channels:4}}).webp({lossless:true,effort:5}).toBuffer(),
  sharp(relics,{raw:{width:792,height:72,channels:4}}).webp({lossless:true,effort:5}).toBuffer()
 ]);
 fs.writeFileSync(path.join(D,'pocket-icons.webp'),icons);
 fs.writeFileSync(path.join(D,'relics.webp'),large);
 console.log('Rebuilt 63 icons (126 cells) and 11 relics; portraits unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
