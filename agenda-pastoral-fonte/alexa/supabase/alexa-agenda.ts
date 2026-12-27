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
var mode='fb',ME=null,FBU=null,UID='',AGD=[],EV=[],AV=[],ENQ=[],MAT=[],ACOMP=[],AGUSOC=null,TODAY=0,ANIV=[],MEMB=[];
var DAY=864e5;
var U=(y,m,d)=>Date.UTC(y,m-1,d);
var iso=t=>new Date(t).toISOString().slice(0,10);
var parse=s=>{const[a,b,c]=s.split('-').map(Number);return U(a,b,c)};
var dow=t=>new Date(t).getUTCDay();
var nextSun=t=>t+((7-dow(t))%7)*DAY;
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),x=h+l-7*m+114;return U(y,Math.floor(x/31),x%31+1)}
var YC={};
function ly(y){
  if(YC[y])return YC[y];
  const E=easter(y),ash=E-46*DAY,pent=E+49*DAY,x25=U(y,12,25),adv1=(dow(x25)?x25-dow(x25)*DAY:x25-7*DAY)-21*DAY,
    epi=nextSun(U(y,1,2)),bapt=new Date(epi).getUTCDate()>=7?epi+DAY:epi+7*DAY,baptSun=dow(bapt)?bapt-DAY:bapt,m=new Map(),
    A=(t,n,c,r)=>m.set(iso(t),{n,c,r});
  A(U(y,2,2),'Apresentação do Senhor','w','F');
  let j=U(y,3,19);if(j>=E-7*DAY&&j<=E+7*DAY)j=E-8*DAY;else if(!dow(j))j+=DAY;A(j,'São José, esposo da Virgem Maria','w','S');
  let an=U(y,3,25);if(an>=E-7*DAY&&an<=E+7*DAY)an=E+8*DAY;else if(!dow(an))an+=DAY;A(an,'Anunciação do Senhor','w','S');
  A(U(y,6,24),'Natividade de São João Batista','w','S');
  A(nextSun(U(y,6,29)),'São Pedro e São Paulo, apóstolos','r','S');
  A(U(y,8,6),'Transfiguração do Senhor','w','F');
  A(nextSun(U(y,8,15)),'Assunção de Nossa Senhora','w','S');
  A(U(y,9,14),'Exaltação da Santa Cruz','r','F');
  A(U(y,10,12),'Nossa Senhora da Conceição Aparecida, Padroeira do Brasil','w','S');
  const n1=U(y,11,1);A(dow(n1)===6?n1:nextSun(n1),'Todos os Santos','w','S');
  A(U(y,11,2),'Comemoração dos Fiéis Defuntos (Finados)','v','S');
  let im=U(y,12,8);if(!dow(im))im+=DAY;A(im,'Imaculada Conceição de Nossa Senhora','w','S');
  A(U(y,1,1),'Santa Maria, Mãe de Deus','w','S');A(epi,'Epifania do Senhor','w','S');A(bapt,'Batismo do Senhor','w','F');
  let sf=nextSun(U(y,12,26));if(sf>U(y,12,31))sf=U(y,12,30);A(sf,'Sagrada Família de Jesus, Maria e José','w','F');
  A(x25,'Natal do Senhor','w','S');
  A(E+69*DAY,'Imaculado Coração de Maria','w','M');
  A(E+68*DAY,'Sagrado Coração de Jesus','w','S');
  A(ash,'Quarta-feira de Cinzas · abertura da Campanha da Fraternidade','v','');
  A(ash+25*DAY,'4º Domingo da Quaresma (Laetare)','p','');
  A(adv1+14*DAY,'3º Domingo do Advento (Gaudete)','p','');
  A(E-7*DAY,'Domingo de Ramos e da Paixão do Senhor','r','');
  A(E-3*DAY,'Quinta-feira Santa · Missa da Ceia do Senhor','w','');
  A(E-2*DAY,'Sexta-feira Santa · Paixão do Senhor','r','');
  A(E-DAY,'Sábado Santo · Vigília Pascal','w','');
  A(E,'Páscoa da Ressurreição do Senhor','w','S');
  A(E+7*DAY,'2º Domingo da Páscoa · da Divina Misericórdia','w','');
  A(E+42*DAY,'Ascensão do Senhor','w','S');
  A(pent,'Pentecostes','r','S');
  A(pent+7*DAY,'Santíssima Trindade','w','S');
  A(E+60*DAY,'Corpus Christi · Santíssimo Corpo e Sangue de Cristo','w','S');
  A(adv1-7*DAY,'Nosso Senhor Jesus Cristo, Rei do Universo','w','S');
  return YC[y]={E,ash,pent,adv1,bapt,baptSun,m};
}
function lit(t){
  const y=new Date(t).getUTCFullYear(),Y=ly(y),sun=!dow(t),W=(n,x)=>sun?`${n}º Domingo ${x}`:`${n}ª Semana ${x}`;
  let s,c,w='';
  if(t<=Y.bapt){s='Tempo do Natal';c='w'}
  else if(t<Y.ash){s='Tempo Comum';c='g';w=W(Math.floor((t-Y.baptSun)/DAY/7)+1,'do Tempo Comum')}
  else if(t<Y.E-3*DAY){s='Quaresma';c='v';const f=Y.ash+4*DAY;w=t<f?'Após as Cinzas':t>=Y.E-7*DAY?'Semana Santa':W(Math.floor((t-f)/DAY/7)+1,'da Quaresma')}
  else if(t<Y.E){s='Tríduo Pascal';c='w'}
  else if(t<=Y.pent){s='Tempo Pascal';c='w';w=t>Y.E&&t<Y.E+7*DAY?'Oitava da Páscoa':W(Math.floor((t-Y.E)/DAY/7)+1,'da Páscoa')}
  else if(t<Y.adv1){s='Tempo Comum';c='g';const cr=Y.adv1-7*DAY,ps=t-dow(t)*DAY;w=W(34-Math.round((cr-ps)/DAY/7),'do Tempo Comum')}
  else if(t<U(y,12,25)){s='Advento';c='v';w=W(Math.floor((t-Y.adv1)/DAY/7)+1,'do Advento')}
  else{s='Tempo do Natal';c='w'}
  const cel=Y.m.get(iso(t));if(cel){c=cel.c;if(sun&&cel.r)w=''}
  return{s,c,w,cel,ano:['C','A','B'][(t>=Y.adv1?y+1:y)%3]};
}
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
var p2=n=>String(n).padStart(2,'0');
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
var rsKey=(ev,d)=>ev+'~'+d;
var safeSeg=s=>String(s).replace(/[^A-Za-z0-9_.~:@+-]/g,'-');
function rsDia(ev,d){const e=EV.find(x=>x.id===ev),n=e?evSpan(e):0;if(!n)return{a:d,z:d};const a=iso(occStart(e,parse(d)));return{a,z:iso(parse(a)+n*DAY)}}
function alvoVazio(a){const x=a.alvo||{};return!((x.dioceses||[]).length||(x.decanatos||[]).length||(x.paroquias||[]).length)}
function avTarget(a){if(a&&a.pub){if(mode!=='fb'||!ME||a.autor===myId()||(ME.papel==='admin'&&!admSo()))return true;try{return visOkFor(ME,a,true)}catch{return true}}const so=admSo();if(alvoVazio(a)||mode!=='fb'||a.autor===myId()||(ME?.papel==='admin'&&!so))return true;const m=so?{...(ME||{}),...Object.fromEntries(Object.entries(memLoc(ME||{})).filter(([,v])=>v))}:ME||{},x=a.alvo;return(x.dioceses||[]).includes(m.diocese)||(x.decanatos||[]).includes(m.decanato)||(x.paroquias||[]).includes(m.paroquia)}
var isAdm=()=>mode==='fb'&&ME?.papel==='admin';
function anivDM(s){s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return[+m[3],+m[2]];m=s.match(/^(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?$/);return m&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12?[+m[1],+m[2]]:null}
function anivAno(s){s=String(s||'');const m=s.match(/^(\d{4})-/)||s.match(/\/(\d{4})$/);return m?+m[1]:null}
var anivK=s=>{const x=anivDM(s);return x?p2(x[0])+'/'+p2(x[1]):''};
function anivFonte(){const m=new Map(ANIV.map(a=>[a.id,a]));if(MEMB.length)MEMB.forEach(x=>{if(x.nasc||x.casamento||x.ordenacao)m.set(x.id,{...(m.get(x.id)||{}),id:x.id,nome:x.nome||'',nasc:x.nasc||'',casamento:x.casamento||'',ordenacao:x.ordenacao||'',vocacao:x.vocacao||'',conjuge:x.conjuge||'',conjugeNome:x.conjugeNome||'',paroquia:x.paroquia||''})});return[...m.values()]}
function casal(a,byId){const sp=a.conjuge&&byId.get(a.conjuge),nm=x=>String(x||'').trim();if(sp)return{...a,id:[a.id,sp.id].sort().join('+'),nome:`${nm(a.nome)} e ${nm(sp.nome)}`,sp};if(a.conjugeNome)return{...a,nome:`${nm(a.nome)} e ${nm(a.conjugeNome)}`};return a}
function anivDia(t){if(mode!=='fb'||!ME)return[];const d=new Date(t),k=p2(d.getUTCDate())+'/'+p2(d.getUTCMonth()+1),o=[],F=anivFonte(),byId=new Map(F.map(a=>[a.id,a]));for(const a of F){if(anivK(a.nasc)===k)o.push({a,k:'n',t:'Aniversário'});if(anivK(a.casamento)===k){const sp=a.conjuge&&byId.get(a.conjuge);if(!(sp&&anivK(sp.casamento)===k&&sp.id<a.id)){const y=anivAno(a.casamento),n=y?new Date(t).getUTCFullYear()-y:0;o.push({a:casal(a,byId),k:'c',t:n>0?`${n} ${n===1?'ano':'anos'} de casados${BODAS[n]?' · '+bodasTxt(n):''}`:'Bodas de casamento'})}}if(anivK(a.ordenacao)===k){const y=anivAno(a.ordenacao),n=y?new Date(t).getUTCFullYear()-y:0,b=a.vocacao==='religioso'?'profissão religiosa':'ordenação';o.push({a,k:'o',t:n>0?`${n} ${n===1?'ano':'anos'} de ${b}${JUBILEU[n]?' · '+JUBILEU[n]:''}`:'Aniversário de '+b})}}return o}
function litNorm(j){const L=j.leituras||j,arr=x=>x==null?[]:Array.isArray(x)?x:[x],it=x=>typeof x==='string'?null:x;
 const sec=(k,nome)=>arr(L[k]).map(it).filter(x=>x&&(x.texto||x.text)).map(x=>({nome,ref:x.referencia||'',tit:x.titulo||'',refrao:x.refrao||'',texto:x.texto||x.text||''}));
 return{data:j.data||'',titulo:j.liturgia||'',cor:j.cor||'',secs:[...sec('primeiraLeitura','Primeira leitura'),...sec('salmo','Salmo responsorial'),...sec('segundaLeitura','Segunda leitura'),...sec('evangelho','Evangelho')]}}
function evMeu(e){if(mode!=='fb'||!ME||e.ag==='particular'||(e.autor&&e.autor===myId())||(!e.pub&&!e.vis))return true;try{return visOkFor(ME,e,true)||acompVe(e)}catch{return true}}
function evCanc(e,d){if(!e)return null;if(e.canc)return e.canc;if(!e.cancD||d==null)return null;return e.cancD[typeof d==='number'?iso(d):d]||null}
var SANTOS={"01-01":"Santa Maria, Mãe de Deus","01-02":"São Basílio Magno e São Gregório Nazianzeno","01-03":"Santíssimo Nome de Jesus","01-07":"São Raimundo de Penyafort","01-13":"Santo Hilário","01-17":"Santo Antão","01-20":"São Sebastião e São Fabiano","01-21":"Santa Inês","01-22":"São Vicente, diácono e mártir","01-24":"São Francisco de Sales","01-25":"Conversão de São Paulo","01-26":"São Timóteo e São Tito","01-27":"Santa Ângela Mérici","01-28":"Santo Tomás de Aquino","01-31":"São João Bosco","02-02":"Apresentação do Senhor","02-03":"São Brás","02-05":"Santa Águeda","02-06":"São Paulo Miki e companheiros","02-08":"Santa Josefina Bakhita","02-10":"Santa Escolástica","02-11":"Nossa Senhora de Lourdes","02-14":"São Cirilo e São Metódio","02-17":"Sete Santos Fundadores dos Servitas","02-21":"São Pedro Damião","02-22":"Cátedra de São Pedro","02-23":"São Policarpo","03-04":"São Casimiro","03-07":"Santas Perpétua e Felicidade","03-08":"São João de Deus","03-09":"Santa Francisca Romana","03-17":"São Patrício","03-18":"São Cirilo de Jerusalém","03-19":"São José, esposo da Virgem Maria","03-23":"São Turíbio de Mogrovejo","03-25":"Anunciação do Senhor","04-02":"São Francisco de Paula","04-04":"Santo Isidoro","04-05":"São Vicente Ferrer","04-07":"São João Batista de La Salle","04-11":"Santo Estanislau","04-13":"São Martinho I","04-21":"Santo Anselmo","04-23":"São Jorge","04-24":"São Fidélis de Sigmaringa","04-25":"São Marcos, evangelista","04-28":"São Pedro Chanel e São Luís Maria Grignion de Montfort","04-29":"Santa Catarina de Sena","04-30":"São Pio V","05-01":"São José Operário","05-02":"Santo Atanásio","05-03":"São Filipe e São Tiago, apóstolos","05-12":"São Nereu, Santo Aquiles e São Pancrácio","05-13":"Nossa Senhora de Fátima","05-14":"São Matias, apóstolo","05-18":"São João I","05-20":"São Bernardino de Sena","05-21":"São Cristóvão Magallanes e companheiros","05-22":"Santa Rita de Cássia","05-25":"São Beda, o Venerável","05-26":"São Filipe Néri","05-27":"Santo Agostinho de Cantuária","05-29":"São Paulo VI","05-31":"Visitação de Nossa Senhora","06-01":"São Justino","06-02":"São Marcelino e São Pedro","06-03":"São Carlos Lwanga e companheiros","06-05":"São Bonifácio","06-06":"São Norberto","06-09":"São José de Anchieta","06-11":"São Barnabé, apóstolo","06-13":"Santo Antônio de Pádua","06-19":"São Romualdo","06-21":"São Luís Gonzaga","06-22":"São João Fisher e São Tomás More","06-24":"Natividade de São João Batista","06-27":"São Cirilo de Alexandria","06-28":"Santo Irineu","06-29":"São Pedro e São Paulo, apóstolos","06-30":"Primeiros Mártires da Igreja de Roma","07-03":"São Tomé, apóstolo","07-04":"Santa Isabel de Portugal","07-05":"Santo Antônio Maria Zaccaria","07-06":"Santa Maria Goretti","07-09":"Santa Paulina do Coração Agonizante de Jesus","07-11":"São Bento","07-13":"Santo Henrique","07-14":"São Camilo de Lellis","07-15":"São Boaventura","07-16":"Nossa Senhora do Carmo","07-17":"Bem-aventurado Inácio de Azevedo e companheiros","07-20":"Santo Apolinário","07-21":"São Lourenço de Bríndisi","07-22":"Santa Maria Madalena","07-23":"Santa Brígida","07-24":"São Charbel Makhluf","07-25":"São Tiago Maior, apóstolo","07-26":"São Joaquim e Santa Ana","07-29":"Santos Marta, Maria e Lázaro","07-30":"São Pedro Crisólogo","07-31":"Santo Inácio de Loyola","08-01":"Santo Afonso Maria de Ligório","08-02":"Santo Eusébio de Vercelli e São Pedro Julião Eymard","08-04":"São João Maria Vianney","08-05":"Dedicação da Basílica de Santa Maria Maior","08-06":"Transfiguração do Senhor","08-07":"São Sisto II e São Caetano","08-08":"São Domingos","08-09":"Santa Teresa Benedita da Cruz (Edith Stein)","08-10":"São Lourenço","08-11":"Santa Clara","08-12":"Santa Joana Francisca de Chantal","08-13":"Santa Dulce dos Pobres","08-14":"São Maximiliano Maria Kolbe","08-15":"Assunção de Nossa Senhora","08-16":"Santo Estêvão da Hungria","08-19":"São João Eudes","08-20":"São Bernardo","08-21":"São Pio X","08-22":"Nossa Senhora Rainha","08-23":"Santa Rosa de Lima","08-24":"São Bartolomeu, apóstolo","08-25":"São Luís de França e São José de Calasanz","08-27":"Santa Mônica","08-28":"Santo Agostinho","08-29":"Martírio de São João Batista","09-03":"São Gregório Magno","09-05":"Santa Teresa de Calcutá","09-08":"Natividade de Nossa Senhora","09-09":"São Pedro Claver","09-12":"Santíssimo Nome de Maria","09-13":"São João Crisóstomo","09-14":"Exaltação da Santa Cruz","09-15":"Nossa Senhora das Dores","09-16":"São Cornélio e São Cipriano","09-17":"São Roberto Belarmino","09-19":"São Januário","09-20":"Santo André Kim, São Paulo Chong e companheiros","09-21":"São Mateus, apóstolo e evangelista","09-23":"São Pio de Pietrelcina","09-26":"São Cosme e São Damião","09-27":"São Vicente de Paulo","09-28":"São Venceslau","09-29":"São Miguel, São Gabriel e São Rafael, arcanjos","09-30":"São Jerônimo","10-01":"Santa Teresinha do Menino Jesus","10-02":"Santos Anjos da Guarda","10-04":"São Francisco de Assis","10-05":"São Benedito, o Negro, e Santa Faustina","10-06":"São Bruno","10-07":"Nossa Senhora do Rosário","10-09":"São Dionísio e São João Leonardi","10-11":"São João XXIII","10-12":"Nossa Senhora da Conceição Aparecida","10-14":"São Calisto I","10-15":"Santa Teresa de Jesus (de Ávila)","10-16":"Santa Edviges e Santa Margarida Maria Alacoque","10-17":"Santo Inácio de Antioquia","10-18":"São Lucas, evangelista","10-19":"São Paulo da Cruz","10-22":"São João Paulo II","10-23":"São João de Capistrano","10-24":"Santo Antônio Maria Claret","10-25":"Santo Antônio de Sant'Ana Galvão (Frei Galvão)","10-28":"São Simão e São Judas Tadeu, apóstolos","11-01":"Todos os Santos","11-02":"Comemoração dos Fiéis Defuntos","11-03":"São Martinho de Lima","11-04":"São Carlos Borromeu","11-09":"Dedicação da Basílica do Latrão","11-10":"São Leão Magno","11-11":"São Martinho de Tours","11-12":"São Josafá","11-15":"Santo Alberto Magno","11-16":"Santa Margarida da Escócia e Santa Gertrudes","11-17":"Santa Isabel da Hungria","11-18":"Dedicação das Basílicas de São Pedro e São Paulo","11-19":"São Roque González e companheiros","11-21":"Apresentação de Nossa Senhora","11-22":"Santa Cecília","11-23":"São Clemente I e São Columbano","11-24":"Santo André Dung-Lac e companheiros","11-25":"Santa Catarina de Alexandria","11-27":"Nossa Senhora das Graças (da Medalha Milagrosa)","11-30":"Santo André, apóstolo","12-03":"São Francisco Xavier","12-04":"São João Damasceno","12-06":"São Nicolau","12-07":"Santo Ambrósio","12-08":"Imaculada Conceição de Nossa Senhora","12-09":"São João Diego","12-10":"Nossa Senhora de Loreto","12-11":"São Dâmaso I","12-12":"Nossa Senhora de Guadalupe","12-13":"Santa Luzia","12-14":"São João da Cruz","12-21":"São Pedro Canísio","12-23":"São João Câncio","12-26":"Santo Estêvão, primeiro mártir","12-27":"São João, apóstolo e evangelista","12-28":"Santos Inocentes","12-29":"São Tomás Becket","12-31":"São Silvestre I"};
var BODAS={1:'Papel',2:'Algodão',3:'Couro',4:'Flores',5:'Madeira',6:'Perfume',7:'Latão',8:'Papoula',9:'Cerâmica',10:'Estanho',11:'Aço',12:'Seda',13:'Renda',14:'Marfim',15:'Cristal',16:'Turmalina',17:'Rosa',18:'Turquesa',19:'Água-marinha',20:'Porcelana',21:'Zircão',22:'Louça',23:'Palha',24:'Opala',25:'Prata',26:'Alexandrita',27:'Crisoprásio',28:'Hematita',29:'Erva',30:'Pérola',31:'Nácar',32:'Pinho',33:'Crizo',34:'Oliveira',35:'Coral',36:'Cedro',37:'Aventurina',38:'Carvalho',39:'Mármore',40:'Rubi',41:'Seda',42:'Prata dourada',43:'Azeviche',44:'Carbonato',45:'Safira',46:'Alabastro',47:'Jaspe',48:'Granito',49:'Heliotrópio',50:'Ouro',51:'Bronze',52:'Argila',53:'Antimônio',54:'Níquel',55:'Esmeralda',56:'Malaquita',57:'Lápis-lazúli',58:'Vidro',59:'Cereja',60:'Diamante',61:'Cobre',62:'Telurita',63:'Sândalo',64:'Fabulita',65:'Platina',66:'Ébano',67:'Neve',68:'Chumbo',69:'Mercúrio',70:'Vinho',71:'Zinco',72:'Aveia',73:'Manjerona',74:'Macieira',75:'Brilhante',76:'Cipreste',77:'Alfazema',78:'Benjoim',79:'Café',80:'Carvalho',81:'Cacau',82:'Cravo',83:'Begônia',84:'Crisântemo',85:'Girassol',86:'Hortênsia',87:'Nogueira',88:'Pera',89:'Figueira',90:'Álamo',91:'Pinheiro',92:'Salgueiro',93:'Imbuia',94:'Palmeira',95:'Sândalo',96:'Oliveira',97:'Abeto',98:'Pinheiro',99:'Salgueiro',100:'Jequitibá'};
var JUBILEU={25:'Jubileu de Prata',50:'Jubileu de Ouro',60:'Jubileu de Diamante',75:'Jubileu de Brilhante'};
function bodasTxt(n){return n>0&&BODAS[n]?'Bodas de '+BODAS[n]:''}
function admSo(){return mode==='fb'&&!!ME&&ME.papel==='admin'&&!!ME.soCargo}
function admOculta(e){if(e.ag==='particular'||(e.autor&&e.autor===myId())||(!e.vis&&!e.pub))return false;try{return!visOkFor(ME,e,true)&&!acompVe(e)}catch{return false}}
function acompK(){if(!ME)return'';const lv=Math.max(1,coordNv(ME));return lv>=4?'':NVK[lv]}
function acompM(v){const k=acompK(),L=memLoc(ME),b={...ME,papel:ME.papel==='admin'?'editor':ME.papel};return k==='paroquia'?{...b,paroquia:v,decanato:L.decanato,diocese:L.diocese}:k==='decanato'?{...b,paroquia:'',decanato:v,diocese:L.diocese}:{...b,paroquia:'',decanato:'',diocese:v}}
function acompVe(e){if(!ACOMP.length||mode!=='fb'||!ME||e.ag==='particular'||(!e.pub&&!e.vis))return false;try{return ACOMP.some(v=>visOkFor(acompM(v),e,true))}catch{return false}}
var BVRES=[['Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.','Vinde, Espírito Santo'],['Senhor, fazei de mim um instrumento de vossa paz. Onde houver ódio, que eu leve o amor.','Oração pela paz'],['A minha alma engrandece o Senhor, e o meu espírito exulta em Deus, meu Salvador.','Magnificat'],['Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte.','Ave-Maria'],['Seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje.','Pai-Nosso'],['Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve!','Salve-Rainha'],['Eis aqui a serva do Senhor: faça-se em mim segundo a vossa palavra.','Angelus'],['Santo Anjo do Senhor, meu zeloso guardador, sempre me rege, me guarda, me governa e me ilumina.','Santo Anjo'],['Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre.','Glória ao Pai'],['Jesus, Maria e José, minha família vossa é.','Jaculatória da Sagrada Família'],['Sagrado Coração de Jesus, eu confio em vós.','Jaculatória'],['À vossa proteção recorremos, Santa Mãe de Deus; não desprezeis as nossas súplicas em nossas necessidades.','À vossa proteção']];
function bvSalmo(L){const sl=L&&(L.secs||[]).find(x=>/^Salmo/.test(x.nome));if(!sl)return null;let t=String(sl.refrao||'').replace(/^\s*(R\.|R\/|℟\.?|—|-)\s*/,'').trim();
 if(!t){t=String(sl.texto||'').split(/\n+/).map(x=>x.replace(/^[—\-–\s\d.]+/,'').trim()).filter(Boolean).slice(0,2).join(' ')}if(!t)return null;if(t.length>220)t=t.slice(0,217).replace(/\s+\S*$/,'')+'…';return[t,'Salmo de hoje'+(sl.ref?' · '+sl.ref:'')]}
function evRefs(e){const R=Array.isArray(e.refs)?e.refs.filter(r=>r&&r.k&&r.v):[];return[e,...R.map(r=>({...e,paroquia:'',decanato:'',diocese:'',[r.k]:r.v}))]}
function usar(o){ME=o.ME;FBU={email:o.email};AGD=o.AGD||[];EV=o.EV||[];ACOMP=o.ACOMP||[];AGUSOC=null;TODAY=o.TODAY||0}
function anivs(L){ANIV=L||[]}
module.exports={usar,AGS,ag,evVisOk,admSo,admOculta,occE,occStart,evSpan,hDia,temHc,evCanc,byTime,iso,parse,DAY,isCoordM,canSee,myId,
 lit,SANTOS,p2,anivs,anivDia,avTarget,rsKey,safeSeg,rsDia,litNorm,bvSalmo,BVRES,anivK,anivAno,BODAS,JUBILEU};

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
// Igual a doc(), mas guarda também a hora da última gravação (para gravar sem atropelar quem gravou junto)
function docHora(d) { const o = doc(d); Object.defineProperty(o, '_ut', { value: d.updateTime, enumerable: false }); return o; }

// Valor comum -> valor do Firestore (para gravar)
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
  try { return docHora(await pede(`${FS}/${caminho}`, { headers: cab(s) })); }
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

// Lê uma coleção como o app: tudo (administrador ou quem vê todas as agendas) ou só as agendas que a pessoa vê
function porAgenda(s, ME, colecao) {
  const ver = ME.ver || ['todas'];
  return ME.papel === 'admin' || ver.includes('todas') ? lerTudo(s, colecao) : consulta(s, colecao, 'ag', 'IN', ver.length ? ver.slice(0, 30) : ['-']);
}

// ---- Leituras usadas pelos assuntos novos (v2)
const lerAvisos = (s, ME) => porAgenda(s, ME, 'avisos');
const lerEscalas = (s, ME) => porAgenda(s, ME, 'escalas');
const meusCientes = s => consulta(s, 'cientes', 'uid', 'EQUAL', s.email);
const minhasRespostas = s => consulta(s, 'rsvp', 'uid', 'EQUAL', s.email);
const lerAniversarios = s => lerTudo(s, 'aniversarios');
const lerAtas = (s, ME) => porAgenda(s, ME, 'atas');
// Liturgia do dia (o mesmo serviço público que o app usa nas Leituras e nas boas-vindas). Devolve o JSON ou null.
const LITAPI = 'https://liturgia.up.railway.app';
async function lerLiturgia(dIso, ms = 3500) {
  const [y, m, d] = dIso.split('-');
  const ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), ms) : null;
  try {
    const r = await busca(`${LITAPI}/v2/?dia=${+d}&mes=${+m}&ano=${y}`, ac ? { signal: ac.signal } : {});
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { if (tm) clearTimeout(tm); }
}

