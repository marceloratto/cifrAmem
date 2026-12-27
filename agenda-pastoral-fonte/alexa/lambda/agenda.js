// Monta as respostas faladas a partir dos eventos que a pessoa pode ver (mesmas regras do app).
'use strict';
const C = require('./core');

const SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const FUSO = 'America/Sao_Paulo';
const MAXFALA = 8;          // quantos itens ela lê de uma vez; o resto vai para "quer ouvir os outros?"
const DIAS_AVISO = 7;       // "aviso novo" = publicado nos últimos 7 dias e ainda não marcado como lido
const DIAS_VAGO = 30;       // "tem turno vago?" procura nos próximos 30 dias
const MIN_LEMBRETE = 60;    // lembrete 1 hora antes (dia inteiro: às 8h do dia)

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
const maiusc = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function diaTxt(t, hoje, curto) {
  if (t === hoje) return 'hoje';
  if (t === hoje + C.DAY) return 'amanhã';
  if (t === hoje - C.DAY) return 'ontem';
  const d = new Date(t), s = SEM[d.getUTCDay()];
  if (curto && t > hoje && t < hoje + 7 * C.DAY) return s;
  const ano = t > hoje + 300 * C.DAY || t < hoje - 60 * C.DAY ? ` de ${d.getUTCFullYear()}` : '';
  return `${s}, ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}${ano}`;
}
function horaTxt(hm) {
  const m = /^(\d{1,2}):(\d{2})/.exec(hm || '');
  if (!m) return '';
  const h = +m[1], mi = m[2];
  if (mi === '00') return h === 1 ? 'à uma hora' : h === 0 ? 'à meia-noite' : h === 12 ? 'ao meio-dia' : `às ${h} horas`;
  return h === 1 ? `à 1:${mi}` : `às ${h}:${mi}`;
}
function faixaTxt(h, hf) {
  const a = horaTxt(h);
  if (!a) return '';
  const m = /^(\d{1,2}):(\d{2})/.exec(hf || '');
  if (!m) return a;
  const b = m[2] === '00' ? `${+m[1]} horas` : `${+m[1]}:${m[2]}`;
  return a.replace(/^às /, 'das ').replace(/^à /, 'da ').replace(/^ao /, 'do ').replace(/ horas$/, '') + ' às ' + b;
}
function ondeTxt(e) {
  if (e.fam) return 'em família, cada um em sua casa';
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
// Um evento numa data, para frases como "Reunião: sábado, 9 de janeiro, às 19:30, no Salão."
function quandoTxt(e, t, hoje) {
  const h = C.hDia(e, t), onde = ondeTxt(e);
  return [diaTxt(t, hoje), e.all ? 'o dia todo' : h.s ? horaTxt(h.s) + (C.temHc(e) ? ', horário a confirmar' : '') : '', onde ? ssml(onde) : ''].filter(Boolean).join(', ');
}
function lista(itens) {
  if (itens.length < 2) return itens[0] || '';
  return itens.slice(0, -1).join('; ') + '; e ' + itens[itens.length - 1];
}
function plural(n, um, varios) { return n === 1 ? `1 ${um}` : `${n} ${varios}`; }
const ORD = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo'];

// ---- Páginas: lê até MAXFALA itens e guarda o resto para "quer ouvir os outros?"
// itens: [{d: texto do dia ou '', x: texto}]; itens do mesmo dia seguidos ficam juntos
function pagina(itens) {
  const ag = itens.slice(0, MAXFALA), resto = itens.slice(MAXFALA), partes = [];
  for (const it of ag) {
    const ult = partes[partes.length - 1];
    if (ult && ult.d === it.d) ult.L.push(it.x); else partes.push({ d: it.d, L: [it.x] });
  }
  const fala = partes.map(p => (p.d ? maiusc(p.d) + ': ' : '') + lista(p.L)).join('. ') + '.';
  return { fala, resto };
}
function maisTxt(resto, oque) {
  return resto.length ? ` Ainda tem mais ${plural(resto.length, oque, oque + 's')}. Quer ouvir?` : '';
}

// Um dia
function falaDia(EV, t, hoje) {
  const [o] = ocorrencias(EV, t, t);
  const D = maiusc(diaTxt(t, hoje));
  if (!o) return { fala: `${D} não há nada na sua agenda.`, resto: [] };
  const p = pagina(o.L.map(e => ({ d: '', x: itemTxt(e, t) })));
  const u = o.L.length === 1 && o.L[0].id && !C.evCanc(o.L[0], C.iso(t)) ? { ev: o.L[0].id, t } : null;
  return { fala: `${D} ${t < hoje ? 'teve' : 'tem'} ${plural(o.L.length, 'evento', 'eventos')}: ${p.fala}${maisTxt(p.resto, 'evento')}`, resto: p.resto, unico: u };
}

// Vários dias (semana, fim de semana, mês)
function falaPeriodo(EV, de, ate, hoje, nome) {
  const O = ocorrencias(EV, de, ate);
  const itens = [];
  for (const o of O) for (const e of o.L) itens.push({ d: diaTxt(o.t, hoje, true), x: itemTxt(e, o.t) });
  if (!itens.length) return { fala: `${maiusc(nome)} não há nada na sua agenda.`, resto: [] };
  const p = pagina(itens);
  return { fala: `${maiusc(nome)}, ${plural(itens.length, 'evento', 'eventos')}. ${maiusc(p.fala)}${maisTxt(p.resto, 'evento')}`, resto: p.resto };
}

// Continuação: "quer ouvir os outros?" -> sim
function continuar(resto, oque) {
  const p = pagina(resto);
  return { fala: maiusc(p.fala) + (p.resto.length ? maisTxt(p.resto, oque) : ' Eram esses.'), resto: p.resto };
}

// Próximo evento a partir de agora; devolve também o evento (para lembrete ou presença)
function proximo(EV, now) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY);
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    return { e, t: o.t };
  }
  return null;
}
// O evento seguinte a um já dito ({ev, t}), para "e o próximo?"
function seguinte(EV, now, ult) {
  const O = ocorrencias(EV, now.dia, now.dia + 366 * C.DAY), L = [];
  for (const o of O) for (const e of o.L) {
    if (C.evCanc(e, C.iso(o.t))) continue;
    if (o.t === now.dia && !e.all) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    L.push({ e, t: o.t });
  }
  if (!ult) return L[0] || null;
  const i = L.findIndex(x => x.e.id === ult.ev && x.t === ult.t);
  return i >= 0 ? L[i + 1] || null : L.find(x => x.t > ult.t) || null;
}
function falaProximo(EV, now) {
  const p = proximo(EV, now);
  return p ? `O próximo evento é ${ssml(p.e.title)}, ${quandoTxt(p.e, p.t, now.dia)}.` : 'Não achei nenhum evento marcado daqui para a frente.';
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
    const atual = hoje >= seg && hoje <= seg + 6 * C.DAY;
    // no domingo, "esta semana" quer dizer os próximos dias
    if (atual && hoje === seg + 6 * C.DAY) return { de: hoje, ate: hoje + 7 * C.DAY, nome: 'nos próximos dias' };
    if (atual) return { de: hoje, ate: seg + 6 * C.DAY, nome: 'nesta semana' };
    const d = new Date(seg);
    return { de: seg, ate: seg + 6 * C.DAY, nome: seg > hoje && seg - hoje <= 7 * C.DAY ? 'na próxima semana' : `na semana de ${d.getUTCDate() === 1 ? 'primeiro' : d.getUTCDate()} de ${MES[d.getUTCMonth()]}` };
  }
  if ((m = /^(\d{4})-(\d{2})$/.exec(v))) {
    const de = Date.UTC(+m[1], +m[2] - 1, 1), ate = Date.UTC(+m[1], +m[2], 0);
    const atual = hoje >= de && hoje <= ate;
    return { de: atual ? hoje : de, ate, nome: (atual ? 'neste mês' : 'em ' + MES[+m[2] - 1]) };
  }
  return null;
}
const NAO_ENTENDI_DATA = 'Não entendi a data. Pode perguntar, por exemplo: o que tem amanhã, ou o que tem nesta semana.';

