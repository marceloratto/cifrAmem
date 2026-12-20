// Gera supabase/alexa-agenda.ts: a skill inteira num arquivo só, para colar no editor de Edge Functions da Supabase.
// Junta core.js, config.js, firebase.js, agenda.js e skill.js (de lambda/) e acrescenta a conferência
// de que o pedido veio mesmo da Alexa (assinatura, data e Skill ID).   Rodar: node alexa/gerar-supabase.js
const fs=require('fs'),path=require('path'),L=path.join(__dirname,'lambda');
const MODS=['core','config','firebase','agenda','lembrete','skill'];
const mod=n=>`__def('./${n}',function(module,exports,require){\n${fs.readFileSync(path.join(L,n+'.js'),'utf8')}\n});`;
const casca=fs.readFileSync(path.join(__dirname,'supabase','casca.ts'),'utf8');
const txt=casca.replace('/*__MODULOS__*/',`const __m:any={},__f:any={};
function __def(n:string,f:any){__f[n]=f}
function require(n:string):any{if(__m[n])return __m[n].exports;if(!__f[n])throw new Error('módulo '+n);const module:any={exports:{}};__m[n]=module;__f[n](module,module.exports,require);return module.exports}
${MODS.map(mod).join('\n')}`);
fs.writeFileSync(path.join(__dirname,'supabase','alexa-agenda.ts'),txt);console.log('alexa-agenda.ts gerado:',txt.length,'caracteres')
