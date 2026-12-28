/* Ateliês que usam este mesmo programa.
   O programa é um só (index.html). O endereço escolhe o ateliê:
     https://www.ciframem.com.br/lulux/                  → Lulux (padrão)
     https://www.ciframem.com.br/lulux/?atelie=juliana   → Ateliê Juliana Elael
     https://www.ciframem.com.br/juliana/                → leva para o endereço acima
   Cada ateliê tem nome, cores, ícones, Firebase (dados e alunos) e donos próprios.
   Atualizou o programa, atualizou todos os ateliês.
   Os dados do Firebase não são senhas: a proteção está nas regras do Firestore de cada projeto. */
window.ATELIES = {

  lulux: {
    nome: 'Lulux',
    titulo: 'Lulux',
    // Firebase: projeto Atelier-Lulux (atelier-lulux). Regras em firestore.rules.
    firebase: {
      apiKey: "AIzaSyDWhVPwqncHlK9oPxYOdZESVISaRuqz8qE",
      authDomain: "atelier-lulux.firebaseapp.com",
      projectId: "atelier-lulux",
      storageBucket: "atelier-lulux.firebasestorage.app",
      messagingSenderId: "372307770132",
      appId: "1:372307770132:web:bc73d7491ba7effa382001"
    },
    donos: ['marceloratto71@gmail.com'],   // os mesmos de firestore.rules
    estoqueInicial: true,                   // oferece estoque-inicial.json (etiquetas do Lulux)
    escola: false,                          // sem aulas, turmas e pedidos de cadastro
    inspira: [{ nome: 'Juliana Elael', sub: 'Instagram · @julianaelael.atelie', url: 'https://www.instagram.com/julianaelael.atelie/', img: 'ateliers/juliana/icon-192.png' }],   // em destaque na aba Inspiração, antes de tudo
    simulador: true,                        // simulador de verniz na aba Testes
    textos: { fora: 'Da professora, por exemplo.', argilaFora: 'Argila da professora…', pedirA: 'ao dono' }
    // Cores, letras e ícones do Lulux são os padrões do index.html.
  },

  juliana: {
    nome: 'Ateliê Juliana Elael',
    titulo: 'Juliana Elael',               // nome curto: atalho do celular e aba do navegador
    marca: { nome: 'Juliana Elael', sub: 'Ateliê' },
    pasta: 'ateliers/juliana/',             // ícones, logo e manifest
    // Firebase: projeto próprio da Juliana (atelier-juliana-elael). Regras em ateliers/juliana/firestore.rules.
    firebase: {
      apiKey: 'AIzaSyDAmXGmmZ8pGtyxDlxs1JTXykNbQFOuC2E',
      authDomain: 'atelier-juliana-elael.firebaseapp.com',
      projectId: 'atelier-juliana-elael',
      storageBucket: 'atelier-juliana-elael.firebasestorage.app',
      messagingSenderId: '950220217287',
      appId: '1:950220217287:web:c9706aacff2bb0f89057e2'
    },
    // Só a professora administra: aceita alunos, monta turmas, queimas e contas. Os mesmos de ateliers/juliana/firestore.rules.
    donos: ['julianaelael.atelie@gmail.com'],
    // A professora vê as peças de todos os alunos e cuida das queimas e das contas. Os mesmos de firestore.rules (professora).
    professoras: ['julianaelael.atelie@gmail.com'],
    estoqueInicial: true,                   // oferece ateliers/juliana/estoque-inicial.json (etiquetas dela)
    tecnica: 'Modelagem à mão',             // já vem escolhida em Nova peça (sem isto, é Torno)
    escola: true,                           // aba Aulas, turmas, horários e pedidos de cadastro
    inspira: [{ nome: 'Juliana Elael', sub: 'Instagram · @julianaelael.atelie', url: 'https://www.instagram.com/julianaelael.atelie/', img: 'ateliers/juliana/icon-192.png' }],   // em destaque na aba Inspiração, antes de tudo
    simulador: true,                        // simulador de verniz na aba Testes (cores e receitas: só quem administra muda)
    textos: { fora: 'Trazido de casa ou de outro lugar, por exemplo.', argilaFora: 'Argila trazida de fora…', pedirA: 'à Juliana', professora: 'a Juliana' },
    // Aulas, do folheto "Aulas de Cerâmica". Estes valores são só o começo: a Juliana muda em Configurações do ateliê.
    aulas: {
      dias: [2, 3, 4, 5, 6],                // terça a sábado (0 = domingo)
      periodos: [
        { nome: 'Manhã', turma: 'de manhã', ini: '10:00', fim: '12:00' },
        { nome: 'Tarde', turma: 'à tarde', ini: '14:00', fim: '16:00' },
        { nome: 'Noite', turma: 'à noite', ini: '18:00', fim: '20:00', obs: 'consultar disponibilidade' }
      ],
      planos: [
        { freq: '15', nome: 'Quinzenal', valor: 180 },
        { freq: '7', nome: 'Semanal', valor: 300 },
        { freq: '2x', nome: 'Duas vezes por semana', valor: '' }   // sem valor: cobra duas semanais
      ],
      avisos: ['Aulas de 2 horas.', 'Aulas livres e projetos personalizados, individuais ou em grupo.', 'Argilas e queimas são cobradas à parte.']
    },
    // Cobrança das peças (a Juliana muda em Configurações do ateliê). 'junto': um valor por kg do biscoito cobre argila e queimas.
    cobranca: { modo: 'junto', kg: 65, argila: 0, bisc: 0, esm: 0 },
    pix: { chave: 'julianaelael.atelie@gmail.com', nome: 'Juliana Elael', cidade: 'Petropolis' },
    contato: {
      endereco: 'Rua José Muniz Pavão, 100, loja B · Nogueira, Petrópolis (RJ)',
      whatsapp: '(24) 99258-7374',
      instagram: 'julianaelael.atelie'
    },
    fonte: { css: 'https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap', display: '"Andika","Inter",system-ui,sans-serif' },
    cor: { tema: '#fffaf2', fundo: '#f3e9da' },
    // Cores tiradas do folheto e do logo: petróleo, areia e creme.
    claro: {
      '--bg': '#f3e9da', '--surface': '#fffaf2', '--ink': '#1e3438', '--muted': '#5d7477', '--line': '#e1d4c0',
      '--accent': '#35575d', '--accent-ink': '#fbf6ec', '--soft': '#ecdfca', '--ok': '#4f8a6d', '--warn': '#9a5b1e', '--danger': '#b3261e',
      '--g1': '#fffaf1', '--g2': '#ecdcc4', '--rim': '#bea07f', '--p1': '#55848b', '--p2': '#2d4f55', '--prim': '#1b363b',
      '--azul': '#c8a57d', '--eng': '#2a4b51', '--eng-hi': 'rgba(255,255,255,.85)', '--eng-lo': 'rgba(20,45,50,.38)',
      '--t-bgspk': '40,85,90', '--t-spk': '40,70,75', '--t-sh': '25,50,55', '--t-clay': '150,125,95',
      '--t-psh': '20,50,56', '--t-pspk': '10,35,40', '--t-pdot': '225,240,236', '--t-peng': '8,30,34', '--t-peng-hi': '205,230,226',
      '--risco-cor': '%23c8a57d'
    },
    escuro: {
      '--bg': '#111d1f', '--surface': '#18282b', '--ink': '#ecf2ee', '--muted': '#a3b7b6', '--line': '#2a3f42',
      '--accent': '#8fc3c4', '--accent-ink': '#0f1c1e', '--soft': '#223538', '--ok': '#8fc0aa', '--warn': '#e3b27a', '--danger': '#f08a80',
      '--g1': '#2c4246', '--g2': '#1c2e31', '--rim': '#091416', '--p1': '#6f9fa4', '--p2': '#46767c', '--prim': '#1f4146',
      '--azul': '#d8b98f', '--eng': '#e5cba6', '--eng-hi': 'rgba(255,255,255,.14)', '--eng-lo': 'rgba(0,0,0,.75)',
      '--risco-cor': '%23d8b98f'
    }
  }
};