// O que tem num dia ou período -> {fala, resto}
function responder(EV, slotData, now) {
  const p = periodo(slotData, now.dia);
  if (!p) return { fala: NAO_ENTENDI_DATA, resto: [] };
  if (p.dia) return falaDia(EV, p.de, now.dia);
  return falaPeriodo(EV, p.de, p.ate, now.dia, p.nome);
}

// ---- Busca pelo nome ("quando é a próxima reunião?", "tem reunião amanhã?", "eu vou na reunião de sábado")
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
const VAZIAS = new Set('a o as os da do das dos de na no nas nos em para pra pro e um uma uns umas proxima proximo proximas proximos evento eventos minha meu nossa nosso dia que essa esse esta este aquela aquele la ai'.split(' '));
function palavras(q) { return norm(q).split(' ').filter(w => w && !VAZIAS.has(w)); }
// a palavra dita bate com alguma palavra do título? (aceita plural/singular e começo de palavra)
function bateP(w, T) {
  return T.some(x => x === w || (w.length >= 4 && x.length >= 4 && (x.startsWith(w) || w.startsWith(x))) ||
    (w.length >= 6 && x.length >= 6 && x.slice(0, w.length - 2) === w.slice(0, w.length - 2)));
}
function nota(e, W) {
  const T = norm((e.title || '') + ' ' + (e.tipo || '')).split(' ');
  const n = W.filter(w => bateP(w, T)).length;
  return n / W.length;
}
// Ocorrências que batem com o nome, do período (ou de hoje em diante). Tira as que já acabaram hoje.
function buscar(EV, q, now, de, ate) {
  const W = palavras(q);
  if (!W.length) return [];
  const ini = de == null ? now.dia : de, fim = ate == null ? now.dia + 366 * C.DAY : ate;
  const O = ocorrencias(EV, ini, fim), achou = [];
  let melhor = 0;
  for (const o of O) for (const e of o.L) {
    if (o.t === now.dia && !e.all && de == null) { const h = C.hDia(e, o.t); if (h.s && (h.e || h.s) < now.hm) continue; }
    const n = nota(e, W);
    if (n >= 0.6) { achou.push({ e, t: o.t, n }); if (n > melhor) melhor = n; }
  }
  return achou.filter(x => x.n === melhor);
}
// Um por evento (a primeira data de cada), na ordem das datas
function porEvento(L) { const vis = new Set(), out = []; for (const x of L) if (!vis.has(x.e.id || x.e.title)) { vis.add(x.e.id || x.e.title); out.push(x); } return out; }
// Termos que na verdade pedem outro assunto
function assuntoDe(q) {
  const n = ' ' + norm(q) + ' ';
  if (/ (alguma coisa|algo|algum evento|evento|eventos|compromisso|compromissos|nada) /.test(n)) return 'agenda';
  if (/ avisos? /.test(n)) return 'avisos';
  if (/ aniversari/.test(n)) return 'aniversario';
  if (/ (turnos?|escalas?) /.test(n)) return 'turno';
  if (/ santos? /.test(n)) return 'liturgia';
  return '';
}
// "Quando é a reunião?" / "Tem reunião amanhã?" -> {fala, ultimo}
function falaBusca(EV, q, slotData, now) {
  const p = slotData ? periodo(slotData, now.dia) : null;
  if (slotData && !p) return { fala: NAO_ENTENDI_DATA };
  const L = buscar(EV, q, now, p ? p.de : null, p ? p.ate : null), nomeQ = ssml(q);
  if (p) {
    const qd = p.dia ? diaTxt(p.de, now.dia) : p.nome;
    if (!L.length) return { fala: `${maiusc(qd)} não tem ${nomeQ} na sua agenda.` };
    if (L.every(x => C.evCanc(x.e, C.iso(x.t)))) {
      const c = C.evCanc(L[0].e, C.iso(L[0].t));
      return { fala: `${maiusc(qd)} ia ter ${ssml(L[0].e.title)}, mas foi cancelado.${c && c.motivo ? ' Motivo: ' + ssml(c.motivo) + (/[.!?]$/.test(c.motivo) ? '' : '.') : ''}` };
    }
    const it = L.slice(0, MAXFALA).map(x => (p.dia ? '' : diaTxt(x.t, now.dia, true) + ', ') + itemTxt(x.e, x.t));
    return { fala: `Sim. ${maiusc(qd)} tem: ${lista(it)}.`, ultimo: L.length === 1 ? { ev: L[0].e.id, t: L[0].t } : null };
  }
  const ok = L.filter(x => !C.evCanc(x.e, C.iso(x.t)));
  if (!ok.length) return { fala: L.length ? `Achei ${nomeQ}, mas ${L.length > 1 ? 'as datas foram canceladas' : 'foi cancelado'}.` : `Não achei ${nomeQ} na sua agenda daqui para a frente.` };
  const ev = porEvento(ok), a = ev[0];
  const canc = L.find(x => x.e.id === a.e.id && x.t < a.t && C.evCanc(x.e, C.iso(x.t)));
  let fala = (canc ? `${ssml(a.e.title)} de ${diaTxt(canc.t, now.dia)} foi cancelado. A data seguinte: ` : `${ssml(a.e.title)}: `) + quandoTxt(a.e, a.t, now.dia) + '.';
  const outros = ev.slice(1, 3);
  if (outros.length) fala += ' Também achei: ' + lista(outros.map(x => `${ssml(x.e.title)}, ${diaTxt(x.t, now.dia)}`)) + '.';
  return { fala, ultimo: { ev: a.e.id, t: a.t } };
}

