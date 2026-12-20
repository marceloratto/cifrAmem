// Lembretes na própria Alexa (API de Lembretes da Amazon). O lembrete fica no aparelho da pessoa;
// a agenda não guarda nada. Precisa da permissão "Lembretes", pedida por voz na primeira vez.
'use strict';
const { busca } = require('./firebase');

const ESCOPO = 'alexa::alerts:reminders:skill:readwrite';

function sistema(env) { return (env && env.context && env.context.System) || {}; }

// A pessoa já deu a permissão?
function temPermissao(env) {
  const u = sistema(env).user || {}, p = u.permissions || {};
  const sc = p.scopes && p.scopes[ESCOPO];
  return !!(sc && sc.status === 'GRANTED');
}

// Cria o lembrete. quando = "AAAA-MM-DDTHH:MM:00" no horário de Brasília. Devolve 'ok', 'permissao' ou 'erro'.
async function criar(env, quando, texto) {
  const S = sistema(env);
  if (!S.apiEndpoint || !S.apiAccessToken) return 'erro';
  const corpo = {
    requestTime: new Date().toISOString(),
    trigger: { type: 'SCHEDULED_ABSOLUTE', scheduledTime: quando, timeZoneId: 'America/Sao_Paulo' },
    alertInfo: { spokenInfo: { content: [{ locale: 'pt-BR', text: texto }] } },
    pushNotification: { status: 'ENABLED' },
  };
  try {
    const r = await busca(S.apiEndpoint.replace(/\/$/, '') + '/v1/alerts/reminders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + S.apiAccessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    if (r.ok) return 'ok';
    const t = await r.text();
    console.log('lembrete: HTTP', r.status, t.slice(0, 300));
    return r.status === 401 || r.status === 403 ? 'permissao' : 'erro';
  } catch (e) {
    console.log('lembrete: falha', e && e.message);
    return 'erro';
  }
}

// Pedido de permissão por voz. O "token" volta no Connections.Response com o lembrete a criar.
function pedirPermissao(pendente) {
  return {
    type: 'Connections.SendRequest',
    name: 'AskFor',
    payload: { '@type': 'AskForPermissionsConsentRequest', '@version': '2', permissionScopes: [{ permissionScope: ESCOPO, consentLevel: 'ACCOUNT' }] },
    token: JSON.stringify(pendente).slice(0, 1000),
  };
}

module.exports = { ESCOPO, temPermissao, criar, pedirPermissao };