// ---- Gravações. Sempre como a própria pessoa: as regras do Firestore decidem se pode.
function seg(id) { return encodeURIComponent(id); }
// Cria ou substitui um documento inteiro
async function gravar(s, colecao, id, dados) {
  const f = {}; for (const k in dados) f[k] = paraFs(dados[k]);
  return pede(`${FS}/${colecao}/${seg(id)}`, { method: 'PATCH', headers: cab(s), body: JSON.stringify({ fields: f }) });
}
async function apagar(s, colecao, id) {
  try { await pede(`${FS}/${colecao}/${seg(id)}`, { method: 'DELETE', headers: cab(s) }); }
  catch (e) { if (e.status !== 404) throw e; }
}
// Troca só alguns campos, e só se ninguém gravou o documento depois da leitura (hora = _ut da leitura)
async function trocarCampos(s, colecao, id, dados, hora) {
  const f = {}, q = [];
  for (const k in dados) { f[k] = paraFs(dados[k]); q.push('updateMask.fieldPaths=' + encodeURIComponent(k)); }
  if (hora) q.push('currentDocument.updateTime=' + encodeURIComponent(hora));
  return pede(`${FS}/${colecao}/${seg(id)}?${q.join('&')}`, { method: 'PATCH', headers: cab(s), body: JSON.stringify({ fields: f }) });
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
  return { s, ME, EVS, meus: meus.map(e => ({ ...e, ag: 'particular' })), AGD, prefs: prefs || {}, ACOMP: prefs && Array.isArray(prefs.acomp) ? prefs.acomp : [] };
}

