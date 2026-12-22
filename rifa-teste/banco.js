/* Banco de dados da rifa (Firebase Realtime Database).
   Só entra em ação quando firebase-config.json está preenchido. As travas de verdade ficam em database.rules.json.

   Formato:
     ativa                       id da rifa que a página mostra
     acesso/{email com vírgula}  quem pode abrir Tesoureiro e Configurar (além do dono)
     rifas/{id}/config           dados da rifa (público)
     rifas/{id}/federal          bilhetes premiados, separados por vírgula (público)
     rifas/{id}/numeros/n17      {n, s: 'res'|'pago', r: reserva, i: posição, em: momento, nome: só o primeiro, se pago} (público)
     rifas/{id}/reservas/R1234   nome completo, WhatsApp etc. (só o próprio comprador e os tesoureiros)
   Reserva vencida não é apagada: o número volta a ficar livre, e o tesoureiro ainda pode confirmar se ninguém o pegou. */
(function () {
'use strict';
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const HORA = 36e5, ESPERA = 20000;
const chaveEmail = e => e.trim().toLowerCase().replace(/\./g, ',');
const primeiro = nome => nome.trim().split(/\s+/)[0].slice(0, 30);

function erro(texto, extra) { return Object.assign(new Error(texto), {paraPessoa: true}, extra || {}); }
function carregarScript(src) {
  return new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => falha(new Error('sdk'));
    document.head.appendChild(s);
  });
}

