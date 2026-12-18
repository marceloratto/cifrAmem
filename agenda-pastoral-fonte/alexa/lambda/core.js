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