module.exports = { entrar, carregar, lerDoc, consulta, paraFs, pede, FS, cab, busca,
  lerAvisos, lerEscalas, meusCientes, minhasRespostas, lerAniversarios, lerAtas, lerLiturgia, gravar, apagar, trocarCampos };

});
__def('./agenda',function(module,exports,require){
// Monta as respostas faladas a partir dos eventos que a pessoa pode ver (mesmas regras do app).
'use strict';
const C = require('./core');

const SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const FUSO = 'America/Sao_Paulo';
const MAXFALA = 8;          // quantos itens ela lê de uma vez; o resto vai para "quer ouvir os outros?"
const DIAS_AVISO = 7;       // "aviso novo" = publicado nos últimos 7 dias e ainda não marcado como lido
const DIAS_VAGO = 30;       // "tem turno vago?" procura nos próximos 30 dias
const MIN_LEMBRETE = 60;    // lembrete 1 hora antes (dia inteiro: às 8h do dia)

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
const maiusc = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function diaTxt(t, hoje, curto) {
  if (t === hoje) return 'hoje';
  if (t === hoje + C.DAY) return 'amanhã';
  if (t === hoje - C.DAY) return 'ontem';
  const d = new Date(t), s = SEM[d.getUTCDay()];
  if (curto && t > hoje && t < hoje + 7 * C.DAY) return s;
  const ano = t > hoje + 300 * C.DAY || t < hoje - 60 * C.DAY ? ` de ${d.getUTCFullYear()}` : '';
  return `${s}, ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}${ano}`;
}
function horaTxt(hm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hm || '');
  if (!m) return '';
  const h = +m[1], mi = m[2];
  if (mi === '00') return h === 1 ? 'à uma hora' : h === 0 ? 'à meia-noite' : h === 12 ? 'ao meio-dia' : `às ${h} horas`;
  return h === 1 ? `à 1:${mi}` : `às ${h}:${mi}`;
}
function faixaTxt(h, hf) {
  const a = horaTxt(h);
  if (!a) return '';
  const m = /^(\d{1,2}):(\d{2})/.exec(hf || '');
  if (!m) return a;
  const b = m[2] === '00' ? `${+m[1]} horas` : `${+m[1]}:${m[2]}`;
  return a.replace(/^às /, 'das ').replace(/^à /, 'da ').replace(/^ao /, 'do ').replace(/ horas$/, '') + ' às ' + b;
}
function ondeTxt(e) {
  if (e.fam) return 'em família, cada um em sua casa';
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
// Um evento numa data, para frases como "Reunião: sábado, 9 de janeiro, às 19:30, no Salão."
function quandoTxt(e, t, hoje) {
  const h = C.hDia(e, t), onde = ondeTxt(e);
  return [diaTxt(t, hoje), e.all ? 'o dia todo' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : '', onde ? ssml(onde) : ''].filter(Boolean).join(', ');
}
function lista(itens) {
  if (itens.length < 2) return itens[0] || '';
  return itens.slice(0, -1).join('; ') + '; e ' + itens[itens.length - 1];
}
function plural(n, um, varios) { return n === 1 ? `1 ${um}` : `${n} ${varios}`; }
const ORD = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo'];

// ---- Páginas: lê até MAXFALA itens e guarda o resto para "quer ouvir os outros?"
// itens: [{d: texto do dia ou '', x: texto}]; itens do mesmo dia seguidos ficam juntos
function pagina(itens) {
  const ag = itens.slice(0, MAXFALA), resto = itens.slice(MAXFALA), partes = [];
  for (const it of ag) {
    const ult = partes[partes.length - 1];
    if (ult && ult.d === it.d) ult.L.push(it.x); else partes.push({ d: it.d, L: [it.x] });
  }
  const fala = partes.map(p => (p.d ? maiusc(p.d) + ': ' : '') + lista(p.L)).join('. ') + '.';
  return { fala, resto };
}
function maisTxt(resto, oque) {
  return resto.length ? ` Ainda tem mais ${plural(resto.length, oque, oque + 's')}. Quer ouvir?` : '';
}

// Um dia
function falaDia(EV, t, hoje) {
  const [o] = ocorrencias(EV, t, t);
  const D = maiusc(diaTxt(t, hoje));
  if (!o) return { fala: `${D} não há nada na sua agenda.`, resto: [] };
  const p = pagina(o.L.map(e => ({ d: '', x: itemTxt(e, t) })));
  const u = o.L.length === 1 && o.L[0].id && !C.evCanc(o.L[0], C.iso(t)) ? { ev: o.L[0].id, t } : null;
  return { fala: `${D} ${t < hoje ? 'teve' : 'tem'} ${plural(o.L.length, 'evento', 'eventos')}: ${p.fala}${maisTxt(p.resto, 'evento')}`, resto: p.resto, unico: u };
}

// Vários dias (semana, fim de semana, mês)
function falaPeriodo(EV, de, ate, hoje, nome) {
  const O = ocorrencias(EV, de, ate);
  const itens = [];
  for (const o of O) for (const e of o.L) itens.push({ d: diaTxt(o.t, hoje, true), x: itemTxt(e, o.t) });
  if (!itens.length) return { fala: `${maiusc(nome)} não há nada na sua agenda.`, resto: [] };
  const p = pagina(itens);
  return { fala: `${maiusc(nome)}, ${plural(itens.length, 'evento', 'eventos')}. ${maiusc(p.fala)}${maisTxt(p.resto, 'evento')}`, resto: p.resto };
}

// Continuação: "quer ouvir os outros?" -> sim
function continuar(resto, oque) {
  const p = pagina(resto);
  return { fala: maiusc(p.fala) + (p.resto.length ? maisTxt(p.resto, oque) : ' Eram esses.'), resto: p.resto };
}

// Próximo evento a partir de agora; devolve também o evento (para lembrete ou presença)
function proximo(EV, now) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY);
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    return { e, t: o.t };
  }
  return null;
}
// O evento seguinte a um já dito ({ev, t}), para "e o próximo?"
function seguinte(EV, now, ult) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY), L = [];
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    L.push({ e, t: o.t });
  }
  if (!ult) return L[0] || null;
  const i = L.findIndex(x => x.e.id === ult.ev && x.t === ult.t);
  return i >= 0 ? L[i + 1] || null : L.find(x => x.t > ult.t) || null;
}
function falaProximo(EV, now) {
  const p = proximo(EV, now);
  return p ? `O próximo evento é ${ssml(p.e.title)}, ${quandoTxt(p.e, p.t, now.dia)}.` : 'Não achei nenhum evento marcado daqui para a frente.';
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
    const atual = hoje >= seg && hoje <= seg + 6 * C.DAY;
    // no domingo, "esta semana" quer dizer os próximos dias
    if (atual && hoje === seg + 6 * C.DAY) return { de: hoje, ate: hoje + 7 * C.DAY, nome: 'nos próximos dias' };
    if (atual) return { de: hoje, ate: seg + 6 * C.DAY, nome: 'nesta semana' };
    const d = new Date(seg);
    return { de: seg, ate: seg + 6 * C.DAY, nome: seg > hoje && seg - hoje <= 7 * C.DAY ? 'na próxima semana' : `na semana de ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}` };
  }
  if ((m = /^(\d{4})-(\d{2})$/.exec(v))) {
    const de = Date.UTC(+m[1], +m[2] - 1, 1), ate = Date.UTC(+m[1], +m[2], 0);
    const atual = hoje >= de && hoje <= ate;
    return { de: atual ? hoje : de, ate, nome: (atual ? 'neste mês' : 'em ' + MES[+m[2] - 1]) };
  }
  return null;
}
const NAO_ENTENDI_DATA = 'Não entendi a data. Pode perguntar, por exemplo: o que tem amanhã, ou o que tem nesta semana.';

