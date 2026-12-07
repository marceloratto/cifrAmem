const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const F='file://'+process.argv[2],W=+(process.argv[3]||390);
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:W,height:820},timezoneId:'America/Sao_Paulo',locale:'pt-BR'});
await c.route(/^https?:\/\//,r=>r.abort());
const p=await c.newPage();let cur='';const errs=new Map();
const add=m=>{const k=m.split('\n')[0];if(!errs.has(k))errs.set(k,cur+' :: '+m)};
p.on('pageerror',e=>add('PAGEERROR '+e.message+'\n'+(e.stack||'').split('\n').slice(1,4).join('\n')));
p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|net::|Failed to load resource/.test(m.text()))add('CONSOLE '+m.text())});
p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.addInitScript(()=>{window.open=()=>null;window.print=()=>{};navigator.share=undefined;
 try{if(!localStorage.getItem('agp-events')){const h=new Date().toISOString().slice(0,10);localStorage.setItem('agp-events',JSON.stringify([
 {id:'t1',title:'Maternidade Divina de Maria',date:'2027-01-01',all:true,tipo:'Celebração',ag:'paroquia'},
 {id:'t2',title:'Reunião de coordenação',date:h,start:'19:30',end:'21:00',tipo:'Reunião',ag:'paroquia',local:'Salão paroquial',notes:'Levar a ata'},
 {id:'t3',title:'Retiro de casais',date:'2026-12-04',fim:'2026-12-06',tipo:'Retiro',ag:'paroquia',endereco:'Rua A, 10, Volta Redonda'},
 {id:'t5',title:'Formação',date:'2026-11-28',start:'09:00',tipo:'Formação',ag:'diocese'},
 {id:'t4',title:'Terço das famílias',date:'2026-12-02',start:'20:00',tipo:'Celebração',ag:'paroquia',rec:'semanal'}]));localStorage.setItem('agp-hint','1')}}catch(e){}});
const load=async()=>{await p.goto(F);await p.waitForTimeout(700)};
const closeAll=async()=>{try{await closeAll0()}catch(e){await p.waitForTimeout(500);await load()}};const closeAll0=async()=>{for(let i=0;i<4;i++){const open=await p.evaluate(()=>{const s=document.querySelector('#sh');return s&&!s.hidden});if(!open)break;await p.evaluate(()=>{try{close()}catch(e){}});await p.waitForTimeout(60)}};
const SEL='button:not([disabled]),[data-id],[data-mi],[data-v],[data-nav],summary,a[href^="#"],[role=button],.cell,[data-d]';
const list=async(scope)=>{try{return await list0(scope)}catch(e){await p.waitForTimeout(500);await load();return[]}};const list0=async(scope)=>p.evaluate(([s,scope])=>{const r=[];const root=scope?document.querySelector(scope):document;if(!root)return r;[...root.querySelectorAll(s)].forEach((e,i)=>{if(e.offsetParent===null)return;r.push({i,t:(e.id?'#'+e.id+' ':'')+(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,30)+' '+JSON.stringify(e.dataset)})});return r},[SEL,scope]);
const click=async(scope,i)=>{try{await click0(scope,i)}catch(e){console.log('NAV em',cur);await p.waitForTimeout(500);await load()}};const click0=async(scope,i)=>p.evaluate(([s,scope,i])=>{const root=scope?document.querySelector(scope):document;const e=root&&root.querySelectorAll(s)[i];if(e)e.click()},[SEL,scope,i]);
let n=0;
for(const nav of ['inicio','agenda','feed','mais','lista']){
 await load();
 const go=async()=>{await closeAll();if(nav==='lista'){await p.evaluate(()=>{document.querySelector('[data-nav="agenda"]')?.click();document.querySelector('[data-v="lista"]')?.click()})}else await p.evaluate(n=>document.querySelector(`[data-nav="${n}"]`)?.click(),nav);await p.waitForTimeout(120)};
 await go();const L=await list(null);
 for(const it of L){ if(/#prev|#next|data-nav|"nav"/.test(it.t)&&0)continue;
  await go();cur=nav+' > '+it.t;n++;await click(null,it.i);await p.waitForTimeout(140);
  // nível 2: dentro da folha aberta
  const open=await p.evaluate(()=>{const s=document.querySelector('#sh');return s&&!s.hidden});
  if(open){const L2=await list('#sh');const seen=new Set();
   for(const it2 of L2.slice(0,45)){const key=it2.t.replace(/\d+/g,'');if(seen.has(key))continue;seen.add(key);if(/Fechar|✕|data-close/.test(it2.t))continue;
    await go();await click(null,it.i);await p.waitForTimeout(110);cur=nav+' > '+it.t+' >> '+it2.t;n++;await click('#sh',it2.i);await p.waitForTimeout(110);
    if(!(await p.url()).startsWith('file:'))await load()}}
  if(!(await p.url()).startsWith('file:'))await load();
 }}
console.log('cliques',n,'erros',errs.size);for(const v of errs.values())console.log('-----\n'+v);
await b.close()})();
