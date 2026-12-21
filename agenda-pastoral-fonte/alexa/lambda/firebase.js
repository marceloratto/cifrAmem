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
// Igual a doc(), mas guarda também a hora da última gravação (para gravar sem atropelar quem gravou junto)
function docHora(d) { const o = doc(d); Object.defineProperty(o, '_ut', { value: d.updateTime, enumerable: false }); return o; }

// Valor comum -> valor do Firestore (para gravar)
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
  try { return docHora(await pede(`${FS}/${caminho}`, { headers: cab(s) })); }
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

// Lê uma coleção como o app: tudo (administrador ou quem vê todas as agendas) ou só as agendas que a pessoa vê
function porAgenda(s, ME, colecao) {
  const ver = ME.ver || ['todas'];
  return ME.papel === 'admin' || ver.includes('todas') ? lerTudo(s, colecao) : consulta(s, colecao, 'ag', 'IN', ver.length ? ver.slice(0, 30) : ['-']);
}

// ---- Leituras usadas pelos assuntos novos (v2)
const lerAvisos = (s, ME) => porAgenda(s, ME, 'avisos');
const lerEscalas = (s, ME) => porAgenda(s, ME, 'escalas');
const meusCientes = s => consulta(s, 'cientes', 'uid', 'EQUAL', s.email);
const minhasRespostas = s => consulta(s, 'rsvp', 'uid', 'EQUAL', s.email);
const lerAniversarios = s => lerTudo(s, 'aniversarios');
const lerAtas = (s, ME) => porAgenda(s, ME, 'atas');
// Liturgia do dia (o mesmo serviço público que o app usa nas Leituras e nas boas-vindas). Devolve o JSON ou null.
const LITAPI = 'https://liturgia.up.railway.app';
async function lerLiturgia(dIso, ms = 3500) {
  const [y, m, d] = dIso.split('-');
  const ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), ms) : null;
  try {
    const r = await busca(`${LITAPI}/v2/?dia=${+d}&mes=${+m}&ano=${y}`, ac ? { signal: ac.signal } : {});
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { if (tm) clearTimeout(tm); }
}

// ---- Gravações. Sempre como a própria pessoa: as regras do Firestore decidem se pode.
function seg(id) { return encodeURIComponent(id); }
// Cria ou substitui um documento inteiro
async function gravar(s, colecao, id, dados) {
  const f = {}; for (const k in dados) f[k] = paraFs(dados[k]);
  return pede(`${FS}/${colecao}/${seg(id)}`, { method: 'PATCH', headers: cab(s), body: JSON.stringify({ fields: f }) });
}
async function apagar(s, colecao, id) {
  try { await pede(`${FS}/${colecao}/${seg(id)}`, { method: 'DELETE', headers: cab(s) }); }
  catch (e) { if (e.status !== 404) throw e; }
}
// Troca só alguns campos, e só se ninguém gravou o documento depois da leitura (hora = _ut da leitura)
async function trocarCampos(s, colecao, id, dados, hora) {
  const f = {}, q = [];
  for (const k in dados) { f[k] = paraFs(dados[k]); q.push('updateMask.fieldPaths=' + encodeURIComponent(k)); }
  if (hora) q.push('currentDocument.updateTime=' + encodeURIComponent(hora));
  return pede(`${FS}/${colecao}/${seg(id)}?${q.join('&')}`, { method: 'PATCH', headers: cab(s), body: JSON.stringify({ fields: f }) });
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
  return { s, ME, EVS, meus: meus.map(e => ({ ...e, ag: 'particular' })), AGD, prefs: prefs || {}, ACOMP: prefs && Array.isArray(prefs.acomp) ? prefs.acomp : [] };
}

module.exports = { entrar, carregar, lerDoc, consulta, paraFs, pede, FS, cab, busca,
  lerAvisos, lerEscalas, meusCientes, minhasRespostas, lerAniversarios, lerAtas, lerLiturgia, gravar, apagar, trocarCampos };
