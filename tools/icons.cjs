/* Iconos de V0.56: placa oscura y un objeto claro, como el inventario de una aventura portátil.
   Cada icono se dibuja en vector (32×32) y sale en dos tallas exactas, 36 y 18 píxeles, sin ampliar nunca.
   Uso: node tools/icons.cjs → dist/pocket-icons.webp + dist/pocket-icons.json (también las caras de los héroes). */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),K=8;
const G=['#000000','#555555','#aaaaaa','#ffffff'],TONES=[[16,44,32],[53,96,59],[139,172,80],[199,217,139]];
const f=(d,t=3)=>`<path d="${d}" fill="${G[t]}"/>`,s=(d,t=3,w=3)=>`<path d="${d}" fill="none" stroke="${G[t]}" stroke-width="${w}"/>`,o=(x,y,r,t=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${G[t]}"/>`,O=(x,y,r,t=3,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${G[t]}" stroke-width="${w}"/>`;
const M=q=>`<g transform="translate(32 0) scale(-1 1)">${q}</g>`,at=(x,y,z,q,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${q}</g>`;
const ball=(x,y,r)=>o(x,y,r,2)+o(x-r*.15,y-r*.15,r*.75,3)+o(x+r*.25,y+r*.3,r*.3,2);
const gem=f('M-8-9H8L13-3 0 12-13-3z',2)+f('M-8-9H0L-4-3H-13z',3)+f('M-4-3H5L0 12z',3)+f('M8-9L13-3H5z',1),skull=f('M16 4c8 0 12 5 12 11 0 4-2 6-4 7v5H8v-5c-2-1-4-3-4-7C4 9 8 4 16 4z')+f('M8 13h6v6H9zM18 13h6l-1 6h-5zM15 19h2l1 3h-4zM12 24h2v3h-2zM18 24h2v3h-2z',0)+f('M24 10c3 5 0 10-1 12l1 5h-3l1-6c3-3 3-7 2-11z',2);
const flame=f('M16 2c2 6 10 9 10 18a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 2-3 4-7 3-12z',2)+f('M16 12c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6l2 3c1-2 2-5 1-8z',3)+f('M16 21c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z',1);
const hammer=f('M5 5h20v11H5z',2)+f('M5 5h20v4H5z',3)+f('M22 5h5v11h-5z',3)+f('M3 7h4v7H3z',3)+s('M14 16v13',3,4)+s('M15.5 16v13',2,1),shield=f('M16 3l11 3v10c0 7-5 11-11 14C10 27 5 23 5 16V6z',2)+f('M16 3v27C10 27 5 23 5 16V6z',3)+f('M14.500 8h3v5h5v3h-5v8h-3v-8h-5v-3h5z',0);
const heart=f('M16 28L4 16C1 11 4 5 9 5c3 0 5 2 7 4 2-2 4-4 7-4 5 0 8 6 5 11z',3)+f('M28 16L16 28l-3-3c7-3 11-8 12-19 4 2 5 7 3 10z',2)+f('M8 9h4v2H9v3H7v-4z',2),clock=o(16,17,12,2)+o(16,17,9.500,3)+s('M16 10v7l5 3',0,2.500)+f('M13 2h6v3h-6z',3);
const bolt=f('M19 2L6 18h8l-3 12L26 13h-8l5-11z',3)+f('M23 2l-5 11h8L11 30l1.500-6L20 16h-6l6-14z',2),sword=f('M23 3h6v6L15 23l-6-6z',3)+f('M29 3v6L15 23l-3-3L28 4z',2)+s('M6 15l11 11',2,3.500)+s('M10 22l-5 5',3,4)+o(5,27,2.500,2);
const arrow=(q=3)=>s('M0-11V9',2,2.500)+f('M0-14L5-6H-5z',q)+f('M-4 11V6L0 3l4 3v5L0 8z',q),rays=[...Array(8)].map((_,i)=>at(16,16,1,f(i%2?'M-2-9L0-13 2-9z':'M-2.500-9L0-16 2.500-9z',i%2?2:3),i*45)).join(''),flake=[0,60,120].map(a=>at(16,16,1,s('M0-13V13',3,2.600)+s('M-4-11L0-7 4-11M-4 11L0 7 4 11',3,2.200),a)).join('')+o(16,16,3,2);
const skullS=at(16,16,.6,at(-16,-16,1,skull));
const I={
 damage:sword,
 speed:f('M12 5h9v12l7 4v4H11z',3)+f('M18 5h3v12l7 4h-6l-4-3z',2)+f('M10 26h19v3H10z',2)+f('M11 8L3 5l2 4-3 0 3 4-2 1 5 3h3z',3)+s('M3 21h5M1 25h7',2,2),
 caliber:ball(18,18,11)+f('M7 3l5 6H9v5H5V9H2z',3),
 spread:ball(16,8,5)+ball(6.500,17,4.500)+ball(25.500,17,4.500)+s('M16 28v-10M13 28L9 24M19 28l4-4',2,2.400),
 wave:rays+o(16,16,7,2)+o(16,16,4.500,3),
 impact:f('M6 10h20v12l-4 6H11l-5-6z',3)+f('M6 21h20l-4 7H11z',2)+s('M11 10v7M16 10v7M21 10v7',0,1.600)+f('M4 15h9v5H4z',3)+s('M5 20.500h9',0,1.600)+s('M8 6L6 2M16 6V1M24 6l2-4',2,2.400),
 explosive:flame,electric:bolt,frost:flake,
 split:ball(16,8,5.500)+ball(7,25,4.500)+ball(25,25,4.500)+s('M13 14l-4 5M19 14l4 5',2,2.600),
 venom:f('M12 3h8v3h-1v6l7 11c1 3 0 6-3 6H9c-3 0-4-3-3-6l7-11V6h-1z',3)+f('M10 19h12l3 5c0 2-1 3-2 3H9c-1 0-2-1-2-3z',1)+o(12,23,1.800,3)+o(18,21,1.400,3)+o(20,25,1.300,3),
 metal:shield+s('M20 2l-5 9 5 4-6 6 3 9',0,2.600)+s('M24 10l5-3M24 17l5 1',3,2),
 rebound:f('M3 3h4v26H3z',2)+f('M3 3h2v26H3z',3)+s('M25 5L10 14l12 8',2,2.600)+ball(23,24,5),
 shards:f('M16 3l4 8-4 5-4-5z',3)+f('M29 13l-5 8-6-1 2-6z',2)+f('M26 29l-9-3v-6l6 1z',3)+f('M6 29l9-3v-6l-6 1z',2)+f('M3 13l5 8 6-1-2-6z',3),
 echo:o(16,16,3.500,3)+O(16,16,8,2,2.200)+O(16,16,13,3,2.200)+f('M14 0h4v32h-4z',0)+o(16,16,3.500,3)+f('M16 1l3 4h-6zM16 31l3-4h-6z',2),
 heavy:hammer,
 light:f('M28 3C16 3 7 9 7 20l2 3c11 0 18-7 19-20z',3)+f('M28 3C20 9 12 15 9 23c11 0 18-7 19-20z',2)+s('M26 5C18 10 9 17 4 29',0,1.800)+s('M9 21L4 29',3,2.600),
 sniper:f('M2 16C8 7 24 7 30 16 24 25 8 25 2 16z',3)+o(16,16,6.500,1)+o(16,16,3,0)+o(18,14,1.700,3)+s('M4 9L15 5 28 9',2,2.800)+s('M16 25v5M9 24l-2 4M23 24l2 4',2,2.200),
 gemMagnet:s('M7 4v12a9 9 0 0 0 18 0V4',3,6)+f('M4 3h6v5H4zM22 3h6v5h-6z',1)+at(16,10,.42,gem),
 miner:s('M3 13C9 3 21 2 29 9',3,4.500)+s('M8 8c5-4 12-4 17-1',2,1.500)+s('M18 7L7 29',2,4)+at(24,23,.42,gem),
 collector:f('M4 13c0-10 24-10 24 0z',3)+f('M4 15h24v13H4z',2)+f('M4 15h24v3H4z',3)+f('M8 5h3v23H8zM21 5h3v23h-3z',1)+f('M13 13h6v8h-6z',3)+f('M15 15h2v4h-2z',0),
 gemBlast:rays+o(16,16,9.500,0)+at(16,17,.66,gem),
 gemSplit:at(11,12,.62,gem)+at(21,20,.72,`<path d="M-9-10H9L15-3 0 14-15-3z" fill="#000"/>`+gem),
 heal:heart,gem:at(16,16,1,gem),skull,
 flag:s('M8 3v27',2,3)+f('M9 4c6-3 9 4 18 1l-3 6 3 6c-9 3-12-4-18-1z',3)+f('M9 13c6-3 9 4 16 1l2 3c-9 3-12-4-18-1z',2),
 trophy:f('M8 4h16v8c0 6-4 8-8 8s-8-2-8-8z',3)+f('M18 4h6v8c0 6-4 8-8 8 3-3 3-9 2-16z',2)+s('M8 6H3c0 6 2 8 6 9M24 6h5c0 6-2 8-6 9',2,2.200)+f('M14 20h4v4h5v5H9v-5h5z',3),
 clock,target:O(16,16,12,3,3)+O(16,16,6.500,2,2.500)+o(16,16,2.500,3),
 cannon:f('M2 24c6-4 22-4 28 0 0 6-28 6-28 0z',2)+f('M8 22C11 15 10 7 21 2c-2 7 2 12 3 20-5 2-11 2-16 0z',3)+f('M8 18c5 2 10 2 15 0l1 4c-5 2-11 2-16 0z',1)+f('M14 18h5v4h-5z',3),
 play:f('M8 3l20 13L8 29z',3)+f('M8 20l14-8 6 4L8 29z',2),
 music:s('M12 24V7l15-3v17',3,3)+f('M12 6l15-3v5l-15 3z',3)+o(8.500,24.500,4.500,3)+o(23.500,21.500,4.500,3)+o(8.500,25.500,3,2)+o(23.500,22.500,3,2),soundOn:f('M3 11h6l8-7v24l-8-7H3z',3)+s('M21 11c3 3 3 7 0 10M25 7c6 5 6 13 0 18',2,2.600),soundOff:f('M3 11h6l8-7v24l-8-7H3z',2)+s('M21 12l8 8M29 12l-8 8',3,3),
 swipe:f('M10 6v20L1 16zM22 6v20l9-10z',3)+f('M12 14h8v4h-8z',2),redo:s('M26 16a10 10 0 1 1-4-8',3,3.600)+f('M27 1v11H16z',3),home:f('M16 3l14 12h-4v13H6V15H2z',3)+f('M13 18h6v10h-6z',0),
 multi:ball(9,10,6)+ball(22,12,6)+ball(15,23,6),lock:s('M10 14V9a6 6 0 0 1 12 0v5',2,3.500)+f('M6 14h20v15H6z',3)+f('M14 18h4v3h-1v5h-2v-5h-1z',0),
 wind:s('M3 11h15c6 0 6-8 1-8-3 0-4 2-3 4M3 17h23c5 0 5 8 0 8-3 0-4-2-3-4M3 23h12c4 0 4 6 0 6',3,2.800),
 coin:o(16,16,13,2)+o(15,15,11.500,3)+o(16,16,7.500,2)+f('M14.500 11h4v11h-4z',3)+f('M12.500 12.500l3-2v3z',3),
 // Taller
 rhythm:s('M8 3c14 6 14 20 0 26',3,3.500)+s('M8 3v26',2,1.400)+at(18,16,1,arrow(3),90),
 wall:f('M3 6h5v4h5V6h6v4h5V6h5v23H3z',3)+s('M3 15h26M3 22h26M10 10v5M22 10v5M16 15v7M9 22v7M23 22v7',0,1.700)+f('M4 23.500h4.500V29H4zM17 16h12v5H17z',2),
 scroll:f('M7 5h18v22H7z',3)+f('M4 3h24v5H4zM4 25h24v5H4z',2)+f('M16 10l2 4 4 .6-3 3 .8 4.400-3.800-2-3.800 2 .8-4.400-3-3 4-.6z',1),
 staff:s('M13 14L4 29',2,3.500)+o(20,11,8,2)+o(19,10,5.800,3)+o(22,13,2,1)+s('M12 6l-3-3M28 19l3 3M29 5l2-2',3,2),
 hunter:at(16,16,1,arrow(2),45)+at(16,16,1,arrow(2),-45)+o(16,16,8.500,0)+skullS,
 luck:[0,90,180,270].map(a=>at(16,14,1,f('M0 0C-9-3-8-12-3-12-1-12 0-10 0-10S1-12 3-12C8-12 9-3 0 0z',a%180?2:3),a)).join('')+s('M16 15c1 6 3 11 7 14',3,2.600),
 dice:f('M16 2l13 7v14l-13 7L3 23V9z',1)+f('M16 2l13 7-13 7L3 9z',3)+f('M3 9l13 7v14L3 23z',2)+`<g fill="#000"><ellipse cx="16" cy="9" rx="3" ry="1.800"/><ellipse cx="7" cy="15" rx="1.600" ry="2.200"/><ellipse cx="12" cy="24" rx="1.600" ry="2.200"/></g>`+o(22.500,20,2,3),
 // Reliquias
 breath:f('M31 8L20 3 9 4 4 11l5 1-6 5 9 0 3 3 7-2 1-4 8 0z',3)+f('M9 4L4 11l5 1-6 5 9 0 3-6z',2)+f('M19 7h4v3h-4z',0)+f('M25 16c4 3 6 7 4 12-2 3-9 3-11 0-2-4 1-7 3-9 0 2 1 3 2 3 2-1 2-4 2-6z',2)+f('M24 21c3 2 3 7 0 8-3 0-4-4 0-8z',3),
 jelly:f('M4 27c-1-6 3-8 4-14 1-6 5-9 9-9s8 3 8 9c1 6 5 8 3 14-6 3-18 3-24 0z',3)+f('M28 27c-6 3-18 3-24 0l1-4c7 3 17 2 21-5 2 3 3 5 2 9z',2)+f('M12 13h3v5h-3zM19 13h3v5h-3z',0)+s('M12 21c3 2 7 2 9 0',0,1.700)+f('M11 7h4v2h-4z',2),
 horn:f('M27 3c1 13-5 23-20 26l-4-9C15 20 23 14 27 3z',3)+f('M27 3c1 13-5 23-20 26l-2-4C17 23 24 16 27 3z',2)+s('M8 19l4 8M15 16l5 6M21 11l5 4',0,1.700),
 web:s('M16 2v28M2 16h28M6 6l20 20M26 6L6 26',2,1.700)+s('M16 9l5 2 2 5-2 5-5 2-5-2-2-5 2-5zM16 3l9 4 4 9-4 9-9 4-9-4-4-9 4-9z',3,1.900)+o(16,16,2.600,3),
 rune:f('M9 3h14l5 8-2 18H6L4 11z',2)+f('M9 3h14l3 5H11L8 29H6L4 11z',3)+s('M13 25V10l7 5-7 4M13 19l7 6',0,2.400),
 bricks:f('M3 4h12v7H3zM17 4h12v7H17zM3 13h6v7H3zM11 13h11v7H11zM24 13h5v7h-5zM3 22h12v7H3zM17 22h12v7H17z',2)+f('M3 4h12v3H3zM17 4h12v3H17zM11 13h11v3H11zM3 22h12v3H3z',3)+o(23,11,6.500,0)+at(23,11,1,f('M-1.500 5V-1H-5L0-6 5-1H1.500V5z',3)),
 crown:f('M3 9l7 6 6-11 6 11 7-6-3 17H6z',3)+f('M29 9l-3 17H16V12l1-6 5 9z',2)+f('M6 23h20v5H6z',2)+o(16,20,2.500,0)+o(9,20,1.600,0)+o(23,20,1.600,0)+o(16,4,2,3)+o(3.500,8.500,2,3)+o(28.500,8.500,2,3),
 hourglass:f('M5 2h22v4H5zM5 26h22v4H5z',2)+f('M8 7h16c0 5-3 7-6 9 3 2 6 4 6 9H8c0-5 3-7 6-9-3-2-6-4-6-9z',3)+f('M11 10h10c-1 2-3 3-5 5-2-2-4-3-5-5zM10 25c1-3 4-4 6-5 2 1 5 2 6 5zM15 15h2v6h-2z',1),
 phoenix:f('M16 30c-3-4-3-7-2-10C6 20 2 14 2 4c3 5 7 7 12 7 0-4-1-7 2-9 3 2 2 5 2 9 5 0 9-2 12-7 0 10-4 16-12 16 1 3 1 6-2 10z',3)+f('M30 4c0 10-4 16-12 16 1 3 1 6-2 10-1-6 0-12 2-16 5 0 9-4 12-10z',2)+o(16,7,1.400,0),
 ghost:f('M16 3c8 0 11 6 11 13v13l-4-4-3 4-4-4-4 4-3-4-4 4V16C5 9 8 3 16 3z',3)+f('M27 16v13l-4-4-3 4-1-1c5-6 5-15 2-23 4 2 6 6 6 11z',2)+f('M10 12h4v6h-4zM18 12h4v6h-4zM14 21h4v2h-4z',0),
 amulet:s('M6 2c0 8 4 12 10 12S26 10 26 2',2,2.400)+o(16,20,10,2)+o(16,20,7.500,1)+f('M16 13l2 5 5 .5-4 3.500 1.300 5L16 24.500 11.700 27 13 22l-4-3.500 5-.5z',3),
 // Poderes
 meteor:o(12,20,9.500,2)+o(11,19,7,3)+o(9,17,1.800,1)+o(13.500,21.500,2.200,1)+f('M30 2L16 9l4 1-1 2 5-1-2 5 2-1 0 5z',3)+s('M22 3l-7 4M29 11l-4 7',2,2),
 arrows:at(8,14,.9,arrow(3),180)+at(16,18,1,arrow(3),180)+at(24,13,.9,arrow(3),180)+s('M3 29h26',1,2),
 smash:at(15,12,.8,at(-15,-16,1,hammer))+f('M2 30l5-6 3 2 2-5 4 4 4-4 2 5 3-2 5 6z',2)+s('M3 22l-2-3M29 22l2-3',3,2)
};
const svg=(n,art)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 32 32"><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;
async function badge(art,N,bare){ // placa de N píxeles con el dibujo dentro
 const b=N>20?3:2,n=N-b*2,{data}=await sharp(Buffer.from(svg(n*K,art))).ensureAlpha().raw().toBuffer({resolveWithObject:true}),px=new Int8Array(N*N).fill(-1),c=N>20?2:1;
 if(!bare)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const e=Math.min(x,y,N-1-x,N-1-y),q=Math.min(x,N-1-x)+Math.min(y,N-1-y);if(q<c)continue;px[y*N+x]=e===0||q===c?0:N>20&&(e===1||q===c+1)?(y>N/2?1:2):0}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const t=[0,0,0,0];let on=0;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const k=((y*K+j)*n*K+x*K+i)*4;if(data[k+3]<128)continue;on++;t[Math.round(data[k]/85)]++}if(on<K*K*.5)continue;px[(y+b)*N+x+b]=t.indexOf(Math.max(...t))}
 return px}
