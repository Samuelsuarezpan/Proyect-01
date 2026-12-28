/* Compile the approved, four-tone 320x568 title artwork into the game layers.
 * node tools/pack-pocket-siege-splash.cjs (requires sharp)
 */
const sharp=require('sharp'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),src=path.join(root,'arte/splash/pocket-siege-320.png'),W=320,H=568;
const tones=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]],dark=tones[0];
function inPoly(x,y,a){let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const [xi,yi]=a[i],[xj,yj]=a[j];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
(async()=>{
 const {data,info}=await sharp(src).removeAlpha().raw().toBuffer({resolveWithObject:true});if(info.width!==W||info.height!==H)throw Error('Wrong source size');
 const rgb=Buffer.from(data),scene=Buffer.from(rgb),layer=Buffer.alloc(W*H*4);
 const clean=Buffer.from(rgb); // remove isolated single pixels only where a clear majority surrounds them
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let k=(y*W+x)*3,c=tones.findIndex(p=>p.every((v,i)=>v===rgb[k+i]));let counts=[0,0,0,0],cross=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let j=((y+dy)*W+x+dx)*3,n=tones.findIndex(p=>p.every((v,i)=>v===rgb[j+i]));counts[n]++;if(Math.abs(dx)+Math.abs(dy)===1&&n===c)cross++}let m=counts.indexOf(Math.max(...counts));if(!cross&&counts[m]>=6)clean.set(tones[m],k)}
 clean.copy(scene);
 const isDark=k=>dark.every((v,i)=>v===clean[k+i]);
 function extract(name,rect,mask){let [x,y,w,h]=rect,n=0;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(!mask(i,j))continue;let k=(j*W+i)*3;if(isDark(k))continue;layer.set([...clean.subarray(k,k+3),255],(j*W+i)*4);scene.set(dark,k);n++}if(n<25)throw Error('Empty '+name)}
 // All cutouts are on the dark sky. Keep hard edges, never interpolate.
 const logo=[65,0,190,110],archer=[52,175,85,54],dragon=[135,83,185,123],orb=[185,188,23,27];
 extract('logo',logo,()=>true);
 // The mask excludes the castle wall beneath the archer.
 const ap=[[52,175],[91,175],[112,178],[135,197],[135,208],[122,212],[122,219],[113,227],[110,227],[101,228],[94,226],[83,228],[65,227],[65,222],[58,218],[52,205]];
 extract('archer',archer,(x,y)=>inPoly(x+.5,y+.5,ap));
 // Clip at the area of the flight path and clouds. Wings and claws remain independent.
 const dp=[[135,157],[137,136],[170,117],[188,114],[199,115],[203,109],[216,111],[234,108],[247,112],[254,97],[270,87],[294,82],[320,88],[320,174],[312,185],[299,195],[286,199],[272,200],[259,201],[246,204],[231,204],[229,198],[225,186],[207,181],[197,177],[184,182],[172,184],[165,183],[164,179],[158,172],[151,169],[145,162]];
 extract('dragon',dragon,(x,y)=>inPoly(x+.5,y+.5,dp));
 // Circular orb: remove the bright ball only, retaining the static action lines as artwork.
 extract('orb',orb,(x,y)=>((x-197)/11)**2+((y-204)/11)**2<=1);
 // The title prompt is its own native-pixel layer for blinking, including its original lettering.
 const start=[54,539,210,22];extract('start',start,()=>true);
 const logoBuf=Buffer.alloc(logo[2]*logo[3]*4);
 for(let y=0;y<logo[3];y++)for(let x=0;x<logo[2];x++){let k=((logo[1]+y)*W+logo[0]+x)*4;layer.copy(logoBuf,(y*logo[2]+x)*4,k,k+4)}
 // A one-pixel dark perimeter makes the logo readable on a lighter menu background.
 const orig=Buffer.from(logoBuf);for(let y=0;y<logo[3];y++)for(let x=0;x<logo[2];x++){let k=(y*logo[2]+x)*4;if(orig[k+3])continue;let on=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(x+i>=0&&x+i<logo[2]&&y+j>=0&&y+j<logo[3]&&orig[((y+j)*logo[2]+x+i)*4+3])on=true;if(on)logoBuf.set([...dark,255],k)}
 await sharp(scene,{raw:{width:W,height:H,channels:3}}).webp({lossless:true,effort:6}).toFile(path.join(dist,'pocket-splash.webp'));
 await sharp(layer,{raw:{width:W,height:H,channels:4}}).webp({lossless:true,effort:6}).toFile(path.join(dist,'pocket-splash-layers.webp'));
 await sharp(logoBuf,{raw:{width:logo[2],height:logo[3],channels:4}}).webp({lossless:true}).toFile(path.join(dist,'pocket-logo.webp'));
 const icon=await sharp(logoBuf,{raw:{width:logo[2],height:logo[3],channels:4}}).resize(912,528,{fit:'inside',kernel:'nearest'}).png().toBuffer();const m=await sharp(icon).metadata();
 await sharp({create:{width:1024,height:1024,channels:4,background:{r:16,g:44,b:32,alpha:1}}}).composite([{input:icon,left:Math.round((1024-m.width)/2),top:Math.round((1024-m.height)/2)}]).png().toFile(path.join(dist,'icon.png'));
 fs.writeFileSync(path.join(dist,'pocket-splash-layers.json'),JSON.stringify({width:W,height:H,logo,archer,dragon,orb,start}));
})().catch(e=>{console.error(e);process.exit(1)});
