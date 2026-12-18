// Skill "Agenda Pastoral" para a Alexa — fase 1: ouvir a agenda.
'use strict';
const Alexa = require('ask-sdk-core');
const FB = require('./firebase');
const A = require('./agenda');

const AJUDA = 'Você pode perguntar: o que tem hoje, o que tem amanhã, o que tem nesta semana, ou qual é o próximo evento.';
const VINCULAR = 'Para eu ler a sua agenda, abra o aplicativo Alexa, vá em Skills, Agenda Pastoral, e toque em Vincular conta. Entre com a mesma conta Google que você usa na agenda.';

function token(h) { return Alexa.getAccountLinkingAccessToken(h.requestEnvelope); }
const tipo = (h, t) => Alexa.getRequestType(h.requestEnvelope) === t;
const intent = (h, n) => tipo(h, 'IntentRequest') && Alexa.getIntentName(h.requestEnvelope) === n;

function pedeVinculo(h) {
  return h.responseBuilder.speak(VINCULAR).withLinkAccountCard().withShouldEndSession(true).getResponse();
}

// Carrega a agenda da pessoa; devolve {EV, now} ou uma resposta pronta (sem vínculo, sem cadastro, erro)
async function abrir(h) {
  const tk = token(h);
  if (!tk) return { resp: pedeVinculo(h) };
  let D;
  try { D = await FB.carregar(tk); }
  catch (e) {
    console.log('erro ao carregar', e.status, e.message);
    if (e.status === 400 || e.status === 401 || /INVALID_IDP|credential/i.test(e.message)) return { resp: pedeVinculo(h) };
    return { resp: h.responseBuilder.speak('Não consegui abrir a agenda agora. Tente de novo daqui a pouco.').withShouldEndSession(true).getResponse() };
  }
  if (!D.ME) {
    return { resp: h.responseBuilder.speak(`A conta ${A.ssml(D.s.email).replace(/@/, ' arroba ')} ainda não está cadastrada na Agenda Pastoral. Peça acesso pelo aplicativo da agenda e, depois de aprovado, é só perguntar de novo.`).withShouldEndSession(true).getResponse() };
  }
  const now = A.agora();
  return { EV: A.preparar(D, now.dia), now, D };
}

const Inicio = {
  canHandle: h => tipo(h, 'LaunchRequest'),
  async handle(h) {
    if (!token(h)) return pedeVinculo(h);
    return h.responseBuilder.speak('Agenda Pastoral. ' + AJUDA).reprompt('O que você quer saber? ' + AJUDA).getResponse();
  },
};

const Dia = {
  canHandle: h => intent(h, 'AgendaIntent'),
  async handle(h) {
    const r = await abrir(h); if (r.resp) return r.resp;
    const v = Alexa.getSlotValue(h.requestEnvelope, 'data');
    return h.responseBuilder.speak(A.responder(r.EV, v, r.now)).withShouldEndSession(true).getResponse();
  },
};

const Proximo = {
  canHandle: h => intent(h, 'ProximoIntent'),
  async handle(h) {
    const r = await abrir(h); if (r.resp) return r.resp;
    return h.responseBuilder.speak(A.falaProximo(r.EV, r.now)).withShouldEndSession(true).getResponse();
  },
};

const Ajuda = {
  canHandle: h => intent(h, 'AMAZON.HelpIntent'),
  handle: h => h.responseBuilder.speak(AJUDA).reprompt(AJUDA).getResponse(),
};

const Sair = {
  canHandle: h => intent(h, 'AMAZON.CancelIntent') || intent(h, 'AMAZON.StopIntent') || intent(h, 'AMAZON.NavigateHomeIntent'),
  handle: h => h.responseBuilder.speak('Até logo!').withShouldEndSession(true).getResponse(),
};

const NaoEntendi = {
  canHandle: h => intent(h, 'AMAZON.FallbackIntent'),
  handle: h => h.responseBuilder.speak('Isso eu ainda não sei fazer. ' + AJUDA).reprompt(AJUDA).getResponse(),
};

const Fim = {
  canHandle: h => tipo(h, 'SessionEndedRequest'),
  handle: h => h.responseBuilder.getResponse(),
};

const Erro = {
  canHandle: () => true,
  handle(h, e) {
    console.log('erro', e && e.stack || e);
    return h.responseBuilder.speak('Desculpe, algo deu errado. Tente de novo.').withShouldEndSession(true).getResponse();
  },
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(Inicio, Dia, Proximo, Ajuda, Sair, NaoEntendi, Fim)
  .addErrorHandlers(Erro)
  .withCustomUserAgent('agenda-pastoral/1')
  .lambda();
