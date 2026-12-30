const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=n=>fs.readFileSync(__dirname+'/../dist/'+n+'.js','utf8');
let clock=1000,act=5;const nodes={};class Elem{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this._text='';const tags=new Set();this.classList={add:(...q)=>q.forEach(x=>tags.add(x)),remove:(...q)=>q.forEach(x=>tags.delete(x)),toggle:(x,v)=>{v?tags.add(x):tags.delete(x);return v},contains:x=>tags.has(x)};this.offsetHeight=50;this.clientWidth=200;this.scrollWidth=200}
 set id(v){nodes[v]=this;this._id=v}get id(){return this._id}
 set textContent(v){this._text=v;this.children=[]}get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set innerHTML(v){this.children=[new Elem('span')]}get firstChild(){return this.children[0]}
 append(...a){this.children.push(...a)}after(...a){}setAttribute(){}addEventListener(){}focus(){}blur(){}querySelector(){return null}
 getBoundingClientRect(){return {left:20,top:this.tagName==='canvas'?100:0,right:380,width:360,height:800}}
 getContext(){return {fillRect(){},clearRect(){}}}
}
const saved={};let stepCb;
const state={PS88:{warm(){},hide(){},reflect:()=>false},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},Practice:{on:false},Daily:{on:false},Saga:{act:()=>act,aim:()=>null,done:{arthur:true,end:false},at:0,fresh:()=>false,ending:false},Learn:{points:3},starter:'oliver',state:'play',enemies:[],panel:new Elem('panel'),performance:{now:()=>clock},setInterval:fn=>{stepCb=fn;return 0},clearInterval(){},setTimeout(){},clearTimeout(){},window:{addEventListener(){}},console,document:{createElement:t=>new Elem(t),hidden:false},game:new Elem('game'),canvas:new Elem('canvas'),overlay:new Elem('overlay'),W:460,FLOOR:682,DANGER:25,powerButton:()=>({x:400,r:25}),getComputedStyle:()=>({getPropertyValue:()=>1}),clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),calmMotion:false,sound(){},Chip:{soft(){},fx(){}},dragging:false,dragId:null,Progress:{castle:1},time:0,rooms:[],Wound:{count:0,on:()=>false},life:3,kills:0,roomIndex:()=>0,balls:[],comboFlash:0,doors:[],hordeCount:0,crystals:0,danger:0,Board:{slots:[]},Relics:{list:[]},Book:{family:()=>null},Coach:{now:null},Bosses:{intro:0},Worlds:{note:0},Pocket:{on:true},cast:false,Loot:{},hordeAlert:0,rnd:(a,b)=>a,SceneArt:{warm(){},negro(){},pantalla(){}},Pix:{T:['#102c20','#35603b','#8bac50','#c7d98b']},requestAnimationFrame:()=>1,cancelAnimationFrame(){},beginAudio(){}};
state.overlay.style={left:'20',top:'100',width:'360',height:'600'};
let c=vm.createContext(state);vm.runInContext(code('story-texts')+'\nglobalThis.S=StoryTexts;globalThis.Timing=StoryTiming;\n'+code('narrative')+'\nglobalThis.N=Narrative;\n'+code('scenes')+'\nglobalThis.Scene=Scene;',c);
const S=c.S,N=c.N,ids=S.lines.map(l=>l.id);assert.equal(ids.length,new Set(ids).size);
assert(S.lines.filter(l=>l.id.startsWith('mem-')).length>=20);
for(const l of S.lines){for(const id of l.after||[])assert(ids.includes(id),l.id+' '+id);if(l.kind==='in')assert(l.who!=='nene',l.id)}
for(const [chapter,ls] of Object.entries(S.scenes)){for(const q of ls){assert(q.who!=='nene',chapter);if(chapter==='end')assert(!q.cap,'real child cannot narrate via LCD')}}assert(S.scenes.end.some(s=>s.say?.includes('ocurrió el accidente')));assert(S.scenes.end.some(s=>s.say==='Pero no fue culpa mía.'));
assert(S.scenes.arthur.some(s=>s.say==='No… Esto no puede estar pasando…'&&s.slow));
// What happened is only told in the final scene. At the graves Oliver denies it.
const spoilers=/murieron|murió|accidente|ya no est[aá]n|no fue culpa|miedo de olvidarlos|echo de menos|ojalá pudiera|aquel día|ventanilla del coche/i;
const externalPages=text=>[].concat(text||[]).map(t=>Array.isArray(t)?t[1]:t);
for(const chapter of ['intro','arthur','eleanor'])for(const q of S.scenes[chapter])assert(!spoilers.test(q.say||q.cap||''),chapter+': '+q.say);
const family=S.scenes.family,graves=family.findIndex(x=>x.art==='lapidas:3'),denial=family.findIndex(x=>x.say==='Tiene que ser un error.');
assert(graves>=0&&denial>graves&&family[graves].wait>=6,'wait until all names are visible');
assert(!family.some(x=>spoilers.test(x.say||'')));
const told=/murieron|murió|muert[oa]s?\b|accidente|perdí a|no fue culpa|ya no est[aá]n/i;
for(const [chapter,ls] of Object.entries(S.scenes))if(chapter!=='end')for(const q of ls)assert(!told.test(q.say||q.cap||''),chapter+': '+q.say);
for(const k in S.beats)for(const t of externalPages(S.beats[k].text))assert(!told.test(t),k+': '+t);
assert(S.scenes.end.some(q=>/Perdí a papá/.test(q.say||'')));
for(const l of S.lines){
 const c=S.cats[l.cat],acts=l.act===undefined?c.acts:[].concat(l.act);
 if(!acts.every(a=>a===6))for(const t of externalPages(l.text))assert(!told.test(t),l.id+': '+t);
 if(l.must||acts.some(a=>a<=3))for(const t of externalPages(l.text))assert(!spoilers.test(t),l.id+': '+t);
}
assert(!S.clues.family?.includes('a2-nevaba'));
assert(S.beats.t3.text.some(t=>typeof t==='string'&&t.includes('nunca había llegado')));
assert(S.beats.o8.text.some(t=>typeof t==='string'&&t.includes('Nunca había llegado tan lejos')));
assert(S.lines.find(l=>l.id==='mem-lava').once);

