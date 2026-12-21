// Skill "Agenda Pastoral" — recebe o pedido da Alexa (JSON) e devolve a resposta (JSON).
// Não depende de nenhum SDK: roda igual no AWS Lambda (index.js) e na Supabase (supabase/alexa-agenda.ts).
//
// Conversa (v2, dez/2026):
// - "Alexa, abrir agenda pastoral" abre uma conversa: depois de cada resposta ela pergunta "quer saber mais alguma coisa?".
// - "Alexa, pergunte para a agenda pastoral ..." responde e encerra (assim uma rotina da Alexa não fica presa),
//   a não ser que precise de uma resposta (ouvir os outros, confirmar presença, lembrete).
// - O que está esperando "sim" ou "não" fica em sessionAttributes.pend.
'use strict';
const FB = require('./firebase');
const A = require('./agenda');
const C = require('./core');
const LB = require('./lembrete');

const AJUDA = 'Você pode perguntar: o que tem hoje, ou nesta semana; quando é a próxima reunião; tem aviso novo; quem faz aniversário esta semana; que santo é hoje; qual é o meu turno; ou tem turno vago. Também pode dizer: eu vou na reunião de sábado.';
const EXEMPLOS = 'Por exemplo: o que tem hoje, tem aviso novo, ou quando é a próxima reunião.';
const VINCULAR = 'Para eu ler a sua agenda, abra o aplicativo Alexa, vá em Skills, Agenda Pastoral, e toque em Vincular conta. Entre com a mesma conta Google que você usa na agenda.';
const MAIS = ' Quer saber mais alguma coisa?';
const ERRO_GRAVAR = 'Não consegui gravar agora. Tente de novo daqui a pouco, ou faça pelo aplicativo.';

// ---------- respostas
function resp(fala, o = {}) {
  const r = { shouldEndSession: !o.aberta };
  if (fala) r.outputSpeech = { type: 'SSML', ssml: '<speak>' + fala + '</speak>' };
  if (o.aberta) r.reprompt = { outputSpeech: { type: 'SSML', ssml: '<speak>' + (o.reprompt || 'Quer saber mais alguma coisa?') + '</speak>' } };
  if (o.vincular) r.card = { type: 'LinkAccount' };
  if (o.card) r.card = o.card;
  if (o.diretiva) { r.directives = [o.diretiva]; r.shouldEndSession = true; delete r.reprompt; }
  const out = { version: '1.0', response: r };
  if (o.aberta) out.sessionAttributes = o.attrs || {};
  return out;
}
const vazio = () => ({ version: '1.0', response: { shouldEndSession: true } });
const pedeVinculo = () => resp(VINCULAR, { vincular: true });

// Resposta final de um assunto: na conversa, pergunta se quer mais; senão encerra
function fim(ctx, fala) {
  if (ctx.conv) return resp(fala + MAIS, { aberta: true, attrs: { ...ctx.base, pend: { a: 'mais' }, ult: fala + MAIS } });
  return resp(fala);
}
// Pergunta que espera resposta (sim, não, qual)
function pergunta(ctx, fala, pend, reprompt) {
  return resp(fala, { aberta: true, attrs: { ...ctx.base, pend: pend || null, ult: fala }, reprompt: reprompt || fala });
}
// Lista com "quer ouvir os outros?"
function comPagina(ctx, r, oque) {
  if (r.resto && r.resto.length) return pergunta(ctx, r.fala, { a: 'pagina', resto: r.resto.slice(0, 60), oque }, `Quer ouvir os outros ${oque}s?`);
  return fim(ctx, r.fala);
}
// Oferece lembrete 1 hora antes (ou às 8h, se for o dia inteiro)
function comLembrete(ctx, fala, lb) {
  if (!lb) return fim(ctx, fala);
  const q = /T08:00:00$/.test(lb.quando) && /hoje tem/.test(lb.texto) ? ' Quer que eu te lembre no dia, às 8 horas?' : ' Quer que eu te lembre uma hora antes?';
  return pergunta(ctx, fala + q, { a: 'lembrete', q: lb.quando, x: lb.texto }, q.trim());
}