// ---- Liturgia
const CORES = { w: 'branca', g: 'verde', v: 'roxa', r: 'vermelha', p: 'rosa' };
const ORDM = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
function ordinal(n, fem) {
  const dez = ['', 'décimo', 'vigésimo', 'trigésimo'], u = n % 10, d = Math.floor(n / 10);
  let s = n <= 10 ? ORDM[n] : (dez[d] + (u ? ' ' + ORDM[u] : ''));
  if (fem) s = s.split(' ').map(x => x.replace(/o$/, 'a')).join(' ');
  return s || String(n);
}
const noTempo = s => (s === 'Quaresma' ? 'na ' : 'no ') + s;
function falaLiturgia(t, hoje, semSanto) {
  const L = C.lit(t), d = new Date(t), dow = d.getUTCDay();
  const santo = C.SANTOS[C.p2(d.getUTCMonth() + 1) + '-' + C.p2(d.getUTCDate())] || '';
  const D = maiusc(diaTxt(t, hoje)), es = t < hoje ? 'foi' : 'é', hojeQ = t === hoje;
  let fala;
  if (L.cel && L.cel.n) fala = `${D}, a Igreja ${t < hoje ? 'celebrou' : 'celebra'}: ${ssml(L.cel.n.replace(/ · /g, ', '))}`;
  else if (L.w) {
    const m1 = /^(\d+)º Domingo (.+)$/.exec(L.w), m2 = /^(\d+)ª Semana (.+)$/.exec(L.w);
    if (m1) fala = `${D} ${es} o ${ordinal(+m1[1])} domingo ${m1[2]}`;
    else if (m2) fala = hojeQ ? `Hoje é ${SEM[dow]} da ${ordinal(+m2[1], true)} semana ${m2[2]}` : `${D}: ${ordinal(+m2[1], true)} semana ${m2[2]}`;
    else fala = `${D}: ${ssml(L.w)}`;
  } else fala = hojeQ ? `Hoje estamos ${noTempo(L.s)}` : `${D}: ${L.s}`;
  fala += CORES[L.c] ? `, cor ${CORES[L.c]}.` : '.';
  const nz = x => norm(x).split(' ').slice(0, 3).join(' ');
  if (!semSanto && santo && !(L.cel && nz(L.cel.n) === nz(santo))) fala += ` Santo do dia: ${ssml(santo)}.`;
  return fala;
}
// "Que santo é hoje?": começa pelo santo; se o dia não tem santo no calendário, diz isso e dá a liturgia
function santoDe(t) { const d = new Date(t); return C.SANTOS[C.p2(d.getUTCMonth() + 1) + '-' + C.p2(d.getUTCDate())] || ''; }
function falaSanto(t, hoje) {
  const santo = santoDe(t), L = C.lit(t), D = maiusc(diaTxt(t, hoje));
  // dia de solenidade ou festa: a própria celebração responde
  if (L.cel && L.cel.n) return falaLiturgia(t, hoje);
  // a liturgia do dia, sem repetir a data
  const m1 = /^(\d+)º Domingo (.+)$/.exec(L.w || ''), m2 = /^(\d+)ª Semana (.+)$/.exec(L.w || '');
  const curta = (m1 ? `${ordinal(+m1[1])} domingo ${m1[2]}` : m2 ? `${ordinal(+m2[1], true)} semana ${m2[2]}` : (L.w ? ssml(L.w) : L.s)) + (CORES[L.c] ? `, cor ${CORES[L.c]}.` : '.');
  if (santo) return `${D}, o santo do dia é ${ssml(santo)}. Na liturgia: ${curta}`;
  return `${t === hoje ? 'Hoje não há' : maiusc(diaTxt(t, hoje)) + ' não tem'} santo do dia no calendário. Na liturgia: ${curta}`;
}

