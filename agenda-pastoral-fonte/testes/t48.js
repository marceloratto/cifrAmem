const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');const F='/home/claude/ciframem/agenda-pastoral-fonte/_t48.html';
(async()=>{let h=fs.readFileSync('/home/claude/ciframem/agenda-pastoral-fonte/index.html','utf8');
h=h.replace("// ===== Cantinho do carinho",`window.T={W:[],s:()=>{mode='fb';const D=LOC.find(d=>d.decanatos.length>1),d1=D.decanatos[0],d2=D.decanatos[1];T.P1=d1.paroquias[0];T.P2=d1.paroquias[1];T.P3=d2.paroquias[0];T.D1=d1.nome;T.D2=d2.nome;T.DIO=D.nome;
const b={ver:['todas'],termos:{v:99},diocese:D.nome,agendas:['todas']},ed={papel:'editor',funcao:'Casal coordenador'};
MEMB=[{...b,id:'adm@x.com',nome:'Adm',papel:'admin'},{...b,...ed,id:'cp1@x.com',nome:'Autor Par1',nivelFuncao:'Paróquia',paroquia:T.P1,decanato:T.D1},{...b,...ed,id:'cp2@x.com',nome:'Outro Par1',nivelFuncao:'Paroquial',paroquia:T.P1,decanato:T.D1},{...b,...ed,id:'cpb@x.com',nome:'Coord Par2',nivelFuncao:'Paróquia',paroquia:T.P2,decanato:T.D1},
{...b,...ed,id:'cd1@x.com',nome:'Coord Dec1',nivelFuncao:'Decanato',paroquia:T.P2,decanato:T.D1},{...b,...ed,id:'cd2@x.com',nome:'Coord Dec2',nivelFuncao:'Decanato',paroquia:T.P3,decanato:T.D2},{...b,...ed,id:'cdio@x.com',nome:'Coord Dio',nivelFuncao:'Diocese'},{...b,...ed,id:'creg@x.com',nome:'Coord Reg',nivelFuncao:'Regional'},
{...b,id:'ag1@x.com',nome:'Agente',papel:'leitor',funcao:'Agente',paroquia:T.P1,decanato:T.D1,agendas:[]},{...b,id:'cl@x.com',nome:'Coord sem permissão',papel:'leitor',funcao:'Coordenador',nivelFuncao:'Paróquia',paroquia:T.P1,decanato:T.D1,agendas:[]}];
db={collection:c=>({doc:id=>({set:async d=>{T.W.push({c,id,d})},update:async d=>{T.W.push({c,id,up:d})},delete:async()=>{T.W.push({c,id,del:1})},get:async()=>({exists:false,data:()=>undefined}),onSnapshot:()=>()=>{}}),where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{},where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{}})}),get:async()=>({docs:[]}),onSnapshot:()=>()=>{},add:async d=>({id:'n1'}),orderBy:()=>({limit:()=>({onSnapshot:()=>()=>{}})})})}},
 como:id=>{ME=MEMB.find(m=>m.id===id);FBU={email:id,displayName:ME.nome};ro=ME.papel==='leitor';view='inicio';try{render()}catch(e){T.rerr=String(e)}},
 setEV:L=>{EVS=L;EV=[...EVS.filter(evVisOk)];try{render()}catch(e){T.rerr=String(e)}},
 quem:e=>MEMB.filter(m=>evCoord(e,m)).map(m=>m.id.split('@')[0]).join(' '),
 // as regras do Firebase, escritas de novo aqui, para conferir que dão o mesmo resultado
 regra:e=>{const nivAg=ag=>(ag=='pf-paroquia'||ag=='paroquia'||ag=='musica')?1:ag=='pf-decanato'?2:ag=='pf-diocese'?3:ag=='pf-regional'?4:ag=='pf-brasil'?5:0;
  return MEMB.filter(eu=>{const g=(o,k)=>o[k]===undefined?'':o[k],n=g(eu,'nivelFuncao'),nivEu=(n=='Brasil'||n=='Nacional')?5:n=='Regional'?4:(n=='Diocese'||n=='Diocesano')?3:(n=='Decanato'||n=='Decanal')?2:1;
   const mesma=(c,gd,meu)=>meu!=''&&(g(e,c)==meu||(g(e,c)==''&&g(e,gd)==meu)),pode=eu.papel=='admin'||(eu.papel=='editor'&&((eu.agendas||[]).includes('todas')||(eu.agendas||[]).includes(e.ag)));
   return eu.papel=='editor'&&pode&&nivAg(e.ag)>0&&nivEu>=nivAg(e.ag)&&(nivEu>=4||(nivEu==1&&mesma('paroquia','paroquia',g(eu,'paroquia')))||(nivEu==2&&mesma('decanato','uDec',g(eu,'decanato')))||(nivEu==3&&mesma('diocese','uDio',g(eu,'diocese'))))}).map(m=>m.id.split('@')[0]).join(' ')},
 uni:n=>evUni(n),sync:()=>{evUniOk=false;return evUniSync()}};\n// ===== Cantinho do carinho`);fs.writeFileSync(F,h);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:390,height:900},timezoneId:'America/Sao_Paulo',locale:'pt-BR'});await c.route(/^https?:\/\//,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a);const ok=(n,v)=>console.log((v?'ok  ':'FALHA ')+n);
try{await p.goto('file://'+F);await p.waitForTimeout(500);await E(()=>{T.s();T.como('adm@x.com')});await p.waitForTimeout(300);
const I=await E(()=>({P1:T.P1,P2:T.P2,P3:T.P3,D1:T.D1,D2:T.D2,DIO:T.DIO}));const d=new Date().toISOString().slice(0,10),base={date:d,tipo:'Reunião',rep:'none',pub:'todos'};
const E1={...base,id:'e1',title:'Par nova',ag:'pf-paroquia',nv:'Paroquial',paroquia:I.P1,uDec:I.D1,uDio:I.DIO,autor:'cp1@x.com',autorNome:'Autor Par1'},E1o={...E1,id:'e1o',title:'Par antiga',uDec:undefined,uDio:undefined},
 E2={...base,id:'e2',title:'Dec',ag:'pf-decanato',nv:'Decanato',decanato:I.D1,uDio:I.DIO,autor:'cd1@x.com'},E3={...base,id:'e3',title:'Dio',ag:'pf-diocese',nv:'Diocesano',diocese:I.DIO,autor:'cdio@x.com'},E4={...base,id:'e4',title:'Reg',ag:'pf-regional',nv:'Regional',autor:'creg@x.com'},E5={...base,id:'e5',title:'Sem nível',ag:'outra',paroquia:I.P1,autor:'cp1@x.com'};
delete E1o.uDec;delete E1o.uDio;
const esp={e1:'cp1 cp2 cd1 cdio creg',e1o:'cp1 cp2 creg',e2:'cd1 cdio creg',e3:'cdio creg',e4:'creg',e5:''};
for(const ev of [E1,E1o,E2,E3,E4,E5]){const q=await E(e=>T.quem(e),ev),r=await E(e=>T.regra(e),ev);console.log(ev.id.padEnd(4),'programa:',q.padEnd(24),'| regras:',r);ok(`${ev.id}: coordenadores que alteram (programa = regras = esperado)`,q===esp[ev.id]&&r===esp[ev.id])}
// tela: outro coordenador da mesma paróquia abre, altera e salva
await E(L=>T.setEV(L),[E1,E1o,E2,E3,E4]);await E(()=>T.como('cp2@x.com'));await E(()=>openEv('e1'));await p.waitForTimeout(300);
let f=await E(()=>({dis:document.querySelector('#f-title').disabled,del:!!document.querySelector('#fdel'),sum:document.querySelector('#edf summary').textContent}));console.log('tela cp2:',JSON.stringify(f));ok('outro coordenador da paróquia: evento destravado, com Excluir',!f.dis&&f.del&&/Editar/.test(f.sum));
await E(()=>{document.querySelector('#edf').open=true});await p.fill('#f-title','Par nova (corrigida)');await E(()=>document.querySelector('#fe').requestSubmit());await p.waitForTimeout(500);
let w=await E(()=>T.W.filter(x=>x.c==='events'&&x.d).pop());console.log('gravado:',JSON.stringify(w&&{title:w.d.title,autor:w.d.autor,altPor:w.d.altPor,altNome:w.d.altNome,uDec:w.d.uDec,uDio:w.d.uDio}));
ok('salvou mantendo o autor e anotando quem alterou',w&&w.d.title==='Par nova (corrigida)'&&w.d.autor==='cp1@x.com'&&w.d.altPor==='cp2@x.com'&&w.d.altNome==='Outro Par1'&&w.d.uDec===I.D1&&w.d.uDio===I.DIO);
// quem não pode
for(const [id,ev] of [['cpb@x.com','e1'],['cd2@x.com','e1'],['ag1@x.com','e1'],['cl@x.com','e1'],['cd1@x.com','e1o']]){await E(()=>close());await E(i=>T.como(i),id);await E(e=>openEv(e),ev);await p.waitForTimeout(250);f=await E(()=>({dis:document.querySelector('#f-title').disabled,del:!!document.querySelector('#fdel'),nota:/coordenadores da área que organiza/.test(document.querySelector('#sh').textContent)}));ok(`${id.split('@')[0]} em ${ev}: travado`+(f.nota?' (com o aviso de quem pode)':''),f.dis&&!f.del)}
// mostra a última alteração
await E(()=>close());await E(L=>T.setEV(L),[{...E1,altNome:'Outro Par1',altEm:'2026-11-29T21:00:00.000Z'}]);await E(()=>T.como('ag1@x.com'));await E(()=>openEv('e1'));await p.waitForTimeout(250);ok('evento mostra quem fez a última alteração',await E(()=>/Última alteração: Outro Par1/.test(document.querySelector('#sh').textContent)));await E(()=>close());
// o aparelho do administrador completa os eventos antigos
await E(L=>T.setEV(L),[E1,E1o,E2,E3]);await E(()=>T.como('adm@x.com'));await E(()=>{T.W.length=0});await E(()=>T.sync());await p.waitForTimeout(200);w=await E(()=>T.W);console.log('completou:',JSON.stringify(w));
ok('administrador completa só o evento antigo que faltava',w.length===1&&w[0].id==='e1o'&&w[0].up.uDec===I.D1&&w[0].up.uDio===I.DIO);
// evento novo já nasce com os campos
await E(()=>T.como('cp1@x.com'));await E(()=>{T.W.length=0});await E(()=>openEv(null));await p.waitForTimeout(300);await p.fill('#f-title','Novo da paróquia');await E(()=>document.querySelector('#fe').requestSubmit());await p.waitForTimeout(600);w=await E(()=>T.W.filter(x=>x.c==='events'&&x.d).pop());console.log('novo:',JSON.stringify(w&&{ag:w.d.ag,paroquia:w.d.paroquia,uDec:w.d.uDec,uDio:w.d.uDio,alt:w.d.altPor}));
ok('evento novo nasce com decanato e diocese da unidade, sem "alterado por"',w&&w.d.ag==='pf-paroquia'&&w.d.uDec===I.D1&&w.d.uDio===I.DIO&&!w.d.altPor);
console.log('erros:',errs,await E(()=>T.rerr||''))}catch(er){console.log('ERRO NO TESTE',er.message.slice(0,500))}finally{await b.close();fs.unlinkSync(F)}})();