// ---------- pedido
function tokenDe(env) {
  const s = env && env.context && env.context.System;
  return (s && s.user && s.user.accessToken) || (env && env.session && env.session.user && env.session.user.accessToken) || '';
}
function slotObj(env, n) { const sl = env.request && env.request.intent && env.request.intent.slots; return sl && sl[n]; }
function slot(env, n) { const s = slotObj(env, n); return s && s.value ? s.value : ''; }
// valor do slot já resolvido para o "id" do tipo (ex.: ORDEM: "a segunda" -> "2")
function slotId(env, n) {
  const s = slotObj(env, n), R = s && s.resolutions && s.resolutions.resolutionsPerAuthority;
  if (R) for (const a of R) if (a.status && a.status.code === 'ER_SUCCESS_MATCH' && a.values && a.values[0]) return a.values[0].value.id;
  return s && s.value ? s.value : '';
}
function ordemDe(v) {
  const n = String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/^(1|um|uma|primeir)/.test(n.replace(/^(o|a) /, ''))) return 0;
  if (/^(2|dois|duas|segund)/.test(n.replace(/^(o|a) /, ''))) return 1;
  if (/^(3|tres|terceir)/.test(n.replace(/^(o|a) /, ''))) return 2;
  return -1;
}

// Carrega a agenda da pessoa; devolve {EV, now, D} ou {r: resposta pronta}
async function abrir(env, ctx) {
  if (ctx.dados) return ctx.dados;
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
  ctx.dados = { EV: A.preparar(D, ctx.now.dia), now: ctx.now, D };
  return ctx.dados;
}
const nomeDe = D => (D.ME && D.ME.nome) || D.s.nome || D.s.email;

// ---------- abertura: na primeira vez do dia, as boas-vindas como no app (salmo do dia e presenças); depois, só a saudação
const primeiroNome = D => String((D.ME && D.ME.nome) || D.s.nome || '').trim().split(/\s+/)[0] || '';
async function abertura(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const s = r.D.s, hoje = C.iso(ctx.now.dia), nome = primeiroNome(r.D);
  const repr = 'O que você quer saber? ' + EXEMPLOS;
  if (r.D.prefs && r.D.prefs.alexaBv === hoje)
    return pergunta(ctx, `${A.saudacao(ctx.now.hm)}${nome ? ', ' + A.ssml(nome) : ''}! O que você quer saber? ${EXEMPLOS}`, null, repr);
  const [lit, ATAS] = await Promise.all([FB.lerLiturgia(hoje).catch(() => null), FB.lerAtas(s, r.D.ME).catch(() => [])]);
  const fala = A.boasVindas({ now: ctx.now, nome, ME: r.D.ME, salmo: A.salmoDe(lit), reserva: A.oracaoReserva(ctx.now), cont: A.presencas(ATAS, s.email, ctx.now) });
  await FB.trocarCampos(s, 'prefs', s.email, { alexaBv: hoje }).catch(e => console.log('prefs', e.status));
  return pergunta(ctx, fala + ' O que você quer saber?', null, repr);
}
async function salmo(env, ctx) {
  const p = A.periodo(slot(env, 'data'), ctx.now.dia), t = p ? p.de : ctx.now.dia;
  const x = A.salmoDe(await FB.lerLiturgia(C.iso(t), 5000).catch(() => null));
  ctx.base.assunto = 'salmo';
  if (!x) return fim(ctx, 'Não consegui buscar o salmo agora. Tente de novo daqui a pouco.');
  const D = t === ctx.now.dia ? 'O salmo de hoje' : 'O salmo de ' + A.diaTxt(t, ctx.now.dia);
  return fim(ctx, `${D}${x.ref ? ', ' + x.ref + ',' : ''} diz: ${x.txt}${/[.!?…]$/.test(x.txt) ? '' : '.'}`);
}
async function minhasPresencas(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ATAS; try { ATAS = await FB.lerAtas(r.D.s, r.D.ME); } catch (e) { console.log('atas', e.status); return fim(ctx, 'Não consegui ler as presenças agora.'); }
  const c = A.presencas(ATAS, r.D.s.email, ctx.now);
  if (!c.mes) return fim(ctx, 'Neste mês ainda não há presença sua registrada. As presenças são marcadas pela coordenação, na ata de cada evento.');
  return fim(ctx, A.parabensTxt(c));
}