// O que tem num dia ou período -> {fala, resto}
function responder(EV, slotData, now) {
  const p = periodo(slotData, now.dia);
  if (!p) return { fala: NAO_ENTENDI_DATA, resto: [] };
  if (p.dia) return falaDia(EV, p.de, now.dia);
  return falaPeriodo(EV, p.de, p.ate, now.dia, p.nome);
}

// ---- Busca pelo nome ("quando é a próxima reunião?", "tem reunião amanhã?", "eu vou na reunião de sábado")
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
const VAZIAS = new Set('a o as os da do das dos de na no nas nos em para pra pro e um uma uns umas proxima proximo proximas proximos evento eventos minha meu nossa nosso dia que essa esse esta este aquela aquele la ai'.split(' '));
function palavras(q) { return norm(q).split(' ').filter(w => w && !VAZIAS.has(w)); }
// a palavra dita bate com alguma palavra do título? (aceita plural/singular e começo de palavra)
function bateP(w, T) {
  return T.some(x => x === w || (w.length >= 4 && x.length >= 4 && (x.startsWith(w) || w.startsWith(x))) ||
    (w.length >= 6 && x.length >= 6 && x.slice(0, w.length - 2) === w.slice(0, w.length - 2)));
}
function nota(e, W) {
  const T = norm((e.title || '') + ' ' + (e.tipo || '')).split(' ');
  const n = W.filter(w => bateP(w, T)).length;
  return n / W.length;
}
// Ocorrências que batem com o nome, do período (ou de hoje em diante). Tira as que já acabaram hoje.
function buscar(EV, q, now, de, ate) {
  const W = palavras(q);
  if (!W.length) return [];
  const ini = de == null ? now.dia : de, fim = ate == null ? now.dia + 366 * C.DAY : ate;
  const O = ocorrencias(EV, ini, fim), achou = [];
  let melhor = 0;
  for (const o of O) for (const e of o.L) {
    if (o.t === now.dia && !e.all && de == null) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    const n = nota(e, W);
    if (n >= 0.6) { achou.push({ e, t: o.t, n }); if (n > melhor) melhor = n; }
  }
  return achou.filter(x => x.n === melhor);
}
// Um por evento (a primeira data de cada), na ordem das datas
function porEvento(L) { const vis = new Set(), out = []; for (const x of L) if (!vis.has(x.e.id || x.e.title)) { vis.add(x.e.id || x.e.title); out.push(x); } return out; }
// Termos que na verdade pedem outro assunto
function assuntoDe(q) {
  const n = ' ' + norm(q) + ' ';
  if (/ (alguma coisa|algo|algum evento|evento|eventos|compromisso|compromissos|nada) /.test(n)) return 'agenda';
  if (/ avisos? /.test(n)) return 'avisos';
  if (/ aniversari/.test(n)) return 'aniversario';
  if (/ (turnos?|escalas?) /.test(n)) return 'turno';
  if (/ santos? /.test(n)) return 'liturgia';
  return '';
}
// "Quando é a reunião?" / "Tem reunião amanhã?" -> {fala, ultimo}
function falaBusca(EV, q, slotData, now) {
  const p = slotData ? periodo(slotData, now.dia) : null;
  if (slotData && !p) return { fala: NAO_ENTENDI_DATA };
  const L = buscar(EV, q, now, p ? p.de : null, p ? p.ate : null), nomeQ = ssml(q);
  if (p) {
    const qd = p.dia ? diaTxt(p.de, now.dia) : p.nome;
    if (!L.length) return { fala: `${maiusc(qd)} não tem ${nomeQ} na sua agenda.` };
    if (L.every(x => C.evCanc(x.e, C.iso(x.t)))) {
      const c = C.evCanc(L[0].e, C.iso(L[0].t));
      return { fala: `${maiusc(qd)} ia ter ${ssml(L[0].e.title)}, mas foi cancelado.${c && c.motivo ? ' Motivo: ' + ssml(c.motivo) + (/[.!?]$/.test(c.motivo) ? '' : '.') : ''}` };
    }
    const it = L.slice(0, MAXFALA).map(x => (p.dia ? '' : diaTxt(x.t, now.dia, true) + ', ') + itemTxt(x.e, x.t));
    return { fala: `Sim. ${maiusc(qd)} tem: ${lista(it)}.`, ultimo: L.length === 1 ? { ev: L[0].e.id, t: L[0].t } : null };
  }
  const ok = L.filter(x => !C.evCanc(x.e, C.iso(x.t)));
  if (!ok.length) return { fala: L.length ? `Achei ${nomeQ}, mas ${L.length > 1 ? 'as datas foram canceladas' : 'foi cancelado'}.` : `Não achei ${nomeQ} na sua agenda daqui para a frente.` };
  const ev = porEvento(ok), a = ev[0];
  const canc = L.find(x => x.e.id === a.e.id && x.t < a.t && C.evCanc(x.e, C.iso(x.t)));
  let fala = (canc ? `${ssml(a.e.title)} de ${diaTxt(canc.t, now.dia)} foi cancelado. A data seguinte: ` : `${ssml(a.e.title)}: `) + quandoTxt(a.e, a.t, now.dia) + '.';
  const outros = ev.slice(1, 3);
  if (outros.length) fala += ' Também achei: ' + lista(outros.map(x => `${ssml(x.e.title)}, ${diaTxt(x.t, now.dia)}`)) + '.';
  return { fala, ultimo: { ev: a.e.id, t: a.t } };
}

// ---- Liturgia
const CORES = { w: 'branca', g: 'verde', v: 'roxa', r: 'vermelha', p: 'rosa' };
const ORDM = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
function ordinal(n, fem) {
  const dez = ['', 'décimo', 'vigésimo', 'trigésimo'], u = n % 10, d = Math.floor(n / 10);
  let s = n <= 10 ? ORDM[n] : (dez[d] + (u ? ' ' + ORDM[u] : ''));
  if (fem) s = s.split(' ').map(x => x.replace(/o$/, 'a')).join(' ');
  return s || String(n);
}
const noTempo = s => (s === 'Quaresma' ? 'na ' : 'no ') + s;
function falaLiturgia(t, hoje, semSanto) {
  const L = C.lit(t), d = new Date(t), dow = d.getUTCDay();
  const santo = C.SANTOS[C.p2(d.getUTCMonth() + 1) + '-' + C.p2(d.getUTCDate())] || '';
  const D = maiusc(diaTxt(t, hoje)), es = t < hoje ? 'foi' : 'é', hojeQ = t === hoje;
  let fala;
  if (L.cel && L.cel.n) fala = `${D}, a Igreja ${t < hoje ? 'celebrou' : 'celebra'}: ${ssml(L.cel.n.replace(/ · /g, ', '))}`;
  else if (L.w) {
    const m1 = /^(\d+)º Domingo (.+)$/.exec(L.w), m2 = /^(\d+)ª Semana (.+)$/.exec(L.w);
    if (m1) fala = `${D} ${es} o ${ordinal(+m1[1])} domingo ${m1[2]}`;
    else if (m2) fala = hojeQ ? `Hoje é ${SEM[dow]} da ${ordinal(+m2[1], true)} semana ${m2[2]}` : `${D}: ${ordinal(+m2[1], true)} semana ${m2[2]}`;
    else fala = `${D}: ${ssml(L.w)}`;
  } else fala = hojeQ ? `Hoje estamos ${noTempo(L.s)}` : `${D}: ${L.s}`;
  fala += CORES[L.c] ? `, cor ${CORES[L.c]}.` : '.';
  const nz = x => norm(x).split(' ').slice(0, 3).join(' ');
  if (!semSanto && santo && !(L.cel && nz(L.cel.n) === nz(santo))) fala += ` Santo do dia: ${ssml(santo)}.`;
  return fala;
}
// "Que santo é hoje?": começa pelo santo; se o dia não tem santo no calendário, diz isso e dá a liturgia
function santoDe(t) { const d = new Date(t); return C.SANTOS[C.p2(d.getUTCMonth() + 1) + '-' + C.p2(d.getUTCDate())] || ''; }
function falaSanto(t, hoje) {
  const santo = santoDe(t), L = C.lit(t), D = maiusc(diaTxt(t, hoje));
  // dia de solenidade ou festa: a própria celebração responde
  if (L.cel && L.cel.n) return falaLiturgia(t, hoje);
  // a liturgia do dia, sem repetir a data
  const m1 = /^(\d+)º Domingo (.+)$/.exec(L.w || ''), m2 = /^(\d+)ª Semana (.+)$/.exec(L.w || '');
  const curta = (m1 ? `${ordinal(+m1[1])} domingo ${m1[2]}` : m2 ? `${ordinal(+m2[1], true)} semana ${m2[2]}` : (L.w ? ssml(L.w) : L.s)) + (CORES[L.c] ? `, cor ${CORES[L.c]}.` : '.');
  if (santo) return `${D}, o santo do dia é ${ssml(santo)}. Na liturgia: ${curta}`;
  return `${t === hoje ? 'Hoje não há' : maiusc(diaTxt(t, hoje)) + ' não tem'} santo do dia no calendário. Na liturgia: ${curta}`;
}

