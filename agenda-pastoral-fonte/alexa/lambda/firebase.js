// Acesso ao Firebase da agenda como a própria pessoa (as regras do Firestore continuam valendo).
// A Alexa entrega o "access token" do Google da pessoa (vinculação de conta). Ele é trocado por
// um login do Firebase (signInWithIdp) e as leituras usam a API REST do Firestore com esse login.
'use strict';
const CFG = require('./config');

const FS = `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents`;

// fetch existe no Node 18 ou mais novo; no mais antigo, usa https
const busca = typeof fetch === 'function' ? fetch : (url, op = {}) => new Promise((ok, falha) => {
  const u = new URL(url), r = require('https').request({ method: op.method || 'GET', hostname: u.hostname, path: u.pathname + u.search, headers: op.headers || {} }, res => {
    let t = ''; res.setEncoding('utf8'); res.on('data', c => t += c);
    res.on('end', () => ok({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text: async () => t }));
  });
  r.on('error', falha); if (op.body) r.write(op.body); r.end();
});

async function pede(url, op = {}) {
  const r = await busca(url, op);
  const t = await r.text();
  let j = null;
  try { j = t ? JSON.parse(t) : null; } catch { j = null; }
  if (!r.ok) {
    const e = new Error((j && j.error && (j.error.message || j.error.status)) || ('HTTP ' + r.status));
    e.status = r.status;
    throw e;
  }
  return j;
}

// Google -> Firebase. Guarda por alguns minutos para não refazer a cada frase.
const CACHE = new Map();
async function entrar(googleToken) {
  const c = CACHE.get(googleToken);
  if (c && c.ate > Date.now()) return c;
  const j = await pede(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${CFG.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      postBody: `access_token=${encodeURIComponent(googleToken)}&providerId=google.com`,
      requestUri: 'http://localhost',
      returnSecureToken: true,
      returnIdpCredential: true,
    }),
  });
  const s = { idToken: j.idToken, email: String(j.email || '').toLowerCase(), nome: j.displayName || '', ate: Date.now() + 45 * 60 * 1000 };
  if (CACHE.size > 200) CACHE.clear();
  CACHE.set(googleToken, s);
  return s;
}

// Valor do Firestore (REST) -> valor comum
function val(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('mapValue' in v) return campos(v.mapValue.fields || {});
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('referenceValue' in v) return v.referenceValue;
  if ('geoPointValue' in v) return v.geoPointValue;
  return null;
}
function campos(f) { const o = {}; for (const k in f) o[k] = val(f[k]); return o; }
function doc(d) { return { id: decodeURIComponent(d.name.split('/').pop()), ...campos(d.fields || {}) }; }

// Valor comum -> valor do Firestore (para gravar, na fase 2)
function paraFs(x) {
  if (x === null || x === undefined) return { nullValue: null };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(paraFs) } };
  if (typeof x === 'object') { const f = {}; for (const k in x) f[k] = paraFs(x[k]); return { mapValue: { fields: f } }; }
  return { stringValue: String(x) };
}

function cab(s) { return { Authorization: 'Bearer ' + s.idToken, 'Content-Type': 'application/json' }; }

async function lerDoc(s, caminho) {
  try { return doc(await pede(`${FS}/${caminho}`, { headers: cab(s) })); }
  catch (e) { if (e.status === 404) return null; throw e; }
}

async function lerTudo(s, colecao) {
  const L = [];
  let tk = '';
  for (let i = 0; i < 50; i++) {
    const j = await pede(`${FS}/${colecao}?pageSize=300${tk ? '&pageToken=' + encodeURIComponent(tk) : ''}`, { headers: cab(s) });
    (j && j.documents || []).forEach(d => L.push(doc(d)));
    tk = j && j.nextPageToken;
    if (!tk) break;
  }
  return L;
}

// where campo == valor, ou campo in [valores]
async function consulta(s, colecao, campo, op, valor) {
  const j = await pede(`${FS}:runQuery`, {
    method: 'POST',
    headers: cab(s),
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: colecao }],
        where: { fieldFilter: { field: { fieldPath: campo }, op, value: paraFs(valor) } },
      },
    }),
  });
  return (j || []).filter(x => x.document).map(x => doc(x.document));
}

// Tudo o que a agenda precisa para responder, como o app carrega ao abrir (fbStart/fbSub)
async function carregar(googleToken) {
  const s = await entrar(googleToken);
  const ME = await lerDoc(s, 'membros/' + encodeURIComponent(s.email));
  if (!ME) return { s, ME: null };
  const ver = ME.ver || ['todas'];
  const todos = ME.papel === 'admin' || ver.includes('todas');
  const [EVS, meus, AGD, prefs] = await Promise.all([
    todos ? lerTudo(s, 'events') : consulta(s, 'events', 'ag', 'IN', ver.length ? ver.slice(0, 30) : ['-']),
    consulta(s, 'meus', 'dono', 'EQUAL', s.email).catch(() => []),
    lerTudo(s, 'agendas').catch(() => []),
    lerDoc(s, 'prefs/' + encodeURIComponent(s.email)).catch(() => null),
  ]);
  return { s, ME, EVS, meus: meus.map(e => ({ ...e, ag: 'particular' })), AGD, ACOMP: prefs && Array.isArray(prefs.acomp) ? prefs.acomp : [] };
}

module.exports = { entrar, carregar, lerDoc, consulta, paraFs, pede, FS, cab };
