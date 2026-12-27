// Teste da skill da Alexa (v2): Alexa simulada + Firestore simulado (pela API REST, como a skill usa de verdade).
// Rodar: node agenda-pastoral-fonte/testes/teste-alexa.js   (o arquivo da Supabase: BUNDLE=<alexa-agenda.ts convertido para .js> node ...)
'use strict';
let FETCH = null; global.fetch = (...a) => FETCH(...a);
const path = require('path');
const L = process.argv[2] || path.join(__dirname, '..', 'alexa', 'lambda');
const FBm = require(path.join(L, 'firebase'));
const C = require(path.join(L, 'core'));
const A = require(path.join(L, 'agenda'));

const ME = 'ana@x.com', CFG = require(path.join(L, 'config'));
const FS = `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents`;
const now = A.agora(), hoje = now.dia, D = n => C.iso(hoje + n * C.DAY);
const dow = new Date(hoje).getUTCDay(), sab = (6 - dow + 7) % 7 || 7; // próximo sábado (nunca hoje)

let DB, ESCRITAS, LEMBRETES, PERMISSAO, LITOK = true;
function reset() {
  const agora = Date.now();
  DB = {
    membros: { [ME]: { nome: 'Ana', papel: 'leitor', ver: ['todas'], paroquia: 'Nossa Senhora do Amor Divino – Corrêas', decanato: 'Nossa Senhora do Amor Divino', diocese: 'Petrópolis', termos: { v: 99 } } },
    events: {
      e1: { title: 'Reunião da Pastoral Familiar', date: D(sab), start: '19:30', end: '21:00', ag: 'pf-paroquia', local: 'Salão paroquial', tipo: 'Reunião' },
      e2: { title: 'Reunião do Decanato', date: D(sab + 7), start: '20:00', ag: 'pf-decanato', tipo: 'Reunião' },
      e3: { title: 'Cantina da festa', date: D(sab + 1), all: true, ag: 'pf-paroquia', tipo: 'Serviço', esc: true },
      e4: { title: 'Terço das famílias', date: D(2), start: '18:00', rep: 'w', ag: 'pf-paroquia', tipo: 'Oração' },
      e5: { title: 'Confraternização', date: D(1), start: '19:00', ag: 'pf-paroquia', canc: { motivo: 'chuva', por: 'c@x.com', porNome: 'Coord', em: new Date().toISOString() } },
      e6: { title: 'Formação de agentes', date: D(4), start: '20:00', ag: 'pf-diocese', onde: 'on', link: 'https://meet.google.com/abc' },
    },
    agendas: {},
    avisos: {
      a1: { ag: 'pf-paroquia', tipo: 'aviso', titulo: 'Mudança de horário', texto: 'A reunião de sábado passa para as 20h. Detalhes em https://exemplo.org/x', autor: 'c@x.com', autorNome: 'Coordenação', quando: new Date(agora - 864e5).toISOString() },
      a2: { ag: 'pf-paroquia', tipo: 'aviso', titulo: 'Aviso antigo', texto: 'velho', autor: 'c@x.com', quando: new Date(agora - 10 * 864e5).toISOString() },
      a3: { ag: 'pf-paroquia', tipo: 'oracao', titulo: 'Oração', texto: 'rezem', autor: 'c@x.com', quando: new Date(agora - 3600e3).toISOString() },
      a4: { ag: 'pf-paroquia', tipo: 'aviso', titulo: 'Meu aviso', texto: 'x', autor: ME, quando: new Date(agora - 3600e3).toISOString() },
      a5: { ag: 'pf-paroquia', tipo: 'aviso', titulo: 'Já lido', texto: 'x', autor: 'c@x.com', quando: new Date(agora - 7200e3).toISOString() },
      a6: { ag: 'pf-decanato', tipo: 'aviso', titulo: 'Inscrições abertas', texto: 'Inscrições para o encontro de casais até sexta.', autor: 'd@x.com', autorNome: 'Decanato', quando: new Date(agora - 2 * 864e5).toISOString() },
    },
    cientes: { 'a5~ana@x.com': { aviso: 'a5', uid: ME } },
    rsvp: { 'e2~X~outra@x.com': { ev: 'e2', date: D(sab + 7), uid: 'outra@x.com', resp: 'sim' } },
    aniversarios: {
      'b@x.com': { nome: 'Beatriz', nasc: `1970-${D(1).slice(5)}`, paroquia: 'Paróquia São José' },
      'c@x.com': { nome: 'Carlos', casamento: `2001-${D(3).slice(5)}`, conjugeNome: 'Clara' },
    },
    escalas: {
      'e3-turnos': { ag: 'pf-paroquia', ev: 'e3', date: D(sab + 1), titulo: 'Cantina da festa', turnos: [
        { id: 't1', d: D(sab + 1), h: '18:00', hf: '20:00', t: 'Caixa', min: 2, p: [] },
        { id: 't2', d: D(sab + 1), h: '18:00', hf: '20:00', t: 'Cozinha', min: 4, p: [{ uid: 'z@x.com', nome: 'Zé' }] },
        { id: 't3', d: D(sab + 1), h: '20:00', t: 'Limpeza', min: 1, p: [{ uid: 'z@x.com', nome: 'Zé' }] },
      ] },
    },
    meus: {}, prefs: {},
    atas: {
      ['e1-' + D(-1).replace(/-/g, '')]: { ag: 'pf-paroquia', ev: 'e1', presentes: [{ id: ME, nome: 'Ana' }] },
      ['e4-' + C.iso(hoje - 40 * C.DAY).replace(/-/g, '')]: { ag: 'pf-paroquia', ev: 'e4', presentes: [{ id: ME, nome: 'Ana' }] },
      ['e2-' + D(-2).replace(/-/g, '')]: { ag: 'pf-decanato', ev: 'e2', presentes: [{ id: 'outra@x.com' }] },
    },
  };
  ESCRITAS = []; LEMBRETES = []; PERMISSAO = true;
}
const UT = {}; let utN = 0;
const ut = (c, id) => UT[c + '/' + id] || (UT[c + '/' + id] = `2026-01-01T00:00:00.${String(++utN).padStart(6, '0')}Z`);
const docRest = (c, id) => ({ name: `projects/p/databases/(default)/documents/${c}/${encodeURIComponent(id)}`, fields: FBm.paraFs(DB[c][id]).mapValue.fields, updateTime: ut(c, id) });
function valRest(v) { // REST -> comum (cópia do firebase.js)
  if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return Number(v.integerValue); if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null; if ('mapValue' in v) { const o = {}; for (const k in v.mapValue.fields || {}) o[k] = valRest(v.mapValue.fields[k]); return o; }
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valRest); return null;
}
const res = (status, j) => ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(j), json: async () => j });
FETCH = async (url, op = {}) => {
  const m = op.method || 'GET';
  if (url.includes('signInWithIdp')) return res(200, { idToken: 'tk', email: ME, displayName: 'Ana' });
  if (url.startsWith('https://liturgia.up.railway.app')) return LITOK ? res(200, { data: '', liturgia: 'Segunda-feira da 4ª Semana do Advento', cor: 'Roxo', leituras: { salmo: [{ referencia: 'Sl 32(33), 2-3. 11-12. 20-21 (R. 1a.3a)', refrao: 'R. Ó justos, alegrai-vos no Senhor, cantai para ele um canto novo!', texto: '— Dai graças ao Senhor...' }] } }) : res(500, {});
  if (url.includes('/v1/alerts/reminders')) { if (!PERMISSAO) return res(401, { message: 'sem permissão' }); LEMBRETES.push(JSON.parse(op.body)); return res(201, { alertToken: 'x' }); }
  if (url.startsWith(FS + ':runQuery')) {
    const q = JSON.parse(op.body).structuredQuery, c = q.from[0].collectionId, f = q.where.fieldFilter, v = valRest(f.value);
    const out = Object.keys(DB[c] || {}).filter(id => { const x = DB[c][id][f.field.fieldPath]; return f.op === 'IN' ? v.includes(x) : x === v; });
    return res(200, out.map(id => ({ document: docRest(c, id) })));
  }
  const u = new URL(url), rel = decodeURIComponent(u.pathname.split('/documents/')[1] || ''), [c, ...r] = rel.split('/'), id = r.join('/');
  if (m === 'GET' && !id) return res(200, { documents: Object.keys(DB[c] || {}).map(k => docRest(c, k)) });
  if (m === 'GET') return DB[c] && DB[c][id] ? res(200, docRest(c, id)) : res(404, { error: { message: 'not found' } });
  if (m === 'DELETE') { ESCRITAS.push({ m, c, id }); delete (DB[c] || {})[id]; return res(200, {}); }
  if (m === 'PATCH') {
    const body = JSON.parse(op.body), dados = {}; for (const k in body.fields) dados[k] = valRest(body.fields[k]);
    const mask = u.searchParams.getAll('updateMask.fieldPaths'), pre = u.searchParams.get('currentDocument.updateTime');
    if (pre && (!DB[c][id] || ut(c, id) !== pre)) return res(400, { error: { message: 'FAILED_PRECONDITION', status: 'FAILED_PRECONDITION' } });
    ESCRITAS.push({ m, c, id, dados, mask, pre });
    DB[c] = DB[c] || {}; DB[c][id] = mask.length ? { ...(DB[c][id] || {}), ...dados } : dados; delete UT[c + '/' + id];
    return res(200, docRest(c, id));
  }
  return res(500, { error: { message: 'rota ' + url } });
};

