/* Suelo vivo: cada mundo se genera una vez como textura con relieve (color + altura) y
   después se ilumina y se desplaza en cada fotograma. Solo es visual: no lee ni cambia reglas. */
window.WorldBG=(()=>{
 const TW=1024,TH=2048,STRIPS=32;
 const vs='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
 const lib=`precision highp float;varying vec2 v;
 float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
 float n(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h1(mod(i,r)),h1(mod(i+vec2(1,0),r)),f.x),mix(h1(mod(i+vec2(0,1),r)),h1(mod(i+1.,r)),f.x),f.y);}
 float fbm(vec2 u,vec2 r){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(u*r,r);r*=2.;u+=.0;a*=.5;}return s/.97;}
 // Celdas: x distancia al centro, y distancia al borde, zw identificador.
 vec4 cell(vec2 u,vec2 r,float j){vec2 p=u*r,i=floor(p),f=fract(p),mg,mr,id=vec2(0);float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h2(mod(i+g,r))-.5)*j,q=g+o-f;float l=dot(q,q);if(l<d){d=l;mr=q;mg=g;id=mod(i+g,r);}}
  float e=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),o=.5+(h2(mod(i+g,r))-.5)*j,q=g+o-f,w=q-mr;if(dot(w,w)>1e-4)e=min(e,dot(.5*(mr+q),normalize(w)));}
  return vec4(sqrt(d),e,id);}
 `;
 // u va de 0 a 1 en horizontal y de 0 a 2 en vertical; todo se repite sin costura.
 const bakeFs=lib+`uniform float world;
 void main(){vec2 u=vec2(v.x,v.y*2.),A=vec2(1,1);vec3 c;float h;
  vec2 w=vec2(fbm(u,vec2(4)),fbm(u+vec2(.37,.61),vec2(4)))-.5;float big=fbm(u+w*.10,vec2(3)),fine=fbm(u,vec2(48)),grit=n(u*vec2(256),vec2(256));
  if(world<.5){ // bosque: hierba, tierra, piedras y hojas caídas
   float bl=n((u+w*.12)*vec2(150,42),vec2(150,42)),b2=n((u+w.yx*.12)*vec2(64,190),vec2(64,190)),grass=bl*.55+b2*.45;
   float soil=smoothstep(.53,.66,big+(fine-.5)*.22);
   vec3 g=mix(vec3(.10,.17,.075),vec3(.27,.37,.15),grass*.75+fine*.35);g=mix(g,g*vec3(1.22,1.02,.72),smoothstep(.4,.7,fbm(u+.3,vec2(7))));
   vec3 s=mix(vec3(.17,.125,.085),vec3(.33,.25,.17),fine*.75+grit*.25);c=mix(g,s,soil);h=mix(.42+grass*.34,.26+fine*.20,soil);
   vec4 k=cell(u+w*.02,vec2(22),.9);float q=h1(k.zw+3.),rad=.12+.24*h1(k.zw+9.),st=.75*step(.88,q)*smoothstep(rad,rad-.09,k.x);c=mix(c,mix(vec3(.17,.15,.125),vec3(.29,.26,.21),fine),st);h=mix(h,.55+.45*sqrt(max(0.,1.-k.x*k.x/(rad*rad))),st);
   vec2 lp=u*34.,li=floor(lp),lf=fract(lp)-.5;vec2 lr=h2(mod(li,vec2(34))+7.);float an=lr.x*6.28;lf-=(lr-.5)*.35;lf=mat2(cos(an),-sin(an),sin(an),cos(an))*lf;float leaf=step(.80,h1(mod(li,vec2(34))+21.))*smoothstep(.03,-.02,length(vec2(lf.x,lf.y*2.3+lf.x*lf.x*1.2))-.24);
   c=mix(c,mix(vec3(.44,.27,.10),vec3(.36,.36,.12),lr.y)*(.75+fine*.5)*(1.-.35*smoothstep(.02,.0,abs(lf.y))),leaf);h=mix(h,.78,leaf);
  }else if(world<1.5){ // cripta: losas gastadas con musgo y grietas
   vec2 p=u*vec2(4,7)+w*.05;float row=floor(p.y);p.x+=mod(row,2.)*.5+(h1(vec2(mod(row,14.),2.))-.5)*.3;vec2 id=vec2(mod(floor(p.x),4.),mod(row,14.)),f=fract(p);
   float sp=h1(id+40.);if(sp>.72){f.x=fract(f.x*2.);id.x+=.5;}
   vec2 e=min(f,1.-f)*vec2(sp>.72?.125:.25,.143);float d=min(e.x,e.y)+(fine-.5)*.012,slab=smoothstep(.003,.016,d);
   float t=h1(id+5.);vec4 k=cell(u+w*.05,vec2(5),1.);float crack=smoothstep(.030,.0,k.y+(fine-.5)*.03)*step(.45,h1(k.zw+1.));
   c=mix(vec3(.21,.205,.25),vec3(.33,.32,.375),t*.6+fine*.6);c*=.86+.28*grit;h=.45+t*.12+fine*.22;h-=crack*.25*slab;c*=1.-crack*.5;
   float moss=smoothstep(.50,.70,big+(1.-slab)*.12+(fine-.5)*.3);c=mix(c,mix(vec3(.11,.16,.12),vec3(.20,.27,.17),fine),moss*.7);
   c=mix(vec3(.065,.06,.085),c,slab);h=mix(.08,h,slab);
  }else if(world<2.5){ // volcán: costra de basalto; altura muy baja = lava
   vec4 k=cell(u+w*.09,vec2(5),.95),k2=cell(u+w*.05,vec2(17),.95);float live=smoothstep(.55,.66,big),edge=k.y+(fine-.5)*.075;
   float gap=smoothstep(.0,.052,edge),sm=smoothstep(.0,.09,k2.y+(fine-.5)*.08);
   c=mix(vec3(.105,.085,.09),vec3(.225,.175,.17),fine*.8+h1(k.zw)*.25);c*=.80+.4*grit;c*=.72+.28*sm;h=.40+h1(k.zw)*.14+fine*.26-(1.-sm)*.12;
   c=mix(c,vec3(.27,.235,.22),smoothstep(.62,.85,fbm(u+.2,vec2(9)))*.5);h=max(.24,h);
   h=mix(mix(.22,.0,live),h,gap);c=mix(vec3(.05,.03,.035),c,gap);
  }else{ // cumbre: hielo con fracturas profundas y nieve acumulada
   vec4 k=cell(u+w*.16,vec2(3,3),1.),k2=cell(u+w*.10+.2,vec2(8),1.);float cr=smoothstep(.035,.0,k.y+(fine-.5)*.018),c2=smoothstep(.028,.0,k2.y)*.45*step(.5,h1(k2.zw));
   float deep=fbm(u+w*.25,vec2(4));c=mix(vec3(.07,.17,.27),vec3(.25,.42,.54),smoothstep(.25,.75,deep)*.85+fine*.2);c=mix(c,vec3(.50,.66,.74),max(cr,c2)*.62);h=.36+deep*.10+fine*.05-cr*.10;
   float drift=n((u+w*.2)*vec2(14,40),vec2(14,40)),snow=.85*smoothstep(.60,.74,big+(fine-.5)*.20+(drift-.5)*.10);c=mix(c,mix(vec3(.40,.50,.58),vec3(.58,.66,.72),fine*.6+drift*.4),snow);h=mix(h,.62+drift*.20+fine*.14,snow);
  }
  gl_FragColor=vec4(c,h);}`;
 const noiseFs=lib+'void main(){gl_FragColor=vec4(fbm(v,vec2(4)),fbm(v+.31,vec2(6)),fbm(v+.67,vec2(3,9)),fbm(v+.13,vec2(12)));}';
 const viewFs=`precision highp float;varying vec2 v;uniform sampler2D A,B,N;uniform float t,k,wa,wb,s,sn,ar;
 // Un mundo iluminado. q: posición en pantalla (0-1, 0-ar hacia abajo).
 vec3 world(sampler2D T,float w,vec2 q){
  vec2 u=vec2(q.x,(q.y+s)*.5),e=vec2(1./1024.,1./2048.)*1.6;vec4 m=texture2D(T,u);float hx=texture2D(T,u+vec2(e.x,0)).a-texture2D(T,u-vec2(e.x,0)).a,hy=texture2D(T,u+vec2(0,e.y)).a-texture2D(T,u-vec2(0,e.y)).a;
  vec3 nn=normalize(vec3(-hx*2.6,-hy*2.6,1.)),c=m.rgb;vec2 g=vec2(q.x,q.y+sn);float up=q.y/ar;
  if(w<.5){ // sol entre las copas de los árboles, mecidas por el viento
   vec2 sw=vec2(sin(t*.55),cos(t*.43))*.018;float a=texture2D(N,g*.55+sw+t*.006).r,b=texture2D(N,g*.95-sw*1.6+.4).g,sun=smoothstep(.47,.63,a*.6+b*.4);
   float d=max(0.,dot(nn,normalize(vec3(-.5,-.6,.75))));c*=mix(vec3(.50,.60,.62),vec3(1.45,1.34,.98),sun)*(.35+.80*d);
  }else if(w<1.5){ // antorchas en los laterales y niebla baja
   vec3 l=vec3(.42,.43,.60)*(.35+.65*max(0.,dot(nn,normalize(vec3(.2,-.5,.8)))));
   for(int i=0;i<3;i++){float f=float(i);vec2 p=vec2(mod(f,2.)<.5?-.03:1.03,ar*(.16+f*.33));vec3 L=vec3(p-q,.22);float r=length(L),fl=.82+.12*sin(t*7.3+f*2.1)+.09*sin(t*12.7+f*4.);l+=vec3(1.25,.66,.28)*fl*max(0.,dot(nn,L/r))/(1.+r*r*11.);}
   c*=l*1.35;float fog=texture2D(N,g*vec2(.5,.7)+vec2(t*.012,t*.004)).r*texture2D(N,g*vec2(.8,1.)-vec2(t*.017,0.)).b;c=mix(c,vec3(.25,.25,.36),smoothstep(.20,.42,fog)*.42);
  }else if(w<2.5){ // lava que respira bajo la costra
   float d=max(0.,dot(nn,normalize(vec3(-.4,-.6,.7))));c*=.40+.85*d;
   float fl=texture2D(N,g*1.3+vec2(t*.013,-t*.022)).r,f2=texture2D(N,g*2.4-vec2(t*.02,t*.011)).a,hot=smoothstep(.19,.03,m.a),pulse=.80+.20*sin(t*.9+fl*9.);
   c=mix(c,mix(vec3(.42,.07,.02),vec3(.86,.34,.07),smoothstep(.36,.64,fl*.6+f2*.4))*pulse*.78,hot);
   float near=0.;for(int i=0;i<6;i++){float a=float(i)*1.047;near+=smoothstep(.20,.02,texture2D(T,u+vec2(cos(a),sin(a)*.5)*.022).a);}c+=vec3(.27,.065,.015)*near/6.*pulse*(1.-hot);
   c+=vec3(.05,.03,.025)*smoothstep(.5,.75,texture2D(N,g*.7+vec2(.0,t*.02)).b);
  }else{ // brillo frío que recorre el hielo y ventisca a ras de suelo
   float d=max(0.,dot(nn,normalize(vec3(-.5,-.5,.7))));c*=.36+.62*d;float ic=smoothstep(.56,.46,m.a),gl=smoothstep(.54,.66,texture2D(N,g*.6+vec2(t*.016,t*.010)).r);c+=vec3(.10,.17,.20)*gl*ic;
   float wd=texture2D(N,vec2(g.x*.8-t*.075,g.y*2.2+t*.022)).b*.6+texture2D(N,vec2(g.x*1.5-t*.13,g.y*3.6+.3)).b*.4;c=mix(c,vec3(.62,.72,.80),smoothstep(.54,.78,wd)*.22);
  }
  return c;}
 void main(){vec2 q=vec2(v.x,(1.-v.y)*ar);vec3 c=world(A,wa,q);if(k<1.)c=mix(world(B,wb,q),c,k);
  float x=abs(v.x-.5)*2.;c*=1.-.34*x*x*x;c*=1.-.22*smoothstep(.16,.0,1.-v.y)-.18*smoothstep(.2,.0,v.y); // sombra de los bordes
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.90);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.86)),1.);}`;
 let cv,gl,view,bake,noise,tex=[],done=[0,0,0,0],fb,dead=false,scale=1.6,slow=0,last=0;
 function prog(fs){const p=gl.createProgram();for(const [ty,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(ty);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return {p,u}}
 function texture(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t}
 function target(t,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h)}
 function init(){
  cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)throw Error('sin WebGL');
  cv.addEventListener('webglcontextlost',()=>{dead=true;setTimeout(()=>{dead=false;cv=null},3000)});
  tex=[];done=[0,0,0,0];gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  view=prog(viewFs);bake=prog(bakeFs);const np=prog(noiseFs);fb=gl.createFramebuffer();noise=texture(256,256);target(noise,256,256);gl.useProgram(np.p);gl.drawArrays(gl.TRIANGLES,0,3)}
 // La textura se genera por franjas para no dar tirones.
 function step(i,count){if(done[i]>=STRIPS)return;if(!tex[i])tex[i]=texture(TW,TH);target(tex[i],TW,TH);gl.useProgram(bake.p);gl.uniform1f(bake.u.world,i);gl.enable(gl.SCISSOR_TEST);const h=TH/STRIPS;
  for(;count-->0&&done[i]<STRIPS;done[i]++){gl.scissor(0,done[i]*h,TW,h);gl.drawArrays(gl.TRIANGLES,0,3)}gl.disable(gl.SCISSOR_TEST)}
 // w,h en unidades del juego; scroll en las mismas unidades.
 function render(o){
  if(dead)return null;
  try{
   if(!cv)init();step(o.i,STRIPS);if(o.k<1)step(o.prev,STRIPS);const next=(o.i+1)%4;step(done[next]<STRIPS?next:Math.max(0,done.findIndex(d=>d<STRIPS)),1);
   const now=performance.now(),dt=now-last;last=now;if(dt<200){slow=slow*.97+(dt>24?.03:0);if(slow>.6&&scale>1.01&&!window.bgScale){scale=Math.max(1,scale-.3);slow=0}} // móviles lentos: menos resolución
   const W=Math.round(o.w*Math.min(window.bgScale||scale,o.dpr)),H=Math.round(o.h*Math.min(window.bgScale||scale,o.dpr));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(view.p);const u=view.u;[[tex[o.i],u.A],[o.k<1?tex[o.prev]:tex[o.i],u.B],[noise,u.N]].forEach(([t,l],n)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l,n)});gl.activeTexture(gl.TEXTURE0);
   gl.uniform1f(u.t,o.calm?0:now/1000%3600);gl.uniform1f(u.k,o.k);gl.uniform1f(u.wa,o.i);gl.uniform1f(u.wb,o.prev);gl.uniform1f(u.s,o.scroll/o.w%2);gl.uniform1f(u.sn,o.scroll/o.w%40);gl.uniform1f(u.ar,o.h/o.w);gl.drawArrays(gl.TRIANGLES,0,3);
   return cv;
  }catch(e){console.warn('Fondo vivo no disponible',e);dead=true;return null}
 }
 return {render,info:()=>({scale,done:[...done]})};
})();