// ---------- assuntos
async function agenda(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'evento';
  const x = A.responder(r.EV, slot(env, 'data'), ctx.now);
  if (x.unico) ctx.base.ultimo = x.unico;
  return comPagina(ctx, x, 'evento');
}

async function proximoEv(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const p = A.proximo(r.EV, ctx.now);
  ctx.base.assunto = 'evento';
  if (!p) return fim(ctx, 'Não achei nenhum evento marcado daqui para a frente.');
  ctx.base.ultimo = { ev: p.e.id, t: p.t };
  return comLembrete(ctx, A.falaProximo(r.EV, ctx.now), A.lembreteEvento(p.e, p.t, ctx.now));
}

async function busca(env, ctx) {
  const nome = slot(env, 'nome'), data = slot(env, 'data');
  const assunto = A.assuntoDe(nome);
  if (!nome || assunto === 'agenda') return data ? agenda(env, ctx) : proximoEv(env, ctx);
  if (assunto === 'avisos') return avisos(env, ctx);
  if (assunto === 'aniversario') return data ? aniversarios(env, ctx) : proxAniversario(env, ctx, null);
  if (assunto === 'turno') return vagos(env, ctx);
  if (assunto === 'liturgia') return santo(env, ctx);
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'evento';
  const x = A.falaBusca(r.EV, nome, data, ctx.now);
  if (x.ultimo) ctx.base.ultimo = x.ultimo;
  if (x.ultimo && !data) {
    const e = r.EV.find(y => y.id === x.ultimo.ev);
    return comLembrete(ctx, x.fala, e ? A.lembreteEvento(e, x.ultimo.t, ctx.now) : null);
  }
  return fim(ctx, x.fala);
}

function liturgia(env, ctx) {
  ctx.base.assunto = 'liturgia';
  const p = A.periodo(slot(env, 'data'), ctx.now.dia);
  return fim(ctx, A.falaLiturgia(p ? p.de : ctx.now.dia, ctx.now.dia));
}
function santo(env, ctx) {
  ctx.base.assunto = 'santo';
  const p = A.periodo(slot(env, 'data'), ctx.now.dia);
  return fim(ctx, A.falaSanto(p ? p.de : ctx.now.dia, ctx.now.dia));
}

