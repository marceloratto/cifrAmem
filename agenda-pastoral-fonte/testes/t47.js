const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');const F='/home/claude/ciframem/agenda-pastoral-fonte/_t47.html';
(async()=>{let h=fs.readFileSync('/home/claude/ciframem/agenda-pastoral-fonte/index.html','utf8');
h=h.replace("// ===== Cantinho do carinho",`window.T={W:[],s:()=>{mode='fb';const D=LOC.find(d=>d.decanatos.length>1),d1=D.decanatos[0];T.P1=d1.paroquias[0];T.D1=d1.nome;
const b={ver:['todas'],termos:{v:99},diocese:D.nome,paroquia:T.P1,decanato:T.D1};
MEMB=[{...b,id:'adm@x.com',nome:'Adm',papel:'admin',agendas:['todas'],funcao:'Casal coordenador',nivelFuncao:'Decanato'},{...b,id:'cp1@x.com',nome:'Coord',papel:'editor',funcao:'Casal coordenador',nivelFuncao:'Paróquia',agendas:['todas']},{...b,id:'ag1@x.com',nome:'Agente',papel:'leitor',funcao:'Agente',agendas:[]}];
db={collection:c=>({doc:id=>({set:async d=>{T.W.push({c,id,d})},update:async d=>{T.W.push({c,id,up:d})},delete:async()=>{},get:async()=>({exists:false,data:()=>undefined}),onSnapshot:()=>()=>{}}),where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{},where:()=>({get:async()=>({docs:[]}),onSnapshot:()=>()=>{}})}),get:async()=>({docs:[]}),onSnapshot:()=>()=>{},add:async d=>({id:'n1'}),orderBy:()=>({limit:()=>({onSnapshot:()=>()=>{}})})})}},
 como:id=>{ME=MEMB.find(m=>m.id===id);FBU={email:id,displayName:ME.nome};ro=ME.papel==='leitor';view='inicio';try{render()}catch(e){T.rerr=String(e)}},
 setEV:L=>{EVS=L;EV=[...EVS.filter(evVisOk)];AGUSOC=null;try{render()}catch(e){T.rerr=String(e)}},setAGD:L=>{AGD=L;AGUSOC=null},setAV:L=>{AV=L;AGUSOC=null},
 ags:()=>AGS().map(a=>a.name).join(' | '),all:()=>allAgs().map(a=>a.name).join(' | '),n0:id=>ag0name(id),vis:()=>VISOP.map(x=>x[1]).join(' | '),conv:v=>{const c=visConv({ag:'pf-decanato',vis:v,visv:T.D1});return c.nv+'/'+c.pub},cor:id=>ag(id)?.color};\n// ===== Cantinho do carinho`);fs.writeFileSync(F,h);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:390,height:900},timezoneId:'America/Sao_Paulo',locale:'pt-BR'});await c.route(/^https?:\/\//,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const E=(f,a)=>p.evaluate(f,a);const ok=(n,v)=>console.log((v?'ok  ':'FALHA ')+n);
try{await p.goto('file://'+F);await p.waitForTimeout(500);await E(()=>{T.s();T.como('adm@x.com')});await p.waitForTimeout(300);
let a=await E(()=>T.ags());console.log('1. agendas:',a);ok('1a nomes novos, sem antigas quando vazias',a==='Paróquia | Decanato | Diocese | Regional | Brasil (CNPF) | Particular (só eu vejo)');
ok('1b lista do cadastro igual',await E(()=>T.all())==='Paróquia | Decanato | Diocese | Regional | Brasil (CNPF)');
await E(()=>T.setAGD([{id:'pf-decanato',name:'PF · Decanato',pastoral:'Pastoral Familiar',nivel:'Decanato',color:'#123456'},{id:'pf-diocese',name:'Pastoral Familiar · Diocese'}]));a=await E(()=>T.ags());
ok('1c nome gravado com PF também perde o prefixo',/\| Decanato \| Diocese \|/.test(a)&&await E(()=>T.cor('pf-decanato'))==='#123456');await E(()=>T.setAGD([]));
// 2. com eventos nas agendas antigas
const hoje=new Date().toISOString().slice(0,10);
await E(([d,P])=>T.setEV([{id:'g1',title:'Missa antiga',date:d,ag:'paroquia',tipo:'Missa',rep:'none',autor:'adm@x.com',paroquia:P},{id:'g2',title:'Outra',date:d,ag:'paroquia',tipo:'Reunião',rep:'none',autor:'cp1@x.com',paroquia:P},{id:'m1',title:'Ensaio',date:d,ag:'musica',tipo:'Ensaio',rep:'none',autor:'adm@x.com',paroquia:P},{id:'n1',title:'Encontro',date:d,ag:'pf-paroquia',tipo:'Encontro',rep:'none',autor:'adm@x.com',paroquia:P,pub:'todos',nv:'Paroquial'}]),[hoje,await E(()=>T.P1)]);
a=await E(()=>T.ags());console.log('2. agendas:',a);ok('2a antigas aparecem com a palavra antiga',/Paróquia geral \(antiga\) \| Pastoral da Música \(antiga\)/.test(a));
await E(()=>openEv(null));await p.waitForTimeout(300);let f=await E(()=>({ag:document.querySelector('#f-ag').value,past:!document.querySelector('#f-pastw').hidden,opts:[...document.querySelectorAll('#f-past option')].map(o=>o.textContent).join(',')}));console.log('   evento novo:',JSON.stringify(f));
ok('2b evento novo vai para a agenda do cargo, sem escolher pastoral',f.ag==='pf-decanato'&&!f.past);await E(()=>close());
await E(()=>openEv('g1'));await p.waitForTimeout(300);f=await E(()=>({ag:document.querySelector('#f-ag').value,past:!document.querySelector('#f-pastw').hidden,opts:[...document.querySelectorAll('#f-past option')].map(o=>o.textContent).join(',')}));console.log('   evento antigo:',JSON.stringify(f));
ok('2c evento antigo: dá para trocar para Paróquia',f.ag==='paroquia'&&f.past&&/Paróquia geral \(antiga\),Paróquia$|Paróquia,Paróquia geral \(antiga\)/.test(f.opts));await E(()=>close());
await E(()=>openAv(null));await p.waitForTimeout(200);f=await E(()=>({past:!document.querySelector('#qv-pastw').hidden}));ok('2d aviso novo não oferece agenda antiga',!f.past);await E(()=>close());
// 3. tela Agendas e cores + mover
await E(()=>openAg());await p.waitForTimeout(200);let t=await E(()=>[...document.querySelectorAll('#sh .agr')].map(r=>r.querySelector('b').textContent+' → '+r.querySelector('small').textContent+(r.querySelector('[data-agmv]')?' [Mover]':'')).join('\n      '));console.log('3. tela:\n      '+t);
ok('3a subtítulo com a unidade da pessoa',/Decanato → Decanato Nossa Senhora do Amor Divino/.test(t)&&/Paróquia → Paróquias do Decanato/.test(t)&&/Regional → Regional Leste 1/.test(t));
ok('3b antigas com contagem e botão de mover',/Paróquia geral \(antiga\) → Agenda antiga: não recebe itens novos · ainda tem 2 eventos \[Mover\]/.test(t));
await p.click('[data-agmv=paroquia]');const lbl=await E(()=>document.querySelector('[data-agmv=paroquia]').textContent);console.log('   confirma:',lbl);await p.click('[data-agmv=paroquia]');await p.waitForTimeout(300);
const W=await E(()=>T.W.filter(w=>w.up));console.log('   gravações:',JSON.stringify(W));ok('3c moveu os 2 eventos da geral, guardando de onde vieram',W.length===2&&W.every(w=>w.c==='events'&&w.up.ag==='pf-paroquia'&&w.up.agAnt==='paroquia')&&/mover 2 eventos/.test(lbl));
// 4. agente comum não vê botão; coordenador paroquial vê a sua paróquia no subtítulo
await E(()=>{close();T.como('cp1@x.com');openAg()});await p.waitForTimeout(200);t=await E(()=>[...document.querySelectorAll('#sh .agr')].map(r=>r.querySelector('b').textContent+' → '+r.querySelector('small').textContent+(r.querySelector('[data-agmv]')?' [Mover]':'')).join(' ; '));console.log('4.',t.slice(0,260));
ok('4 coordenador paroquial: subtítulo com a paróquia, sem botão de mover',/Paróquia → Nossa Senhora/.test(t)&&!/\[Mover\]/.test(t));await E(()=>close());
// 5. importar: nomes novos
const v=await E(()=>T.vis());console.log('5.',v);ok('5a 10 opções com nomes novos',v.split(' | ').length===10&&/Paróquia · todos os agentes/.test(v)&&!/geral/.test(v));
ok('5b "Decanato · todos os agentes" vale como decanato para todos',await E(()=>T.conv('decanato-geral'))==='Decanato/todos'&&await E(()=>T.conv('decanato'))==='Decanato/coord');
console.log('erros:',errs,await E(()=>T.rerr||''))}catch(er){console.log('ERRO NO TESTE',er.message.slice(0,500))}finally{await b.close();fs.unlinkSync(F)}})();
