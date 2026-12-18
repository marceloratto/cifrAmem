// Skill "Agenda Pastoral" — recebe o pedido da Alexa (JSON) e devolve a resposta (JSON).
// Não depende de nenhum SDK: roda igual no AWS Lambda (index.js) e na Supabase (supabase/alexa-agenda.ts).
'use strict';
const FB = require('./firebase');
const A = require('./agenda');

const AJUDA = 'Você pode perguntar: o que tem hoje, o que tem amanhã, o que tem nesta semana, ou qual é o próximo evento.';
const VINCULAR = 'Para eu ler a sua agenda, abra o aplicativo Alexa, vá em Skills, Agenda Pastoral, e toque em Vincular conta. Entre com a mesma conta Google que você usa na agenda.';

function resp(fala, o = {}) {
  const r = { outputSpeech: { type: 'SSML', ssml: '<speak>' + fala + '</speak>' }, shouldEndSession: o.fim !== false };
  if (o.reprompt) r.reprompt = { outputSpeech: { type: 'SSML', ssml: '<speak>' + o.reprompt + '</speak>' } };
  if (o.vincular) r.card = { type: 'LinkAccount' };
  if (o.vazio) { delete r.outputSpeech; }
  return { version: '1.0', response: r };
}
const pedeVinculo = () => resp(VINCULAR, { vincular: true });

function tokenDe(env) {
  const s = env && env.context && env.context.System;
  return (s && s.user && s.user.accessToken) || (env && env.session && env.session.user && env.session.user.accessToken) || '';
}

// Carrega a agenda da pessoa; devolve {EV, now} ou {r: resposta pronta}
async function abrir(env) {
  const tk = tokenDe(env);
  if (!tk) return { r: pedeVinculo() };
  let D;
  try { D = await FB.carregar(tk); }
  catch (e) {
    console.log('erro ao carregar', e.status, e.message);
    if (e.status === 400 || e.status === 401 || /INVALID_IDP|credential/i.test(e.message)) return { r: pedeVinculo() };
    return { r: resp('Não consegui abrir a agenda agora. Tente de novo daqui a pouco.') };
  }
  if (!D.ME) return { r: resp(`A conta ${A.ssml(D.s.email).replace(/@/, ' arroba ')} ainda não está cadastrada na Agenda Pastoral. Peça acesso pelo aplicativo da agenda e, depois de aprovado, é só perguntar de novo.`) };
  const now = A.agora();
  return { EV: A.preparar(D, now.dia), now, D };
}

function slot(env, n) {
  const s = env.request && env.request.intent && env.request.intent.slots && env.request.intent.slots[n];
  return s && s.value ? s.value : '';
}

async function responder(env) {
  try {
    const q = env.request || {}, tipo = q.type, nome = q.intent && q.intent.name;
    if (tipo === 'LaunchRequest') {
      if (!tokenDe(env)) return pedeVinculo();
      return resp('Agenda Pastoral. ' + AJUDA, { fim: false, reprompt: 'O que você quer saber? ' + AJUDA });
    }
    if (tipo === 'SessionEndedRequest') return resp('', { vazio: true });
    if (tipo !== 'IntentRequest') return resp('', { vazio: true });
    if (nome === 'AgendaIntent') {
      const r = await abrir(env); if (r.r) return r.r;
      return resp(A.responder(r.EV, slot(env, 'data'), r.now));
    }
    if (nome === 'ProximoIntent') {
      const r = await abrir(env); if (r.r) return r.r;
      return resp(A.falaProximo(r.EV, r.now));
    }
    if (nome === 'AMAZON.HelpIntent') return resp(AJUDA, { fim: false, reprompt: AJUDA });
    if (nome === 'AMAZON.CancelIntent' || nome === 'AMAZON.StopIntent' || nome === 'AMAZON.NavigateHomeIntent') return resp('Até logo!');
    return resp('Isso eu ainda não sei fazer. ' + AJUDA, { fim: false, reprompt: AJUDA });
  } catch (e) {
    console.log('erro', e && e.stack || e);
    return resp('Desculpe, algo deu errado. Tente de novo.');
  }
}

module.exports = { responder };
