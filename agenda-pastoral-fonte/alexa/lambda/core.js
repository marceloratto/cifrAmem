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