window.ligarBanco = async function (cfg, aoMudar) {
  for (const parte of ['app', 'auth', 'database']) await carregarScript(SDK + parte + '-compat.js');
  const firebase = window.firebase;
  firebase.initializeApp(cfg.firebase);
  const auth = firebase.auth(), db = firebase.database(), AGORA = firebase.database.ServerValue.TIMESTAMP;
  const e = {conectado: false, desvio: 0, email: '', admin: false, dono: false, verificando: false, ativa: null, carregou: false, rifas: {}, acesso: {}, proprias: {}};
  let publicos = [], privados = [], proprios = {}, agendado = 0;

  const avisar = () => { if (!agendado) agendado = setTimeout(() => { agendado = 0; aoMudar(); }, 20); };
  const agora = () => Date.now() + e.desvio;
  function ouvir(lista, caminho, fn, negado) {
    const ref = db.ref(caminho), cb = s => { fn(s.val()); avisar(); };
    ref.on('value', cb, negado || (() => {}));
    lista.push(() => ref.off('value', cb));
  }
  const soltar = lista => { while (lista.length) lista.pop()(); };
  function rifa(id) { return e.rifas[id] || (e.rifas[id] = {config: null, federal: '', numeros: {}, reservas: {}, criadaEm: 0}); }

  ouvir([], '.info/connected', v => { e.conectado = !!v; });
  ouvir([], '.info/serverTimeOffset', v => { e.desvio = v || 0; });
  ouvir([], 'ativa', id => {
    soltar(publicos);
    e.ativa = id;
    if (!id) { e.carregou = true; return; }
    let faltam = 2;
    const chegou = () => { if (faltam && !--faltam) e.carregou = true; };
    ouvir(publicos, 'rifas/' + id + '/config', v => { rifa(id).config = v; chegou(); });
    ouvir(publicos, 'rifas/' + id + '/numeros', v => { rifa(id).numeros = v || {}; chegou(); });
    ouvir(publicos, 'rifas/' + id + '/federal', v => { rifa(id).federal = v || ''; });
    ouvirProprias();
  });

  /* Reservas feitas neste aparelho: guarda só os códigos; os dados vêm do banco. */
  const guardaMeus = id => 'rifa-meus-' + id;
  function meus(id) { try { return JSON.parse(localStorage.getItem(guardaMeus(id)) || '[]'); } catch (x) { return []; } }
  function salvaMeus(id, lista) { try { localStorage.setItem(guardaMeus(id), JSON.stringify(lista)); } catch (x) { /* segue só na memória */ } }
  function ouvirProprias() {
    const id = e.ativa;
    if (!id || !auth.currentUser) return;
    for (const r of meus(id)) {
      const k = id + '/' + r;
      if (proprios[k]) continue;
      proprios[k] = [];
      ouvir(proprios[k], 'rifas/' + id + '/reservas/' + r, v => { if (v) e.proprias[r] = v; else delete e.proprias[r]; }, () => { delete proprios[k]; });
    }
  }

  auth.onAuthStateChanged(u => {
    soltar(privados);
    for (const k of Object.keys(proprios)) { soltar(proprios[k]); delete proprios[k]; }
    Object.assign(e, {email: (u && u.email) || '', admin: false, dono: false, acesso: {}, proprias: {}});
    for (const r of Object.values(e.rifas)) r.reservas = {};
    if (u) ouvirProprias();
    if (e.email) {
      e.verificando = true;
      ouvir(privados, 'acesso', v => {
        e.acesso = v || {}; e.verificando = false;
        e.dono = e.email.toLowerCase() === String(cfg.dono).toLowerCase();
        if (e.admin) return;
        e.admin = true;
        ouvir(privados, 'rifas', todas => {
          for (const id of Object.keys(e.rifas)) if (!todas || !todas[id]) delete e.rifas[id];
          for (const [id, r] of Object.entries(todas || {})) Object.assign(rifa(id), {config: r.config || null, federal: r.federal || '', numeros: r.numeros || {}, reservas: r.reservas || {}, criadaEm: r.criadaEm || 0});
        });
      }, () => { e.verificando = false; avisar(); });
    }
    avisar();
  });

  /* Sem internet o Firebase guarda a gravação e tenta depois. Para reserva isso engana, então é recusado na hora. */
  async function gravar(promessa) {
    let relogio;
    const demora = new Promise((_, falha) => { relogio = setTimeout(() => falha(erro('A internet está lenta. Espere um pouco e confira na página se deu certo antes de repetir.', {demorou: true})), ESPERA); });
    try { return await Promise.race([promessa, demora]); }
    catch (x) {
      if (x.paraPessoa) throw x;
      if (/permission.denied/i.test((x.code || '') + ' ' + x.message)) throw erro('O banco recusou essa mudança.', {negado: true});
      throw erro('Não consegui gravar. Confira a internet e tente de novo.');
    } finally { clearTimeout(relogio); }
  }
  function exigirConexao() { if (!e.conectado) throw erro('Sem conexão com a internet. Tente de novo quando voltar.'); }

  const prazo = id => (((e.rifas[id] || {}).config || {}).prazoHoras || 24) * HORA;
  const ocupado = (x, ms) => !!x && (x.s === 'pago' || x.em + ms >= agora());
  function novoCodigo(id) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', usados = new Set(Object.values(rifa(id).numeros).map(x => x.r));
    let c;
    do { c = 'R' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => abc[b % 32]).join(''); } while (usados.has(c) || rifa(id).reservas[c]);
    return c;
  }
  const itens = ns => Object.fromEntries(ns.map((n, i) => ['i' + (i + 1), n]));
  const listaItens = r => Object.values((r && r.itens) || {}).sort((a, b) => a - b);
  /* Mexe só nos números que ainda pertencem à reserva, mesmo se alguém pegou um deles neste instante. */
  async function mudarNumeros(id, r, mudar) {
    exigirConexao();
    let tocados = [];
    await gravar(db.ref('rifas/' + id + '/numeros').transaction(todos => {
      tocados = [];
      if (!todos) return todos;
      for (const k of Object.keys(todos)) if (todos[k].r === r) { tocados.push(todos[k].n); todos[k] = mudar(todos[k]); }
      return todos;
    }));
    return tocados.sort((a, b) => a - b);
  }

  return {
    estado: e, agora, meus, listaItens,
    ocupado: (id, n) => ocupado(rifa(id).numeros['n' + n], prazo(id)),
    async entrar() {
      try { await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
      catch (x) {
        if (x.code === 'auth/popup-closed-by-user' || x.code === 'auth/cancelled-popup-request') return;
        throw erro(x.code === 'auth/unauthorized-domain' ? 'Falta autorizar este endereço no Firebase (Authentication, Domínios autorizados).'
          : x.code === 'auth/popup-blocked' ? 'O navegador bloqueou a janela do Google. Libere as janelas e tente de novo.'
          : 'Não consegui entrar com o Google. Abra a página no Chrome ou no Safari e tente de novo.');
      }
    },
    sair: () => auth.signOut(),

    async reservar(id, dados) {
      exigirConexao();
      if (!auth.currentUser) {
        try { await auth.signInAnonymously(); } catch (x) { throw erro('Não consegui iniciar a reserva. Confira a internet e tente de novo.'); }
      }
      for (let vez = 0; vez < 3; vez++) {
        const r = novoCodigo(id), base = 'rifas/' + id + '/', p = {};
        dados.numeros.forEach((n, i) => { p[base + 'numeros/n' + n] = {n, s: 'res', r, i: i + 1, em: AGORA}; });
        p[base + 'reservas/' + r] = {nome: dados.nome, whats: dados.whats, uid: auth.currentUser.uid, itens: itens(dados.numeros), preco: dados.preco, status: 'reservado', forma: 'pix', criadoEm: AGORA};
        salvaMeus(id, meus(id).concat(r));
        try { await gravar(db.ref().update(p)); ouvirProprias(); return r; }
        catch (x) {
          if (x.demorou) { ouvirProprias(); throw x; }
          salvaMeus(id, meus(id).filter(c => c !== r));
          if (!x.negado) throw x;
          const s = await gravar(db.ref(base + 'numeros').once('value')), atual = s.val() || {};
          const perdidos = dados.numeros.filter(n => ocupado(atual['n' + n], prazo(id)));
          if (perdidos.length) throw erro('', {ocupados: perdidos});
        }
      }
      throw erro('O banco não aceitou a reserva. As vendas podem ter fechado ou a rifa mudou. Recarregue a página.');
    },
    async confirmar(id, r) {
      const det = rifa(id).reservas[r];
      if (!det) throw erro('Não achei essa reserva.');
      const ns = await mudarNumeros(id, r, x => Object.assign({}, x, {s: 'pago', nome: primeiro(det.nome)}));
      if (!ns.length) throw erro('Os números dessa reserva já foram para outra pessoa. Combine com quem pagou outro número ou a devolução.');
      await gravar(db.ref('rifas/' + id + '/reservas/' + r).update({status: 'pago', pagoEm: AGORA}));
      return ns;
    },
    async desfazer(id, r) {
      const em = agora();
      await mudarNumeros(id, r, x => ({n: x.n, s: 'res', r: x.r, i: x.i, em}));
      await gravar(db.ref('rifas/' + id + '/reservas/' + r).update({status: 'reservado', pagoEm: null}));
    },
    async liberar(id, r) {
      await mudarNumeros(id, r, () => null);
      await gravar(db.ref('rifas/' + id + '/reservas/' + r).remove());
    },
    async vendaPessoal(id, dados) {
      exigirConexao();
      const r = novoCodigo(id), ref = db.ref('rifas/' + id + '/reservas/' + r), ms = prazo(id), em = agora();
      const det = {nome: dados.nome, whats: dados.whats, uid: auth.currentUser.uid, itens: itens(dados.numeros), preco: dados.preco, status: dados.pago ? 'pago' : 'reservado', forma: dados.pago ? 'dinheiro' : 'pix', criadoEm: AGORA};
      if (dados.pago) det.pagoEm = AGORA;
      await gravar(ref.set(det));
      let perdidos = [];
      const t = await gravar(db.ref('rifas/' + id + '/numeros').transaction(todos => {
        todos = todos || {};
        perdidos = dados.numeros.filter(n => ocupado(todos['n' + n], ms));
        if (perdidos.length) return undefined;
        dados.numeros.forEach((n, i) => { todos['n' + n] = Object.assign({n, s: dados.pago ? 'pago' : 'res', r, i: i + 1, em}, dados.pago ? {nome: primeiro(dados.nome)} : {}); });
        return todos;
      })).catch(async x => { await ref.remove().catch(() => {}); throw x; });
      if (!t.committed) { await gravar(ref.remove()); throw erro('', {ocupados: perdidos}); }
    },
    async salvarConfig(id, config) { exigirConexao(); await gravar(db.ref('rifas/' + id + '/config').set(config)); },
    async novaRifa(id, config) { exigirConexao(); await gravar(db.ref().update({['rifas/' + id]: {config, criadaEm: AGORA}, ativa: id})); },
    async usar(id) { exigirConexao(); await gravar(db.ref('ativa').set(id)); },
    async apagar(id) { exigirConexao(); await gravar(db.ref('rifas/' + id).remove()); },
    async publicarFederal(id, lista) { exigirConexao(); await gravar(db.ref('rifas/' + id + '/federal').set(lista.join(','))); },
    async zerar(id) { exigirConexao(); await gravar(db.ref('rifas/' + id).update({numeros: null, reservas: null, federal: null})); },
    async darAcesso(email) { exigirConexao(); await gravar(db.ref('acesso/' + chaveEmail(email)).set({email: email.trim().toLowerCase()})); },
    async tirarAcesso(chave) { exigirConexao(); await gravar(db.ref('acesso/' + chave).remove()); }
  };
};
})();
