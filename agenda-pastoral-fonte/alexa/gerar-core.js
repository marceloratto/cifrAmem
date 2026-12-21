// Gera lambda/core.js com as regras de visibilidade e de repetição copiadas do próprio app (index.html).
// Rodar sempre que essas regras mudarem no app:  node alexa/gerar-core.js
// Precisa do pacote "acorn" (npm i acorn).
const fs=require('fs'),path=require('path'),acorn=require(process.env.ACORN||'acorn');
const H=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const i=H.indexOf('<script>{')+8,j=H.indexOf('}</script>',i)+1,src=H.slice(i,j);
const body=acorn.parse(src,{ecmaVersion:'latest'}).body[0].body;
// O que a Alexa usa do app. Tudo o mais (tela, botões) fica de fora.
const QUER=['DAY','U','iso','parse','LOC','REGIONAL','AG0','NVR','NVK','NIVOLD','NVIDX','NVCAMPO','agNome','agVelhaNome','agUso','AGS','ag','canSee','myId','nivelDe',
 'evSpan','occE','occE0','occStart','hDia','temHc','evCanc','byTime',
 'visK','isCoordM','coordNv','visConv','evVisOk','visOkFor','evNivel','nivKey','nivOk','visNovo','evLoc','memLoc','evRefs',
 'acompK','acompM','acompVe','admSo','admOculta','evMeu','isAdm',
 // v2 da skill: liturgia, aniversários, avisos, presença
 'p2','dow','nextSun','easter','YC','ly','lit','SANTOS','BODAS','JUBILEU','bodasTxt','anivDM','anivK','anivAno','anivFonte','casal','anivDia',
 'alvoVazio','avTarget','rsKey','safeSeg','rsDia',
 // boas-vindas (salmo do dia e reserva de orações)
 'litNorm','bvSalmo','BVRES'];
const ach={},out=[];
for(const st of body){
 if(st.type==='FunctionDeclaration'&&QUER.includes(st.id.name)){out.push([st.start,src.slice(st.start,st.end)]);ach[st.id.name]=1}
 else if(st.type==='VariableDeclaration')for(const d of st.declarations){if(d.id.type==='Identifier'&&QUER.includes(d.id.name)&&!ach[d.id.name]){out.push([d.start,'var '+src.slice(d.start,d.end)+';']);ach[d.id.name]=1}}}
const falta=QUER.filter(n=>!ach[n]);if(falta.length){console.error('Não achei no app:',falta.join(', '));process.exit(1)}
out.sort((a,b)=>a[0]-b[0]);
const txt=`// GERADO por alexa/gerar-core.js a partir de agenda-pastoral-fonte/index.html. Não editar à mão.
'use strict';
// Estado que o app tem no navegador; a skill preenche a cada pedido com usar().
var mode='fb',ME=null,FBU=null,UID='',AGD=[],EV=[],AV=[],ENQ=[],MAT=[],ACOMP=[],AGUSOC=null,TODAY=0,ANIV=[],MEMB=[];
${out.map(x=>x[1]).join('\n')}
function usar(o){ME=o.ME;FBU={email:o.email};AGD=o.AGD||[];EV=o.EV||[];ACOMP=o.ACOMP||[];AGUSOC=null;TODAY=o.TODAY||0}
function anivs(L){ANIV=L||[]}
module.exports={usar,AGS,ag,evVisOk,admSo,admOculta,occE,occStart,evSpan,hDia,temHc,evCanc,byTime,iso,parse,DAY,isCoordM,canSee,myId,
 lit,SANTOS,p2,anivs,anivDia,avTarget,rsKey,safeSeg,rsDia,litNorm,bvSalmo,BVRES,anivK,anivAno,BODAS,JUBILEU};
`;
fs.writeFileSync(path.join(__dirname,'lambda','core.js'),txt);
// config.js: projeto e chave pública do Firebase, tirados de agenda-pastoral/firebase-config.js (não são senhas)
const fc=fs.readFileSync(path.join(__dirname,'..','..','agenda-pastoral','firebase-config.js'),'utf8'),pega=k=>(new RegExp(k+'\\s*:\\s*"([^"]+)"').exec(fc)||[])[1];
if(!pega('apiKey')||!pega('projectId')){console.error('Não achei apiKey/projectId em firebase-config.js');process.exit(1)}
fs.writeFileSync(path.join(__dirname,'lambda','config.js'),`// GERADO por alexa/gerar-core.js a partir de agenda-pastoral/firebase-config.js\nmodule.exports=${JSON.stringify({projectId:pega('projectId'),apiKey:pega('apiKey')})};\n`);console.log('core.js gerado:',out.length,'trechos,',txt.length,'caracteres')
