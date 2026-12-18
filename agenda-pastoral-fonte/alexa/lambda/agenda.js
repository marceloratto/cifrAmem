// Monta as respostas faladas a partir dos eventos que a pessoa pode ver (mesmas regras do app).
'use strict';
const C = require('./core');

const SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const FUSO = 'America/Sao_Paulo';
const MAXFALA = 8;

// "agora" no horário de Brasília: dia (como o app conta: meia-noite UTC do dia) e hora "HH:MM"
function agora(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(d).map(x => [x.type, x.value]));
  return { dia: C.parse(`${p.year}-${p.month}-${p.day}`), hm: `${p.hour}:${p.minute}` };
}

// Coloca no core o estado da pessoa e devolve a lista de eventos que ela vê
function preparar(D, hoje) {
  C.usar({ ME: D.ME, email: D.s.email, AGD: D.AGD, EV: [], ACOMP: D.ACOMP, TODAY: hoje });
  const EV = [...D.EVS.filter(C.evVisOk), ...(D.meus || [])];
  C.usar({ ME: D.ME, email: D.s.email, AGD: D.AGD, EV, ACOMP: D.ACOMP, TODAY: hoje });
  const vis = new Set(C.AGS().map(a => a.id)), so = C.admSo();
  return EV.filter(e => e && e.date && vis.has(e.ag) && !(so && C.admOculta(e)));
}

// Ocorrências entre dois dias (inclusive), na ordem do app
function ocorrencias(EV, de, ate) {
  const out = {};
  for (const e of EV) C.occE(e, de, ate, t => { (out[t] = out[t] || []).push(e); });
  for (const k in out) out[k].sort(C.byTime);
  return Object.keys(out).map(Number).sort((a, b) => a - b).map(t => ({ t, L: out[t] }));
}

// ---- texto falado
function ssml(s) { return String(s || '').replace(/&/g, ' e ').replace(/</g, ' ').replace(/>/g, ' ').replace(/\s+/g, ' ').trim(); }
function diaTxt(t, hoje, curto) {
  if (t === hoje) return 'hoje';
  if (t === hoje + C.DAY) return 'amanhã';
  const d = new Date(t), s = SEM[d.getUTCDay()];
  return curto && t > hoje && t < hoje + 7 * C.DAY ? s : `${s}, ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}`;
}
function horaTxt(hm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hm || '');
  if (!m) return '';
  const h = +m[1], mi = m[2];
  if (mi === '00') return h === 1 ? 'à uma hora' : h === 0 ? 'à meia-noite' : h === 12 ? 'ao meio-dia' : `às ${h} horas`;
  return h === 1 ? `à 1:${mi}` : `às ${h}:${mi}`;
}
function ondeTxt(e) {
  if (e.onde === 'on') return 'online';
  const l = e.local || e.sede || '';
  return l ? (e.onde === 'mix' ? `em ${l} e online` : `em ${l}`) : (e.onde === 'mix' ? 'presencial e online' : '');
}
function itemTxt(e, t) {
  const canc = C.evCanc(e, C.iso(t));
  if (canc) return `${ssml(e.title)}, que foi cancelado`;
  const h = C.hDia(e, t), n = C.evSpan(e), k = n ? Math.round((t - C.occStart(e, t)) / C.DAY) : 0;
  const quando = e.all ? 'o dia todo' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : (h.e ? 'até ' + h.e : '');
  const parte = n ? (k === 0 ? 'começa ' : k === n ? 'último dia de ' : 'continua ') : '';
  const onde = ondeTxt(e);
  return [quando, parte + ssml(e.title), onde ? ssml(onde) : ''].filter(Boolean).join(', ');
}
function lista(itens) {
  if (itens.length < 2) return itens[0] || '';
  return itens.slice(0, -1).join('; ') + '; e ' + itens[itens.length - 1];
}
function plural(n, um, varios) { return n === 1 ? `1 ${um}` : `${n} ${varios}`; }