// ---- Aniversários (mesmas regras do app: aniversário, bodas e ordenação; nunca a idade)
function anivTxt(x) {
  const par = x.a.paroquia ? `, da ${ssml(String(x.a.paroquia).replace(/^Paróquia /, 'paróquia '))}` : '';
  const nome = ssml(x.a.nome || '');
  return x.k === 'n' ? `aniversário de ${nome}${par}` : `${nome}, ${ssml(String(x.t).replace(' · ', ', '))}${par}`;
}
// Primeiro dia, a partir de "de", que tem aniversário
function proxAniv(ANIV, de) {
  C.anivs(ANIV);
  for (let t = de; t <= de + 366 * C.DAY; t += C.DAY) { const L = C.anivDia(t); if (L.length) return { t, L }; }
  return null;
}
// "Qual o próximo aniversário?" (depois = dia do último já dito, para "e o próximo?")
function falaProxAniv(ANIV, now, depois) {
  const p = proxAniv(ANIV, depois != null ? depois + C.DAY : now.dia);
  if (!p) return { fala: 'Não achei aniversários cadastrados na agenda.', ref: null };
  return { fala: `${depois != null ? 'O seguinte' : 'O próximo'} é ${diaTxt(p.t, now.dia)}: ${lista(p.L.map(anivTxt))}.`, ref: p.t };
}
function falaAniversarios(ANIV, slotData, now) {
  const p = slotData ? periodo(slotData, now.dia) : { de: now.dia, ate: now.dia + 6 * C.DAY, nome: 'nesta semana' };
  if (!p) return { fala: NAO_ENTENDI_DATA, resto: [] };
  C.anivs(ANIV);
  const itens = [];
  for (let t = p.de; t <= p.ate; t += C.DAY) for (const x of C.anivDia(t)) itens.push({ d: p.dia ? '' : diaTxt(t, now.dia, true), x: anivTxt(x) });
  const qd = p.dia ? diaTxt(p.de, now.dia) : p.nome;
  if (!itens.length) {
    const nx = proxAniv(ANIV, p.ate + C.DAY);
    return { fala: `${maiusc(qd)} não há aniversários na agenda.` + (nx ? ` O próximo é ${diaTxt(nx.t, now.dia)}: ${lista(nx.L.map(anivTxt))}.` : ''), resto: [], ref: nx ? nx.t : p.ate };
  }
  const pg = pagina(itens);
  return { fala: `${maiusc(qd)}${p.dia ? ':' : '.'} ${p.dia ? pg.fala : maiusc(pg.fala)}${maisTxt(pg.resto, 'aniversário')}`, resto: pg.resto, ref: p.ate };
}

