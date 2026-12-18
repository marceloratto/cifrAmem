// @ts-nocheck
// Skill "Agenda Pastoral" para a Alexa — Edge Function da Supabase (Deno).
// ARQUIVO GERADO por alexa/gerar-supabase.js a partir de alexa/supabase/casca.ts e alexa/lambda/*.js. Não editar à mão.
//
// Segredo necessário (Supabase › Edge Functions › Secrets):
//   AGENDA_ALEXA_SKILL_ID = o Skill ID da skill (amzn1.ask.skill....)
// Na função, desligar "Verify JWT" (a Alexa não manda login da Supabase; a origem é conferida abaixo).

const __m:any={},__f:any={};
function __def(n:string,f:any){__f[n]=f}
function require(n:string):any{if(__m[n])return __m[n].exports;if(!__f[n])throw new Error('módulo '+n);const module:any={exports:{}};__m[n]=module;__f[n](module,module.exports,require);return module.exports}
__def('./core',function(module,exports,require){
// GERADO por alexa/gerar-core.js a partir de agenda-pastoral-fonte/index.html. Não editar à mão.
'use strict';
// Estado que o app tem no navegador; a skill preenche a cada pedido com usar().
var mode='fb',ME=null,FBU=null,UID='',AGD=[],EV=[],AV=[],ENQ=[],MAT=[],ACOMP=[],AGUSOC=null,TODAY=0;
var DAY=864e5;
var U=(y,m,d)=>Date.UTC(y,m-1,d);
var iso=t=>new Date(t).toISOString().slice(0,10);
var parse=s=>{const[a,b,c]=s.split('-').map(Number);return U(a,b,c)};
var AG0=[
 {id:'pf-paroquia',name:'Paróquia',pastoral:'Pastoral Familiar',nivel:'Paroquial',color:'#1f6fd1'},
 {id:'pf-decanato',name:'Decanato',pastoral:'Pastoral Familiar',nivel:'Decanato',color:'#0b8a8f'},
 {id:'pf-diocese',name:'Diocese',pastoral:'Pastoral Familiar',nivel:'Diocesano',color:'#a16207'},
 {id:'pf-regional',name:'Regional',pastoral:'Pastoral Familiar',nivel:'Regional',color:'#4a3fc4'},
 {id:'pf-brasil',name:'Brasil (CNPF)',pastoral:'Pastoral Familiar',nivel:'Nacional',color:'#b0237e'},
 // v188: agendas antigas. Só aparecem (com a palavra "antiga") enquanto ainda houver algo nelas; não recebem itens novos
 {id:'paroquia',name:'Paróquia geral',pastoral:'Paróquia',nivel:'Paroquial',color:'#7a5c3e',velha:1},
 {id:'musica',name:'Pastoral da Música',pastoral:'Música',nivel:'Paroquial',color:'#d9730d',velha:1}];
var AGS=()=>{const m=new Map(AG0.map(a=>[a.id,{...a}]));AGD.forEach(a=>m.set(a.id,{...(m.get(a.id)||{}),...a}));return[...m.values()].map(a=>({...a,name:agNome(a.name)})).filter(a=>!a.off&&canSee(a.id)&&(!a.velha||agUso(a.id))).map(a=>a.velha?{...a,name:agVelhaNome(a.name)}:a).concat(mode==='fb'&&ME?[{id:'particular',name:'Particular (só eu vejo)',color:'#64748b',nivel:'',pastoral:'',priv:true}]:[])};
var ag=id=>AGS().find(a=>a.id===id);
function agNome(n){return String(n||'').replace(/^(Pastoral Familiar|PF)\s*·\s*/,'')}
function agVelhaNome(n){return String(n||'').replace(/\s*\(geral\)\s*$/i,' geral')+' (antiga)'}
function agUso(id){if(!AGUSOC){const S=new Set();try{for(const e of EV)if(e&&e.ag)S.add(e.ag)}catch{}try{const t=iso(TODAY);for(const a of AV)if(a&&a.ag&&(!a.ate||a.ate>=t))S.add(a.ag);for(const q of ENQ)if(q&&q.ag&&(!q.ate||q.ate>=t))S.add(q.ag)}catch{}try{for(const x of MAT)if(x&&x.ag)S.add(x.ag)}catch{}AGUSOC=S;setTimeout(()=>{AGUSOC=null},0)}return AGUSOC.has(id)}
var byTime=(a,b)=>(b.all?1:0)-(a.all?1:0)||(a.start||'').localeCompare(b.start||'')||a.title.localeCompare(b.title);
function hDia(e,t){const h=e.hd&&!e.all&&e.hd[iso(t)];return h?{s:h.s||'',e:h.e||''}:{s:e.start||'',e:e.end||''}}
var temHc=e=>!!e.hc&&!e.all&&!!(e.start||e.end||e.hd);
function evSpan(e){return e.fim&&e.date&&e.fim>e.date?Math.round((parse(e.fim)-parse(e.date))/DAY):0}
function occE(e,from,to,P){const n=evSpan(e);if(!n)return occE0(e,from,to,P);occE0(e,from-n*DAY,to,t=>{for(let k=0;k<=n;k++){const u=t+k*DAY;if(u>=from&&u<=to)P(u)}})}
function occStart(e,t){const n=evSpan(e);for(let k=0;k<=n;k++){const c=t-k*DAY;let h=false;occE0(e,c,c,()=>h=true);if(h)return c}return t}
function occE0(e,from,to,P){const s=parse(e.date),until=e.until?parse(e.until):Infinity,Q=t=>{if(t>=s&&t>=from&&t<=to&&t<=until)P(t)};
 if(!e.rep||e.rep==='none'){Q(s);return}
 if(e.rep==='w'){let t=s;if(t<from)t+=Math.floor((from-t)/(7*DAY))*7*DAY;for(;t<=to;t+=7*DAY)Q(t);return}
 const d0=new Date(s);let y=d0.getUTCFullYear(),m=d0.getUTCMonth();const dd=d0.getUTCDate(),wd=d0.getUTCDay(),nth=Math.ceil(dd/7);
 for(let i=0;i<2400;i++){let t=null;const mo=new Date(Date.UTC(y,m,1)).getUTCMonth();
  if(e.rep==='n'){const f=Date.UTC(y,m,1),day=1+(wd-new Date(f).getUTCDay()+7)%7+(nth-1)*7;t=Date.UTC(y,m,day);if(new Date(t).getUTCMonth()!==mo)t=null}
  else if(e.rep==='l'){const last=Date.UTC(y,m+1,0);t=last-((new Date(last).getUTCDay()-wd+7)%7)*DAY}
  else{t=Date.UTC(y,m,dd);if(new Date(t).getUTCDate()!==dd)t=null}
  const base=Date.UTC(y,m,1);if(base>to||base>until)break;if(t)Q(t);if(e.rep==='y')y++;else m++}}
function nivelDe(agid){return ag(agid)?.nivel||''}
var NVR={'Paróquia':1,'Decanato':2,'Diocese':3,'Regional':4,'Brasil':5};
var NVK={1:'paroquia',2:'decanato',3:'diocese'};
function visK(v){return v==='paroquia-coord'?'paroquia':String(v||'').replace(/-geral$/,'')}
function isCoordM(m){return!!m&&(m.papel==='admin'||m.papel==='editor'||/coorden|vice|assessor|secret|tesour/i.test(m.funcao||''))}
function coordNv(m){if(!isCoordM(m))return 0;const nv=NIVOLD[m.nivelFuncao]||m.nivelFuncao;return NVR[nv]||1}
function visConv(e){if(e.pub||!e.vis)return e;const nv={paroquia:'Paroquial',decanato:'Decanato',diocese:'Diocesano',regional:'Regional',nacional:'Nacional'}[visK(e.vis)]||evNivel(e),c=NVCAMPO[nv];return{...e,nv,pub:/geral$/.test(e.vis)?'todos':'coord',...(c&&e.visv?{[c]:e.visv}:{})}}
function evVisOk(e){if((!e.pub&&!e.vis)||mode!=='fb'||!ME||ME.papel==='admin'||e.ag==='particular'||(e.autor&&e.autor===myId()))return true;return visOkFor(ME,e)||acompVe(e)}
function visOkFor(ME,e,cargo){if(ME.papel==='admin'&&!cargo)return true;if(!e.pub&&!e.vis)return true;const c=visConv(e);return evRefs(e).some((v,i)=>visNovo(ME,i?{...v,nv:c.nv,pub:c.pub}:c))}
var NVIDX={Paroquial:1,Decanato:2,Diocesano:3,Regional:4,Nacional:5};
var NVCAMPO={Paroquial:'paroquia',Decanato:'decanato',Diocesano:'diocese'};
function evNivel(e){return e.nv||nivelDe(e.ag)||''}
function nivKey(M){if(!isCoordM(M))return'agente';const lv=coordNv(M);return lv>=4?'reg':lv===3?'dio':lv===2?'dec':'par'}
function nivOk(M,e){const N=e.niv;if(!Array.isArray(N)||!N.length)return e.pub==='todos'||isCoordM(M);return N.includes(nivKey(M))}
function visNovo(M,e){const nv=evNivel(e),k=NVCAMPO[nv],lv=coordNv(M);if(lv>=4||e.pub==='app')return true;
 if(!k)return nivOk(M,e);const EL=evLoc(e),L=memLoc(M);if(!EL[k])return nivOk(M,e);
 if(L[k]===EL[k]&&(nivOk(M,e)||lv===NVIDX[nv]))return true;const mk=NVK[lv];return lv>NVIDX[nv]&&!!mk&&!!EL[mk]&&L[mk]===EL[mk]}
function evLoc(e){let p=e.paroquia||'',d=e.decanato||'',di=e.diocese||'';
 if(p&&!d){for(const D of LOC)for(const c of D.decanatos)if(c.paroquias.includes(p)){d=c.nome;di=di||D.nome}}
 if(d&&!di){for(const D of LOC)if(D.decanatos.some(c=>c.nome===d))di=D.nome}return{paroquia:p,decanato:d,diocese:di}}
function memLoc(m){return evLoc({paroquia:m?.paroquia,decanato:m?.decanato,diocese:m?.diocese})}
var NIVOLD={Paroquial:'Paróquia',Decanal:'Decanato',Diocesano:'Diocese',Regional:'Regional',Nacional:'Brasil'};
var REGIONAL='Leste 1 (RJ)';
var LOC=[
 {nome:'Arquidiocese de São Sebastião do Rio de Janeiro',decanatos:[]},
 {nome:'Arquidiocese de Niterói',decanatos:[]},
 {nome:'Diocese de Barra do Piraí – Volta Redonda',decanatos:[]},
 {nome:'Diocese de Campos dos Goytacazes',decanatos:[]},
 {nome:'Diocese de Duque de Caxias',decanatos:[]},
 {nome:'Diocese de Itaguaí',decanatos:[]},
 {nome:'Diocese de Nova Friburgo',decanatos:[]},
 {nome:'Diocese de Nova Iguaçu',decanatos:[]},
 {nome:'Diocese de Petrópolis',decanatos:[
  {nome:'Decanato Nossa Senhora do Amor Divino',paroquias:['Paróquia Nossa Senhora da Conceição – Bemposta','Paróquia Nossa Senhora das Dores – Areal','Paróquia Nossa Senhora de Fátima – Madame Machado','Paróquia Nossa Senhora de Lourdes – Araras','Paróquia Nossa Senhora do Amor Divino – Corrêas','Paróquia Santana de Inconfidência – Sebollas (Paraíba do Sul)','Paróquia Santo Antônio e Santo Agostinho – Nogueira','Paróquia São João Batista – Posse','Paróquia São José – Itaipava','Paróquia São José – São José do Vale do Rio Preto','Paróquia São Pedro – Pedro do Rio','Paróquia São Sebastião – Contendas']},
  {nome:'Decanato Santa Teresa',paroquias:['Paróquia Nossa Senhora da Conceição – Nhunguaçu','Paróquia Nossa Senhora do Bom Sucesso','Paróquia Sagrado Coração de Jesus de Barra – Imbuí','Paróquia Santa Rita de Cássia – Meudon','Paróquia Santa Teresa – Várzea','Paróquia Santo Antônio de Paquequer','Paróquia São Charbel de Pessegueiros','Paróquia São Cristóvão','Paróquia São José – Água Quente','Paróquia São Judas Tadeu – Teresópolis','Paróquia São Pedro – Teresópolis']},
  {nome:'Decanato São José de Anchieta',paroquias:['Paróquia Nossa Senhora Aparecida – Parada Modelo','Paróquia Nossa Senhora Aparecida – Piabetá','Paróquia Nossa Senhora da Ajuda – Guapimirim','Paróquia Nossa Senhora da Conceição – Raiz da Serra','Paróquia Nossa Senhora da Conceição e Santo Aleixo','Paróquia Nossa Senhora da Guia de Pacobaíba – Magé','Paróquia Nossa Senhora da Piedade – Magé','Paróquia Santa Terezinha do Menino Jesus – Vila Inhomirim','Paróquia Santo Antônio – Nova Marília','Paróquia São Nicolau – Suruí','Paróquia São Sebastião – Piabetá']},
  {nome:'Decanato São Pedro de Alcântara',paroquias:['Paróquia Nossa Senhora Aparecida – Quitandinha','Paróquia Nossa Senhora do Rosário – Centro','Paróquia Sagrado Coração de Jesus – Centro','Paróquia Sant’Ana e São Joaquim – Cascatinha','Paróquia Santa Clara – Valparaíso','Paróquia Santa Rita de Cássia – Castrioto','Paróquia Santo Antônio – Alto da Serra','Paróquia Santo Tomás de Aquino – Retiro','Paróquia São Charbel do Caxambu','Paróquia São Jorge – Independência','Paróquia São José – Itamarati','Paróquia São Judas Tadeu – Mosela','Paróquia São Pedro de Alcântara – Catedral','Paróquia São Sebastião – Carangola','Paróquia São Sebastião – Indaiá']}]},
 {nome:'Diocese de Valença',decanatos:[]},
 {nome:'Administração Apostólica Pessoal São João Maria Vianney',decanatos:[]}];
function canSee(id){return id==='particular'||mode!=='fb'||!ME||ME.papel==='admin'||(ME.ver||['todas']).some(x=>x==='todas'||x===id)}
function myId(){return mode==='fb'?(FBU?.email||'').toLowerCase():UID}
var isAdm=()=>mode==='fb'&&ME?.papel==='admin';
function evMeu(e){if(mode!=='fb'||!ME||e.ag==='particular'||(e.autor&&e.autor===myId())||(!e.pub&&!e.vis))return true;try{return visOkFor(ME,e,true)||acompVe(e)}catch{return true}}
function evCanc(e,d){if(!e)return null;if(e.canc)return e.canc;if(!e.cancD||d==null)return null;return e.cancD[typeof d==='number'?iso(d):d]||null}
function admSo(){return mode==='fb'&&!!ME&&ME.papel==='admin'&&!!ME.soCargo}
function admOculta(e){if(e.ag==='particular'||(e.autor&&e.autor===myId())||(!e.vis&&!e.pub))return false;try{return!visOkFor(ME,e,true)&&!acompVe(e)}catch{return false}}
function acompK(){if(!ME)return'';const lv=Math.max(1,coordNv(ME));return lv>=4?'':NVK[lv]}
function acompM(v){const k=acompK(),L=memLoc(ME),b={...ME,papel:ME.papel==='admin'?'editor':ME.papel};return k==='paroquia'?{...b,paroquia:v,decanato:L.decanato,diocese:L.diocese}:k==='decanato'?{...b,paroquia:'',decanato:v,diocese:L.diocese}:{...b,paroquia:'',decanato:'',diocese:v}}
function acompVe(e){if(!ACOMP.length||mode!=='fb'||!ME||e.ag==='particular'||(!e.pub&&!e.vis))return false;try{return ACOMP.some(v=>visOkFor(acompM(v),e,true))}catch{return false}}
function evRefs(e){const R=Array.isArray(e.refs)?e.refs.filter(r=>r&&r.k&&r.v):[];return[e,...R.map(r=>({...e,paroquia:'',decanato:'',diocese:'',[r.k]:r.v}))]}
function usar(o){ME=o.ME;FBU={email:o.email};AGD=o.AGD||[];EV=o.EV||[];ACOMP=o.ACOMP||[];AGUSOC=null;TODAY=o.TODAY||0}
module.exports={usar,AGS,ag,evVisOk,admSo,admOculta,occE,occStart,evSpan,hDia,temHc,evCanc,byTime,iso,parse,DAY,isCoordM,canSee,myId};

});
__def('./config',function(module,exports,require){
// GERADO por alexa/gerar-core.js a partir de agenda-pastoral/firebase-config.js
module.exports={"projectId":"agenda-pastoral-familiar","apiKey":"AIzaSyD0E1-EfhXW86_C-aN_-g4MsUQ-7ZYH-nI"};

});
__def('./firebase',function(module,exports,require){
// Acesso ao Firebase da agenda como a própria pessoa (as regras do Firestore continuam valendo).
// A Alexa entrega o "access token" do Google da pessoa (vinculação de conta). Ele é trocado por
// um login do Firebase (signInWithIdp) e as leituras usam a API REST do Firestore com esse login.
'use strict';
const CFG = require('./config');

const FS = `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents`;

// fetch existe no Node 18 ou mais novo; no mais antigo, usa https
const busca = typeof fetch === 'function' ? fetch : (url, op = {}) => new Promise((ok, falha) => {
  const u = new URL(url), r = require('https').request({ method: op.method || 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: op.headers || {} }, res => {
    let t = ''; res.setEncoding('utf8'); res.on('data', c => t += c);
    res.on('end', () => ok({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text: async () => t }));
  });
  r.on('error', falha); if (op.body) r.write(op.body); r.end();
});

async function pede(url, op = {}) {
  const r = await busca(url, op);
  const t = await r.text();
  let j = null;
  try { j = t ? JSON.parse(t) : null; } catch { j = null; }
  if (!r.ok) {
    const e = new Error((j && j.error && (j.error.message || j.error.status)) || ('HTTP ' + r.status));
    e.status = r.status;
    throw e;
  }
  return j;
}

// Google -> Firebase. Guarda por alguns minutos para não refazer a cada frase.
const CACHE = new Map();
async function entrar(googleToken) {
  const c = CACHE.get(googleToken);
  if (c && c.ate > Date.now()) return c;
  const j = await pede(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${CFG.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postBody: `access_token=${encodeURIComponent(googleToken)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
      returnIdpCredential: true,
    }),
  });
  const s = { idToken: j.idToken, email: String(j.email || '').toLowerCase(), nome: j.displayName || '', ate: Date.now() + 45 * 60 * 1000 };
  if (CACHE.size > 200) CACHE.clear();
  CACHE.set(googleToken, s);
  return s;
}

// Valor do Firestore (REST) -> valor comum
function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('mapValue' in v) return campos(v.mapValue.fields || {});
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('referenceValue' in v) return v.referenceValue;
  if ('geoPointValue' in v) return v.geoPointValue;
  return null;
}
function campos(f) { const o = {}; for (const k in f) o[k] = val(f[k]); return o; }
function doc(d) { return { id: decodeURIComponent(d.name.split('/').pop()), ...campos(d.fields || {}) }; }

// Valor comum -> valor do Firestore (para gravar, na fase 2)
function paraFs(x) {
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(paraFs) } };
  if (typeof x === 'object') { const f = {}; for (const k in x) f[k] = paraFs(x[k]); return { mapValue: { fields: f } }; }
  return { stringValue: String(x) };
}

function cab(s) { return { Authorization: 'Bearer ' + s.idToken, 'Content-Type': 'application/json' }; }

async function lerDoc(s, caminho) {
  try { return doc(await pede(`${FS}/${caminho}`, { headers: cab(s) })); }
  catch (e) { if (e.status === 404) return null; throw e; }
}

async function lerTudo(s, colecao) {
  const L = [];
  let tk = '';
  for (let i = 0; i < 50; i++) {
    const j = await pede(`${FS}/${colecao}?pageSize=300${tk ? '&pageToken=' + encodeURIComponent(tk) : ''}`, { headers: cab(s) });
    (j && j.documents || []).forEach(d => L.push(doc(d)));
    tk = j && j.nextPageToken;
    if (!tk) break;
  }
  return L;
}

// where campo == valor, ou campo in [valores]
async function consulta(s, colecao, campo, op, valor) {
  const j = await pede(`${FS}:runQuery`, {
    method: 'POST',
    headers: cab(s),
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: colecao }],
        where: { fieldFilter: { field: { fieldPath: campo }, op, value: paraFs(valor) } },
      },
    }),
  });
  return (j || []).filter(x => x.document).map(x => doc(x.document));
}

// Tudo o que a agenda precisa para responder, como o app carrega ao abrir (fbStart/fbSub)
async function carregar(googleToken) {
  const s = await entrar(googleToken);
  const ME = await lerDoc(s, 'membros/' + encodeURIComponent(s.email));
  if (!ME) return { s, ME: null };
  const ver = ME.ver || ['todas'];
  const todos = ME.papel === 'admin' || ver.includes('todas');
  const [EVS, meus, AGD, prefs] = await Promise.all([
    todos ? lerTudo(s, 'events') : consulta(s, 'events', 'ag', 'IN', ver.length ? ver.slice(0, 30) : ['-']),
    consulta(s, 'meus', 'dono', 'EQUAL', s.email).catch(() => []),
    lerTudo(s, 'agendas').catch(() => []),
    lerDoc(s, 'prefs/' + encodeURIComponent(s.email)).catch(() => null),
  ]);
  return { s, ME, EVS, meus: meus.map(e => ({ ...e, ag: 'particular' })), AGD, ACOMP: prefs && Array.isArray(prefs.acomp) ? prefs.acomp : [] };
}

module.exports = { entrar, carregar, lerDoc, consulta, paraFs, pede, FS, cab };

});
__def('./agenda',function(module,exports,require){
// Monta as respostas faladas a partir dos eventos que a pessoa pode ver (mesmas regras do app).
'use strict';
const C = require('./core');

const SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const FUSO = 'America/Sao_Paulo';
const MAXFALA = 8;

// "agora" no horário de Brasília: dia (como o app conta: meia-noite UTC do dia) e hora "HH:MM"
function agora(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map(x => [x.type, x.value]));
  return { dia: C.parse(`${p.year}-${p.month}-${p.day}`), hm: `${p.hour}:${p.minute}` };
}

// Coloca no core o estado da pessoa e devolve a lista de eventos que ela vê
function preparar(D, hoje) {
  C.usar({ ME: D.ME, email: D.s.email, AGD: D.AGD, EV: [], ACOMP: D.ACOMP, TODAY: hoje });
  const EV = [...D.EVS.filter(C.evVisOk), ...(D.meus || [])];
  C.usar({ ME: D.ME, email: D.s.email, AGD: D.AGD, EV, ACOMP: D.ACOMP, TODAY: hoje });
  const vis = new Set(C.AGS().map(a => a.id)), so = C.admSo();
  return EV.filter(e => e && e.date && vis.has(e.ag) && !(so && C.admOculta(e)));
}

// Ocorrências entre dois dias (inclusive), na ordem do app
function ocorrencias(EV, de, ate) {
  const out = {};
  for (const e of EV) C.occE(e, de, ate, t => { (out[t] = out[t] || []).push(e); });
  for (const k in out) out[k].sort(C.byTime);
  return Object.keys(out).map(Number).sort((a, b) => a - b).map(t => ({ t, L: out[t] }));
}

// ---- texto falado
function ssml(s) { return String(s || '').replace(/&/g, ' e ').replace(/</g, ' ').replace(/>/g, ' ').replace(/\s+/g, ' ').trim(); }
function diaTxt(t, hoje, curto) {
  if (t === hoje) return 'hoje';
  if (t === hoje + C.DAY) return 'amanhã';
  const d = new Date(t), s = SEM[d.getUTCDay()];
  return curto && t > hoje && t < hoje + 7 * C.DAY ? s : `${s}, ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}`;
}
function horaTxt(hm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hm || '');
  if (!m) return '';
  const h = +m[1], mi = m[2];
  if (mi === '00') return h === 1 ? 'à uma hora' : h === 0 ? 'à meia-noite' : h === 12 ? 'ao meio-dia' : `às ${h} horas`;
  return h === 1 ? `à 1:${mi}` : `às ${h}:${mi}`;
}
function ondeTxt(e) {
  if (e.onde === 'on') return 'online';
  const l = e.local || e.sede || '';
  return l ? (e.onde === 'mix' ? `em ${l} e online` : `em ${l}`) : (e.onde === 'mix' ? 'presencial e online' : '');
}
function itemTxt(e, t) {
  const canc = C.evCanc(e, C.iso(t));
  if (canc) return `${ssml(e.title)}, que foi cancelado`;
  const h = C.hDia(e, t), n = C.evSpan(e), k = n ? Math.round((t - C.occStart(e, t)) / C.DAY) : 0;
  const quando = e.all ? 'o dia todo' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : (h.e ? 'até ' + h.e : '');
  const parte = n ? (k === 0 ? 'começa ' : k === n ? 'último dia de ' : 'continua ') : '';
  const onde = ondeTxt(e);
  return [quando, parte + ssml(e.title), onde ? ssml(onde) : ''].filter(Boolean).join(', ');
}
function lista(itens) {
  if (itens.length < 2) return itens[0] || '';
  return itens.slice(0, -1).join('; ') + '; e ' + itens[itens.length - 1];
}
function plural(n, um, varios) { return n === 1 ? `1 ${um}` : `${n} ${varios}`; }

// Um dia
function falaDia(EV, t, hoje) {
  const [o] = ocorrencias(EV, t, t);
  const d = diaTxt(t, hoje), D = d[0].toUpperCase() + d.slice(1);
  if (!o) return `${D} não há nada na sua agenda.`;
  const L = o.L.slice(0, MAXFALA).map(e => itemTxt(e, t)), resto = o.L.length - L.length;
  return `${D} ${t < hoje ? 'teve' : 'tem'} ${plural(o.L.length, 'evento', 'eventos')}: ${lista(L)}.${resto ? ` E mais ${plural(resto, 'evento', 'eventos')}; veja no aplicativo.` : ''}`;
}

// Vários dias (semana, fim de semana, mês)
function falaPeriodo(EV, de, ate, hoje, nome) {
  const O = ocorrencias(EV, de, ate);
  const tot = O.reduce((n, o) => n + o.L.length, 0);
  if (!tot) return `${nome[0].toUpperCase() + nome.slice(1)} não há nada na sua agenda.`;
  let n = 0;
  const partes = [];
  for (const o of O) {
    if (n >= MAXFALA) break;
    const L = o.L.slice(0, MAXFALA - n);
    n += L.length;
    partes.push(`${diaTxt(o.t, hoje, true)}: ${lista(L.map(e => itemTxt(e, o.t)))}`);
  }
  const resto = tot - n;
  return `${nome[0].toUpperCase() + nome.slice(1)}, ${plural(tot, 'evento', 'eventos')}. ${partes.join('. ')}.${resto ? ` E mais ${plural(resto, 'evento', 'eventos')}; veja no aplicativo.` : ''}`;
}

// Próximo evento a partir de agora
function falaProximo(EV, now) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY);
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    const h = C.hDia(e, o.t), onde = ondeTxt(e);
    const quando = [diaTxt(o.t, now.dia), e.all ? '' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : ''].filter(Boolean).join(', ');
    return `O próximo evento é ${ssml(e.title)}, ${quando}${onde ? ', ' + ssml(onde) : ''}.`;
  }
  return 'Não achei nenhum evento marcado daqui para a frente.';
}

// Valor do slot AMAZON.DATE -> período
function periodo(v, hoje) {
  const y0 = new Date(hoje).getUTCFullYear();
  if (!v || v === 'PRESENT_REF') return { de: hoje, ate: hoje, dia: true };
  let m;
  if ((m = /^(\d{4}|XXXX)-(\d{2})-(\d{2})$/.exec(v))) {
    let t = Date.UTC(m[1] === 'XXXX' ? y0 : +m[1], +m[2] - 1, +m[3]);
    if (m[1] === 'XXXX' && t < hoje - 30 * C.DAY) t = Date.UTC(y0 + 1, +m[2] - 1, +m[3]);
    return { de: t, ate: t, dia: true };
  }
  if ((m = /^(\d{4})-W(\d{1,2})(-WE)?$/.exec(v))) {
    const y = +m[1], w = +m[2], jan4 = Date.UTC(y, 0, 4), seg = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * C.DAY + (w - 1) * 7 * C.DAY;
    if (m[3]) return { de: seg + 5 * C.DAY, ate: seg + 6 * C.DAY, nome: 'no fim de semana' };
    const de = Math.max(seg, hoje <= seg + 6 * C.DAY && hoje >= seg ? hoje : seg);
    return { de, ate: seg + 6 * C.DAY, nome: hoje >= seg && hoje <= seg + 6 * C.DAY ? 'nesta semana' : 'na semana de ' + diaTxt(seg, hoje) };
  }
  if ((m = /^(\d{4})-(\d{2})$/.exec(v))) {
    const de = Date.UTC(+m[1], +m[2] - 1, 1), ate = Date.UTC(+m[1], +m[2], 0);
    const atual = hoje >= de && hoje <= ate;
    return { de: atual ? hoje : de, ate, nome: (atual ? 'neste mês' : 'em ' + MES[+m[2] - 1]) };
  }
  return null;
}

function responder(EV, slotData, now) {
  const p = periodo(slotData, now.dia);
  if (!p) return 'Não entendi a data. Pode perguntar, por exemplo: o que tem amanhã, ou o que tem nesta semana.';
  if (p.dia) return falaDia(EV, p.de, now.dia);
  return falaPeriodo(EV, p.de, p.ate, now.dia, p.nome);
}

module.exports = { agora, preparar, ocorrencias, falaDia, falaPeriodo, falaProximo, periodo, responder, ssml, horaTxt };

});
__def('./skill',function(module,exports,require){
// Skill "Agenda Pastoral" — recebe o pedido da Alexa (JSON) e devolve a resposta (JSON).
// Não depende de nenhum SDK: roda igual no AWS Lambda (index.js) e na Supabase (supabase/alexa-agenda.ts).
'use strict';
const FB = require('./firebase');
const A = require('./agenda');

const AJUDA = 'Você pode perguntar: o que tem hoje, o que tem amanhã, o que tem nesta semana, ou qual é o próximo evento.';
const VINCULAR = 'Para eu ler a sua agenda, abra o aplicativo Alexa, vá em Skills, Agenda Pastoral, e toque em Vincular conta. Entre com a mesma conta Google que você usa na agenda.';

function resp(fala, o = {}) {
  const r = { outputSpeech: { type: 'SSML', ssml: '<speak>' + fala + '</speak>' }, shouldEndSession: o.fim !== false };
  if (o.reprompt) r.reprompt = { outputSpeech: { type: 'SSML', ssml: '<speak>' + o.reprompt + '</speak>' } };
  if (o.vincular) r.card = { type: 'LinkAccount' };
  if (o.vazio) { delete r.outputSpeech; }
  return { version: '1.0', response: r };
}
const pedeVinculo = () => resp(VINCULAR, { vincular: true });

function tokenDe(env) {
  const s = env && env.context && env.context.System;
  return (s && s.user && s.user.accessToken) || (env && env.session && env.session.user && env.session.user.accessToken) || '';
}

// Carrega a agenda da pessoa; devolve {EV, now} ou {r: resposta pronta}
async function abrir(env) {
  const tk = tokenDe(env);
  if (!tk) return { r: pedeVinculo() };
  let D;
  try { D = await FB.carregar(tk); }
  catch (e) {
    console.log('erro ao carregar', e.status, e.message);
    if (e.status === 400 || e.status === 401 || /INVALID_IDP|credential/i.test(e.message)) return { r: pedeVinculo() };
    return { r: resp('Não consegui abrir a agenda agora. Tente de novo daqui a pouco.') };
  }
  if (!D.ME) return { r: resp(`A conta ${A.ssml(D.s.email).replace(/@/, ' arroba ')} ainda não está cadastrada na Agenda Pastoral. Peça acesso pelo aplicativo da agenda e, depois de aprovado, é só perguntar de novo.`) };
  const now = A.agora();
  return { EV: A.preparar(D, now.dia), now, D };
}

function slot(env, n) {
  const s = env.request && env.request.intent && env.request.intent.slots && env.request.intent.slots[n];
  return s && s.value ? s.value : '';
}

async function responder(env) {
  try {
    const q = env.request || {}, tipo = q.type, nome = q.intent && q.intent.name;
    if (tipo === 'LaunchRequest') {
      if (!tokenDe(env)) return pedeVinculo();
      return resp('Agenda Pastoral. ' + AJUDA, { fim: false, reprompt: 'O que você quer saber? ' + AJUDA });
    }
    if (tipo === 'SessionEndedRequest') return resp('', { vazio: true });
    if (tipo !== 'IntentRequest') return resp('', { vazio: true });
    if (nome === 'AgendaIntent') {
      const r = await abrir(env); if (r.r) return r.r;
      return resp(A.responder(r.EV, slot(env, 'data'), r.now));
    }
    if (nome === 'ProximoIntent') {
      const r = await abrir(env); if (r.r) return r.r;
      return resp(A.falaProximo(r.EV, r.now));
    }
    if (nome === 'AMAZON.HelpIntent') return resp(AJUDA, { fim: false, reprompt: AJUDA });
    if (nome === 'AMAZON.CancelIntent' || nome === 'AMAZON.StopIntent' || nome === 'AMAZON.NavigateHomeIntent') return resp('Até logo!');
    return resp('Isso eu ainda não sei fazer. ' + AJUDA, { fim: false, reprompt: AJUDA });
  } catch (e) {
    console.log('erro', e && e.stack || e);
    return resp('Desculpe, algo deu errado. Tente de novo.');
  }
}

module.exports = { responder };

});

// ---------- Conferência de que o pedido veio da Alexa (exigência da Amazon para endpoints HTTPS)
// 1) endereço do certificado: https://s3.amazonaws.com/echo.api/...   2) certificado válido, para echo-api.amazon.com,
// encadeado até uma raiz conhecida   3) assinatura do corpo (Signature-256)   4) horário do pedido (até 150 s)   5) Skill ID.

const RAIZES = /^(Amazon Root CA [1-4]|Starfield Services Root Certificate Authority - G2|Starfield Class 2 Certification Authority|DigiCert Global Root (CA|G2|G3)|DigiCert High Assurance EV Root CA)$/;

function b64(s: string): Uint8Array { const b = atob(s.replace(/\s+/g, '')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }

// DER mínimo: lê um elemento (tag, onde começa o conteúdo, onde termina)
function el(u: Uint8Array, p: number) {
  const tag = u[p]; let len = u[p + 1], h = 2;
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + u[p + 2 + i]; h = 2 + n; }
  return { tag, ini: p, c: p + h, fim: p + h + len };
}
function filhos(u: Uint8Array, e: any) { const L = []; let p = e.c; while (p < e.fim) { const x = el(u, p); L.push(x); p = x.fim; } return L; }
const hex = (u: Uint8Array, e: any) => Array.from(u.slice(e.c, e.fim)).map(b => b.toString(16).padStart(2, '0')).join('');
const txt = (u: Uint8Array, e: any) => new TextDecoder().decode(u.slice(e.c, e.fim));

function hora(u: Uint8Array, e: any): number {
  const s = txt(u, e);
  const m = e.tag === 0x17 ? /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(s) : /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(s);
  if (!m) throw new Error('data do certificado');
  let y = +m[1]; if (e.tag === 0x17) y += y < 50 ? 2000 : 1900;
  return Date.UTC(y, +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}
// nome do certificado: CN; se não houver (raízes antigas), a unidade (OU) ou a organização (O)
function nomeCN(u: Uint8Array, e: any): string {
  const A: Record<string, string> = {};
  for (const rdn of filhos(u, e)) for (const atv of filhos(u, rdn)) { const [oid, v] = filhos(u, atv); A[hex(u, oid)] = txt(u, v); }
  return A['550403'] || A['55040b'] || A['55040a'] || '';
}

const ALG: Record<string, any> = {
  '2a864886f70d01010b': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a864886f70d01010c': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-384' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a864886f70d01010d': { imp: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-512' }, ver: { name: 'RSASSA-PKCS1-v1_5' } },
  '2a8648ce3d040302': { ec: 'SHA-256' },
  '2a8648ce3d040303': { ec: 'SHA-384' },
};
const CURVA: Record<string, string> = { '2a8648ce3d030107': 'P-256', '2b81040022': 'P-384' };

// Certificado PEM -> partes que interessam
function lerCert(pem: string) {
  const u = b64(pem.replace(/-----[^-]+-----/g, ''));
  const [tbs, alg, sig] = filhos(u, el(u, 0));
  let T = filhos(u, tbs); if (T[0].tag === 0xa0) T = T.slice(1);
  const [, , emissor, validade, sujeito, spki, ...resto] = T;
  const [nb, na] = filhos(u, validade);
  const dns: string[] = [];
  const ext = resto.find(x => x.tag === 0xa3);
  if (ext) for (const e of filhos(u, filhos(u, ext)[0])) {
    const F = filhos(u, e);
    if (hex(u, F[0]) === '551d11') { const os = F[F.length - 1], gn = el(u, os.c); for (const n of filhos(u, gn)) if (n.tag === 0x82) dns.push(txt(u, n)); }
  }
  const spkiF = filhos(u, spki), spkiAlg = filhos(u, spkiF[0]);
  const bit = el(u, sig.ini);
  return {
    tbs: u.slice(tbs.ini, tbs.fim), alg: hex(u, filhos(u, alg)[0]), sig: u.slice(bit.c + 1, bit.fim),
    emissor: nomeCN(u, emissor), sujeito: nomeCN(u, sujeito), ini: hora(u, nb), fim: hora(u, na), dns,
    spki: u.slice(spki.ini, spki.fim), chaveAlg: hex(u, spkiAlg[0]), curva: spkiAlg[1] && spkiAlg[1].tag === 0x06 ? hex(u, spkiAlg[1]) : '',
  };
}

// assinatura ECDSA em DER -> formato bruto (r||s) que o WebCrypto usa
function ecBruto(d: Uint8Array, n: number): Uint8Array {
  const [r, s] = filhos(d, el(d, 0)), out = new Uint8Array(2 * n);
  const pos = (e: any, o: number) => { let v = d.slice(e.c, e.fim); while (v.length > n && v[0] === 0) v = v.slice(1); out.set(v, o + n - v.length); };
  pos(r, 0); pos(s, n); return out;
}

// confere que "filho" foi assinado pela chave de "pai"
async function assinadoPor(filho: any, pai: any): Promise<boolean> {
  const a = ALG[filho.alg]; if (!a) return false;
  if (a.ec) {
    const curva = CURVA[pai.curva]; if (!curva) return false;
    const k = await crypto.subtle.importKey('spki', pai.spki, { name: 'ECDSA', namedCurve: curva }, false, ['verify']);
    return crypto.subtle.verify({ name: 'ECDSA', hash: a.ec }, k, ecBruto(filho.sig, curva === 'P-256' ? 32 : 48), filho.tbs);
  }
  const k = await crypto.subtle.importKey('spki', pai.spki, a.imp, false, ['verify']);
  return crypto.subtle.verify(a.ver, k, filho.sig, filho.tbs);
}

const CADEIAS = new Map<string, any[]>();
async function origemAlexa(req: Request, corpo: string, env: any, opc: any = {}): Promise<string> {
  const url = req.headers.get('SignatureCertChainUrl') || '', sig = req.headers.get('Signature-256') || '';
  if (!url || !sig) return 'sem assinatura';
  let u: URL; try { u = new URL(url); } catch { return 'endereço do certificado'; }
  if (!opc.testeUrl && (u.protocol !== 'https:' || u.hostname.toLowerCase() !== 's3.amazonaws.com' || !u.pathname.startsWith('/echo.api/') || (u.port && u.port !== '443'))) return 'endereço do certificado';
  let C = CADEIAS.get(u.href);
  if (!C) {
    const r = await fetch(u.href); if (!r.ok) return 'baixar certificado';
    const P = (await r.text()).match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) || [];
    C = P.map(lerCert); if (!C.length) return 'certificado vazio';
    if (CADEIAS.size > 20) CADEIAS.clear();
    CADEIAS.set(u.href, C);
  }
  const agora = opc.agora || Date.now(), f = C[0];
  if (agora < f.ini || agora > f.fim) return 'certificado vencido';
  if (!f.dns.includes('echo-api.amazon.com')) return 'certificado de outro site';
  for (let i = 0; i < C.length - 1; i++) if (!(await assinadoPor(C[i], C[i + 1]))) return 'cadeia de certificados';
  const ult = C[C.length - 1];
  if (!opc.testeRaiz && !RAIZES.test(ult.emissor)) return 'raiz desconhecida: ' + ult.emissor;
  const k = await crypto.subtle.importKey('spki', f.spki, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, k, b64(sig), new TextEncoder().encode(corpo)))) return 'assinatura não confere';
  const ts = Date.parse(env && env.request && env.request.timestamp);
  if (!ts || Math.abs(agora - ts) > 150000) return 'pedido fora do horário';
  return '';
}

async function tratar(req: Request, opc: any = {}): Promise<Response> {
  if (req.method !== 'POST') return new Response('Agenda Pastoral — skill da Alexa.', { status: 200 });
  const corpo = await req.text();
  let env: any; try { env = JSON.parse(corpo); } catch { return new Response('JSON inválido', { status: 400 }); }
  const erro = await origemAlexa(req, corpo, env, opc);
  if (erro) { console.log('pedido recusado:', erro); return new Response('Pedido recusado', { status: 400 }); }
  const id = (env.context && env.context.System && env.context.System.application && env.context.System.application.applicationId) || (env.session && env.session.application && env.session.application.applicationId);
  const meu = opc.skillId || Deno.env.get('AGENDA_ALEXA_SKILL_ID') || '';
  if (!meu || id !== meu) { console.log('Skill ID diferente:', id); return new Response('Skill ID', { status: 400 }); }
  const r = await require('./skill').responder(env);
  return new Response(JSON.stringify(r), { headers: { 'Content-Type': 'application/json;charset=UTF-8' } });
}

if (typeof Deno !== 'undefined' && Deno.serve && !globalThis.__TESTE__) Deno.serve(req => tratar(req));
globalThis.__agendaAlexa = { tratar, lerCert, origemAlexa, responder: (e: any) => require('./skill').responder(e) };