const S = process.env.BUNDLE ? (require(process.env.BUNDLE), globalThis.__agendaAlexa) : require(path.join(L, 'skill'));
function pedido(intent, slots = {}, attrs, extra = {}) {
  const env = { version: '1.0', session: { new: !attrs, attributes: attrs || {}, user: { accessToken: 'g' } },
    context: { System: { user: { accessToken: 'g', permissions: PERMISSAO ? { scopes: { 'alexa::alerts:reminders:skill:readwrite': { status: 'GRANTED' } } } : {} }, apiEndpoint: 'https://api.amazonalexa.com', apiAccessToken: 'api' } },
    request: intent === 'Launch' ? { type: 'LaunchRequest' } : intent && intent.type ? intent : { type: 'IntentRequest', intent: { name: intent, slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, { name: k, value: v }])) } } };
  return Object.assign(env, extra);
}
let falhas = 0, oks = 0;
const ok = (n, v, info) => { if (v) oks++; else { falhas++; console.log('  FALHA:', n, info !== undefined ? JSON.stringify(info).slice(0, 400) : ''); } };
const fala = r => ((r.response.outputSpeech || {}).ssml || '').replace(/<\/?speak>/g, '');
async function conversa(titulo, passos) {
  console.log('\n## ' + titulo);
  let attrs = null, r;
  for (const [it, sl, conf] of passos) {
    r = await S.responder(pedido(it, sl, attrs));
    console.log(`  > ${it}${sl && Object.keys(sl).length ? ' ' + JSON.stringify(sl) : ''}\n  < ${fala(r) || JSON.stringify(r.response.directives || r.response)}${r.response.shouldEndSession ? '  [encerra]' : ''}`);
    if (conf) conf(r);
    attrs = r.response.shouldEndSession ? null : r.sessionAttributes;
  }
  return r;
}