// ---- Aniversários (mesmas regras do app: aniversário, bodas e ordenação; nunca a idade)
function anivTxt(x) {
  const par = x.a.paroquia ? `, da ${ssml(String(x.a.paroquia).replace(/^Paróquia /, 'paróquia '))}` : '';
  const nome = ssml(x.a.nome || '');
  return x.k === 'n' ? `aniversário de ${nome}${par}` : `${nome}, ${ssml(String(x.t).replace(' · ', ', '))}${par}`;
}
// Primeiro dia, a partir de "de", que tem aniversário
function proxAniv(ANIV, de) {
  C.anivs(ANIV);
  for (let t = de; t <= de + 366 * C.DAY; t += C.DAY) { const L = C.anivDia(t); if (L.length) return { t, L }; }
  return null;
}
// "Qual o próximo aniversário?" (depois = dia do último já dito, para "e o próximo?")
function falaProxAniv(ANIV, now, depois) {
  const p = proxAniv(ANIV, depois != null ? depois + C.DAY : now.dia);
  if (!p) return { fala: 'Não achei aniversários cadastrados na agenda.', ref: null };
  return { fala: `${depois != null ? 'O seguinte' : 'O próximo'} é ${diaTxt(p.t, now.dia)}: ${lista(p.L.map(anivTxt))}.`, ref: p.t };
}
function falaAniversarios(ANIV, slotData, now) {
  const p = slotData ? periodo(slotData, now.dia) : { de: now.dia, ate: now.dia + 6 * C.DAY, nome: 'nesta semana' };
  if (!p) return { fala: NAO_ENTENDI_DATA, resto: [] };
  C.anivs(ANIV);
  const itens = [];
  for (let t = p.de; t <= p.ate; t += C.DAY) for (const x of C.anivDia(t)) itens.push({ d: p.dia ? '' : diaTxt(t, now.dia, true), x: anivTxt(x) });
  const qd = p.dia ? diaTxt(p.de, now.dia) : p.nome;
  if (!itens.length) {
    const nx = proxAniv(ANIV, p.ate + C.DAY);
    return { fala: `${maiusc(qd)} não há aniversários na agenda.` + (nx ? ` O próximo é ${diaTxt(nx.t, now.dia)}: ${lista(nx.L.map(anivTxt))}.` : ''), resto: [], ref: nx ? nx.t : p.ate };
  }
  const pg = pagina(itens);
  return { fala: `${maiusc(qd)}${p.dia ? ':' : '.'} ${p.dia ? pg.fala : maiusc(pg.fala)}${maisTxt(pg.resto, 'aniversário')}`, resto: pg.resto, ref: p.ate };
}