async function aniversarios(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let L;
  try { L = await FB.lerAniversarios(r.D.s); } catch (e) { console.log('aniversários', e.status); return fim(ctx, 'Não consegui ler os aniversários agora.'); }
  const x = A.falaAniversarios(L, slot(env, 'data'), ctx.now);
  ctx.base.assunto = 'aniversario'; ctx.base.anivT = x.ref == null ? null : x.ref;
  return comPagina(ctx, x, 'aniversário');
}
async function proxAniversario(env, ctx, depois) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let L;
  try { L = await FB.lerAniversarios(r.D.s); } catch (e) { console.log('aniversários', e.status); return fim(ctx, 'Não consegui ler os aniversários agora.'); }
  const x = A.falaProxAniv(L, ctx.now, depois);
  ctx.base.assunto = 'aniversario'; ctx.base.anivT = x.ref;
  return fim(ctx, x.fala);
}
// "E o próximo?" / "e depois?": continua o assunto da resposta anterior
async function seguinte(env, ctx) {
  const as = ctx.base.assunto;
  if (as === 'aniversario') return proxAniversario(env, ctx, ctx.base.anivT);
  if (as === 'evento' && ctx.base.ultimo) {
    const r = await abrir(env, ctx); if (r.r) return r.r;
    const p = A.seguinte(r.EV, ctx.now, ctx.base.ultimo);
    if (!p) return fim(ctx, 'Depois desse, não achei mais eventos na sua agenda.');
    ctx.base.ultimo = { ev: p.e.id, t: p.t };
    return comLembrete(ctx, `Depois vem ${A.ssml(p.e.title)}, ${A.quandoTxt(p.e, p.t, ctx.now.dia)}.`, A.lembreteEvento(p.e, p.t, ctx.now));
  }
  return proximoEv(env, ctx);
}
// "E amanhã?" / "e na próxima semana?": mesma pergunta anterior, outra data
function outraData(env, ctx) {
  const as = ctx.base.assunto;
  if (as === 'aniversario') return aniversarios(env, ctx);
  if (as === 'santo') return santo(env, ctx);
  if (as === 'salmo') return salmo(env, ctx);
  if (as === 'liturgia') return liturgia(env, ctx);
  return agenda(env, ctx);
}

// ---- avisos e "ciente"
async function avisos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  ctx.base.assunto = 'aviso';
  let AV, CI;
  try { [AV, CI] = await Promise.all([FB.lerAvisos(r.D.s, r.D.ME), FB.meusCientes(r.D.s).catch(() => [])]); }
  catch (e) { console.log('avisos', e.status); return fim(ctx, 'Não consegui ler os avisos agora.'); }
  const L = A.avisosNovos(AV, CI, r.D.s.email, ctx.now).slice(0, 6);
  if (!L.length) return fim(ctx, `Não há aviso novo nos últimos ${A.DIAS_AVISO} dias.`);
  const lista = L.map((a, i) => ({ id: a.id, x: A.falaAviso(a, i) }));
  const ab = L.length === 1 ? 'Você tem 1 aviso novo. ' : `Você tem ${L.length} avisos novos. `;
  return pergunta(ctx, ab + lista[0].x + ' Quer marcar que está ciente?', { a: 'aviso', L: lista, i: 0 }, 'Quer marcar que está ciente deste aviso?');
}
async function proximoAviso(env, ctx, pend, antes) {
  const i = pend.i + 1;
  if (i >= pend.L.length) return fim(ctx, (antes ? antes + ' ' : '') + 'Eram esses os avisos novos.');
  return pergunta(ctx, (antes ? antes + ' ' : '') + pend.L[i].x + ' Quer marcar que está ciente?', { ...pend, i }, 'Quer marcar que está ciente deste aviso?');
}
async function marcarCiente(env, ctx, pend) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const id = pend.L[pend.i].id, me = r.D.s.email;
  try { await FB.gravar(r.D.s, 'cientes', C.safeSeg(id + '~' + me), { aviso: id, uid: me, quando: new Date().toISOString(), nome: nomeDe(r.D) }); }
  catch (e) { console.log('ciente', e.status, e.message); return fim(ctx, ERRO_GRAVAR); }
  return proximoAviso(env, ctx, pend, 'Pronto, marquei.');
}