(async () => {
  reset();
  const dd = new Date(hoje), mesmoMes = D(-1).slice(0, 7) === C.iso(hoje).slice(0, 7);
  await conversa('0. Boas-vindas na primeira abertura do dia', [
    ['Launch', {}, r => {
      ok('saudação com o nome', /^(Bom dia|Boa tarde|Boa noite), Ana!/.test(fala(r)), fala(r));
      ok('refrão do salmo, sem o R.', /O salmo de hoje diz: Ó justos, alegrai-vos no Senhor, cantai para ele um canto novo!/.test(fala(r)), fala(r));
      ok('parabéns pelas presenças (só as dela, do mês)', mesmoMes ? /Parabéns! Você participou de 1 evento( nesta semana e 1 evento)? neste mês\./.test(fala(r)) : !/Parabéns/.test(fala(r)), fala(r));
      ok('termina perguntando', /O que você quer saber\?$/.test(fala(r)) && !r.response.shouldEndSession);
      const w = ESCRITAS.find(x => x.c === 'prefs'); ok('marca alexaBv só nesse campo', w && w.mask.join() === 'alexaBv' && w.dados.alexaBv === C.iso(hoje), w);
    }],
  ]);
  await conversa('0b. Segunda abertura do dia: curta', [['Launch', {}, r => ok('só saudação', /^(Bom dia|Boa tarde|Boa noite), Ana! O que você quer saber\?/.test(fala(r)) && !/salmo/.test(fala(r)), fala(r))]]);
  DB.prefs[ME] = {}; LITOK = false; DB.membros[ME].nasc = '1975-' + C.iso(hoje).slice(5);
  await conversa('0c. Sem o serviço de liturgia: oração de reserva; aniversário dela', [['Launch', {}, r => {
    ok('oração de reserva', /Uma oração para hoje: /.test(fala(r)), fala(r));
    ok('feliz aniversário', /Bom dia|Boa tarde|Boa noite/.test(fala(r)) && /Feliz aniversário! Hoje é o seu dia\./.test(fala(r)), fala(r));
  }]]);
  LITOK = true; delete DB.membros[ME].nasc;
  await conversa('0d. Salmo e presenças a qualquer hora', [
    ['SalmoIntent', {}, r => ok('salmo com referência', /^O salmo de hoje, Salmo 32, diz: Ó justos/.test(fala(r)), fala(r))],
  ]);
  await conversa('0e', [['PresencasIntent', {}, r => ok('presenças', mesmoMes ? /^Parabéns! Você participou/.test(fala(r)) : /ainda não há presença/.test(fala(r)), fala(r))]]);
  await conversa('1. Pergunta direta encerra; conversa continua', [
    ['AgendaIntent', { data: D(sab) }, r => { ok('pergunta direta encerra', r.response.shouldEndSession === true); ok('lê a reunião', /Reunião da Pastoral Familiar/.test(fala(r))); }],
  ]);
  await conversa('1b. Abrir a skill', [
    ['Launch', {}, r => ok('abre e pergunta', !r.response.shouldEndSession && /O que você quer saber/.test(fala(r)))],
    ['AgendaIntent', { data: D(sab) }, r => ok('depois da resposta pergunta se quer mais', /Quer saber mais alguma coisa\?$/.test(fala(r)) && !r.response.shouldEndSession)],
    ['AMAZON.NoIntent', {}, r => ok('não -> até logo', /Até logo/.test(fala(r)) && r.response.shouldEndSession)],
  ]);
  // muitos eventos no mês para testar "quer ouvir os outros?"
  for (let i = 0; i < 12; i++) DB.events['x' + i] = { title: 'Evento ' + (i + 1), date: D(1 + (i % 5)), start: '10:0' + (i % 10), ag: 'pf-paroquia' };
  const ym = C.iso(hoje).slice(0, 7);
  await conversa('1c. Páginas', [
    ['AgendaIntent', { data: `${ym.slice(0, 4)}-W${String(Math.ceil(((hoje - Date.UTC(+ym.slice(0, 4), 0, 4)) / C.DAY + ((new Date(Date.UTC(+ym.slice(0, 4), 0, 4)).getUTCDay() + 6) % 7)) / 7) + 1).padStart(2, '0')}` }, r => ok('oferece ouvir os outros', /Quer ouvir\?$/.test(fala(r)) && !r.response.shouldEndSession, fala(r))],
    ['AMAZON.YesIntent', {}, r => ok('continua a lista', /Evento|Reunião|Terço|Cantina|Formação/.test(fala(r)))],
  ]);
  for (let i = 0; i < 12; i++) delete DB.events['x' + i];

  await conversa('2. Busca pelo nome', [
    ['BuscaIntent', { nome: 'reunião' }, r => { ok('acha a próxima reunião e cita a outra', /Reunião da Pastoral Familiar: /.test(fala(r)) && /Também achei: Reunião do Decanato/.test(fala(r)), fala(r)); ok('oferece lembrete', /lembre uma hora antes/.test(fala(r))); }],
    ['AMAZON.YesIntent', {}, r => { ok('cria o lembrete', LEMBRETES.length === 1 && /Pronto, lembrete criado/.test(fala(r))); ok('lembrete 1 hora antes (18:30)', LEMBRETES[0] && LEMBRETES[0].trigger.scheduledTime === `${D(sab)}T18:30:00` && LEMBRETES[0].trigger.timeZoneId === 'America/Sao_Paulo', LEMBRETES[0]); }],
  ]);
  await conversa('2b. Tem X amanhã / cancelado / não achou', [
    ['BuscaIntent', { nome: 'confraternização', data: D(1) }, r => ok('cancelado com motivo', /ia ter Confraternização, mas foi cancelado. Motivo: chuva\./.test(fala(r)), fala(r))],
  ]);
  await conversa('2c', [['BuscaIntent', { nome: 'quermesse' }, r => ok('não achou', /Não achei quermesse/.test(fala(r)), fala(r))]]);
  await conversa('2d. "quando é o próximo evento" cai no próximo', [['BuscaIntent', { nome: 'evento' }, r => ok('próximo evento', /O próximo evento é/.test(fala(r)), fala(r))]]);

  await conversa('3. Avisos e ciente (9)', [
    ['AvisosIntent', {}, r => { ok('2 avisos novos (sem antigo, oração, meu e já lido)', /Você tem 2 avisos novos/.test(fala(r)) && !/antigo|Oração|Meu aviso|Já lido/.test(fala(r)), fala(r)); ok('link vira "link no aplicativo"', /link no aplicativo/.test(fala(r))); }],
    ['AMAZON.YesIntent', {}, r => { const w = ESCRITAS.find(x => x.c === 'cientes'); ok('grava ciente com id e campos certos', w && w.id === 'a1~ana@x.com' && w.dados.aviso === 'a1' && w.dados.uid === ME, w); ok('passa ao segundo', /Segundo aviso, de Decanato: Inscrições abertas/.test(fala(r)), fala(r)); }],
    ['AMAZON.NoIntent', {}, r => ok('não marca e termina', /Eram esses os avisos novos/.test(fala(r)) && ESCRITAS.filter(x => x.c === 'cientes').length === 1, fala(r))],
  ]);
  await conversa('3b. Aniversários', [['AniversarioIntent', {}, r => ok('aniversário e bodas, sem idade', /aniversário de Beatriz/.test(fala(r)) && /Carlos e Clara, 25 anos de casados, Bodas de Prata/.test(fala(r)) && !/56|anos de idade/.test(fala(r)), fala(r))]]);

  await conversa('3c. Próximo aniversário e "e o próximo?"', [
    ['Launch', {}],
    ['ProxAniversarioIntent', {}, r => ok('próximo aniversário', /^O próximo é amanhã: aniversário de Beatriz/.test(fala(r)), fala(r))],
    ['SeguinteIntent', {}, r => ok('e o próximo -> o seguinte aniversário', fala(r).startsWith(`O seguinte é ${A.diaTxt(hoje + 3 * C.DAY, hoje)}: Carlos e Clara`), fala(r))],
    ['SeguinteIntent', {}, r => ok('depois dá a volta no ano', /^O seguinte é amanhã|^O seguinte é .*Beatriz/.test(fala(r)), fala(r))],
  ]);
  await conversa('3d. Semana sem aniversário diz o próximo; "e o próximo?" continua aniversário', [
    ['Launch', {}],
    ['AniversarioIntent', { data: '2027-W03' }, r => ok('sem aniversário: diz o próximo', /não há aniversários na agenda\. O próximo é/.test(fala(r)), fala(r))],
    ['SeguinteIntent', {}, r => ok('continua aniversário (não evento)', /^O seguinte é/.test(fala(r)) && !/evento/.test(fala(r)), fala(r))],
    ['OutraDataIntent', { data: D(1) }, r => ok('"e amanhã?" continua aniversário', /aniversário de Beatriz/.test(fala(r)), fala(r))],
  ]);
  await conversa('3e. "e o próximo?" depois de um evento', [
    ['Launch', {}],
    ['ProximoIntent', {}],
    ['SeguinteIntent', {}, r => ok('evento seguinte', /^Depois vem /.test(fala(r)) && !/Terço das famílias, terça/.test(fala(r)), fala(r))],
    ['OutraDataIntent', { data: D(sab) }, r => ok('"e no sábado?" -> agenda', /Reunião da Pastoral Familiar/.test(fala(r)), fala(r))],
  ]);
  await conversa('3f. Busca "quando é o aniversário" -> próximo aniversário', [['BuscaIntent', { nome: 'aniversário' }, r => ok('busca de aniversário', /^O próximo é amanhã: aniversário de Beatriz/.test(fala(r)), fala(r))]]);
  await conversa('4. Liturgia', [['LiturgiaIntent', {}, r => ok('fala a liturgia e a cor', /^Hoje(?: é|, a Igreja celebra:|:) .*cor (branca|verde|roxa|vermelha|rosa)\./.test(fala(r)), fala(r))]]);
  for (const [d, re] of [['2026-12-25', /Natal do Senhor/], ['2026-12-26', /Santo Estêvão/], ['2027-02-10', /Cinzas, abertura/], ['2027-03-28', /Páscoa/], ['2027-07-14', /semana do Tempo Comum/], ['2027-07-11', /domingo do Tempo Comum/], ['2027-03-03', /semana da Quaresma/]]) {
    const t = C.parse(d), f = A.falaLiturgia(t, hoje); ok('liturgia ' + d, re.test(f), f); console.log('  ' + d + ': ' + f);
  }

  await conversa('4b. Santo do dia', [['SantoIntent', {}, r => ok('santo: começa pelo santo ou diz que não há', /^(Hoje, o santo do dia é|Hoje, a Igreja celebra: |Hoje não há santo do dia no calendário\. Na liturgia: )/.test(fala(r)), fala(r))]]);
  ok('santo de 26/12', /o santo do dia é Santo Estêvão/.test(A.falaSanto(C.parse('2026-12-26'), hoje)));
  ok('Natal responde a celebração', /a Igreja (?:celebra|celebrou): Natal do Senhor/.test(A.falaSanto(C.parse('2026-12-25'), hoje)));
  await conversa('5/8. Escala: vagos e assumir', [
    ['MeuTurnoIntent', {}, r => ok('ainda sem turno', /não está em nenhuma escala/.test(fala(r)))],
  ]);
  await conversa('5/8b', [
    ['TurnoVagoIntent', {}, r => ok('2 turnos vagos (limpeza está completa)', /Achei 2 turnos/.test(fala(r)) && /faltam 2 pessoas/.test(fala(r)) && /faltam 3 pessoas/.test(fala(r)) && !/Limpeza/.test(fala(r)), fala(r))],
    ['EscolhaIntent', { ordem: 'segundo' }, r => { const w = ESCRITAS.find(x => x.c === 'escalas'); ok('grava só os turnos, com conferência de hora', w && w.mask.join() === 'turnos' && !!w.pre, w); ok('entrou na cozinha', DB.escalas['e3-turnos'].turnos.find(t => t.id === 't2').p.some(p => p.uid === ME)); ok('outros turnos intactos', DB.escalas['e3-turnos'].turnos.length === 3 && DB.escalas['e3-turnos'].turnos[0].p.length === 0); ok('fala e oferece lembrete', /Pronto, você está na escala: Cantina da festa, .*18 às 20 horas, Cozinha/.test(fala(r)) && /lembre/.test(fala(r)), fala(r)); }],
  ]);
  await conversa('5c. Meu turno', [['MeuTurnoIntent', {}, r => ok('lê o turno', /Você está neste turno: Cantina da festa/.test(fala(r)), fala(r))]]);
  // alguém grava junto: a 1ª tentativa falha pela hora, a 2ª lê de novo e grava
  const n0 = ESCRITAS.length; UT['escalas/e3-turnos'] = 'outra-hora';
  let r0 = await S.responder(pedido('AMAZON.YesIntent', {}, { pend: { a: 'turno', op: [{ esc: 'e3-turnos', tid: 't1', ev: 'e3' }] } }));
  ok('gravação simultânea: lê de novo e grava', /Pronto, você está na escala/.test(fala(r0)) && ESCRITAS.length === n0 + 1, fala(r0));

  await conversa('7. Presença com escolha e confirmação', [
    ['VouIntent', { nome: 'reunião' }, r => ok('pergunta qual', /Achei mais de um/.test(fala(r)) && /Qual deles/.test(fala(r)), fala(r))],
    ['EscolhaIntent', { ordem: 'primeiro' }, r => ok('confirma', /Vou marcar que você vai: Reunião da Pastoral Familiar/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => { const w = ESCRITAS.filter(x => x.c === 'rsvp').pop(); ok('id igual ao das regras: ev~data~email', w && w.id === `e1~${D(sab)}~${ME}` && w.dados.resp === 'sim' && w.dados.uid === ME && w.dados.date === D(sab) && w.dados.nome === 'Ana', w); ok('pronto + lembrete', /Pronto, presença marcada/.test(fala(r)) && /lembre/.test(fala(r)), fala(r)); }],
    ['AMAZON.NoIntent', {}, r => ok('não quer lembrete', /Tudo bem/.test(fala(r)))],
  ]);
  DB.escalas['e3-turnos'].turnos.push({ id: 't4', d: D(sab + 1), h: '20:00', t: 'Bar', min: 2, p: [] });
  await conversa('7b. Vou na cantina: avisa da escala; dia inteiro lembra às 8h', [
    ['VouIntent', { nome: 'cantina' }, r => ok('confirma direto (um só)', /Vou marcar que você vai: Cantina da festa/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => { ok('avisa turno vago', /escala de trabalho/.test(fala(r)) && /tem turno vago/.test(fala(r)), fala(r)); ok('oferece às 8 horas', /às 8 horas/.test(fala(r)), fala(r)); }],
    ['AMAZON.YesIntent', {}, r => ok('lembrete às 8h', LEMBRETES.pop().trigger.scheduledTime === `${D(sab + 1)}T08:00:00`)],
  ]);
  await conversa('7c. "eu vou" depois do próximo evento; já marcado; não vou', [
    ['BuscaIntent', { nome: 'reunião da pastoral familiar' }],
    ['VouIntent', {}, r => ok('usa o evento de que se falou', /Vou marcar que você vai: Reunião da Pastoral Familiar/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => ok('já estava marcado', /já estava marcado/.test(fala(r)), fala(r))],
  ]);
  await conversa('7d. Não vou / cancelado / talvez', [
    ['NaoVouIntent', { nome: 'reunião do decanato' }, r => ok('confirma não vou', /Vou marcar que você não vai: Reunião do Decanato/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => { const w = ESCRITAS.filter(x => x.c === 'rsvp').pop(); ok('grava não', w.dados.resp === 'nao' && w.id === `e2~${D(sab + 7)}~${ME}`); ok('não oferece lembrete', !/lembre/.test(fala(r))); }],
  ]);
  await conversa('7e', [['VouIntent', { nome: 'confraternização' }, r => ok('cancelado não marca', /Não achei confraternização/.test(fala(r)), fala(r))]]);
  // evento de vários dias: grava no 1º dia e apaga respostas de outros dias
  DB.events.e7 = { title: 'Retiro de casais', date: D(sab + 1), fim: D(sab + 3), start: '08:00', ag: 'pf-paroquia' };
  DB.rsvp['velho'] = { ev: 'e7', date: D(sab + 2), uid: ME, resp: 'talvez' };
  await conversa('7f. Vários dias', [
    ['VouIntent', { nome: 'retiro', data: D(sab + 2) }, r => ok('acha o retiro no 2º dia', /Retiro de casais/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => { ok('grava no 1º dia', !!DB.rsvp[`e7~${D(sab + 1)}~${ME}`], Object.keys(DB.rsvp)); ok('apaga a resposta do outro dia', !DB.rsvp['velho']); }],
  ]);

  // 10. Permissão de lembretes ainda não dada
  PERMISSAO = false;
  await conversa('10. Pede permissão por voz', [
    ['ProximoIntent', {}, r => ok('oferece lembrete', /lembre/.test(fala(r)), fala(r))],
    ['AMAZON.YesIntent', {}, r => { const d = (r.response.directives || [])[0]; ok('manda o pedido de permissão', d && d.type === 'Connections.SendRequest' && d.name === 'AskFor' && d.payload.permissionScopes[0].permissionScope === 'alexa::alerts:reminders:skill:readwrite' && /"q"/.test(d.token), d); }],
  ]);
  PERMISSAO = true;
  let rr = await S.responder(pedido({ type: 'Connections.Response', name: 'AskFor', payload: { status: 'ACCEPTED' }, token: JSON.stringify({ q: `${D(4)}T19:00:00`, x: 'Agenda Pastoral: teste.' }) }, {}, null));
  ok('depois de permitir, cria o lembrete', /lembrete criado/.test(fala(rr)) && LEMBRETES.pop().trigger.scheduledTime === `${D(4)}T19:00:00`);
  rr = await S.responder(pedido({ type: 'Connections.Response', name: 'AskFor', payload: { status: 'NOT_ANSWERED' }, token: '{}' }, {}, null));
  ok('sem resposta: cartão no app', rr.response.card && rr.response.card.type === 'AskForPermissionsConsent');

  await conversa('Online', [['BuscaIntent', { nome: 'formação' }, r => ok('diz online', /Formação de agentes: .*online/.test(fala(r)), fala(r))]]);
  await conversa('Repita e ajuda', [
    ['Launch', {}], ['LiturgiaIntent', {}], ['AMAZON.RepeatIntent', {}, r => ok('repete', /cor/.test(fala(r)))],
    ['AMAZON.HelpIntent', {}, r => ok('ajuda fica aberta', !r.response.shouldEndSession)],
    ['AMAZON.FallbackIntent', {}, r => ok('não entendi mantém aberta', /Não entendi/.test(fala(r)) && !r.response.shouldEndSession)],
    ['AMAZON.StopIntent', {}, r => ok('para', /Até logo/.test(fala(r)))],
  ]);
  // sem vinculação
  const sv = await S.responder({ version: '1.0', session: { new: true, user: {} }, context: { System: { user: {} } }, request: { type: 'IntentRequest', intent: { name: 'AvisosIntent', slots: {} } } });
  ok('sem conta vinculada pede vinculação', sv.response.card && sv.response.card.type === 'LinkAccount');
  // pessoa sem cadastro
  delete DB.membros[ME];
  const sc = await S.responder(pedido('AvisosIntent'));
  ok('sem cadastro avisa', /ainda não está cadastrada/.test(fala(sc)));
  // tamanho da sessão
  console.log(`\n${oks} ok, ${falhas} falha(s)`);
  process.exit(falhas ? 1 : 0);
})();