// ---- Boas-vindas (como a janela de entrada do app): saudação, felicitação do dia, salmo e presenças
function saudacao(hm) { const h = +String(hm || '12').slice(0, 2); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
// Refrão do salmo do dia -> {txt, ref} ou null
function salmoDe(json) {
  if (!json) return null;
  let x = null; try { x = C.bvSalmo(C.litNorm(json)); } catch { x = null; }
  if (!x) return null;
  const m = /Sl\s*(\d+)/.exec(x[1] || '');
  return { txt: ssml(x[0]), ref: m ? 'Salmo ' + m[1] : '' };
}
// Reserva sem internet ou sem salmo: orações tradicionais (as mesmas do app)
function oracaoReserva(now) { const d = new Date(now.dia), doy = Math.floor((now.dia - Date.UTC(d.getUTCFullYear(), 0, 1)) / C.DAY); const r = C.BVRES[doy % C.BVRES.length]; return { txt: ssml(r[0]), nome: r[1] }; }
// Presenças registradas nas atas (semana começa no domingo, como no app)
function presencas(ATAS, me, now) {
  const hoje = C.iso(now.dia), w0 = C.iso(now.dia - new Date(now.dia).getUTCDay() * C.DAY), m0 = hoje.slice(0, 8) + '01';
  let sem = 0, mes = 0;
  for (const a of ATAS || []) {
    if (!a || !(a.presentes || []).some(p => p && p.id === me)) continue;
    const m = /-(\d{4})(\d{2})(\d{2})$/.exec(String(a.id || ''));
    const d = m ? `${m[1]}-${m[2]}-${m[3]}` : String(a.date || '');
    if (!d || d > hoje) continue;
    if (d >= m0) mes++; if (d >= w0) sem++;
  }
  return { sem, mes };
}
function parabensTxt(c) {
  if (!c.mes) return '';
  const pl = n => n === 1 ? '1 evento' : n + ' eventos';
  return `Parabéns! Você participou de ${c.sem ? pl(c.sem) + ' nesta semana e ' : ''}${pl(c.mes)} neste mês.`;
}
// Aniversário, bodas ou ordenação da própria pessoa hoje
function festaTxt(ME, now, nome) {
  const m = ME || {}, d = new Date(now.dia), k = C.p2(d.getUTCDate()) + '/' + C.p2(d.getUTCMonth() + 1), Y = d.getUTCFullYear(), L = [];
  if (C.anivK(m.nasc) === k) L.push(`Feliz aniversário${nome ? ', ' + nome : ''}! Hoje é o seu dia. Agradecemos a Deus pela sua vida e por você fazer parte desta família da Pastoral Familiar. Receba um abraço carinhoso de todos nós!`);
  if (C.anivK(m.casamento) === k) { const a = C.anivAno(m.casamento), n = a ? Y - a : 0, b = n > 0 ? C.BODAS[n] : ''; L.push(`Feliz aniversário de casamento! ${n > 0 ? `Hoje vocês completam ${n} ${n === 1 ? 'ano' : 'anos'} de casados${b ? ', Bodas de ' + b : ''}. ` : ''}Obrigado pelo testemunho de amor e de fidelidade. Recebam o nosso abraço carinhoso!`); }
  if (C.anivK(m.ordenacao) === k) { const rel = m.vocacao === 'religioso', a = C.anivAno(m.ordenacao), n = a ? Y - a : 0; L.push(`Feliz aniversário de ${rel ? 'profissão religiosa' : 'ordenação'}! ${n > 0 ? `Hoje você completa ${n} ${n === 1 ? 'ano' : 'anos'}${C.JUBILEU[n] ? ', ' + C.JUBILEU[n] : ''}. ` : ''}Obrigado pelo seu sim generoso. Receba um abraço carinhoso de toda a Pastoral Familiar!`); }
  return ssml(L.join(' '));
}
function boasVindas(o) {
  const sal = o.salmo ? `O salmo de hoje diz: ${o.salmo.txt}${/[.!?…]$/.test(o.salmo.txt) ? '' : '.'}` : `Uma oração para hoje: ${o.reserva.txt}`;
  return [`${saudacao(o.now.hm)}${o.nome ? ', ' + ssml(o.nome) : ''}!`, festaTxt(o.ME, o.now, ''), sal, parabensTxt(o.cont)].filter(Boolean).join(' ');
}

// ---- Avisos do mural
function avisosNovos(AV, cientes, me, now) {
  const hoje = C.iso(now.dia), lim = new Date(Date.now() - DIAS_AVISO * 864e5).toISOString();
  const vis = new Set(C.AGS().map(a => a.id)), lidos = new Set(cientes.map(c => c.aviso));
  return AV.filter(a => a && a.tipo !== 'oracao' && vis.has(a.ag) && C.avTarget(a) && (!a.ate || a.ate >= hoje) &&
    (a.quando || '') >= lim && a.autor !== me && !lidos.has(a.id))
    .sort((a, b) => (b.quando || '').localeCompare(a.quando || ''));
}
function textoCurto(s, max = 320) {
  let t = String(s || '').replace(/https?:\/\/\S+/g, ' (link no aplicativo) ').replace(/[*_#>`]/g, ' ');
  t = ssml(t);
  if (t.length <= max) return /[.!?…]$/.test(t) ? t : t + '.';
  const corte = t.lastIndexOf('. ', max);
  if (t.length <= max) return t;
  return (corte > 120 ? t.slice(0, corte + 1) : t.slice(0, max).replace(/\s+\S*$/, '') + '…') + ' O restante está no aplicativo.';
}
function falaAviso(a, i) {
  const de = a.autorNome ? `, de ${ssml(a.autorNome)}` : '';
  const tit = ssml(a.titulo || '');
  return `${ORD[i] || 'Próximo'} aviso${de}: ${tit}${/[.!?]$/.test(tit) ? '' : '.'} ${textoCurto(a.texto)}`;
}

// ---- Escala por turnos (escalas/{evento}-turnos)
function turnosDe(ESC, EV) {
  const evs = new Map(EV.filter(e => e.id).map(e => [e.id, e])), out = [];
  for (const d of ESC) {
    if (!d || !Array.isArray(d.turnos)) continue;
    const e = evs.get(d.ev || String(d.id).replace(/-turnos$/, ''));
    if (!e) continue;
    for (const t of d.turnos) if (t && t.d) out.push({ esc: d.id, e, u: t });
  }
  return out.sort((a, b) => a.u.d.localeCompare(b.u.d) || (a.u.h || '').localeCompare(b.u.h || ''));
}
function turnoTxt(x, hoje) {
  const t = C.parse(x.u.d), h = faixaTxt(x.u.h, x.u.hf);
  return [ssml(x.e.title), diaTxt(t, hoje), h, x.u.t ? ssml(x.u.t) : ''].filter(Boolean).join(', ');
}
const futuro = (x, now) => x.u.d > C.iso(now.dia) || (x.u.d === C.iso(now.dia) && (!x.u.h || (x.u.hf || x.u.h) >= now.hm));
function falaMeusTurnos(ESC, EV, me, now) {
  const L = turnosDe(ESC, EV).filter(x => futuro(x, now) && (x.u.p || []).some(p => p.uid === me) && !C.evCanc(x.e, x.u.d));
  if (!L.length) return { fala: 'Você não está em nenhuma escala daqui para a frente. Para saber onde precisa de gente, pergunte: tem turno vago?', resto: [] };
  const pg = pagina(L.map(x => ({ d: '', x: turnoTxt(x, now.dia) })));
  return { fala: `Você está ${L.length === 1 ? 'neste turno' : 'nestes ' + L.length + ' turnos'}: ${pg.fala}${maisTxt(pg.resto, 'turno')}`, resto: pg.resto };
}
function turnosVagos(ESC, EV, me, now) {
  const lim = C.iso(now.dia + DIAS_VAGO * C.DAY);
  return turnosDe(ESC, EV).filter(x => futuro(x, now) && x.u.d <= lim && !C.evCanc(x.e, x.u.d) &&
    (x.u.p || []).length < (+x.u.min || 0) && !(x.u.p || []).some(p => p.uid === me));
}
function opcoesTxt(n) { return n > 2 ? 'Diga o primeiro, o segundo ou o terceiro.' : 'Diga o primeiro ou o segundo.'; }
function faltam(x) { const n = (+x.u.min || 0) - (x.u.p || []).length; return n === 1 ? 'falta 1 pessoa' : `faltam ${n} pessoas`; }

// ---- Lembrete na Alexa: 1 hora antes do início (dia inteiro: 8h do dia). Devolve {quando, texto} ou null se já passou.
function lembreteDe(titulo, dIso, hm, all, now, onde) {
  let quando, texto;
  if (all || !hm) { quando = `${dIso}T08:00:00`; texto = `Agenda Pastoral: hoje tem ${titulo}.`; }
  else {
    const [h, m] = hm.split(':').map(Number), base = Date.UTC(+dIso.slice(0, 4), +dIso.slice(5, 7) - 1, +dIso.slice(8, 10), h, m) - MIN_LEMBRETE * 60000;
    const x = new Date(base);
    quando = `${x.toISOString().slice(0, 16)}:00`;
    texto = `Agenda Pastoral: ${titulo} começa daqui a uma hora, ${horaTxt(hm)}${onde ? ', ' + onde : ''}.`;
  }
  const agoraTxt = `${C.iso(now.dia)}T${now.hm}`;
  if (quando.slice(0, 16) <= agoraTxt) return null;
  return { quando, texto: ssml(texto).slice(0, 240) };
}
function lembreteEvento(e, t, now) {
  const h = C.hDia(e, t);
  return lembreteDe(ssml(e.title), C.iso(t), h.s, e.all, now, ssml(ondeTxt(e)));
}

module.exports = {
  agora, preparar, ocorrencias, falaDia, falaPeriodo, continuar, proximo, falaProximo, periodo, responder, ssml, horaTxt, diaTxt, quandoTxt,
  buscar, porEvento, assuntoDe, falaBusca, falaLiturgia, falaSanto, falaAniversarios, falaProxAniv, seguinte, avisosNovos, falaAviso, turnosDe, turnoTxt, falaMeusTurnos,
  turnosVagos, faltam, opcoesTxt, saudacao, salmoDe, oracaoReserva, presencas, parabensTxt, festaTxt, boasVindas, lembreteDe, lembreteEvento, maiusc, lista, ORD, MAXFALA, DIAS_AVISO, DIAS_VAGO, MIN_LEMBRETE,
};

});
__def('./lembrete',function(module,exports,require){
// Lembretes na própria Alexa (API de Lembretes da Amazon). O lembrete fica no aparelho da pessoa;
// a agenda não guarda nada. Precisa da permissão "Lembretes", pedida por voz na primeira vez.
'use strict';
const { busca } = require('./firebase');

const ESCOPO = 'alexa::alerts:reminders:skill:readwrite';

function sistema(env) { return (env && env.context && env.context.System) || {}; }

// A pessoa já deu a permissão?
function temPermissao(env) {
  const u = sistema(env).user || {}, p = u.permissions || {};
  const sc = p.scopes && p.scopes[ESCOPO];
  return !!(sc && sc.status === 'GRANTED');
}

// Cria o lembrete. quando = "AAAA-MM-DDTHH:MM:00" no horário de Brasília. Devolve 'ok', 'permissao' ou 'erro'.
async function criar(env, quando, texto) {
  const S = sistema(env);
  if (!S.apiEndpoint || !S.apiAccessToken) return 'erro';
  const corpo = {
    requestTime: new Date().toISOString(),
    trigger: { type: 'SCHEDULED_ABSOLUTE', scheduledTime: quando, timeZoneId: 'America/Sao_Paulo' },
    alertInfo: { spokenInfo: { content: [{ locale: 'pt-BR', text: texto }] } },
    pushNotification: { status: 'ENABLED' },
  };
  try {
    const r = await busca(S.apiEndpoint.replace(/\/$/, '') + '/v1/alerts/reminders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + S.apiAccessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    if (r.ok) return 'ok';
    const t = await r.text();
    console.log('lembrete: HTTP', r.status, t.slice(0, 300));
    return r.status === 401 || r.status === 403 ? 'permissao' : 'erro';
  } catch (e) {
    console.log('lembrete: falha', e && e.message);
    return 'erro';
  }
}

// Pedido de permissão por voz. O "token" volta no Connections.Response com o lembrete a criar.
function pedirPermissao(pendente) {
  return {
    type: 'Connections.SendRequest',
    name: 'AskFor',
    payload: { '@type': 'AskForPermissionsConsentRequest', '@version': '2', permissionScopes: [{ permissionScope: ESCOPO, consentLevel: 'ACCOUNT' }] },
    token: JSON.stringify(pendente).slice(0, 1000),
  };
}

module.exports = { ESCOPO, temPermissao, criar, pedirPermissao };

});
__def('./skill',function(module,exports,require){
// Skill "Agenda Pastoral" — recebe o pedido da Alexa (JSON) e devolve a resposta (JSON).
// Não depende de nenhum SDK: roda igual no AWS Lambda (index.js) e na Supabase (supabase/alexa-agenda.ts).
//
// Conversa (v2, dez/2026):
// - "Alexa, abrir agenda pastoral" abre uma conversa: depois de cada resposta ela pergunta "quer saber mais alguma coisa?".
// - "Alexa, pergunte para a agenda pastoral ..." responde e encerra (assim uma rotina da Alexa não fica presa),
//   a não ser que precise de uma resposta (ouvir os outros, confirmar presença, lembrete).
// - O que está esperando "sim" ou "não" fica em sessionAttributes.pend.
'use strict';
const FB = require('./firebase');
const A = require('./agenda');
const C = require('./core');
const LB = require('./lembrete');

const AJUDA = 'Você pode perguntar: o que tem hoje, ou nesta semana; quando é a próxima reunião; tem aviso novo; quem faz aniversário esta semana; que santo é hoje; qual é o meu turno; ou tem turno vago. Também pode dizer: eu vou na reunião de sábado.';
const EXEMPLOS = 'Por exemplo: o que tem hoje, tem aviso novo, ou quando é a próxima reunião.';
const VINCULAR = 'Para eu ler a sua agenda, abra o aplicativo Alexa, vá em Skills, Agenda Pastoral, e toque em Vincular conta. Entre com a mesma conta Google que você usa na agenda.';
const MAIS = ' Quer saber mais alguma coisa?';
const ERRO_GRAVAR = 'Não consegui gravar agora. Tente de novo daqui a pouco, ou faça pelo aplicativo.';

// ---------- respostas
function resp(fala, o = {}) {
  const r = { shouldEndSession: !o.aberta };
  if (fala) r.outputSpeech = { type: 'SSML', ssml: '<speak>' + fala + '</speak>' };
  if (o.aberta) r.reprompt = { outputSpeech: { type: 'SSML', ssml: '<speak>' + (o.reprompt || 'Quer saber mais alguma coisa?') + '</speak>' } };
  if (o.vincular) r.card = { type: 'LinkAccount' };
  if (o.card) r.card = o.card;
  if (o.diretiva) { r.directives = [o.diretiva]; r.shouldEndSession = true; delete r.reprompt; }
  const out = { version: '1.0', response: r };
  if (o.aberta) out.sessionAttributes = o.attrs || {};
  return out;
}
const vazio = () => ({ version: '1.0', response: { shouldEndSession: true } });
const pedeVinculo = () => resp(VINCULAR, { vincular: true });

// Resposta final de um assunto: na conversa, pergunta se quer mais; senão encerra
function fim(ctx, fala) {
  if (ctx.conv) return resp(fala + MAIS, { aberta: true, attrs: { ...ctx.base, pend: { a: 'mais' }, ult: fala + MAIS } });
  return resp(fala);
}
// Pergunta que espera resposta (sim, não, qual)
function pergunta(ctx, fala, pend, reprompt) {
  return resp(fala, { aberta: true, attrs: { ...ctx.base, pend: pend || null, ult: fala }, reprompt: reprompt || fala });
}
// Lista com "quer ouvir os outros?"
function comPagina(ctx, r, oque) {
  if (r.resto && r.resto.length) return pergunta(ctx, r.fala, { a: 'pagina', resto: r.resto.slice(0, 60), oque }, `Quer ouvir os outros ${oque}s?`);
  return fim(ctx, r.fala);
}
// Oferece lembrete 1 hora antes (ou às 8h, se for o dia inteiro)
function comLembrete(ctx, fala, lb) {
  if (!lb) return fim(ctx, fala);
  const q = /T08:00:00$/.test(lb.quando) && /hoje tem/.test(lb.texto) ? ' Quer que eu te lembre no dia, às 8 horas?' : ' Quer que eu te lembre uma hora antes?';
  return pergunta(ctx, fala + q, { a: 'lembrete', q: lb.quando, x: lb.texto }, q.trim());
}

// ---------- pedido
function tokenDe(env) {
  const s = env && env.context && env.context.System;
  return (s && s.user && s.user.accessToken) || (env && env.session && env.session.user && env.session.user.accessToken) || '';
}
function slotObj(env, n) { const sl = env.request && env.request.intent && env.request.intent.slots; return sl && sl[n]; }
function slot(env, n) { const s = slotObj(env, n); return s && s.value ? s.value : ''; }
// valor do slot já resolvido para o "id" do tipo (ex.: ORDEM: "a segunda" -> "2")
function slotId(env, n) {
  const s = slotObj(env, n), R = s && s.resolutions && s.resolutions.resolutionsPerAuthority;
  if (R) for (const a of R) if (a.status && a.status.code === 'ER_SUCCESS_MATCH' && a.values && a.values[0]) return a.values[0].value.id;
  return s && s.value ? s.value : '';
}
function ordemDe(v) {
  const n = String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/^(1|um|uma|primeir)/.test(n.replace(/^(o|a) /, ''))) return 0;
  if (/^(2|dois|duas|segund)/.test(n.replace(/^(o|a) /, ''))) return 1;
  if (/^(3|tres|terceir)/.test(n.replace(/^(o|a) /, ''))) return 2;
  return -1;
}

// Carrega a agenda da pessoa; devolve {EV, now, D} ou {r: resposta pronta}
async function abrir(env, ctx) {
  if (ctx.dados) return ctx.dados;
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
  ctx.dados = { EV: A.preparar(D, ctx.now.dia), now: ctx.now, D };
  return ctx.dados;
}
const nomeDe = D => (D.ME && D.ME.nome) || D.s.nome || D.s.email;

// ---------- abertura: na primeira vez do dia, as boas-vindas como no app (salmo do dia e presenças); depois, só a saudação
const primeiroNome = D => String((D.ME && D.ME.nome) || D.s.nome || '').trim().split(/\s+/)[0] || '';
async function abertura(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const s = r.D.s, hoje = C.iso(ctx.now.dia), nome = primeiroNome(r.D);
  const repr = 'O que você quer saber? ' + EXEMPLOS;
  if (r.D.prefs && r.D.prefs.alexaBv === hoje)
    return pergunta(ctx, `${A.saudacao(ctx.now.hm)}${nome ? ', ' + A.ssml(nome) : ''}! O que você quer saber? ${EXEMPLOS}`, null, repr);
  const [lit, ATAS] = await Promise.all([FB.lerLiturgia(hoje).catch(() => null), FB.lerAtas(s, r.D.ME).catch(() => [])]);
  const fala = A.boasVindas({ now: ctx.now, nome, ME: r.D.ME, salmo: A.salmoDe(lit), reserva: A.oracaoReserva(ctx.now), cont: A.presencas(ATAS, s.email, ctx.now) });
  await FB.trocarCampos(s, 'prefs', s.email, { alexaBv: hoje }).catch(e => console.log('prefs', e.status));
  return pergunta(ctx, fala + ' O que você quer saber?', null, repr);
}
async function salmo(env, ctx) {
  const p = A.periodo(slot(env, 'data'), ctx.now.dia), t = p ? p.de : ctx.now.dia;
  const x = A.salmoDe(await FB.lerLiturgia(C.iso(t), 5000).catch(() => null));
  ctx.base.assunto = 'salmo';
  if (!x) return fim(ctx, 'Não consegui buscar o salmo agora. Tente de novo daqui a pouco.');
  const D = t === ctx.now.dia ? 'O salmo de hoje' : 'O salmo de ' + A.diaTxt(t, ctx.now.dia);
  return fim(ctx, `${D}${x.ref ? ', ' + x.ref + ',' : ''} diz: ${x.txt}${/[.!?…]$/.test(x.txt) ? '' : '.'}`);
}
async function minhasPresencas(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ATAS; try { ATAS = await FB.lerAtas(r.D.s, r.D.ME); } catch (e) { console.log('atas', e.status); return fim(ctx, 'Não consegui ler as presenças agora.'); }
  const c = A.presencas(ATAS, r.D.s.email, ctx.now);
  if (!c.mes) return fim(ctx, 'Neste mês ainda não há presença sua registrada. As presenças são marcadas pela coordenação, na ata de cada evento.');
  return fim(ctx, A.parabensTxt(c));
}

// ---------- assuntos
async function agenda(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'evento';
  const x = A.responder(r.EV, slot(env, 'data'), ctx.now);
  if (x.unico) ctx.base.ultimo = x.unico;
  return comPagina(ctx, x, 'evento');
}

async function proximoEv(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const p = A.proximo(r.EV, ctx.now);
  ctx.base.assunto = 'evento';
  if (!p) return fim(ctx, 'Não achei nenhum evento marcado daqui para a frente.');
  ctx.base.ultimo = { ev: p.e.id, t: p.t };
  return comLembrete(ctx, A.falaProximo(r.EV, ctx.now), A.lembreteEvento(p.e, p.t, ctx.now));
}

async function busca(env, ctx) {
  const nome = slot(env, 'nome'), data = slot(env, 'data');
  const assunto = A.assuntoDe(nome);
  if (!nome || assunto === 'agenda') return data ? agenda(env, ctx) : proximoEv(env, ctx);
  if (assunto === 'avisos') return avisos(env, ctx);
  if (assunto === 'aniversario') return data ? aniversarios(env, ctx) : proxAniversario(env, ctx, null);
  if (assunto === 'turno') return vagos(env, ctx);
  if (assunto === 'liturgia') return santo(env, ctx);
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'evento';
  const x = A.falaBusca(r.EV, nome, data, ctx.now);
  if (x.ultimo) ctx.base.ultimo = x.ultimo;
  if (x.ultimo && !data) {
    const e = r.EV.find(y => y.id === x.ultimo.ev);
    return comLembrete(ctx, x.fala, e ? A.lembreteEvento(e, x.ultimo.t, ctx.now) : null);
  }
  return fim(ctx, x.fala);
}

function liturgia(env, ctx) {
  ctx.base.assunto = 'liturgia';
  const p = A.periodo(slot(env, 'data'), ctx.now.dia);
  return fim(ctx, A.falaLiturgia(p ? p.de : ctx.now.dia, ctx.now.dia));
}
function santo(env, ctx) {
  ctx.base.assunto = 'santo';
  const p = A.periodo(slot(env, 'data'), ctx.now.dia);
  return fim(ctx, A.falaSanto(p ? p.de : ctx.now.dia, ctx.now.dia));
}

async function aniversarios(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let L;
  try { L = await FB.lerAniversarios(r.D.s); } catch (e) { console.log('aniversários', e.status); return fim(ctx, 'Não consegui ler os aniversários agora.'); }
  const x = A.falaAniversarios(L, slot(env, 'data'), ctx.now);
  ctx.base.assunto = 'aniversario'; ctx.base.anivT = x.ref == null ? null : x.ref;
  return comPagina(ctx, x, 'aniversário');
}
async function proxAniversario(env, ctx, depois) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let L;
  try { L = await FB.lerAniversarios(r.D.s); } catch (e) { console.log('aniversários', e.status); return fim(ctx, 'Não consegui ler os aniversários agora.'); }
  const x = A.falaProxAniv(L, ctx.now, depois);
  ctx.base.assunto = 'aniversario'; ctx.base.anivT = x.ref;
  return fim(ctx, x.fala);
}
// "E o próximo?" / "e depois?": continua o assunto da resposta anterior
async function seguinte(env, ctx) {
  const as = ctx.base.assunto;
  if (as === 'aniversario') return proxAniversario(env, ctx, ctx.base.anivT);
  if (as === 'evento' && ctx.base.ultimo) {
    const r = await abrir(env, ctx); if (r.r) return r.r;
    const p = A.seguinte(r.EV, ctx.now, ctx.base.ultimo);
    if (!p) return fim(ctx, 'Depois desse, não achei mais eventos na sua agenda.');
    ctx.base.ultimo = { ev: p.e.id, t: p.t };
    return comLembrete(ctx, `Depois vem ${A.ssml(p.e.title)}, ${A.quandoTxt(p.e, p.t, ctx.now.dia)}.`, A.lembreteEvento(p.e, p.t, ctx.now));
  }
  return proximoEv(env, ctx);
}
// "E amanhã?" / "e na próxima semana?": mesma pergunta anterior, outra data
function outraData(env, ctx) {
  const as = ctx.base.assunto;
  if (as === 'aniversario') return aniversarios(env, ctx);
  if (as === 'santo') return santo(env, ctx);
  if (as === 'salmo') return salmo(env, ctx);
  if (as === 'liturgia') return liturgia(env, ctx);
  return agenda(env, ctx);
}

// ---- avisos e "ciente"
async function avisos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'aviso';
  let AV, CI;
  try { [AV, CI] = await Promise.all([FB.lerAvisos(r.D.s, r.D.ME), FB.meusCientes(r.D.s).catch(() => [])]); }
  catch (e) { console.log('avisos', e.status); return fim(ctx, 'Não consegui ler os avisos agora.'); }
  const L = A.avisosNovos(AV, CI, r.D.s.email, ctx.now).slice(0, 6);
  if (!L.length) return fim(ctx, `Não há aviso novo nos últimos ${A.DIAS_AVISO} dias.`);
  const lista = L.map((a, i) => ({ id: a.id, x: A.falaAviso(a, i) }));
  const ab = L.length === 1 ? 'Você tem 1 aviso novo. ' : `Você tem ${L.length} avisos novos. `;
  return pergunta(ctx, ab + lista[0].x + ' Quer marcar que está ciente?', { a: 'aviso', L: lista, i: 0 }, 'Quer marcar que está ciente deste aviso?');
}
async function proximoAviso(env, ctx, pend, antes) {
  const i = pend.i + 1;
  if (i >= pend.L.length) return fim(ctx, (antes ? antes + ' ' : '') + 'Eram esses os avisos novos.');
  return pergunta(ctx, (antes ? antes + ' ' : '') + pend.L[i].x + ' Quer marcar que está ciente?', { ...pend, i }, 'Quer marcar que está ciente deste aviso?');
}
async function marcarCiente(env, ctx, pend) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const id = pend.L[pend.i].id, me = r.D.s.email;
  try { await FB.gravar(r.D.s, 'cientes', C.safeSeg(id + '~' + me), { aviso: id, uid: me, quando: new Date().toISOString(), nome: nomeDe(r.D) }); }
  catch (e) { console.log('ciente', e.status, e.message); return fim(ctx, ERRO_GRAVAR); }
  return proximoAviso(env, ctx, pend, 'Pronto, marquei.');
}