// Caras de los héroes: recortes del dibujo de referencia (tools/heroes.cjs).
const heroes=require('./heroes.cjs'),faces=['normal','rapid','impact'],face=async(id,N,rays=true)=>heroes.face(id,N,rays);
module.exports={ids:Object.keys(I)};
if(require.main===module)(async()=>{
 const names=Object.keys(I),cols=12,rows=Math.ceil((names.length+3)/cols),B=36,A=112,W=cols*B,Y2=rows*B,Y3=Y2+rows*18,H=Y3+A*2,buf=Buffer.alloc(W*H*4),index={},put=(px,N,X,Y,map=t=>t)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=px[y*N+x];if(t<0)continue;const k=((Y+y)*W+X+x)*4;TONES[map(t)].forEach((v,c)=>buf[k+c]=v);buf[k+3]=255}};
 const all=[...names.map(id=>[id,N=>badge(I[id],N)]),...faces.map(id=>['face-'+id,N=>face(id,N,false)])];
 for(const [i,[id,make]] of all.entries()){const x=i%cols,y=i/cols|0;put(await make(36),36,x*36,y*36);put(await make(18),18,x*18,Y2+y*18);index['i:'+id]={x:x*18,y:Y2+y*18,w:18,h:18};index['i:'+id+'+']={x:x*36,y:y*36,w:36,h:36}}
 for(const [i,id] of faces.entries())index['face:'+id]={x:i*A,y:Y3,w:A,h:A,off:Y3+A};
 // Los retratos grandes del selector están dibujados a mano en dist/pocket-icons.webp: se copian tal cual.
 const D=path.join(__dirname,'..','dist'),from=JSON.parse(fs.readFileSync(path.join(D,'pocket-icons.json'))).index['face:normal'].y,kept=await sharp(path.join(D,'pocket-icons.webp')).ensureAlpha().extract({left:0,top:from,width:A*3,height:A*2}).raw().toBuffer();
 for(let y=0;y<A*2;y++)kept.copy(buf,(Y3+y)*W*4,y*A*12,(y+1)*A*12);
 ['..00000..','.0333330.','033000330','030333020','030333020','033000220','.0332220.','..00000..'].forEach((q,y)=>[...q].forEach((t,x)=>{if(t!=='.'){const k=((Y3+y)*W+336+x)*4;TONES[t].forEach((v,c)=>buf[k+c]=v);buf[k+3]=255}}));
 await sharp(buf,{raw:{width:W,height:H,channels:4}}).webp({lossless:true,effort:6}).toFile(path.join(__dirname,'..','dist','pocket-icons.webp'));
 // Reliquias en grande (72 puntos) para su pantalla, en el orden de dist/relics.js.
 const R=['breath','jelly','horn','web','rune','bricks','crown','hourglass','phoenix','ghost','amulet'],big=Buffer.alloc(R.length*72*72*4);
 for(const [i,id] of R.entries()){const p=await badge(I[id],72,true),o=p.slice();for(let y=0;y<72;y++)for(let x=0;x<72;x++)if(o[y*72+x]<0&&[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>x+a>=0&&x+a<72&&y+b>=0&&y+b<72&&o[(y+b)*72+x+a]>=0))p[y*72+x]=0;for(let y=0;y<72;y++)for(let x=0;x<72;x++){const t=p[y*72+x];if(t<0)continue;const k=(y*R.length*72+i*72+x)*4;TONES[t].forEach((v,c)=>big[k+c]=v);big[k+3]=255}}
 await sharp(big,{raw:{width:R.length*72,height:72,channels:4}}).webp({lossless:true,effort:6}).toFile(path.join(D,'relics.webp'));
 fs.writeFileSync(path.join(__dirname,'..','dist','pocket-icons.json'),JSON.stringify({w:W,h:H,index}));console.log(names.length,'iconos',W+'x'+H)
})().catch(e=>{console.error(e);process.exit(1)});