// ---- presença ("eu vou", "talvez", "não vou")
const RESP = { VouIntent: 'sim', TalvezIntent: 'talvez', NaoVouIntent: 'nao' };
function confirmaTxt(resp, e, t, hoje) {
  const q = `${A.ssml(e.title)}, ${A.quandoTxt(e, t, hoje)}`;
  return resp === 'sim' ? `Vou marcar que você vai: ${q}. Confirma?` : resp === 'talvez' ? `Vou marcar talvez para: ${q}. Confirma?` : `Vou marcar que você não vai: ${q}. Confirma?`;
}
async function presenca(env, ctx, resp) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const nome = slot(env, 'nome'), data = slot(env, 'data'), now = ctx.now;
  const p = data ? A.periodo(data, now.dia) : null;
  if (data && !p) return fim(ctx, 'Não entendi a data. Diga, por exemplo: eu vou na reunião de sábado.');
  let L = [];
  if (nome && A.assuntoDe(nome) !== 'agenda') L = A.buscar(r.EV, nome, now, p ? p.de : null, p ? p.ate : null);
  else if (p) L = A.ocorrencias(r.EV, p.de, p.ate).flatMap(o => o.L.map(e => ({ e, t: o.t })));
  else if (ctx.base.ultimo) { const e = r.EV.find(x => x.id === ctx.base.ultimo.ev); if (e) L = [{ e, t: ctx.base.ultimo.t }]; }
  else return pergunta(ctx, 'Em qual evento? Diga, por exemplo: eu vou na reunião de sábado.', null, 'Em qual evento?');
  L = L.filter(x => x.e && x.e.id && x.e.ag !== 'particular' && x.t >= now.dia && !C.evCanc(x.e, C.iso(x.t)));
  const ev = A.porEvento(L);
  if (!ev.length) return fim(ctx, nome ? `Não achei ${A.ssml(nome)} na sua agenda${p ? ' nessa data' : ' daqui para a frente'}.` : 'Não achei esse evento na sua agenda.');
  if (ev.length > 1) {
    const op = ev.slice(0, 3);
    const fala = 'Achei mais de um. ' + op.map((x, i) => `${A.ORD[i]}: ${A.ssml(x.e.title)}, ${A.diaTxt(x.t, now.dia)}.`).join(' ') + ' Qual deles? ' + A.opcoesTxt(op.length);
    return pergunta(ctx, fala, { a: 'escolha', resp, op: op.map(x => ({ ev: x.e.id, t: x.t })) }, 'Qual deles? Diga o primeiro ou o segundo.');
  }
  return confirmar(ctx, resp, ev[0].e, ev[0].t);
}
function confirmar(ctx, resp, e, t) {
  ctx.base.ultimo = { ev: e.id, t };
  return pergunta(ctx, confirmaTxt(resp, e, t, ctx.now.dia), { a: 'presenca', ev: e.id, t, resp }, 'Confirma? Diga sim ou não.');
}
async function gravarPresenca(env, ctx, pend) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const e = r.EV.find(x => x.id === pend.ev);
  if (!e) return fim(ctx, 'Não achei mais esse evento na sua agenda.');
  if (C.evCanc(e, C.iso(pend.t))) return fim(ctx, 'Esse evento foi cancelado. Não marquei nada.');
  const s = r.D.s, me = s.email, { a, z } = C.rsDia(e.id, C.iso(pend.t)), id = C.safeSeg(C.rsKey(e.id, a) + '~' + me);
  const meus = (await FB.minhasRespostas(s).catch(() => [])).filter(x => x.ev === e.id && x.date >= a && x.date <= z);
  const atual = meus.find(x => x.date === a) || meus[0];
  let fala;
  if (atual && atual.resp === pend.resp) fala = 'Isso já estava marcado.';
  else {
    try {
      await FB.gravar(s, 'rsvp', id, { ev: e.id, date: a, uid: me, resp: pend.resp, nome: nomeDe(r.D) });
      for (const x of meus) if (x.id !== id && x.date > a) await FB.apagar(s, 'rsvp', x.id).catch(() => {});
    } catch (er) {
      console.log('presença', er.status, er.message);
      return fim(ctx, er.status === 403 ? 'A agenda não deixou gravar essa resposta. Confira pelo aplicativo.' : ERRO_GRAVAR);
    }
    fala = pend.resp === 'sim' ? 'Pronto, presença marcada.' : pend.resp === 'talvez' ? 'Pronto, marquei talvez.' : 'Pronto, marquei que você não vai.';
  }
  if (pend.resp !== 'sim') return fim(ctx, fala);
  // como no app: evento com escala de trabalho -> avisa das vagas
  try {
    const V = A.turnosVagos(await FB.lerEscalas(s, r.D.ME), r.EV, me, ctx.now).filter(x => x.e.id === e.id);
    if (V.length) fala += ` Este evento tem escala de trabalho, e ${V.length === 1 ? 'um turno precisa' : V.length + ' turnos precisam'} de gente. Para ouvir, diga: tem turno vago.`;
  } catch (er) { /* sem escala: segue */ }
  return comLembrete(ctx, fala, A.lembreteEvento(e, pend.t, ctx.now));
}

