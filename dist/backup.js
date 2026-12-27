/* Copia del avance: un código de texto con todo lo guardado, para recuperarlo o llevarlo a otro móvil.
   Formato: PS1z (comprimido) o PS1r, un punto y base64url de la suma de comprobación y el JSON {clave: texto}. */
const Backup=(()=>{
 const KEYS=/^toy-attack-[a-z0-9-]{1,40}$/,SKIP=['toy-attack-gain','toy-attack-buzz','toy-attack-muted','toy-attack-music'],MAX=400000;
 const sum=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0')};
 const b64=a=>{let s='';for(const c of a)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 async function pipe(bytes,s){const r=new Blob([bytes]).stream().pipeThrough(s).getReader(),out=[];let n=0;for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>MAX)throw Error('grande');out.push(value)}const a=new Uint8Array(n);n=0;for(const c of out){a.set(c,n);n+=c.length}return a}
 async function make(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(KEYS.test(k)&&!SKIP.includes(k))o[k]=localStorage.getItem(k)}
  const t=JSON.stringify(o),raw=new TextEncoder().encode(sum(t)+t);try{return 'PS1z.'+b64(await pipe(raw,new CompressionStream('deflate-raw')))}catch{return 'PS1r.'+b64(raw)}}
 // Devuelve {clave: texto}, o null si el código está incompleto o no es de este juego.
 async function read(text){try{const m=String(text).replace(/\s+/g,'').match(/PS1([zr])\.([A-Za-z0-9_-]+)/);if(!m||m[2].length>MAX)return null;let a=un(m[2]);if(m[1]==='z')a=await pipe(a,new DecompressionStream('deflate-raw'));
  const t=new TextDecoder().decode(a),body=t.slice(8);if(sum(body)!==t.slice(0,8))return null;const o=JSON.parse(body),keys=Object.keys(o);return keys.length&&keys.every(k=>KEYS.test(k)&&typeof o[k]==='string')?o:null}catch{return null}}
 // Qué trae, en una línea.
 function about(o){const get=k=>{try{return JSON.parse(o[k]||'{}')||{}}catch{return {}}},s=get('toy-attack-saga-v1'),p=get('toy-attack-progress-v1'),n=Saga.FOES.filter(k=>p.done?.[k]||Object.values(s.by||{}).some(b=>b?.[k])).length;
  return n+' de 8 jefes, '+Math.max(0,Math.floor(Number(p.bank)||0))+' de oro y récord '+clock(Math.max(0,Number(o['toy-attack-endless-best-v12'])||0))}
 function put(o){for(const k of Object.keys(localStorage))if(KEYS.test(k)&&!SKIP.includes(k))localStorage.removeItem(k);for(const k in o)if(!SKIP.includes(k))localStorage.setItem(k,o[k]);
  // Nada de lo que hay en memoria debe pisar lo recuperado antes de volver a cargar.
  Storage.prototype.setItem=Storage.prototype.removeItem=()=>{}}
 function show(back){state='menu';
  Fort.open('backup',{title:'COPIA',back,html:'<p class="fTip">El código guarda todo tu avance. Pégalo en otro móvil para seguir allí.</p><button class="fBtn wide" id="copyCode">Copiar mi código</button><textarea class="dText" id="myCode" readonly hidden aria-label="Tu código"></textarea><hr><h3>Recuperar</h3><textarea class="dText dIn" id="inCode" aria-label="Pega aquí un código" placeholder="Pega aquí un código" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><button class="fBtn wide" id="useCode">Usar este código</button><p class="fTip" id="codeSay" role="status"></p>'});
  const q=s=>panel.querySelector(s),say=t=>{const e=q('#codeSay');if(e)e.textContent=t};
  // El código se prepara antes: Safari solo deja copiar dentro del propio toque.
  let code='';const ready=make().then(c=>code=c);
  q('#copyCode').onclick=async()=>{if(!code)await ready;const b=q('#copyCode');let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch{}if(!b?.isConnected)return;if(ok){Fort.tick();b.textContent='Copiado';return}const a=q('#myCode');a.hidden=false;a.value=code;a.focus({preventScroll:true});a.select();try{ok=document.execCommand('copy')}catch{}b.textContent=ok?'Copiado':'Mantén pulsado y copia'};
  q('#useCode').onclick=async()=>{const o=await read(q('#inCode')?.value||'');if(!q('#codeSay'))return;if(!o)return say('Ese código no vale o está incompleto.');say('');document.activeElement?.blur?.();
   Fort.ask({title:'¿Cambiar tu avance?',text:'El código trae '+about(o)+'. Sustituye todo lo que tienes ahora en este móvil.',no:'No, volver',yes:'Sí, usar el código'},()=>{const old=Object.fromEntries(Object.keys(localStorage).filter(k=>KEYS.test(k)).map(k=>[k,localStorage.getItem(k)]));
    try{put(o)}catch{for(const k in old)try{localStorage.setItem(k,old[k])}catch{}return show(back)}
    Fort.open('backup',{title:'COPIA',bare:true,html:'<p class="fTip">Avance recuperado. Si el juego no se reinicia solo, ciérralo y ábrelo otra vez.</p>'});setTimeout(()=>location.reload(),900)})}}
 return {make,read,about,show};
})();
