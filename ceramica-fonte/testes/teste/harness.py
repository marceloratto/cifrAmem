import re,sys
p='/home/claude/teste/lulux/index.html'; s=open(p).read()
n=len(re.findall(r'<script src="https://www\.gstatic\.com/firebasejs/[^"]+"></script>\n?',s)); assert n==3,n
s=re.sub(r'<script src="https://www\.gstatic\.com/firebasejs/[^"]+"></script>\n?','',s)
a=s.index("var cfg=AT.firebase;"); fim="if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});"; b=s.index(fim)+len(fim)
fake=r'''
me='Marcelo';userEmail=ESCOLA?'julianaelael.atelie@gmail.com':'marceloratto71@gmail.com';isDono=true;dbState='ok';
assets={upload:function(blob){return new Promise(function(res){var r=new FileReader();r.onload=function(){var id='foto'+Date.now()+'abcd';fotoCache[id]=Promise.resolve(r.result);res({id:id})};r.readAsDataURL(blob)})}};
fs={collection:function(){return {doc:function(){return {get:function(){return Promise.resolve({exists:false})},update:function(){return Promise.resolve()}}}}}};
db={collection:function(c){return {doc:function(id){var nid=id||('id'+Math.random().toString(36).slice(2,12));return {id:nid,
  set:function(d){var o=clone(d);o.id=nid;S[c]=S[c].filter(function(x){return x.id!==nid}).concat([o]);setTimeout(render,0);return Promise.resolve()},
  update:function(pt){S[c]=S[c].map(function(x){if(x.id!==nid)return x;var o=clone(x);for(var k in pt)o[k]=pt[k];return o});setTimeout(render,0);return Promise.resolve()},
  delete:function(){S[c]=S[c].filter(function(x){return x.id!==nid});setTimeout(function(){render(true)},0);return Promise.resolve()}}}}}};
COLS.forEach(function(c){loaded[c]=true});
S.pessoas=[{id:userEmail,nome:'Marcelo'}];
S.materiais=[
 {id:'ab-azul-celeste-101',nome:'Corante mineral Azul Celeste n.101',compradoG:100},
 {id:'ab-amarelo-alta-70',nome:'Corante mineral Amarelo de Alta n.70',compradoG:100},
 {id:'ab-oxido-cromo',nome:'Óxido de cromo',compradoG:100},
 {id:'ab-roxo-alta-8188',nome:'Corante mineral Roxo Alta n.8188',compradoG:100},
 {id:'ab-oxido-ferro-vermelho',nome:'Óxido de ferro vermelho',compradoG:100},
 {id:'ab-coral-786',nome:'Corante mineral Coral n.786',compradoG:100},
 {id:'ab-cmc',nome:'CMC (carboxi metil celulose)',compradoG:100},
 {id:'ab-transparente-alcalino',nome:'Transparente alcalino em pó EABB096 (1000 °C)',compradoG:1000}];
S.argilas=[
 {id:'tn-branca-premium',nome:'Branca Premium (Terra Nova)',temp:'1222'},{id:'tn-azul-netuno',nome:'Azul Netuno (Terra Nova)',temp:'1222'},
 {id:'tn-damasco',nome:'Damasco (Terra Nova)',temp:'1222'},{id:'tn-sepia',nome:'Sépia (Terra Nova)',temp:'1222'}];
window.__t={S:S,SIM:typeof SIM!=='undefined'?SIM:null,sub:sub,render:render,A:A,simC:typeof simC!=='undefined'?simC:null,get F(){return F},tor:typeof torLe==='function'?{get T(){return TOR},le:torLe,grava:torGrava,muda:torMuda,nova:torNova,conta:torConta,partes:torPartes,MO:MO,PAD:MO_PAD}:null,fic:typeof ficAbre==='function'?{le:ficLe,amostra:ficAmostra,meio:ficMeio,man:ficMan,pontas:ficPontas,de:simDE,hl:hexLin,lh:linHex,foto:torFoto,corDe:torCorDe,poe:torPoe,base:torBase,forma:torForma,argCor:simArgCor,ql:qmLoad,nome:corNome,ret:moRetArg}:null};
new MutationObserver(hidrata).observe(document.body,{childList:true,subtree:true});
if(/aluno/.test(location.search)){isDono=false;userEmail='aluna@gmail.com';S.pessoas.push({id:userEmail,nome:'Aluna'})}
setWho();tab='testes';render(true);A.entrar();
'''
s=s[:a]+fake+s[b:]
open(p,'w').write(s)
m=re.findall(r'<script>(.*?)</script>',s,re.S); open('/home/claude/teste/h-all.js','w').write('\n;\n'.join(m))
print('harness ok')
