const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');const F='/home/claude/ciframem/agenda-pastoral-fonte/_t46.html';
(async()=>{let h=fs.readFileSync('/home/claude/ciframem/agenda-pastoral-fonte/index.html','utf8');
h=h.replace("// ===== Cantinho do carinho",`window.T={W:[],s:()=>{mode='fb';const D=LOC.find(d=>d.decanatos.length>1),d1=D.decanatos[0],d2=D.decanatos[1];T.P1=d1.paroquias[0];T.P2=d1.paroquias[1];T.P3=d2.paroquias[0];T.D1=d1.nome;T.D2=d2.nome;T.DIO=D.nome;
const b={ver:['todas'],termos:{v:99},diocese:D.nome};
MEMB=[{...b,id:'adm@x.com',nome:'Adm',papel:'admin',agendas:['todas']},
{...b,id:'cp1@x.com',nome:'Coord Par1',papel:'editor',funcao:'Casal coordenador',nivelFuncao:'Paróquia',paroquia:T.P1,decanato:T.D1,agendas:['todas']},
{...b,id:'ag1@x.com',nome:'Agente Par1',papel:'leitor',funcao:'Agente',paroquia:T.P1,decanato:T.D1,agendas:[]},
{...b,id:'ag2@x.com',nome:'Agente Par2',papel:'leitor',funcao:'Agente',paroquia:T.P2,decanato:T.D1,agendas:[]},
{...b,id:'cd1@x.com',nome:'Coord Dec1',papel:'editor',funcao:'Casal coordenador',nivelFuncao:'Decanato',paroquia:T.P2,decanato:T.D1,agendas:['todas']},
{...b,id:'ag3@x.com',nome:'Agente Par3',papel:'leitor',funcao:'Agente',paroquia:T.P3,decanato:T.D2,agendas:[]},
{...b,id:'cdio@x.com',nome:'Coord Dio',papel:'editor',funcao:'Casal coordenador',nivelFuncao:'Diocese',agendas:['todas']}];
db={collection:c=>({doc:id=>({set:async d=>{T.W.push({c,id,d})},update:async()=>{},delete:async()=>{T.W.push({c,id,del:1})},get:async()=>({exists:false,data:()=>undefined}),onSnapshot:()=>()=>{}}),where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{},where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{}})}),get:async()=>({docs:[]}),onSnapshot:()=>()=>{},add:async d=>({id:'n1'}),orderBy:()=>({limit:()=>({onSnapshot:()=>()=>{}})})})}},
 como:id=>{ME=MEMB.find(m=>m.id===id);FBU={email:id,displayName:ME.nome};ro=ME.papel==='leitor';view='inicio';try{render()}catch(e){T.rerr=String(e)}},
 ve:(id,a)=>{const me=ME,fb=FBU;ME=MEMB.find(m=>m.id===id);FBU={email:id};let r;try{r=canSee(a.ag)&&avTarget(a)}finally{ME=me;FBU=fb}return r},
 quem:a=>MEMB.filter(m=>T.ve(m.id,a)).map(m=>m.id.split('@')[0]).join(' '),
 setAV:L=>{AV=L},setENQ:L=>{ENQ=L},card:a=>avCard(a),ecard:q=>enqCard(q),feed:a=>avFeedCard(a),muralN:()=>avVisible().length,enqN:()=>enqVis().length};\n// ===== Cantinho do carinho`);fs.writeFileSync(F,h);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:390,height:900},timezoneId:'America/Sao_Paulo',locale:'pt-BR'});await c.route(/^https?:\/\//,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a);const ok=(n,v)=>console.log((v?'ok  ':'FALHA ')+n);
const last=async c=>E(c=>{const L=T.W.filter(w=>w.c===c&&!w.del);return L[L.length-1]},c);
const estado=()=>E(()=>({nv:(document.querySelector('#qv-nvs .on')||{}).dataset?.nv,niveis:[...document.querySelectorAll('#qv-nvs [data-nv]')].map(b=>b.dataset.nv).join(','),lug:(document.querySelector('#qv-lug')||{}).value,pub:(document.querySelector('#qv-pubs .on')||{}).dataset?.pub,res:(document.querySelector('#qv-vish')||{}).textContent,past:!document.querySelector('#qv-pastw').hidden}));
try{await p.goto('file://'+F);await p.waitForTimeout(500);await E(()=>{T.s();T.como('cp1@x.com')});await p.waitForTimeout(300);
const I=await E(()=>({P1:T.P1,P2:T.P2,P3:T.P3,D1:T.D1,D2:T.D2}));console.log('lugares:',JSON.stringify(I));
// 1. aviso novo do coordenador paroquial
await E(()=>openAv(null));await p.waitForTimeout(200);let e=await estado();console.log('1.',JSON.stringify(e));
ok('1a nível inicial = Paroquial',e.nv==='Paroquial');ok('1b lugar inicial = a própria paróquia',e.lug===I.P1);ok('1c resumo fala da paróquia',/Vão ver: todos os agentes da paróquia/.test(e.res));ok('1d não existe mais o campo Grupo',await E(()=>!document.querySelector('#a-ag')));
await p.fill('#a-tit','Aviso A');await p.fill('#a-txt','Texto A');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);
let w=await last('avisos');console.log('   gravado:',JSON.stringify({ag:w.d.ag,nv:w.d.nv,pub:w.d.pub,niv:w.d.niv,paroquia:w.d.paroquia,refs:w.d.refs,alvo:w.d.alvo,tipo:w.d.tipo}));
ok('1e gravou agenda, nível, público e paróquia',w.d.ag==='pf-paroquia'&&w.d.nv==='Paroquial'&&w.d.pub==='todos'&&w.d.paroquia===I.P1&&w.d.alvo.paroquias[0]===I.P1);
let q=await E(d=>T.quem(d),{...w.d,id:'A'});console.log('   veem:',q);ok('1f veem: adm, cp1 (autor), ag1, cd1 (acima), cdio (acima); não: ag2, ag3',q==='adm cp1 ag1 cd1 cdio');
ok('1g toast diz para quem',/Publicado para todos os agentes da paróquia/.test(await E(()=>document.querySelector('#toast,.toast')?.textContent||'')));
// 2. só coordenadores
await E(()=>openAv(null));await p.waitForTimeout(150);await p.click('#qv-pubs [data-pub=coord]');await p.fill('#a-tit','B');await p.fill('#a-txt','b');e=await estado();await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'B'});console.log('2. veem:',q,'|',e.res);
ok('2 só coordenadores: ag1 não vê',w.d.pub==='coord'&&q==='adm cp1 cd1 cdio');
// 3. decanato
await E(()=>T.como('cd1@x.com'));await E(()=>openAv(null));await p.waitForTimeout(150);e=await estado();console.log('3.',JSON.stringify(e));ok('3a coordenador de decanato começa no Decanato, no seu decanato',e.nv==='Decanato'&&e.lug===I.D1);
await p.fill('#a-tit','C');await p.fill('#a-txt','c');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'C'});console.log('   veem:',q);ok('3b decanato todo vê; outro decanato não',w.d.ag==='pf-decanato'&&w.d.decanato===I.D1&&q==='adm cp1 ag1 ag2 cd1 cdio');
// 4. mais opções: só coord. de decanato + agentes? e todo o aplicativo
await E(()=>openAv(null));await p.waitForTimeout(150);await p.click('#qv-opw summary');await p.click('#qv-nivs [data-niv=par]');e=await estado();console.log('4.',e.res);await p.fill('#a-tit','D');await p.fill('#a-txt','d');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'D'});console.log('   niv:',JSON.stringify(w.d.niv),'veem:',q);
ok('4a caixinhas: sem coord. paroquiais',JSON.stringify(w.d.niv)==='["agente","dec"]'&&q==='adm ag1 ag2 cd1 cdio');
await E(()=>openAv(null));await p.waitForTimeout(150);await p.click('#qv-opw summary');await p.check('#qv-app');e=await estado();await p.fill('#a-tit','E');await p.fill('#a-txt','e');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'E'});console.log('   app:',e.res,'| veem:',q);
ok('4b todo o aplicativo: todos veem',w.d.pub==='app'&&q==='adm cp1 ag1 ag2 cd1 ag3 cdio'&&JSON.stringify(w.d.alvo)==='{}');
// 5. incluir outra paróquia
await E(()=>T.como('cp1@x.com'));await E(()=>openAv(null));await p.waitForTimeout(150);await p.click('#qv-refadd');await p.selectOption('#qv-refs .qv-ref',I.P3);e=await estado();console.log('5.',e.res);await p.fill('#a-tit','F');await p.fill('#a-txt','f');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'F'});console.log('   refs:',JSON.stringify(w.d.refs),'veem:',q);
ok('5 outra paróquia incluída: ag3 passa a ver',w.d.refs.length===1&&w.d.refs[0].v===I.P3&&q==='adm cp1 ag1 cd1 ag3 cdio'&&/2 paróquias/.test(e.res));
const novo={...w.d,id:'F'};
// 6. antigos continuam; editar antigo abre o formulário antigo; editar novo abre o novo com os dados
const velho={id:'V',ag:'pf-paroquia',tipo:'aviso',titulo:'Velho',texto:'v',alvo:{},autor:'cp1@x.com',quando:'2026-11-01T10:00:00.000Z'},velho2={...velho,id:'V2',alvo:{paroquias:[I.P2],dioceses:[],decanatos:[]},autor:'adm@x.com'};
await E(L=>T.setAV(L),[velho,velho2,novo]);q=await E(d=>T.quem(d),velho);const q2=await E(d=>T.quem(d),velho2);console.log('6. antigo sem lista:',q,'| antigo com lista:',q2);
ok('6a aviso antigo sem lista continua para o grupo todo',q==='adm cp1 ag1 ag2 cd1 ag3 cdio');ok('6b aviso antigo com lista continua igual',q2==='adm ag2 cd1');
await E(()=>openAv('V'));await p.waitForTimeout(150);ok('6c editar antigo: formulário antigo',await E(()=>!!document.querySelector('#a-ag')&&!document.querySelector('#qv')));
await E(()=>{close();openAv('F')});await p.waitForTimeout(150);e=await estado();const nr=await E(()=>document.querySelectorAll('#qv-refs .qv-ref').length);console.log('   editar novo:',JSON.stringify(e),'refs',nr);
ok('6d editar novo: tela nova com nível, lugar e paróquia extra',e.nv==='Paroquial'&&e.lug===I.P1&&nr===1&&await E(()=>document.querySelector('#a-tit').value==='F'));
await E(()=>close());
const cd=await E(a=>T.card(a),novo),cv=await E(a=>T.card(a),velho2),fd=await E(a=>T.feed(a),novo);
console.log('   cartão novo:',(cd.match(/Para: [^<·]*/)||[])[0],'| antigo:',(cv.match(/Para: [^<]*?· \d/)||[])[0],'| feed:',(fd.match(/<small>[^<]*<\/small>/)||[])[0]);
ok('6e cartão novo diz para quem',/Para: todos os agentes das paróquias/.test(cd));ok('6f cartão antigo continua com o grupo',/Para: Paróquia · Par\./.test(cv));
// 7. enquete
await E(()=>openEnq());await p.waitForTimeout(150);e=await estado();console.log('7.',JSON.stringify(e));await p.fill('#q-p','Qual dia?');const qo=await p.$$('[data-qo]');await qo[0].fill('Sábado');await qo[1].fill('Domingo');await p.click('#fq .btn.pri');await p.waitForTimeout(300);w=await last('enquetes');q=await E(d=>T.quem(d),{...w.d,id:'Q'});console.log('   gravado:',JSON.stringify({ag:w.d.ag,nv:w.d.nv,pub:w.d.pub,paroquia:w.d.paroquia}),'veem:',q);
ok('7a enquete nasce na própria paróquia',e.nv==='Paroquial'&&w.d.paroquia===I.P1&&w.d.opcoes.length===2&&q==='adm cp1 ag1 cd1 cdio');
const ec=await E(d=>T.ecard(d),{...w.d,id:'Q'});ok('7b cartão da enquete diz para quem',/Para: <b>todos os agentes da paróquia/.test(ec));
// 8. pedido de oração de um agente comum
await E(()=>T.como('ag2@x.com'));await E(()=>openAv(null,'oracao'));await p.waitForTimeout(150);e=await estado();console.log('8.',JSON.stringify(e));
ok('8a agente pede oração: começa na sua paróquia e pode subir de nível',e.nv==='Paroquial'&&e.lug===I.P2&&/Decanato/.test(e.niveis)&&/Regional/.test(e.niveis)&&!/Nacional/.test(e.niveis));
await p.click('#qv-nvs [data-nv=Diocesano]');await p.waitForTimeout(100);e=await estado();await p.fill('#a-tit','Oração');await p.fill('#a-txt','o');await p.click('#fa2 .btn.pri');await p.waitForTimeout(300);w=await last('avisos');q=await E(d=>T.quem(d),{...w.d,id:'O'});console.log('   diocese:',e.res,'| gravado:',w.d.tipo,w.d.ag,w.d.diocese,'| veem:',q);
ok('8b pedido para a diocese: todos da diocese',w.d.tipo==='oracao'&&w.d.ag==='pf-diocese'&&q==='adm cp1 ag1 ag2 cd1 ag3 cdio');
// 9. mural conta só o que a pessoa pode ver
await E(L=>{T.setAV(L)},[velho,novo,{...novo,id:'G',paroquia:I.P2,refs:[],pub:'coord'}]);await E(()=>T.como('ag2@x.com'));const n2=await E(()=>T.muralN());await E(()=>T.como('ag3@x.com'));const n3=await E(()=>T.muralN());await E(()=>T.como('cd1@x.com'));const nd=await E(()=>T.muralN());console.log('9. mural: ag2',n2,'ag3',n3,'cd1',nd);
ok('9 mural de cada um',n2===1&&n3===2&&nd===3);
console.log('erros:',errs,await E(()=>T.rerr||''))}catch(er){console.log('ERRO NO TESTE',er.message.slice(0,400))}finally{await b.close();fs.unlinkSync(F)}})();