// ---- escala
async function lerEsc(r) { return FB.lerEscalas(r.D.s, r.D.ME); }
async function meusTurnos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ESC; try { ESC = await lerEsc(r); } catch (e) { console.log('escalas', e.status); return fim(ctx, 'Não consegui ler as escalas agora.'); }
  return comPagina(ctx, A.falaMeusTurnos(ESC, r.EV, r.D.s.email, ctx.now), 'turno');
}
async function vagos(env, ctx) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  let ESC; try { ESC = await lerEsc(r); } catch (e) { console.log('escalas', e.status); return fim(ctx, 'Não consegui ler as escalas agora.'); }
  const V = A.turnosVagos(ESC, r.EV, r.D.s.email, ctx.now);
  if (!V.length) return fim(ctx, `Não há turno precisando de gente nos próximos ${A.DIAS_VAGO} dias.`);
  const op = V.slice(0, 3), hoje = ctx.now.dia;
  const ab = V.length === 1 ? 'Achei 1 turno precisando de gente. ' : `Achei ${V.length} turnos precisando de gente${V.length > 3 ? '; vou dizer os 3 primeiros' : ''}. `;
  const corpo = op.length === 1 ? `${A.turnoTxt(op[0], hoje)}: ${A.faltam(op[0])}. Quer assumir?`
    : op.map((x, i) => `${A.ORD[i]}: ${A.turnoTxt(x, hoje)}, ${A.faltam(x)}.`).join(' ') + ' Quer assumir algum? ' + A.opcoesTxt(op.length);
  return pergunta(ctx, ab + corpo, { a: 'turno', op: op.map(x => ({ esc: x.esc, tid: x.u.id, ev: x.e.id })) }, op.length === 1 ? 'Quer assumir esse turno?' : 'Qual turno você quer assumir?');
}
async function assumir(env, ctx, o) {
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const s = r.D.s, me = s.email;
  let u = null, titulo = '';
  for (let k = 0; k < 2; k++) {
    const d = await FB.lerDoc(s, 'escalas/' + encodeURIComponent(o.esc)).catch(() => null);
    if (!d || !Array.isArray(d.turnos)) return fim(ctx, 'Não achei mais essa escala.');
    const T = d.turnos.map(x => ({ ...x, p: [...(x.p || [])] }));
    u = T.find(x => x.id === o.tid);
    if (!u) return fim(ctx, 'Esse turno não existe mais.');
    if (u.p.some(p => p.uid === me)) return fim(ctx, 'Você já estava nesse turno.');
    u.p.push({ uid: me, nome: nomeDe(r.D) });
    titulo = d.titulo || '';
    try { await FB.trocarCampos(s, 'escalas', o.esc, { turnos: T }, d._ut); break; }
    catch (e) {
      if (k === 0 && (e.status === 409 || e.status === 400 || /precondition/i.test(e.message))) continue; // alguém gravou junto: lê de novo
      console.log('turno', e.status, e.message);
      return fim(ctx, e.status === 403 ? 'A agenda não deixou gravar. Confira pelo aplicativo.' : ERRO_GRAVAR);
    }
  }
  const e = r.EV.find(x => x.id === o.ev) || { title: titulo };
  const x = { e, u };
  const lb = A.lembreteDe(A.ssml(e.title) + (u.t ? ', ' + A.ssml(u.t) : ''), u.d, u.h, !u.h, ctx.now, '');
  return comLembrete(ctx, `Pronto, você está na escala: ${A.turnoTxt(x, ctx.now.dia)}.`, lb);
}

