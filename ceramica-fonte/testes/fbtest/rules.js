// Interpretador pequeno da linguagem de regras do Firestore (o bastante para firestore.rules da Juliana)
class RErr extends Error{}
function lex(s){s=s.replace(/\/\/[^\n]*/g,'');const r=/\s*(?:('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(\|\||&&|==|!=|<=|>=|\$\(|[{}()\[\];:,.<>!+\-*\/=?]))/y;const o=[];r.lastIndex=0;let m;
  while(r.lastIndex<s.length){const at=r.lastIndex;m=r.exec(s);if(!m){if(!s.slice(at).trim())break;throw Error('lex '+s.slice(at,at+40))}o.push(m[1]!=null?{t:'s',v:m[1].slice(1,-1)}:m[2]!=null?{t:'n',v:+m[2]}:m[3]!=null?{t:'i',v:m[3]}:{t:'p',v:m[4]})}return o}
function parse(src){const T=lex(src);let i=0;const pk=(k=0)=>T[i+k]||{},is=v=>pk().v===v&&pk().t!=='s',eat=v=>{if(!is(v))throw Error('esperava '+v+' veio '+JSON.stringify(pk())+' em '+i);return T[i++]},id=()=>{if(pk().t!=='i')throw Error('id '+JSON.stringify(pk()));return T[i++].v};
  function prim(){const k=pk();if(k.t==='s'||k.t==='n'){i++;return {k:'lit',v:k.v}}if(is('(')){i++;const e=or();eat(')');return e}
    if(is('[')){i++;const l=[];while(!is(']')){l.push(or());if(is(','))i++}eat(']');return {k:'list',l}}
    if(is('/')){const seg=[];while(is('/')){i++;if(is('$(')){i++;const e=or();eat(')');seg.push(e)}else seg.push({k:'lit',v:id()})}return {k:'path',seg}}
    const n=id();if(n==='true'||n==='false')return {k:'lit',v:n==='true'};if(n==='null')return {k:'lit',v:null};return {k:'var',n}}
  function post(){let e=prim();for(;;){if(is('.')){i++;e={k:'mem',o:e,n:id()}}else if(is('(')){i++;const a=[];while(!is(')')){a.push(or());if(is(','))i++}eat(')');e={k:'call',f:e,a}}else if(is('[')){i++;const x=or();eat(']');e={k:'idx',o:e,x}}else return e}}
  function un(){if(is('!')){i++;return {k:'not',e:un()}}return post()}
  function add(){let e=un();while(is('+')||is('-')){const o=T[i++].v;e={k:'bin',o,a:e,b:un()}}return e}
  function rel(){let e=add();for(;;){const v=pk().v;if(pk().t==='s')return e;if(['<','>','<=','>=','in','is'].includes(v)){i++;if(v==='is'){e={k:'is',a:e,ty:id()}}else e={k:'bin',o:v,a:e,b:add()}}else return e}}
  function eq(){let e=rel();while(is('==')||is('!=')){const o=T[i++].v;e={k:'bin',o,a:e,b:rel()}}return e}
  function and(){let e=eq();while(is('&&')){i++;e={k:'and',a:e,b:eq()}}return e}
  function or(){let e=and();while(is('||')){i++;e={k:'or',a:e,b:and()}}return e}
  function block(){eat('{');const b={fn:{},m:[],al:[]};while(!is('}')){const w=id();
      if(w==='function'){const n=id();eat('(');const p=[];while(!is(')')){p.push(id());if(is(','))i++}eat(')');eat('{');if(id()!=='return')throw Error('fn');const e=or();eat(';');eat('}');b.fn[n]={p,e}}
      else if(w==='match'){const seg=[];while(is('/')){i++;if(is('{')){i++;const n=id();let g=false;if(is('=')){g=true;while(!is('}'))i++}eat('}');seg.push({v:n,g})}else seg.push({l:id()})}b.m.push({seg,b:block()})}
      else if(w==='allow'){const ops=[id()];while(is(',')){i++;ops.push(id())}eat(':');if(id()!=='if')throw Error('if');const e=or();eat(';');b.al.push({ops,e})}else throw Error('bloco '+w)}
    eat('}');return b}
  if(is('rules_version')){i++;eat('=');i++;eat(';')}id();while(!is('{'))i++;return block()}
const UNK={unk:true};
function make(src,getDoc){const root=parse(src);
  const plain=o=>o&&typeof o==='object'&&!Array.isArray(o)&&!(o instanceof Set)&&!o.__path;
  const eqv=(a,b)=>JSON.stringify(sortK(a))===JSON.stringify(sortK(b));
  const sortK=o=>Array.isArray(o)?o.map(sortK):plain(o)?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortK(o[k]),r),{}):o;
  function mem(o,n){if(o==null)throw new RErr('null.'+n);if(o.__partial){if(n in o.v)return o.v[n];throw new RErr('desconhecido '+n)}if(plain(o)&&Object.prototype.hasOwnProperty.call(o,n))return o[n];throw new RErr('sem campo '+n)}
  function meth(o,n,a){if(typeof o==='string'){if(n==='lower')return o.toLowerCase();if(n==='size')return o.length;if(n==='matches')return new RegExp('^(?:'+a[0]+')$').test(o)}
    if(o&&o.__partial)throw new RErr('desconhecido');
    if(o&&o.__diff){if(n==='affectedKeys'){const s=new Set();const[x,y]=o.__diff;for(const k of new Set([...Object.keys(x),...Object.keys(y)]))if(!(k in x)||!(k in y)||!eqv(x[k],y[k]))s.add(k);return s}}
    if(plain(o)){if(n==='keys')return new Set(Object.keys(o));if(n==='diff')return {__diff:[o,a[0]]};if(n==='size')return Object.keys(o).length;if(n==='get')return a[0] in o?o[a[0]]:a[1]}
    if(Array.isArray(o)||o instanceof Set){const l=[...o],b=a[0]?[...a[0]]:[];if(n==='hasAny')return b.some(x=>l.includes(x));if(n==='hasAll')return b.every(x=>l.includes(x));if(n==='hasOnly')return l.every(x=>b.includes(x))&&true;if(n==='size')return l.length}
    throw new RErr('método '+n)}
  function ev(e,c){switch(e.k){
    case 'lit':return e.v;case 'list':return e.l.map(x=>ev(x,c));
    case 'path':return {__path:e.seg.map(x=>String(ev(x,c)))};
    case 'var':if(e.n in c.v)return c.v[e.n];throw new RErr('var '+e.n);
    case 'mem':return mem(ev(e.o,c),e.n);
    case 'idx':return mem(ev(e.o,c),ev(e.x,c));
    case 'not':{const x=ev(e.e,c);if(typeof x!=='boolean')throw new RErr('!');return !x}
    case 'and':{let a,b,ea,eb;try{a=ev(e.a,c)}catch(x){if(!(x instanceof RErr))throw x;ea=x}if(a===false)return false;try{b=ev(e.b,c)}catch(x){if(!(x instanceof RErr))throw x;eb=x}if(b===false)return false;if(ea||eb)throw ea||eb;return a&&b}
    case 'or':{let a,b,ea,eb;try{a=ev(e.a,c)}catch(x){if(!(x instanceof RErr))throw x;ea=x}if(a===true)return true;try{b=ev(e.b,c)}catch(x){if(!(x instanceof RErr))throw x;eb=x}if(b===true)return true;if(ea||eb)throw ea||eb;return a||b}
    case 'is':{const x=ev(e.a,c);return e.ty==='string'?typeof x==='string':e.ty==='bool'?typeof x==='boolean':e.ty==='list'?Array.isArray(x):e.ty==='map'?plain(x):typeof x==='number'}
    case 'bin':{const a=ev(e.a,c),b=ev(e.b,c);if(e.o==='==')return eqv(a,b);if(e.o==='!=')return !eqv(a,b);
      if(e.o==='in'){if(b&&b.__contem){if(b.__contem===a)return true;throw new RErr('desconhecido')}if(b&&b.__partial){if(a in b.v)return true;throw new RErr('desconhecido')}if(Array.isArray(b))return b.includes(a);if(b instanceof Set)return b.has(a);if(plain(b))return a in b;throw new RErr('in')}
      if(e.o==='+')return a+b;if(typeof a!==typeof b||a==null)throw new RErr('cmp');return e.o==='<'?a<b:e.o==='>'?a>b:e.o==='<='?a<=b:e.o==='>='?a>=b:a-b}
    case 'call':{const a=()=>e.a.map(x=>ev(x,c));
      if(e.f.k==='mem')return meth(ev(e.f.o,c),e.f.n,a());
      const n=e.f.n;if(n==='exists'){return !!getDoc(a()[0].__path.slice(3).join('/'))}if(n==='get'){const d=getDoc(a()[0].__path.slice(3).join('/'));if(!d)throw new RErr('get vazio');return {data:d}}
      const f=c.fn[n];if(!f)throw Error('função '+n);const av=a(),v=Object.assign({},c.base);f.p.forEach((p,i)=>v[p]=av[i]);return ev(f.e,{v,fn:c.fn,base:c.base})}}
    throw Error(e.k)}
  function allow(op,path,auth,resource,newData){const segs=('databases/(default)/documents/'+path).split('/');const alias={get:['get','read'],list:['list','read'],create:['create','write'],update:['update','write'],delete:['delete','write']}[op];
    const req={auth:auth?{uid:auth.email,token:{email:auth.email,email_verified:auth.verificado!==false}}:null};if(newData)req.resource={data:newData};
    let ok=false;const trace=[];
    (function walk(b,i,vars,fns){const fn=Object.assign({},fns,b.fn);
      if(i===segs.length)for(const al of b.al)if(al.ops.some(o=>alias.includes(o))){const base=Object.assign({request:req,resource:resource===undefined?null:resource},vars);try{const r=ev(al.e,{v:base,fn,base});trace.push(al.ops+': '+r);if(r===true)ok=true}catch(x){if(!(x instanceof RErr))throw x;trace.push(al.ops+': erro '+x.message)}}
      for(const m of b.m){const v=Object.assign({},vars);let j=i,good=true;for(const s of m.seg){if(j>=segs.length){good=false;break}if(s.l!=null){if(s.l!==segs[j]){good=false;break}}else v[s.v]=segs[j];j++}if(good)walk(m.b,j,v,fn)}})(root,0,{},{});
    return {ok,trace}}
  return {allow}}
module.exports={make};