const tt='No… Esto no puede estar pasando…',tim=c.Timing.timeline(tt,true,true);assert(tim.marks[3]-tim.marks[2]>.5);assert(tim.duration>3);assert(c.Timing.timeline(tt,false,true).duration<tim.duration);
function advance(ms){clock+=ms}
function tick(){advance(1000);N.step(1)}
// Mixed speaker sequence in final duel. No heroes called Oliver in the LCD.
assert(N.tell('fin-madre'));assert(nodes.story.classList.contains('lcd'));assert(nodes.story.textContent.includes('Eleanor'));
tick();N.finish();advance(800);N.tap();assert(!nodes.story.classList.contains('lcd'));assert(nodes.story.textContent.includes('Pero… no quiero olvidaros.'));
tick();N.finish();advance(800);N.tap();assert(nodes.story.classList.contains('lcd'));assert(nodes.story.textContent.includes('Eleanor'));
tick();N.finish();advance(800);N.tap();assert.equal(c.state,'play');
assert(N.tell('a5-olvidar'));assert(!nodes.story.classList.contains('lcd'));tick();N.finish();advance(800);N.tap();assert(!nodes.story.classList.contains('lcd'));tick();N.finish();advance(800);N.tap();assert.equal(c.state,'play');
// A scene's Oliver speech is a bubble and can't advance immediately after showing text.
c.state='menu';let ended=false;c.Scene.play([{art:'negro',say:tt,slow:true}],()=>{ended=true});assert(!nodes.story.classList.contains('lcd'));advance(1100);c.Scene.tap();assert(!ended);c.Scene.tap();assert(!ended);advance(800);c.Scene.tap();assert(ended);
console.log('PASS: '+ids.length+' unique lines, memories, explicit accident, emotional timing, outside Oliver in all chapters, mixed pages in final boss, slow scene dwell.');

