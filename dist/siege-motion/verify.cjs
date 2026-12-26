const fs=require('fs'),p=require('path'),vm=require('vm'),assert=require('assert'),sharp=require('sharp');
const root=__dirname,manifest=require('./manifest.json'),sel=require('./state-selector.js');
(async()=>{
let total=0,pixelCount=0;const pal=new Set(manifest.colors.map(h=>h.slice(1).toLowerCase()));
for(const [id,obj] of Object.entries(manifest.clips)){for(const [name,state] of Object.entries(obj.states)){const {data,info}=await sharp(p.join(root,state.file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,obj.cell*6);assert.equal(info.height,obj.cell*4);for(let i=0;i<data.length;i+=4){if(data[i+3]===0)continue;assert.equal(data[i+3],255,id+':'+name+' alpha');let val=((data[i]<<16)|(data[i+1]<<8)|data[i+2]).toString(16).padStart(6,'0');assert(pal.has(val),id+':'+name+' '+val);pixelCount++}total+=state.frames}}
const cases=[
 ['frost',3,'gulp','gulp'],['frost',3,'blow','blow',{jet:{t:0}}],['frost',3,'blow','gulp',{jet:{t:1}}],['frost',2,'fly','fly'],['frost',1,'walk','siege'],
 ['tar',3,'walk','brood',{kids:2}],['tar',2,'crouch','crouch'],['tar',2,'stuck','stuck'],
 ['breaker',3,'rush','rush'],['breaker',2,'out','unarmed'],['breaker',1,'roll','quake'],
 ['split',3,'nest','web',{shots:[{kind:'web',t:.95,all:1}]}],['split',2,'hang','hang'],['split',2,'fall','fall'],['split',1,'weave','weave'],
 ['tree',3,'','roots',{roots:[{t:1}]}],['tree',2,'','fruit',{fruits:[{y:102}]}],['tree',1,'','brambleLive',{thorn:{m:'live'}}],
 ['lich',3,'mix','mix'],['lich',2,'wait','portal'],['lich',1,'rite','riteCast',{rite:{show:false}}],
 ['lava',3,'','heat'],['lava',2,'','fistWind',{fists:[{wind:1,all:2}]}],['lava',1,'','eruptionCast',{zones:[{t:1}]}],
 ['yeti',3,'hold','hold'],['yeti',2,'push','resist',{block:{v:1}}],['yeti',1,'gale','gale',{gale:{warn:0}}]
];
for(const [bossKind,lives,m,expected,extra] of cases){const e={bossKind,lives,m,q:1,x:100,y:160,r:50};let copy=JSON.stringify(e);let state=sel.boss(e,2,extra);assert.equal(state.name,expected);assert(manifest.clips[bossKind].states[state.name]);assert.equal(JSON.stringify(e),copy);assert(sel.frame(state)>=0&&sel.frame(state)<24)}
for(const [id,t,expected] of [['impact',.28,'powerRelease'],['rapid',.8,'powerRelease'],['normal',.8,'powerHold']]){assert.equal(sel.hero(id,{cast:{t}}).name,expected)}
console.log('PASS:',total,'fotogramas corporales; cuatro tonos; alpha binaria; '+(cases.length+3)+' pruebas de selección sin alterar el estado.');
// Comprobación de manifiestos y scripts del adaptador, sin navegador.
for(const f of ['runtime.js','manifest-data.js','state-selector.js'])new vm.Script(fs.readFileSync(p.join(root,f),'utf8'));
console.log('PASS: scripts del adaptador válidos.');
})().catch(e=>{console.error(e);process.exit(1)});