// ---- lembrete
async function fazerLembrete(env, ctx, pend) {
  // tenta criar; se a Amazon recusar por falta de permissão, pede a permissão por voz
  const r = await LB.criar(env, pend.q, pend.x);
  if (r === 'ok') return fim(ctx, 'Pronto, lembrete criado.');
  if (r === 'permissao') return resp('', { diretiva: LB.pedirPermissao({ q: pend.q, x: pend.x }) });
  return fim(ctx, 'Não consegui criar o lembrete agora.');
}
async function respostaPermissao(env) {
  const q = env.request || {}, st = q.payload && q.payload.status;
  let p = null; try { p = JSON.parse(q.token || ''); } catch { p = null; }
  if (st === 'ACCEPTED' && p && p.q) {
    const r = await LB.criar(env, p.q, p.x);
    return resp(r === 'ok' ? 'Obrigado. Pronto, lembrete criado.' : 'Não consegui criar o lembrete agora.');
  }
  if (st === 'DENIED') return resp('Tudo bem, sem lembrete.');
  return resp('Para eu criar lembretes, dê a permissão no aplicativo Alexa. Mandei um aviso para lá.', { card: { type: 'AskForPermissionsConsent', permissions: [LB.ESCOPO] } });
}

// ---------- sim, não, qual
async function sim(env, ctx) {
  const p = ctx.pend;
  if (!p || p.a === 'mais') return pergunta(ctx, 'Pode perguntar.', null, 'O que você quer saber? ' + EXEMPLOS);
  if (p.a === 'pagina') return comPagina(ctx, A.continuar(p.resto, p.oque), p.oque);
  if (p.a === 'presenca') return gravarPresenca(env, ctx, p);
  if (p.a === 'aviso') return marcarCiente(env, ctx, p);
  if (p.a === 'lembrete') return fazerLembrete(env, ctx, p);
  if (p.a === 'turno') return p.op.length === 1 ? assumir(env, ctx, p.op[0]) : pergunta(ctx, 'Qual deles? ' + A.opcoesTxt(p.op.length), p, 'Qual turno?');
  if (p.a === 'escolha') return pergunta(ctx, 'Qual deles? ' + A.opcoesTxt(p.op.length), p, 'Qual deles?');
  return pergunta(ctx, 'Pode perguntar.', null, 'O que você quer saber?');
}
async function nao(env, ctx) {
  const p = ctx.pend;
  if (p && p.a === 'aviso') return proximoAviso(env, ctx, p, 'Tudo bem.');
  if (!p || p.a === 'mais') return resp('Até logo!');
  return fim(ctx, p.a === 'presenca' ? 'Tudo bem, não marquei nada.' : 'Tudo bem.');
}
async function escolha(env, ctx) {
  const p = ctx.pend, i = ordemDe(slotId(env, 'ordem'));
  if (!p || (p.a !== 'escolha' && p.a !== 'turno')) return fim(ctx, 'Não entendi. ' + EXEMPLOS);
  if (i < 0 || i >= p.op.length) return pergunta(ctx, 'Não entendi qual. ' + A.opcoesTxt(p.op.length), p, 'Qual deles?');
  if (p.a === 'turno') return assumir(env, ctx, p.op[i]);
  const r = await abrir(env, ctx); if (r.r) return r.r;
  const e = r.EV.find(x => x.id === p.op[i].ev);
  if (!e) return fim(ctx, 'Não achei mais esse evento.');
  return confirmar(ctx, p.resp, e, p.op[i].t);
}