// ---- presença ("eu vou", "talvez", "não vou")
const RESP = { VouIntent: 'sim', TalvezIntent: 'talvez', NaoVouIntent: 'nao' };
function confirmaTxt(resp, e, t, hoje) {
  const q = `${A.ssml(e.title)}, ${A.quandoTxt(e, t, hoje)}`;
  return resp === 'sim' ? `Vou marcar que você vai: ${q}. Confirma?` : resp === 'talvez' ? `Vou marcar talvez para: ${q}. Confirma?` : `Vou marcar que você não vai: ${q}. Confirma?`;
}
async function presenca(env, ctx, resp) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const nome = slot(env, 'nome'), data = slot(env, 'data'), now = ctx.now;
  const p = data ? A.periodo(data, now.dia) : null;
  if (data && !p) return fim(ctx, 'Não entendi a data. Diga, por exemplo: eu vou na reunião de sábado.');
  let L = [];
  if (nome && A.assuntoDe(nome) !== 'agenda') L = A.buscar(r.EV, nome, now, p ? p.de : null, p ? p.ate : null);
  else if (p) L = A.ocorrencias(r.EV, p.de, p.ate).flatMap(o => o.L.map(e => ({ e, t: o.t })));
  else if (ctx.base.ultimo) { const e = r.EV.find(x => x.id === ctx.base.ultimo.ev); if (e) L = [{ e, t: ctx.base.ultimo.t }]; }
  else return pergunta(ctx, 'Em qual evento? Diga, por exemplo: eu vou na reunião de sábado.', null, 'Em qual evento?');
  L = L.filter(x => x.e && x.e.id && x.e.ag !== 'particular' && x.t >= now.dia && !C.evCanc(x.e, C.iso(x.t)));
  const ev = A.porEvento(L);
  if (!ev.length) return fim(ctx, nome ? `Não achei ${A.ssml(nome)} na sua agenda${p ? ' nessa data' : ' daqui para a frente'}.` : 'Não achei esse evento na sua agenda.');
  if (ev.length > 1) {
    const op = ev.slice(0, 3);
    const fala = 'Achei mais de um. ' + op.map((x, i) => `${A.ORD[i]}: ${A.ssml(x.e.title)}, ${A.diaTxt(x.t, now.dia)}.`).join(' ') + ' Qual deles? ' + A.opcoesTxt(op.length);
    return pergunta(ctx, fala, { a: 'escolha', resp, op: op.map(x => ({ ev: x.e.id, t: x.t })) }, 'Qual deles? Diga o primeiro ou o segundo.');
  }
  return confirmar(ctx, resp, ev[0].e, ev[0].t);
}
function confirmar(ctx, resp, e, t) {
  ctx.base.ultimo = { ev: e.id, t };
  return pergunta(ctx, confirmaTxt(resp, e, t, ctx.now.dia), { a: 'presenca', ev: e.id, t, resp }, 'Confirma? Diga sim ou não.');
}
async function gravarPresenca(env, ctx, pend) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const e = r.EV.find(x => x.id === pend.ev);
  if (!e) return fim(ctx, 'Não achei mais esse evento na sua agenda.');
  if (C.evCanc(e, C.iso(pend.t))) return fim(ctx, 'Esse evento foi cancelado. Não marquei nada.');
  const s = r.D.s, me = s.email, { a, z } = C.rsDia(e.id, C.iso(pend.t)), id = C.safeSeg(C.rsKey(e.id, a) + '~' + me);
  const meus = (await FB.minhasRespostas(s).catch(() => [])).filter(x => x.ev === e.id && x.date >= a && x.date <= z);
  const atual = meus.find(x => x.date === a) || meus[0];
  let fala;
  if (atual && atual.resp === pend.resp) fala = 'Isso já estava marcado.';
  else {
    try {
      await FB.gravar(s, 'rsvp', id, { ev: e.id, date: a, uid: me, resp: pend.resp, nome: nomeDe(r.D) });
      for (const x of meus) if (x.id !== id && x.date > a) await FB.apagar(s, 'rsvp', x.id).catch(() => {});
    } catch (er) {
      console.log('presença', er.status, er.message);
      return fim(ctx, er.status === 403 ? 'A agenda não deixou gravar essa resposta. Confira pelo aplicativo.' : ERRO_GRAVAR);
    }
    fala = pend.resp === 'sim' ? 'Pronto, presença marcada.' : pend.resp === 'talvez' ? 'Pronto, marquei talvez.' : 'Pronto, marquei que você não vai.';
  }
  if (pend.resp !== 'sim') return fim(ctx, fala);
  // como no app: evento com escala de trabalho -> avisa das vagas
  try {
    const V = A.turnosVagos(await FB.lerEscalas(s, r.D.ME), r.EV, me, ctx.now).filter(x => x.e.id === e.id);
    if (V.length) fala += ` Este evento tem escala de trabalho, e ${V.length === 1 ? 'um turno precisa' : V.length + ' turnos precisam'} de gente. Para ouvir, diga: tem turno vago.`;
  } catch (er) { /* sem escala: segue */ }
  return comLembrete(ctx, fala, A.lembreteEvento(e, pend.t, ctx.now));
}