// Um dia
function falaDia(EV, t, hoje) {
  const [o] = ocorrencias(EV, t, t);
  const d = diaTxt(t, hoje), D = d[0].toUpperCase() + d.slice(1);
  if (!o) return `${D} não há nada na sua agenda.`;
  const L = o.L.slice(0, MAXFALA).map(e => itemTxt(e, t)), resto = o.L.length - L.length;
  return `${D} ${t < hoje ? 'teve' : 'tem'} ${plural(o.L.length, 'evento', 'eventos')}: ${lista(L)}.${resto ? ` E mais ${plural(resto, 'evento', 'eventos')}; veja no aplicativo.` : ''}`;
}

// Vários dias (semana, fim de semana, mês)
function falaPeriodo(EV, de, ate, hoje, nome) {
  const O = ocorrencias(EV, de, ate);
  const tot = O.reduce((n, o) => n + o.L.length, 0);
  if (!tot) return `${nome[0].toUpperCase() + nome.slice(1)} não há nada na sua agenda.`;
  let n = 0;
  const partes = [];
  for (const o of O) {
    if (n >= MAXFALA) break;
    const L = o.L.slice(0, MAXFALA - n);
    n += L.length;
    partes.push(`${diaTxt(o.t, hoje, true)}: ${lista(L.map(e => itemTxt(e, o.t)))}`);
  }
  const resto = tot - n;
  return `${nome[0].toUpperCase() + nome.slice(1)}, ${plural(tot, 'evento', 'eventos')}. ${partes.join('. ')}.${resto ? ` E mais ${plural(resto, 'evento', 'eventos')}; veja no aplicativo.` : ''}`;
}

// Próximo evento a partir de agora
function falaProximo(EV, now) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY);
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    const h = C.hDia(e, o.t), onde = ondeTxt(e);
    const quando = [diaTxt(o.t, now.dia), e.all ? '' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : ''].filter(Boolean).join(', ');
    return `O próximo evento é ${ssml(e.title)}, ${quando}${onde ? ', ' + ssml(onde) : ''}.`;
  }
  return 'Não achei nenhum evento marcado daqui para a frente.';
}

// Valor do slot AMAZON.DATE -> período
function periodo(v, hoje) {
  const y0 = new Date(hoje).getUTCFullYear();
  if (!v || v === 'PRESENT_REF') return { de: hoje, ate: hoje, dia: true };
  let m;
  if ((m = /^(\d{4}|XXXX)-(\d{2})-(\d{2})$/.exec(v))) {
    let t = Date.UTC(m[1] === 'XXXX' ? y0 : +m[1], +m[2] - 1, +m[3]);
    if (m[1] === 'XXXX' && t < hoje - 30 * C.DAY) t = Date.UTC(y0 + 1, +m[2] - 1, +m[3]);
    return { de: t, ate: t, dia: true };
  }
  if ((m = /^(\d{4})-W(\d{1,2})(-WE)?$/.exec(v))) {
    const y = +m[1], w = +m[2], jan4 = Date.UTC(y, 0, 4), seg = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * C.DAY + (w - 1) * 7 * C.DAY;
    if (m[3]) return { de: seg + 5 * C.DAY, ate: seg + 6 * C.DAY, nome: 'no fim de semana' };
    const de = Math.max(seg, hoje <= seg + 6 * C.DAY && hoje >= seg ? hoje : seg);
    return { de, ate: seg + 6 * C.DAY, nome: hoje >= seg && hoje <= seg + 6 * C.DAY ? 'nesta semana' : 'na semana de ' + diaTxt(seg, hoje) };
  }
  if ((m = /^(\d{4})-(\d{2})$/.exec(v))) {
    const de = Date.UTC(+m[1], +m[2] - 1, 1), ate = Date.UTC(+m[1], +m[2], 0);
    const atual = hoje >= de && hoje <= ate;
    return { de: atual ? hoje : de, ate, nome: (atual ? 'neste mês' : 'em ' + MES[+m[2] - 1]) };
  }
  return null;
}

function responder(EV, slotData, now) {
  const p = periodo(slotData, now.dia);
  if (!p) return 'Não entendi a data. Pode perguntar, por exemplo: o que tem amanhã, ou o que tem nesta semana.';
  if (p.dia) return falaDia(EV, p.de, now.dia);
  return falaPeriodo(EV, p.de, p.ate, now.dia, p.nome);
}

module.exports = { agora, preparar, ocorrencias, falaDia, falaPeriodo, falaProximo, periodo, responder, ssml, horaTxt };
