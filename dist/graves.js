/* Cementerio: las seis mejores partidas quedan como tumbas, con el héroe, el tiempo y quién acabó con ella.
   localStorage 'toy-attack-graves-v1': [{t, hero, by}]; `by` es la figura del culpable. */
const Graves=(()=>{
 const KEY='toy-attack-graves-v1',MAX=6,T=['#102c20','#35603b','#8bac50','#c7d98b'];
 let list=[],by='',last=null;
 try{const m=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(m))list=m.filter(g=>g&&Number(g.t)>0).map(g=>({t:Number(g.t),hero:starters_ok(g.hero),by:String(g.by||'')})).slice(0,MAX)}catch{}
 function starters_ok(h){return ['normal','rapid','impact','oliver'].includes(h)?h:'normal'}
 const blame=id=>by=id;
 function add(t){last={t,hero:starter,by};list.push(last);list.sort((a,b)=>b.t-a.t);list=list.slice(0,MAX);try{localStorage.setItem(KEY,JSON.stringify(list))}catch{}}
 // Quién acabó con la partida, en palabras.
 const killer=q=>q.by.startsWith('b:')?Practice.list.find(p=>p[0]===q.by.slice(2))?.[1]||'':q.by?nice(Book.family(q.by.slice(2))||''):'';
 function show(back){state='menu';Narrative.visit('graves',list.length?'some':'none');const said=q=>starters.find(s=>s.id===q.hero).name+', '+clock(q.t)+(killer(q)?', cayó ante '+killer(q):'');
  const pic=(i,h,cls)=>'<div role="img" aria-label="'+said(list[i])+'">'+Fort.art('tumba',h,i,cls)+'</div>',top=list[0]&&list[0].hero!=='oliver';
  Fort.open('graves',{title:'TUMBAS',back,html:(list.length?(top?pic(0,206,'first')+(killer(list[0])?'<p class="fTip">Cayó ante '+killer(list[0])+'</p>':''):'')+'<div class="fGrid two">'+list.map((q,i)=>i||!top?pic(i,118,'slab'):'').join('')+'</div>':Fort.icon('ghost',{cls:'mid'})+'<p class="fTip">Aquí quedarán tus mejores partidas.</p>')+(Saga.done.arthur?Fort.row({id:'kin',icon:'ghost',text:'Lápidas',note:'antiguas'}):'')});
  const kin=panel.querySelector('#kin');if(kin)kin.onclick=()=>Scene.play([{art:Saga.done.family?'lapidas:3':'lapidas:1',hold:true}],()=>show(back))}
 const emblem={normal:'staff',rapid:'hunter',impact:'smash',oliver:'metal'};
 // La mejor partida lleva la lápida pintada de su héroe; las demás, un arco con su emblema. Devuelve false si falta algún dibujo.
 function stone(g,w,h,i){const q=list[i],B=Fort.B;if(!q)return;B(g,0,0,0,w,h);const c=w>>1,name=starters.find(s=>s.id===q.hero).name.toUpperCase(),by=killer(q),A=window.cartoonArt;
  if(h>=200){const k=Tomb.paint(g,q.hero,c);if(!k)return false;const x=c-118+k;Pocket.text(g,name,x,82,8,T[0],'center',1);Pocket.text(g,clock(q.t),x,103,32,T[0],'center',1);Pocket.text(g,'RÉCORD',x,121,8,T[1],'center',1);return}
  const W=Math.min(w-6,122),x=c-(W>>1),R=W>>1,arch=(t,m,top,bot)=>{for(let y=top;y<bot;y++){const u=R-(y-top),r=W/2-m,s=y-top<26?Math.round(r-Math.sqrt(Math.max(0,1-((26-(y-top))/26)**2))*r):0;if(r-s>0)B(g,t,x+m+s,y,(r-s)*2,1)}};
  arch(3,0,2,h-8);arch(2,2,4,h-8);arch(0,7,10,h-8);arch(1,9,12,58);
  const ic=A?.frames?.mini['i:'+emblem[q.hero]+'+'];if(ic){if(!pics[q.hero]){const im=new Image();im.src=(Fort.icon(emblem[q.hero]).match(/url\(([^)]+)/)||[])[1]||'';pics[q.hero]=im}const im=pics[q.hero];if(!im.complete||!im.naturalWidth)return false;g.imageSmoothingEnabled=false;g.drawImage(im,c-18,18)}
  Fort.ivy(g,x+6,14,7,i);Fort.ivy(g,x+W-10,26,5,i+7);
  B(g,0,x-1,57,W+2,17);B(g,3,x+1,59,W-2,13);B(g,2,x+1,70,W-2,2);Pocket.text(g,name,c,65,8,T[0],'center',1);
  Pocket.text(g,clock(q.t),c,84,32,T[3],'center',1);if(by)Pocket.text(g,by,c,99,8,T[2],'center',1);
  B(g,2,0,h-9,w,1);B(g,1,0,h-8,w,8);for(let k=2;k<w;k+=7){B(g,2,k,h-12+k*3%3,1,6);B(g,3,k+2,h-14+k%4,1,7)}
  if(q===last)B(g,3,c-20,h-4,40,2)}
 const pics={};
 return {add,blame,show,stone,killer,get list(){return list},get by(){return by},wipe(){list=[];last=null;try{localStorage.removeItem(KEY)}catch{}}};
})();