// ---- escala
async function lerEsc(r) { return FB.lerEscalas(r.D.s, r.D.ME); }
async function meusTurnos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ESC; try { ESC = await lerEsc(r); } catch (e) { console.log('escalas', e.status); return fim(ctx, 'Não consegui ler as escalas agora.'); }
  return comPagina(ctx, A.falaMeusTurnos(ESC, r.EV, r.D.s.email, ctx.now), 'turno');
}
async function vagos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ESC; try { ESC = await lerEsc(r); } catch (e) { console.log('escalas', e.status); return fim(ctx, 'Não consegui ler as escalas agora.'); }
  const V = A.turnosVagos(ESC, r.EV, r.D.s.email, ctx.now);
  if (!V.length) return fim(ctx, `Não há turno precisando de gente nos próximos ${A.DIAS_VAGO} dias.`);
  const op = V.slice(0, 3), hoje = ctx.now.dia;
  const ab = V.length === 1 ? 'Achei 1 turno precisando de gente. ' : `Achei ${V.length} turnos precisando de gente${V.length > 3 ? '; vou dizer os 3 primeiros' : ''}. `;
  const corpo = op.length === 1 ? `${A.turnoTxt(op[0], hoje)}: ${A.faltam(op[0])}. Quer assumir?`
    : op.map((x, i) => `${A.ORD[i]}: ${A.turnoTxt(x, hoje)}, ${A.faltam(x)}.`).join(' ') + ' Quer assumir algum? ' + A.opcoesTxt(op.length);
  return pergunta(ctx, ab + corpo, { a: 'turno', op: op.map(x => ({ esc: x.esc, tid: x.u.id, ev: x.e.id })) }, op.length === 1 ? 'Quer assumir esse turno?' : 'Qual turno você quer assumir?');
}
async function assumir(env, ctx, o) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const s = r.D.s, me = s.email;
  let u = null, titulo = '';
  for (let k = 0; k < 2; k++) {
    const d = await FB.lerDoc(s, 'escalas/' + encodeURIComponent(o.esc)).catch(() => null);
    if (!d || !Array.isArray(d.turnos)) return fim(ctx, 'Não achei mais essa escala.');
    const T = d.turnos.map(x => ({ ...x, p: [...(x.p || [])] }));
    u = T.find(x => x.id === o.tid);
    if (!u) return fim(ctx, 'Esse turno não existe mais.');
    if (u.p.some(p => p.uid === me)) return fim(ctx, 'Você já estava nesse turno.');
    u.p.push({ uid: me, nome: nomeDe(r.D) });
    titulo = d.titulo || '';
    try { await FB.trocarCampos(s, 'escalas', o.esc, { turnos: T }, d._ut); break; }
    catch (e) {
      if (k === 0 && (e.status === 409 || e.status === 400 || /precondition/i.test(e.message))) continue; // alguém gravou junto: lê de novo
      console.log('turno', e.status, e.message);
      return fim(ctx, e.status === 403 ? 'A agenda não deixou gravar. Confira pelo aplicativo.' : ERRO_GRAVAR);
    }
  }
  const e = r.EV.find(x => x.id === o.ev) || { title: titulo };
  const x = { e, u };
  const lb = A.lembreteDe(A.ssml(e.title) + (u.t ? ', ' + A.ssml(u.t) : ''), u.d, u.h, !u.h, ctx.now, '');
  return comLembrete(ctx, `Pronto, você está na escala: ${A.turnoTxt(x, ctx.now.dia)}.`, lb);
}

// ---- lembrete
async function fazerLembrete(env, ctx, pend) {
  // tenta criar; se a Amazon recusar por falta de permissão, pede a permissão por voz
  const r = await LB.criar(env, pend.q, pend.x);
  if (r === 'ok') return fim(ctx, 'Pronto, lembrete criado.');
  if (r === 'permissao') return resp('', { diretiva: LB.pedirPermissao({ q: pend.q, x: pend.x }) });
  return fim(ctx, 'Não consegui criar o lembrete agora.');
}
async function respostaPermissao(env) {
  const q = env.request || {}, st = q.payload && q.payload.status;
  let p = null; try { p = JSON.parse(q.token || ''); } catch { p = null; }
  if (st === 'ACCEPTED' && p && p.q) {
    const r = await LB.criar(env, p.q, p.x);
    return resp(r === 'ok' ? 'Obrigado. Pronto, lembrete criado.' : 'Não consegui criar o lembrete agora.');
  }
  if (st === 'DENIED') return resp('Tudo bem, sem lembrete.');
  return resp('Para eu criar lembretes, dê a permissão no aplicativo Alexa. Mandei um aviso para lá.', { card: { type: 'AskForPermissionsConsent', permissions: [LB.ESCOPO] } });
}

// ---------- sim, não, qual
async function sim(env, ctx) {
  const p = ctx.pend;
  if (!p || p.a === 'mais') return pergunta(ctx, 'Pode perguntar.', null, 'O que você quer saber? ' + EXEMPLOS);
  if (p.a === 'pagina') return comPagina(ctx, A.continuar(p.resto, p.oque), p.oque);
  if (p.a === 'presenca') return gravarPresenca(env, ctx, p);
  if (p.a === 'aviso') return marcarCiente(env, ctx, p);
  if (p.a === 'lembrete') return fazerLembrete(env, ctx, p);
  if (p.a === 'turno') return p.op.length === 1 ? assumir(env, ctx, p.op[0]) : pergunta(ctx, 'Qual deles? ' + A.opcoesTxt(p.op.length), p, 'Qual turno?');
  if (p.a === 'escolha') return pergunta(ctx, 'Qual deles? ' + A.opcoesTxt(p.op.length), p, 'Qual deles?');
  return pergunta(ctx, 'Pode perguntar.', null, 'O que você quer saber?');
}
async function nao(env, ctx) {
  const p = ctx.pend;
  if (p && p.a === 'aviso') return proximoAviso(env, ctx, p, 'Tudo bem.');
  if (!p || p.a === 'mais') return resp('Até logo!');
  return fim(ctx, p.a === 'presenca' ? 'Tudo bem, não marquei nada.' : 'Tudo bem.');
}
async function escolha(env, ctx) {
  const p = ctx.pend, i = ordemDe(slotId(env, 'ordem'));
  if (!p || (p.a !== 'escolha' && p.a !== 'turno')) return fim(ctx, 'Não entendi. ' + EXEMPLOS);
  if (i < 0 || i >= p.op.length) return pergunta(ctx, 'Não entendi qual. ' + A.opcoesTxt(p.op.length), p, 'Qual deles?');
  if (p.a === 'turno') return assumir(env, ctx, p.op[i]);
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const e = r.EV.find(x => x.id === p.op[i].ev);
  if (!e) return fim(ctx, 'Não achei mais esse evento.');
  return confirmar(ctx, p.resp, e, p.op[i].t);
}

// ---------- entrada
async function responder(env) {
  try {
    const q = env.request || {}, tipo = q.type, nome = q.intent && q.intent.name;
    const at = (env.session && env.session.attributes) || {};
    const ctx = { conv: !!at.conv, base: { conv: !!at.conv, ultimo: at.ultimo || null, assunto: at.assunto || '', anivT: at.anivT == null ? null : at.anivT }, pend: at.pend || null, now: A.agora(), ult: at.ult || '' };
    if (tipo === 'LaunchRequest') {
      if (!tokenDe(env)) return pedeVinculo();
      ctx.conv = true; ctx.base.conv = true;
      return abertura(env, ctx);
    }
    if (tipo === 'Connections.Response') return respostaPermissao(env);
    if (tipo === 'SessionEndedRequest' || tipo !== 'IntentRequest') return vazio();
    switch (nome) {
      case 'AgendaIntent': return agenda(env, ctx);
      case 'ProximoIntent': return proximoEv(env, ctx);
      case 'BuscaIntent': return busca(env, ctx);
      case 'AvisosIntent': return avisos(env, ctx);
      case 'CienteIntent':
        if (ctx.pend && ctx.pend.a === 'aviso') return marcarCiente(env, ctx, ctx.pend);
        return fim(ctx, 'Para marcar um aviso, primeiro pergunte: tem aviso novo?');
      case 'AniversarioIntent': return aniversarios(env, ctx);
      case 'ProxAniversarioIntent': return proxAniversario(env, ctx, null);
      case 'SeguinteIntent': return seguinte(env, ctx);
      case 'OutraDataIntent': return outraData(env, ctx);
      case 'LiturgiaIntent': return liturgia(env, ctx);
      case 'SantoIntent': return santo(env, ctx);
      case 'SalmoIntent': return salmo(env, ctx);
      case 'PresencasIntent': return minhasPresencas(env, ctx);
      case 'MeuTurnoIntent': return meusTurnos(env, ctx);
      case 'TurnoVagoIntent': return vagos(env, ctx);
      case 'VouIntent': case 'TalvezIntent': case 'NaoVouIntent': return presenca(env, ctx, RESP[nome]);
      case 'LembreteIntent': {
        const u = ctx.base.ultimo;
        if (ctx.pend && ctx.pend.a === 'lembrete') return fazerLembrete(env, ctx, ctx.pend);
        if (!u) return fim(ctx, 'Primeiro me pergunte por um evento, por exemplo: qual é o próximo evento. Depois eu ofereço o lembrete.');
        const r = await abrir(env, ctx); if (r.r) return r.r;
        const e = r.EV.find(x => x.id === u.ev), lb = e && A.lembreteEvento(e, u.t, ctx.now);
        if (!lb) return fim(ctx, 'Esse evento já está perto demais ou já passou; não dá para criar o lembrete.');
        return fazerLembrete(env, ctx, { q: lb.quando, x: lb.texto });
      }
      case 'EscolhaIntent': return escolha(env, ctx);
      case 'AMAZON.YesIntent': return sim(env, ctx);
      case 'AMAZON.NoIntent': return nao(env, ctx);
      case 'AMAZON.RepeatIntent':
        if (!ctx.ult) return fim(ctx, 'Não tenho nada para repetir.');
        return resp(ctx.ult, { aberta: true, attrs: { ...ctx.base, pend: ctx.pend, ult: ctx.ult }, reprompt: ctx.ult });
      case 'AMAZON.HelpIntent': return pergunta(ctx, AJUDA, null, 'O que você quer saber?');
      case 'AMAZON.CancelIntent': case 'AMAZON.StopIntent': case 'AMAZON.NavigateHomeIntent': return resp('Até logo!');
      default:
        if (ctx.conv || ctx.pend) return pergunta(ctx, 'Não entendi. ' + EXEMPLOS, ctx.pend, 'O que você quer saber?');
        return resp('Isso eu ainda não sei fazer. ' + AJUDA);
    }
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