// ---------- entrada
async function responder(env) {
  try {
    const q = env.request || {}, tipo = q.type, nome = q.intent && q.intent.name;
    const at = (env.session && env.session.attributes) || {};
    const ctx = { conv: !!at.conv, base: { conv: !!at.conv, ultimo: at.ultimo || null, assunto: at.assunto || '', anivT: at.anivT == null ? null : at.anivT }, pend: at.pend || null, now: A.agora(), ult: at.ult || '' };
    if (tipo === 'LaunchRequest') {
      if (!tokenDe(env)) return pedeVinculo();
      ctx.conv = true; ctx.base.conv = true;
      return abertura(env, ctx);
    }
    if (tipo === 'Connections.Response') return respostaPermissao(env);
    if (tipo === 'SessionEndedRequest' || tipo !== 'IntentRequest') return vazio();
    switch (nome) {
      case 'AgendaIntent': return agenda(env, ctx);
      case 'ProximoIntent': return proximoEv(env, ctx);
      case 'BuscaIntent': return busca(env, ctx);
      case 'AvisosIntent': return avisos(env, ctx);
      case 'CienteIntent':
        if (ctx.pend && ctx.pend.a === 'aviso') return marcarCiente(env, ctx, ctx.pend);
        return fim(ctx, 'Para marcar um aviso, primeiro pergunte: tem aviso novo?');
      case 'AniversarioIntent': return aniversarios(env, ctx);
      case 'ProxAniversarioIntent': return proxAniversario(env, ctx, null);
      case 'SeguinteIntent': return seguinte(env, ctx);
      case 'OutraDataIntent': return outraData(env, ctx);
      case 'LiturgiaIntent': return liturgia(env, ctx);
      case 'SantoIntent': return santo(env, ctx);
      case 'SalmoIntent': return salmo(env, ctx);
      case 'PresencasIntent': return minhasPresencas(env, ctx);
      case 'MeuTurnoIntent': return meusTurnos(env, ctx);
      case 'TurnoVagoIntent': return vagos(env, ctx);
      case 'VouIntent': case 'TalvezIntent': case 'NaoVouIntent': return presenca(env, ctx, RESP[nome]);
      case 'LembreteIntent': {
        const u = ctx.base.ultimo;
        if (ctx.pend && ctx.pend.a === 'lembrete') return fazerLembrete(env, ctx, ctx.pend);
        if (!u) return fim(ctx, 'Primeiro me pergunte por um evento, por exemplo: qual é o próximo evento. Depois eu ofereço o lembrete.');
        const r = await abrir(env, ctx); if (r.r) return r.r;
        const e = r.EV.find(x => x.id === u.ev), lb = e && A.lembreteEvento(e, u.t, ctx.now);
        if (!lb) return fim(ctx, 'Esse evento já está perto demais ou já passou; não dá para criar o lembrete.');
        return fazerLembrete(env, ctx, { q: lb.quando, x: lb.texto });
      }
      case 'EscolhaIntent': return escolha(env, ctx);
      case 'AMAZON.YesIntent': return sim(env, ctx);
      case 'AMAZON.NoIntent': return nao(env, ctx);
      case 'AMAZON.RepeatIntent':
        if (!ctx.ult) return fim(ctx, 'Não tenho nada para repetir.');
        return resp(ctx.ult, { aberta: true, attrs: { ...ctx.base, pend: ctx.pend, ult: ctx.ult }, reprompt: ctx.ult });
      case 'AMAZON.HelpIntent': return pergunta(ctx, AJUDA, null, 'O que você quer saber?');
      case 'AMAZON.CancelIntent': case 'AMAZON.StopIntent': case 'AMAZON.NavigateHomeIntent': return resp('Até logo!');
      default:
        if (ctx.conv || ctx.pend) return pergunta(ctx, 'Não entendi. ' + EXEMPLOS, ctx.pend, 'O que você quer saber?');
        return resp('Isso eu ainda não sei fazer. ' + AJUDA);
    }
  } catch (e) {
    console.log('erro', e && e.stack || e);
    return resp('Desculpe, algo deu errado. Tente de novo.');
  }
}

module.exports = { responder };
