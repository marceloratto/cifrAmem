// Serve o app de verdade, sem mudar nada, e troca só os 3 scripts do Firebase por um banco local com as regras do arquivo
const http=require('http'),fs=require('fs'),P=require('path'),{make}=require('./rules.js');
const ROOT=process.argv[2],PORT=+process.argv[3]||8790,RULES=process.argv[4];
let D={},ouv=[],negados=[],n=0,atraso=0;const R=make(fs.readFileSync(RULES,'utf8'),p=>D[p]);
const cl=o=>JSON.parse(JSON.stringify(o));
function avisa(c){ouv.forEach(r=>r.write('data: '+c+'\n\n'))}
function chk(op,path,a,res,nd){const r=R.allow(op,path,a,res,nd);if(!r.ok)negados.push({op,path,quem:a&&a.email,regra:r.trace.join(' | '),dados:nd?Object.keys(nd):undefined});return r.ok}
function valida(v,arr){if(v===undefined)throw Error('undefined');if(Array.isArray(v)){if(arr)throw Error('lista dentro de lista');v.forEach(x=>valida(x,true))}else if(v&&typeof v==='object')Object.values(v).forEach(x=>valida(x,false))}
function api(b){const a=b.user?{email:b.user}:null,p=b.path,cur=D[p];const den={err:'permission-denied'};
  if(b.op==='get')return chk('get',p,a,cur?{data:cur}:null)?{doc:cur?cl(cur):null}:den;
  if(b.op==='list'){const part={};(b.where||[]).forEach(w=>{part[w[0]]=w[1]==='=='?w[2]:{__contem:w[2]}});
    if(!chk('list',p+'/x',a,{data:{__partial:true,v:part}}))return den;
    const l=Object.keys(D).filter(k=>k.startsWith(p+'/')&&k.split('/').length===2).filter(k=>(b.where||[]).every(w=>w[1]==='=='?D[k][w[0]]===w[2]:(D[k][w[0]]||[]).includes(w[2])));
    for(const k of l)if(!chk('list',k,a,{data:D[k]}))return den;return {docs:l.sort().map(k=>({id:k.slice(p.length+1),d:cl(D[k])}))}}
  if(b.op==='set'||b.op==='update'){let nd;if(b.op==='set')nd=b.data;else{if(!cur)return {err:'not-found'};nd=cl(cur);for(const k in b.data){let v=b.data[k];if(v&&v.__union)v=[...new Set([...(cur[k]||[]),...v.__union])];const ks=k.split('.');let o=nd;while(ks.length>1){const q=ks.shift();o=o[q]=o[q]||{}}o[ks[0]]=v}}
    try{valida(nd)}catch(e){return {err:'invalid-argument',msg:e.message}}if(JSON.stringify(nd).length>1048000)return {err:'invalid-argument',msg:'maior que 1 MB'};
    if(!chk(cur?'update':'create',p,a,cur?{data:cur}:null,nd))return den;D[p]=nd;n++;avisa(p.split('/')[0]);return {ok:1}}
  if(b.op==='delete'){if(!chk('delete',p,a,cur?{data:cur}:null))return den;delete D[p];avisa(p.split('/')[0]);return {ok:1}}
  if(b.op==='dump')return {D};if(b.op==='negados'){const x=negados;negados=[];return {x}}if(b.op==='raw'){if(b.data===null)delete D[p];else D[p]=b.data;avisa(p.split('/')[0]);return {ok:1}}if(b.op==='zera'){D={};negados=[];return {ok:1}}if(b.op==='carrega'){D=b.data;return {ok:1}}
  return {err:'op'}}
const T={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',png:'image/png',webp:'image/webp',webmanifest:'application/json',svg:'image/svg+xml'};
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
  if(u.pathname==='/__api'){let s='';q.on('data',d=>s+=d);q.on('end',()=>{let o;try{o=api(JSON.parse(s))}catch(e){o={err:'interno',msg:String(e.stack)};console.error(e)}r.setHeader('content-type','application/json');r.end(JSON.stringify(o))});return}
  if(u.pathname==='/__ev'){r.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache'});r.write(':\n\n');ouv.push(r);q.on('close',()=>{ouv=ouv.filter(x=>x!==r)});return}
  if(u.pathname==='/__shim.js'){r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(__dirname+'/shim.js'));return}
  let f=P.join(ROOT,decodeURIComponent(u.pathname));if(!f.startsWith(ROOT)){r.writeHead(403);r.end();return}if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=P.join(f,'index.html');
  if(!fs.existsSync(f)){r.writeHead(404);r.end('404');return}let b=fs.readFileSync(f);r.setHeader('cache-control','max-age=600');r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');
  if(/lulux\/index\.html$/.test(f)){b=b.toString().replace(/<script src="https:\/\/www\.gstatic\.com\/firebasejs[^>]*><\/script>/g,'').replace(/<script src="ateliers\.js[^"]*"><\/script>/,m=>m+'<script src="/__shim.js"></script>')}
  r.end(b)}).listen(PORT,()=>console.log('ok '+PORT));