// ---- Boas-vindas (como a janela de entrada do app): saudação, felicitação do dia, salmo e presenças
function saudacao(hm) { const h = +String(hm || '12').slice(0, 2); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
// Refrão do salmo do dia -> {txt, ref} ou null
function salmoDe(json) {
  if (!json) return null;
  let x = null; try { x = C.bvSalmo(C.litNorm(json)); } catch { x = null; }
  if (!x) return null;
  const m = /Sl\s*(\d+)/.exec(x[1] || '');
  return { txt: ssml(x[0]), ref: m ? 'Salmo ' + m[1] : '' };
}
// Reserva sem internet ou sem salmo: orações tradicionais (as mesmas do app)
function oracaoReserva(now) { const d = new Date(now.dia), doy = Math.floor((now.dia - Date.UTC(d.getUTCFullYear(), 0, 1)) / C.DAY); const r = C.BVRES[doy % C.BVRES.length]; return { txt: ssml(r[0]), nome: r[1] }; }
// Presenças registradas nas atas (semana começa no domingo, como no app)
function presencas(ATAS, me, now) {
  const hoje = C.iso(now.dia), w0 = C.iso(now.dia - new Date(now.dia).getUTCDay() * C.DAY), m0 = hoje.slice(0, 8) + '01';
  let sem = 0, mes = 0;
  for (const a of ATAS || []) {
    if (!a || !(a.presentes || []).some(p => p && p.id === me)) continue;
    const m = /-(\d{4})(\d{2})(\d{2})$/.exec(String(a.id || ''));
    const d = m ? `${m[1]}-${m[2]}-${m[3]}` : String(a.date || '');
    if (!d || d > hoje) continue;
    if (d >= m0) mes++; if (d >= w0) sem++;
  }
  return { sem, mes };
}
function parabensTxt(c) {
  if (!c.mes) return '';
  const pl = n => n === 1 ? '1 evento' : n + ' eventos';
  return `Parabéns! Você participou de ${c.sem ? pl(c.sem) + ' nesta semana e ' : ''}${pl(c.mes)} neste mês.`;
}
// Aniversário, bodas ou ordenação da própria pessoa hoje
function festaTxt(ME, now, nome) {
  const m = ME || {}, d = new Date(now.dia), k = C.p2(d.getUTCDate()) + '/' + C.p2(d.getUTCMonth() + 1), Y = d.getUTCFullYear(), L = [];
  if (C.anivK(m.nasc) === k) L.push(`Feliz aniversário${nome ? ', ' + nome : ''}! Hoje é o seu dia. Agradecemos a Deus pela sua vida e por você fazer parte desta família da Pastoral Familiar. Receba um abraço carinhoso de todos nós!`);
  if (C.anivK(m.casamento) === k) { const a = C.anivAno(m.casamento), n = a ? Y - a : 0, b = n > 0 ? C.BODAS[n] : ''; L.push(`Feliz aniversário de casamento! ${n > 0 ? `Hoje vocês completam ${n} ${n === 1 ? 'ano' : 'anos'} de casados${b ? ', Bodas de ' + b : ''}. ` : ''}Obrigado pelo testemunho de amor e de fidelidade. Recebam o nosso abraço carinhoso!`); }
  if (C.anivK(m.ordenacao) === k) { const rel = m.vocacao === 'religioso', a = C.anivAno(m.ordenacao), n = a ? Y - a : 0; L.push(`Feliz aniversário de ${rel ? 'profissão religiosa' : 'ordenação'}! ${n > 0 ? `Hoje você completa ${n} ${n === 1 ? 'ano' : 'anos'}${C.JUBILEU[n] ? ', ' + C.JUBILEU[n] : ''}. ` : ''}Obrigado pelo seu sim generoso. Receba um abraço carinhoso de toda a Pastoral Familiar!`); }
  return ssml(L.join(' '));
}
function boasVindas(o) {
  const sal = o.salmo ? `O salmo de hoje diz: ${o.salmo.txt}${/[.!?…]$/.test(o.salmo.txt) ? '' : '.'}` : `Uma oração para hoje: ${o.reserva.txt}`;
  return [`${saudacao(o.now.hm)}${o.nome ? ', ' + ssml(o.nome) : ''}!`, festaTxt(o.ME, o.now, ''), sal, parabensTxt(o.cont)].filter(Boolean).join(' ');
}

// ---- Avisos do mural
function avisosNovos(AV, cientes, me, now) {
  const hoje = C.iso(now.dia), lim = new Date(Date.now() - DIAS_AVISO * 864e5).toISOString();
  const vis = new Set(C.AGS().map(a => a.id)), lidos = new Set(cientes.map(c => c.aviso));
  return AV.filter(a => a && a.tipo !== 'oracao' && vis.has(a.ag) && C.avTarget(a) && (!a.ate || a.ate >= hoje) &&
    (a.quando || '') >= lim && a.autor !== me && !lidos.has(a.id))
    .sort((a, b) => (b.quando || '').localeCompare(a.quando || ''));
}
function textoCurto(s, max = 320) {
  let t = String(s || '').replace(/https?:\/\/\S+/g, ' (link no aplicativo) ').replace(/[*_#>`]/g, ' ');
  t = ssml(t);
  if (t.length <= max) return /[.!?…]$/.test(t) ? t : t + '.';
  const corte = t.lastIndexOf('. ', max);
  if (t.length <= max) return t;
  return (corte > 120 ? t.slice(0, corte + 1) : t.slice(0, max).replace(/\s+\S*$/, '') + '…') + ' O restante está no aplicativo.';
}
function falaAviso(a, i) {
  const de = a.autorNome ? `, de ${ssml(a.autorNome)}` : '';
  const tit = ssml(a.titulo || '');
  return `${ORD[i] || 'Próximo'} aviso${de}: ${tit}${/[.!?]$/.test(tit) ? '' : '.'} ${textoCurto(a.texto)}`;
}

// ---- Escala por turnos (escalas/{evento}-turnos)
function turnosDe(ESC, EV) {
  const evs = new Map(EV.filter(e => e.id).map(e => [e.id, e])), out = [];
  for (const d of ESC) {
    if (!d || !Array.isArray(d.turnos)) continue;
    const e = evs.get(d.ev || String(d.id).replace(/-turnos$/, ''));
    if (!e) continue;
    for (const t of d.turnos) if (t && t.d) out.push({ esc: d.id, e, u: t });
  }
  return out.sort((a, b) => a.u.d.localeCompare(b.u.d) || (a.u.h || '').localeCompare(b.u.h || ''));
}
function turnoTxt(x, hoje) {
  const t = C.parse(x.u.d), h = faixaTxt(x.u.h, x.u.hf);
  return [ssml(x.e.title), diaTxt(t, hoje), h, x.u.t ? ssml(x.u.t) : ''].filter(Boolean).join(', ');
}
const futuro = (x, now) => x.u.d > C.iso(now.dia) || (x.u.d === C.iso(now.dia) && (!x.u.h || (x.u.hf || x.u.h) >= now.hm));
function falaMeusTurnos(ESC, EV, me, now) {
  const L = turnosDe(ESC, EV).filter(x => futuro(x, now) && (x.u.p || []).some(p => p.uid === me) && !C.evCanc(x.e, x.u.d));
  if (!L.length) return { fala: 'Você não está em nenhuma escala daqui para a frente. Para saber onde precisa de gente, pergunte: tem turno vago?', resto: [] };
  const pg = pagina(L.map(x => ({ d: '', x: turnoTxt(x, now.dia) })));
  return { fala: `Você está ${L.length === 1 ? 'neste turno' : 'nestes ' + L.length + ' turnos'}: ${pg.fala}${maisTxt(pg.resto, 'turno')}`, resto: pg.resto };
}
function turnosVagos(ESC, EV, me, now) {
  const lim = C.iso(now.dia + DIAS_VAGO * C.DAY);
  return turnosDe(ESC, EV).filter(x => futuro(x, now) && x.u.d <= lim && !C.evCanc(x.e, x.u.d) &&
    (x.u.p || []).length < (+x.u.min || 0) && !(x.u.p || []).some(p => p.uid === me));
}
function opcoesTxt(n) { return n > 2 ? 'Diga o primeiro, o segundo ou o terceiro.' : 'Diga o primeiro ou o segundo.'; }
function faltam(x) { const n = (+x.u.min || 0) - (x.u.p || []).length; return n === 1 ? 'falta 1 pessoa' : `faltam ${n} pessoas`; }

// ---- Lembrete na Alexa: 1 hora antes do início (dia inteiro: 8h do dia). Devolve {quando, texto} ou null se já passou.
function lembreteDe(titulo, dIso, hm, all, now, onde) {
  let quando, texto;
  if (all || !hm) { quando = `${dIso}T08:00:00`; texto = `Agenda Pastoral: hoje tem ${titulo}.`; }
  else {
    const [h, m] = hm.split(':').map(Number), base = Date.UTC(+dIso.slice(0, 4), +dIso.slice(5, 7) - 1, +dIso.slice(8, 10), h, m) - MIN_LEMBRETE * 60000;
    const x = new Date(base);
    quando = `${x.toISOString().slice(0, 16)}:00`;
    texto = `Agenda Pastoral: ${titulo} começa daqui a uma hora, ${horaTxt(hm)}${onde ? ', ' + onde : ''}.`;
  }
  const agoraTxt = `${C.iso(now.dia)}T${now.hm}`;
  if (quando.slice(0, 16) <= agoraTxt) return null;
  return { quando, texto: ssml(texto).slice(0, 240) };
}
function lembreteEvento(e, t, now) {
  const h = C.hDia(e, t);
  return lembreteDe(ssml(e.title), C.iso(t), h.s, e.all, now, ssml(ondeTxt(e)));
}

module.exports = {
  agora, preparar, ocorrencias, falaDia, falaPeriodo, continuar, proximo, falaProximo, periodo, responder, ssml, horaTxt, diaTxt, quandoTxt,
  buscar, porEvento, assuntoDe, falaBusca, falaLiturgia, falaSanto, falaAniversarios, falaProxAniv, seguinte, avisosNovos, falaAviso, turnosDe, turnoTxt, falaMeusTurnos,
  turnosVagos, faltam, opcoesTxt, saudacao, salmoDe, oracaoReserva, presencas, parabensTxt, festaTxt, boasVindas, lembreteDe, lembreteEvento, maiusc, lista, ORD, MAXFALA, DIAS_AVISO, DIAS_VAGO, MIN_LEMBRETE,
};
