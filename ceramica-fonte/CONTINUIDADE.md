# Lulux — arquivo de continuidade

Atualizado em 01/01/2027. Serve para continuar o projeto em outra conversa sem perder nada.

## Onde paramos (01/01/2027)

No ar: **v54**, em ratto.app.br, nos dois ateliês. Marcelo e Juliana já entraram com o Google no endereço novo.

A v53 trouxe **Molde, verniz e fogo** (peça em 3D, em Testes e na aba Moldes). O Marcelo pediu para pôr no app o jogo Morning at the Wheel com os vernizes do estoque ou da receita. O jogo é de outra pessoa (Barbara Cohen, itch.io): nada dele foi copiado, a tela foi feita do zero. Os nomes dos passos (Argila, Molde, Verniz, Fogo) são do Marcelo, que preferiu o molde no lugar do torno.

A v54 trouxe **Como ficou**: depois de queimar, a pessoa mostra a foto da peça pronta e o programa compara com a previsão e acerta os detalhes (pedido do Marcelo). Ver a seção própria abaixo.

**Esperando resposta do Marcelo:**

1. **Foto da Luciana** (peça Porta novelo): ela deu falta de uma foto. A v52 tem o botão Procurar foto que sumiu (Editar peça, abaixo das fotos). Falta ela contar se achou. Se não apareceu nem em Procurar mais antigas, a foto não chegou ao banco: ver se ainda está presa no ícone antigo (abrir o ícone antigo com internet; não apagar antes) ou pôr de novo pela galeria.
2. **Ícone novo no iPhone**: ninguém confirmou ainda se o login funciona abrindo pelo ícone instalado (pelo Safari funciona). Depois, todos trocam o ícone (Luciana, Felipe, Juliana e alunos).
3. **Outras abas bagunçadas?** Ele achou a tela Peças bagunçada e aprovou a arrumação (v51). Foi oferecida uma prévia das outras (Materiais, Testes, Fornadas, Moldes, Inspiração) e ele ainda não respondeu. Mandar imagem antes e depois e esperar o sim antes de publicar.
4. **Molde, verniz e fogo e Como ficou no iPhone**: falta ele dizer se a peça gira sem travar, se o dedo modela bem no torno e se ler a cor na foto é fácil.
5. **Enforce HTTPS** em github.com/marceloratto/ratto/settings/pages: foi pedido, não há confirmação de que ele marcou.

**Com a Juliana (nada disso trava o app):** colar no console as regras da v40 (`ateliers/juliana/firestore.rules`), se ainda não colou; preço de duas aulas por semana; "Começa em" dos alunos antigos; como ela calcula o valor de uma aula; pesar os esmaltes e usar Acertar estoque; experimentar o leitor de QR no celular dela.

## Mudança de endereço (28/12/2026)

O app saiu do ciframem.com.br e foi para o domínio próprio do Marcelo, **ratto.app.br**.

| O quê | Onde |
| --- | --- |
| **Programa (é aqui que se edita e publica)** | repositório `marceloratto/ratto`, pastas `lulux/` e `juliana/`, ramo `main` |
| Guias internos, regras do Firestore, lotes de estoque e geradores de catálogo | repositório `marceloratto/cifrAmem`, pasta `ceramica-fonte/` (esta) |
| Endereço antigo | `marceloratto/cifrAmem`, pasta `lulux/`: só uma página que leva para o novo |

- O repositório `ratto` é público e tem outros programas do Marcelo (coniugatore, matarello, partenza, caderneta), mexidos em outras conversas. Buscar o `main` antes de publicar e mexer só em `lulux/` e `juliana/`. Não pôr lá guias internos nem listas de estoque.
- Os dados não mudaram: são os mesmos dois projetos Firebase.
- **Página antiga** (`cifrAmem/lulux/index.html`): no navegador leva direto para o endereço novo; pelo ícone instalado, explica como trocar o ícone; se achar registro feito sem internet e ainda não enviado (tabela `mutations` do IndexedDB do Firestore), envia antes. O `sw.js` antigo só limpa o que estava guardado e se desliga. Deixar no ar enquanto alguém ainda tiver o ícone antigo.
- A última versão completa no endereço antigo foi a v47 (commit `433cf57` do cifrAmem).

### Login direto no Google

No ratto.app.br o login não usa a janela do Firebase: no iPhone o Safari bloqueava `firebaseapp.com` ("Unable to save initial state"). `A.login` leva a página ao Google (`gVai`, resposta `id_token`), o Google volta para `google.volta` com a resposta depois do `#`, `gVolta` confere `state` e `nonce` (guardados em `cc-glogin`, valem 15 minutos), limpa o endereço e entra com `signInWithCredential`.

- Em `ateliers.js`, cada ateliê tem `google: { cliente, volta }`. `cliente` é o ID do cliente OAuth do projeto (não é segredo) e `volta` tem que estar igual, com a barra no final, em **URIs de redirecionamento autorizados** no Google Cloud (Clientes › Web client) daquele projeto.
- A volta da Juliana é `https://ratto.app.br/juliana/`, que repassa a resposta para `lulux/?atelie=juliana`.
- Aberto em outro domínio, ou sem `cliente`, usa a janela do Firebase como antes.
- Se der errado, a tela de entrada mostra o código do erro.

## Ateliês: um programa, vários ateliês

O mesmo programa atende mais de um ateliê. O endereço escolhe qual:

| Ateliê | Endereço | Escola? |
| --- | --- | --- |
| Lulux (Marcelo, Luciana, Felipe) | https://ratto.app.br/lulux/ | Não |
| Ateliê Juliana Elael (professora e alunos) | https://ratto.app.br/juliana/ (leva para `lulux/?atelie=juliana`) | Sim |

- Tudo de cada ateliê fica em `ateliers.js`: nome, cores, letras, ícones, Firebase, quem administra, `escola` e `simulador`.
- **Simulador de verniz: nos dois ateliês** (`simulador: true`). No da Juliana, só quem administra salva cores de corantes e argilas e guarda receita; alunos usam o simulador e registram testes reais (`simtestes`, liberado pela regra genérica do Firestore dela).
- **Escola: não** (Lulux): o caderno como sempre foi.
- **Escola: sim** (Juliana): aba Aulas (grade de turmas, plano semanal ou quinzenal de cada aluno, aulas marcadas, cancelar uma aula, mensalidades), pedidos de cadastro (quem entra com o Google e ainda não é aluno escolhe plano, dia e horário; a professora aceita, recusa ou chama no WhatsApp), ficha do aluno só para a professora (`fichas`) e alunos sem compras nem estoque. Peças com dois níveis (só a professora ou todo o ateliê) valendo nas regras; a professora lê todas as peças, o aluno lê as dele e as de todos. Etapas a mais (na queima de biscoito, na queima de esmalte) com nomes que a professora troca. Queimas com ateliês de queima, remessas, previsão de volta, pesos e aviso ao aluno. Aba Contas: conta do mês (mensalidade + kg do biscoito × valor + lançamentos), Pix copia e cola, "já paguei" e quem está devendo. Configurações do ateliê ligam ou desligam horários e financeiro. Só a Juliana administra; o Marcelo é aluno lá.
- Nos dois ateliês: aviso para instalar o app no celular (Android instala direto; iPhone mostra o passo a passo).
- Cada ateliê tem o **seu próprio projeto Firebase**: alunos, peças e fotos separados, e o limite grátis de um não atinge o outro.
- Atualizou o `index.html`, atualizou todos os ateliês.
- Plano da escola (o que já existe e o que falta): `ESCOLA.md`.

## Como retomar em outro chat

Cole isto na nova conversa:

```
Vamos continuar o app Lulux (caderno de cerâmica).
O programa está no repositório GitHub marceloratto/ratto, na pasta lulux/.
Leia primeiro ceramica-fonte/CONTINUIDADE.md, no repositório marceloratto/cifrAmem, que explica tudo e diz onde paramos.
Antes de publicar, rode os testes de ceramica-fonte/testes/ (veja o LEIA-ME.md de lá).
Responda em português, curto, pensando no celular.
```

## O que é

App de celular para registrar as peças de cerâmica feitas por hobby por Marcelo, Luciana e Felipe.
O problema que resolve: lembrar qual argila e quais esmaltes foram usados em cada peça, para repetir o que deu certo.

- Endereço: https://ratto.app.br/lulux/
- Sem inteligência artificial dentro do app.
- Dados conjuntos: todos veem as mesmas peças, estoque e testes.

## Onde fica cada coisa

- Repositório: `marceloratto/ratto`, pasta `lulux/`. Publicação pelo GitHub Pages, direto do ramo `main` (leva de 1 a 5 minutos). Os arquivos `.md`, `.rules`, `.py` e `estoque-inicial.json` ficam em `cifrAmem/ceramica-fonte/`.
- Firebase: projeto **Atelier-Lulux** (`atelier-lulux`), só do Lulux. Usa Authentication (Google) e Firestore. Não usa Storage.
- Dono: `marceloratto71@gmail.com` (em `ateliers.js` e em `firestore.rules`).
- Firebase da Juliana: projeto `atelier-juliana-elael`, configuração já em `ateliers.js`. Regras em `ceramica-fonte/ateliers/juliana/firestore.rules`, coladas à mão no console. O domínio `ratto.app.br` precisa estar nos domínios autorizados do Authentication dos dois projetos.

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | O app inteiro: estilos, telas e lógica num arquivo só |
| `ateliers.js` | Os ateliês: nome, cores, ícones, Firebase, donos, escola sim/não |
| `ateliers/juliana/` | Logo, ícones, manifest e `firestore.rules` do Ateliê Juliana Elael |
| `catalogo/artebrasil.json` | 424 produtos da Arte Brasil (esmaltes, engobes, corantes, argilas, matérias-primas) |
| `catalogo/atualizar-artebrasil.py` | Baixa de novo a lista da Arte Brasil e regrava o catálogo |
| `catalogo/terranova.json` | 28 massas da Mineração Terra Nova: queima, cone, chamote, retração (cone 6 e 7) e link da ficha. Fonte: tabela técnica do fabricante, revisão de 14/01/2026 |
| `ateliers/juliana/estoque-inicial.json` | 29 esmaltes (33 potes) e 5 argilas da Juliana, lidos das fotos das etiquetas em 28/12/2026 |
| `catalogo/queima.json`, `catalogo/gerar-queima.py` | Cor de cada esmalte pronto depois da queima e o programa que faz a conta |
| `vendor/jsQR.js` | Leitor de QR para celulares sem leitor próprio (iPhone). Apache-2.0 |
| `firestore.rules` | Regras do Firestore do Lulux (coladas à mão no console) |
| `seed.json` | 6 sites e 14 inspirações iniciais |
| `estoque-inicial.json` | 4 argilas, 8 matérias-primas, 2 esmaltes e a receita de verniz, lidos das etiquetas |
| `sw.js` | Cache para abrir sem internet. Hoje em `lulux-v54` |
| `manifest.webmanifest` | Nome e ícones do atalho no celular |
| `lulux.webp` | Imagem da tela de entrada |
| `lulux-escrita.png` | Escrita "Lulux" do topo (usada como máscara, acompanha o tema) |
| `vaso.png`, `icon-*.png`, `apple-touch-icon.png`, `favicon-48.png` | Vaso laranja: ícone do programa |
| `COMO-ATIVAR-FIREBASE.md` | Passo a passo do console do Firebase |

## Como o app funciona por dentro

- Um único `index.html`, JavaScript puro, sem biblioteca além do Firebase compat 10.12.2.
- Estado em `S` (um vetor por coleção), preenchido por `onSnapshot`. A tela é redesenhada por `render()`.
- Telas: `V.pecas`, `V.mat`, `V.testes`, `V.fornadas`, `V.insp`. Ações: objeto `A`, chamadas por `data-act`.
- Fichas abrem numa folha de tela cheia (`#sheet`), com o padrão `F = {d, collect, draw}`.
- Fotos: reduzidas para 1100 px e gravadas como texto na coleção `fotos` do Firestore. A ficha guarda só o id.
- Peça surpresa: escondida no app de quem não fez. É esconderijo do app, não trava de segurança.

### Coleções do Firestore

| Coleção | Conteúdo |
| --- | --- |
| `pessoas` | Usuários. Id = e-mail Google. Só o dono grava |
| `avatares` | Foto de cada usuário (200 px). Id = e-mail |
| `pecas` | Fichas das peças. `torno`: o plano em 3D de onde ela veio; `real`: previsto e real, de Como ficou |
| `argilas` | Argilas, com pacotes, temperatura, cone, ficha técnica, `fora`. O simulador guarda aqui `simCor` (`alta`, `baixa`, `cru`) |
| `materiais` | Matérias-primas e pigmentos. O simulador guarda aqui `sim` (`on`, `cor`, `cru`, `ref`, `op`) |
| `esmaltes` | Prontos e de receita própria (`versoes`, `lotes`), `fora` |
| `testes` | Mostruário: argila + esmalte + foto. Cor lida na foto: `cor`, `fundo`, `ref`. Os que vêm de Como ficou trazem também `fino`, `grosso`, `man` (0 a 2), `br`, `esc` (0 a 2), `semRef`, `sobre`, `de` (`t:` estante ou `p:` peça) e `parte` |
| `torno` | Só no Lulux. Estante de Molde, verniz e fogo: a receita da peça (molde e medidas ou silhueta do torno, argila, esmaltes, queima) e, depois de queimada, `real` (previsto, real e o id da foto). No ateliê da Juliana a estante fica no aparelho (`cc-juliana-torno-est`), porque a regra genérica deixaria um aluno ver a do outro |
| `simtestes` | Só no Lulux. Resultados reais do simulador: `argilaId`, `queima` (`alta` ou `baixa`), `camadas`, `itens` (`m`, `p` em %), `cor`, `fundo`, `ref`, `foto`, `data`, `notas`, `por`; os de Como ficou trazem também `man`, `br`, `esc`, `semRef`, `sobre`, `de`, `parte` |
| `fornadas` | Queimas: peças, data, temperatura, local |
| `inspiracoes` | Álbum: foto própria (`foto`) ou imagem externa (`img`), link e classificação |
| `links` | Sites de cerâmica |
| `fotos` | Imagens das fichas |

Regras: o dono entra sempre; os outros entram quando o e-mail está em `pessoas`. Membros leem e gravam tudo, menos `pessoas`.

### Estoque

- Argila: comprado = soma dos pacotes; usado = soma do peso das peças daquela argila.
- Matéria-prima: desconta pela receita a cada mistura (lote) registrada.
- Material marcado como "de fora" (da professora) não entra no estoque nem nas compras.
- Lista de compras aparece sozinha quando algo fica abaixo do aviso definido.

## O que já está pronto

- Entrada com Google; cadastro de usuários pelo dono; foto do usuário com ajuste de tamanho e posição.
- Peças: número, quem fez, data, técnica, argila, peso, etapa, esmaltes em ordem com contador de camadas e aplicação (pincel é o padrão; também compressor, mergulho, derramado), fotos por fase, anotações, surpresa, repetir peça.
- Peça antiga: ficha curta para peças prontas, com "salvar e cadastrar outra". Peças sem argila levam a marca "completar".
- Fotos da peça: crua, biscoito e final. Só no Lulux, até 3 em cada fase (`fotos.crua`, `crua2`, `crua3`, idem `biscoito` e `final`; `fotosFase`: miniaturas com Remover e um par Câmera/Galeria que sempre ACRESCENTA no próximo espaço livre, nunca troca; a Galeria aceita várias de uma vez. O envio usa `data-up="fotos.crua+"`). `mais1`/`mais2` da versão anterior só aparecem se já existirem (`fotosMais`).
- Ficha da peça, só no Lulux (como a ficha de papel do diário de ateliê): etapa Retocada (entre Modelada e Secando), datas de cada etapa (`datas`, preenchida sozinha ao mudar de etapa pela ficha, pelo formulário ou pela fornada), medidas (`medidas`: diam, alt em cm; parede em mm), peso em cada fase (`pesos`: seca, biscoito, pronta; o cru é `peso`), lado de cada esmalte (`lado`: Dentro e fora, Por dentro, Por fora) e até 3 fotos de desenho (`fotos.desenho`).
- **Coleções**, nos dois ateliês: a ficha da peça (nova, antiga, repetida) pergunta se é avulsa ou de uma coleção; dá para escolher ou criar ali mesmo. Dados em `colecoes` (`nome`, `foto`, `link`, `desc`, `autor`; na escola também `por` e `vis`), a peça guarda `colecaoId`. Botão Coleções na aba Peças. No ateliê da Juliana a coleção nova herda quem vê a peça. O app já funciona com as regras antigas, mas a privacidade da coleção de cada aluno só fica garantida no servidor depois de colar as regras novas (`ateliers/juliana/firestore.rules`) no console dela. No Lulux as regras não mudam.
- **Ateliê da Juliana testado de ponta a ponta em 27/12/2026 (v39)**, num banco local que obedece ao `firestore.rules` dela, com a professora e vários alunos ao mesmo tempo: pedidos, turmas, aulas, materiais, receitas, peças, queima, pesos, contas, Pix, configurações, exclusão e 20 tentativas de acesso indevido (todas barradas). Corrigido: na escola o estoque de argila desconta pelo peso cru (`pesos`), não por `peca.peso`; aceitar e recusar pedido usam o e-mail, não a posição na lista; a mensalidade só conta a partir do mês em que a turma começou (`inicio`) e o aluno entrou (`pessoas.desde`), até o `ate` da turma; adicionar à mão quem já é aluno só troca o nome, e quem tem pedido pendente sai da lista de pedidos; turma de dois dias aparece nos dois dias da grade; aviso de turma acima das vagas e de aluno excluído com conta em aberto. Não testado: login do Google, WhatsApp e câmera em celular de verdade.
- **Planos e mensalidades (escola)**: valor de cada plano (quinzenal, semanal, duas vezes por semana) em Configurações (`config/geral.planos`, copiado em `config/precos`, que quem ainda não é aluno pode ler). Na ficha do aluno (`fichas`): `plano` (`15`, `7`, `2x`, `outro`, `av`), `valor` ('' segue o plano; número é valor combinado) e `prox`. Uma mensalidade só por aluno, não por turma. Mudar a turma acerta o plano da ficha (`plSincroniza`). No mês em que o aluno começa (`pessoas.desde`), cobra só as aulas que teve: mensalidade ÷ 4 na semanal, ÷ 2 na quinzenal, ÷ 8 em duas por semana (`parcial`); a professora escolhe cobrar no mês ou somar no seguinte (`prox` = `{mes, n, u, v}`, com o valor daquele momento).
- Lista de peças (arrumada na v51, a pedido do Marcelo, que achou a tela bagunçada): Nova peça ao lado do título, Coleções e Peça antiga lado a lado, e os filtros em duas listas de escolher, etapa (`filt.pecas`) e, só no Lulux, quem fez (`filt.pa`). A lista de autores só aparece quando há mais de um autor à vista; peça surpresa de outra pessoa continua escondida. O ateliê da Juliana não tem esse filtro.
- Argila e esmalte "de fora do ateliê", direto na peça ou no cadastro.
- Materiais: compras, argilas, esmaltes, matérias-primas; receitas com versões e misturas.
- Testes de queima, fornadas (atualiza a etapa das peças), inspiração com filtros, sugestão e "fazer esta peça", sites com botão Traduzir.
- Simulador de verniz, na aba Testes. Ver a seção própria abaixo.
- Molde, verniz e fogo: a peça em 3D, da argila ao forno. Ver a seção própria abaixo.
- Fotos por Câmera ou Galeria.
- **Foto que some da ficha** (v52, 28/12/2026; a Luciana deu falta de uma foto na peça Porta novelo). Até a v51, a foto só entrava na ficha quando o envio terminava: quem tocava em Salvar antes disso, ou fechava sem salvar, deixava a foto solta na coleção `fotos`. Agora a foto entra na ficha na hora (`fotoShim.upload` devolve o id antes da confirmação; se o servidor recusar, `fotoNegada` tira) e Fechar avisa quando há foto sem salvar (`F.fotoNova`). Só no Lulux, em Editar peça, **Procurar foto que sumiu** (`A.achaFoto`, `achaHtml`) lista as fotos que não estão em nenhuma ficha; cada pessoa só vê as que ela enviou, das outras aparece a quantidade, por causa das peças surpresa. A foto nunca é apagada do banco, nem ao tocar em Remover.
- Visual: tons de barro, botões como placas de cerâmica tortas cortadas à mão, terracota nos principais, letras em baixo-relevo preenchidas de azul-cobalto, ícones nas abas, vaso do ícone na aba Peças.
- Ficha técnica das argilas Terra Nova (links do fabricante).
- Aba **Moldes** nos dois ateliês: moldes de papel em tamanho real a partir das medidas da peça pronta, já aumentados pela retração de cada argila. Ver a seção própria abaixo.
- Catálogo da Arte Brasil no cadastro de argila, esmalte e matéria-prima: busca por nome ou código e preenche nome, queima, link e anotação.
- Botão "Ler QR code" no cadastro: câmera ao vivo ou foto. Endereço da Arte Brasil vira o produto do catálogo; outro endereço vai para a ficha técnica (argila) ou anotações. **O QR da Terra Nova é o mesmo em todos os sacos** (leva à página geral das massas, não diz qual é a argila): por isso ele abre a lista da Terra Nova para marcar. O leitor tenta vários tamanhos da imagem (`jsqrDecoder`), porque etiqueta amassada só é lida em alguns.
- **Escolher da lista** (Materiais › Argilas): marca várias argilas de uma vez (Terra Nova, Pascoal, Nova Farias), com número de pacotes e peso; a que já existe soma pacotes. Código em `AL`, `alDraw`, `A.variasArgilas`, `A.alSalva`. A retração do fabricante fica em `retFab` e vale até alguém conferir em Moldes.
- **Estoque das etiquetas** (`estoque-inicial.json` de cada ateliê, com `id` próprio; desligado no ratto.app.br com `estoqueInicial: false`, porque os dois lotes já entraram): aviso no alto de Materiais, só para quem administra, com "Ver a lista" e "Cadastrar todos". Pula o que já foi cadastrado à mão (mesmo código, link ou nome: `packTem`). O banco só aceita gravação com a conta de quem administra, então o Claude não grava direto. Para um lote novo, troque o arquivo e o `id`. Com `"auto": true` no arquivo, o lote entra sozinho quando quem administra abre o app, uma vez só (marca em `config/estoque`). O lote de 28/12/2026 da Juliana já entrou.
- **Férias** (escola, Aulas › Férias): períodos em `config/ferias.lista`; `ocorrencias` marca `ferias` e `cancelada`, a agenda esconde essas aulas e mostra o aviso; aula marcada à mão continua. Mensalidade: normal ou descontando as aulas (`feriasMes`: aulas que houver × valor de uma aula, até o valor da mensalidade).
- **Esmaltes prontos** (Testes › Esmaltes prontos, nos dois ateliês): cor prevista de cada esmalte comprado em cada argila cadastrada, sem receita. Dados em `catalogo/queima.json`: K e S (Kubelka-Munk) ajustados às cores medidas nas fotos de peças queimadas da Arte Brasil e da Casa do Ceramista, com a argila de cada foto (`pts`). A previsão (`epPred`) soma uma correção pelas fotos feitas em argila parecida. Para incluir outro esmalte: medir as cores nas fotos do produto, acrescentar a linha em `ceramica-fonte/catalogo/gerar-queima.py` e rodar dentro de `ratto/lulux/catalogo/` (ele lê o `artebrasil.json` e grava o `queima.json` da pasta em que é rodado). Escondendo a foto que ele tenta prever, a diferença média é de ΔE 15 (as fotos do próprio fabricante variam quase isso entre si). Esmalte sem foto usa a cor do nome (`EP_COR`) e avisa que é palpite. Teste do Mostruário com a cor marcada na foto (`cor`, `fundo`, `ref`) entra por último e manda mais do que o fabricante (ver Como ficou). Aditivos ficam de fora.
- **Argilas queimadas**: `ARG_TN` (amostras do site da Terra Nova) e `ARG_PA` (Pascoal) substituem os palpites antigos; Damasco e Sépia estavam bem errados.
- **Estoque**: na Juliana, liga e desliga no alto de Materiais (`config/estoque.controla`; `temEstoque()`). Desligado, somem Compras, pacotes, quantidades e o peso cru da peça (a não ser que a cobrança seja separada); nada é apagado. **Acertar estoque** (nos dois ateliês): digita-se o que foi pesado; na argila a diferença vai para `ajusteG`, no esmalte troca `quant`, na matéria-prima ajusta `compradoG`; `acertoEm` guarda o dia.
- Inspiração: o Instagram da Juliana aparece sempre em primeiro, nos dois ateliês (`inspira` em `ateliers.js`; aceita mais de um).
- Técnica padrão de Nova peça: Torno no Lulux; na Juliana, Modelagem à mão (`tecnica` em `ateliers.js`).
- Esmalte com `un:'ml'` mostra a quantidade em ml.

## Simulador de verniz (Lulux e ateliê da Juliana)

Fica na aba **Testes**, botão **Simulador de verniz**. Tem três partes:

- **Misturar**: queima (1000 ou 1240 °C), camadas, um controle de porcentagem para cada corante e óxido, a cor prevista em cada argila (plaquinha com verniz em cima e argila sem verniz embaixo, barrinha de variação, nome da cor, brilho, cobertura e se é reativo), avisos, a receita em gramas e mL, "Registrar resultado real" e "Guardar como receita" (cria uma receita própria em Materiais, Esmaltes).
- **Cores**: cada corante (pó e queimado), cada argila (crua, queimada, com verniz), a tabela de cada corante em cada argila, a mistura de dois corantes e a escala de um corante.
- **Testes reais**: lista dos resultados registrados (simulado ao lado do real, com a diferença ΔE) e a lista dos testes que mais ensinam.

Como funciona por dentro (tudo em `index.html`, entre os comentários `SIMULADOR DE VERNIZ` e `FORNADAS`):

- Sem IA. A camada de verniz é tratada como tinta transparente sobre a argila: Kubelka-Munk em três faixas (RGB linear), com absorção `K` por faixa e espalhamento `S` de cada corante, correção de Saunderson para o brilho e um termo de "sangria" da argila para dentro do verniz (`bA` na queima alta, `bB` na baixa). Funções `simKM`, `simSaun`, `simPred`.
- **Palpites de partida**: `SIM_REGRAS` (pelo nome do material: cor esperada a uma porcentagem de uso típico sobre fundo branco, quanto encobre, cor do pó) e `SIM_ARG` (pelo nome da argila: queimada a 1240, a 1000 e crua). O usuário troca essas cores na ficha de cada corante e de cada argila, à mão ou tocando numa foto. `simPrior` transforma a cor esperada em `K` e `S`.
- **Aferição**: cada teste real em `simtestes` entra em `simFit` (busca por coordenadas no logaritmo dos parâmetros, com um freio leve). Primeiro um ajuste com todos os testes; se houver testes nas duas queimas, cada queima é refinada só com os dela (`simParams(q)`). Com testes simulados, um teste já acerta o corante dele (ΔE perto de 1) e o plano de 10 testes deixa o erro fora da amostra perto de ΔE 2 a 3. Os pesos do freio estão em `simFit`.
- **Cor pela foto**: o usuário toca primeiro num papel branco (corrige a luz) e depois no verniz; se a argila sem verniz aparece na foto, toca nela também e a cor da argila queimada é acertada junto (`pkAbre`, `simNorma`).
- **Óxido e corante**: `simCfg` marca `ox` quando o material é óxido cru (nome com "óxido" ou "carbonato", ou as sete primeiras regras de `SIM_REGRAS`); nome com "corante" ou "pigmento" nunca é óxido. O Marcelo pediu um lembrete de que os óxidos são mais instáveis do que os corantes: aparece em Misturar e em Cores (`simLembrete`), os óxidos levam a etiqueta "óxido" e a barrinha de variação deles é mais larga (`simFaixa`; as larguras são estimativa minha, não medida).
- A proporção da receita é a da página do CMC da Arte Brasil: para 100 g de pó, 50 mL de água e 70 mL de CMC líquido (10 g de CMC por litro de água morna, no liquidificador; 60 dias na geladeira). A anotação à mão do Marcelo (3 partes de pó, 2 de água, 1 de CMC) usa cerca de metade do CMC.
- Estado do misturador (porcentagens, camadas, queima, gramas de pó) fica no aparelho, em `localStorage` (`cc-sim`).
- **Escolher o que entra**: botão no topo do simulador; cada pessoa marca as argilas e os corantes que quer ver. Guarda só o que ficou de fora (`cc-simsel`, no aparelho), então o que for cadastrado depois já entra. A aferição continua usando todos os testes (`simMatsTodos`, `simArgsTodos`).

Limites, ditos também na tela:

- As cores de partida dos corantes e das argilas são **palpites**. Só os testes reais dizem a cor de verdade. Nenhum teste real foi registrado ainda.
- O pó transparente é de 1000 °C e as argilas são de 1222 a 1245 °C: o simulador avisa e deixa escolher a queima.
- Conferido só em tela de teste (sem Firebase e sem celular de verdade): controles, tabelas, foto com toque, salvar, editar e excluir teste, fichas de cor, receita guardada, tema escuro e o ateliê da Juliana sem simulador.

## Moldes (Lulux e ateliê da Juliana)

Aba **Moldes** (ícone de tesoura), para todos, alunos também. Código em `index.html`, entre os comentários `MOLDES:` e `INSPIRAÇÃO`.

- Tipos: Cilindro, Cone (abre ou fecha), Tigela e vaso (perfil: pares altura × Ø do fundo à boca, cada par vira uma faixa de cone; modelos prontos Tigela, Vaso bojudo, Caneca barriguda, Floreira), Esfera em gomos (com boca, fundo reto e gargalo), Caixa (cantos de topo ou chanfro 45°, tampa com encaixe), Prato e travessa (redondo, oval, retangular com ou sem raio, flor; borda que abre só no redondo e no retangular sem raio; tampa com encaixe vira pote) e Alça (C ou D, tira com pontas para colar e gabarito da curva em tamanho real).
- As medidas digitadas são da peça **pronta**. Tudo é multiplicado por 1/(1 − retração). A espessura digitada é a da placa crua. As tiras usam o comprimento da linha do meio da placa (π × (Ø − espessura) no cilindro), e "parede em cima do fundo" ou "em volta do fundo" muda o fundo e a altura da parede.
- Faixas de cone: setor de coroa com arcos concêntricos, raio pela linha do meio (`moFaixa`, `moParedes`). Paredes grandes se dividem em partes iguais (Automático escolhe o menor número que cabe numa folha; se nada couber, o que gasta menos folhas). Peças maiores que a folha saem em pedaços com faixa de 1,4 cm para colar (A1, A2…).
- PDF feito no próprio app (sem biblioteca, Helvetica, A4 vetorial, `moPdf`), com régua de 10 cm em toda folha, ficha na primeira folha (pronta, no molde, o que medir depois da queima) e tira de teste de retração (120 × 22 mm com marcas a 10 cm, sem aumento). A prévia na tela é o mesmo desenho em SVG (`moSvg`); tocar numa folha abre grande.
- **Riscar à mão** (sem impressora; o Marcelo confirmou que as pessoas têm fita métrica e não têm compasso): botão ao lado de Imprimir molde (`MO.modo`). Passo a passo com um desenho cotado por passo, para leigos. Funções `rk*`; cada peça leva a forma em `g` e `rkPeca` faz os passos. Círculo com palito e barbante; faixa de cone com barbante quando o raio vai até 45 cm (comprimento com a fita sobre a curva), senão duas retas, três pontos em cada uma contados da ponta (`rkFita`) e a barriga medida em cada ponto (`rkPts`, `rkBarriga`); um botão no passo troca de um jeito para o outro (`MO.met`, por nome da peça), menos quando a faixa dá quase meia volta (só barbante) ou o centro passa de 1,5 m (só retas); oval com dois palitos; gomo por larguras; flor por divisão do círculo. Aqui as paredes se dividem para caber em 40 cm, não em A4 (`MO_RISC`). A tela fica acesa enquanto o passo a passo está aberto. Chegar ao último passo guarda em `cc-moldes-rec`.
- **Retração por argila**: campo `retracao` (%) no cadastro da argila; conferências em `retConf` (`data`, `cru`, `q`, `pct`, `oque`, `por`). Ao guardar uma conferência, `retracao` vira a média de todas. Sem nada anotado, usa o valor do fabricante pelo nome (Branca Premium 14%, Azul Netuno 16%, Damasco 14%, Sépia 14%; `MO_FAB`) ou 12%. No ateliê da Juliana só quem administra guarda (regra das argilas); o aluno vê a conta.
- No aparelho: formulário em `cc-molde` e os últimos 10 PDFs baixados em `cc-moldes-rec` (com a medida a conferir e o botão Conferir).
- Os moldes comprados (Modele Fácil, pasta Cerâmica do Marcelo) foram estudados e não são usados: página de 158 × 223 mm, imagem de ~97 dpi sem escala nem medidas, as duas metades da parede da caneca diferentes (alturas 63,5 e 66,7 mm, inclinações diferentes, arcos que não são concêntricos), tiras do prato e da caixa de flores com o comprimento exato do contorno do fundo (sem contar a espessura da placa) e nenhuma retração.

## Molde, verniz e fogo (Lulux e ateliê da Juliana)

Em **Testes › Molde, verniz e fogo**, e na aba **Moldes**, no botão **Ver com verniz e fogo**. Código em `index.html`, entre os comentários `MOLDE, VERNIZ E FOGO` e `FORNADAS`; tudo começa com `tor` (o nome de trabalho era Torno).

- Quatro passos: **Argila** (cor crua e queimada, quanto encolhe), **Molde**, **Verniz** e **Fogo**.
- **Molde**: os mesmos tipos e campos da aba Moldes (`moCampos`), numa cópia própria da peça (`d.mv`), então mexer aqui não muda o que está em Moldes. Mais o **Torno**, para modelar com o dedo (Modelar, Alisar, Riscar). Do cilindro, cone ou tigela para o torno, ele começa da forma que estava na tela. Vindo de Moldes (**Ver com verniz e fogo**), a argila é a que aparece lá; com argila de fora do ateliê, abre no passo Argila. O molde de Alça não entra como peça: abre uma caneca com aquela alça.
- **Verniz**: esmaltes prontos do estoque, receitas próprias (última versão) e a mistura do simulador. Primeiro os que servem para a queima; depois os que não combinam, os que acabaram, os de fora e os sem cor. Peça toda, por fora, por dentro, faixa com o dedo e esponja. O pé fica sem esmalte (0,6 cm). Botão Cru/Queimado.
- **Fogo**: 1000 ou 1240 °C, animação, cor prevista em palavras, medida para fazer, avisos (esmalte ou argila fora da temperatura, esmalte no pé, reativo, palpite).
- **A cor não tem conta nova**: esmalte pronto usa `epPred`, receita e mistura usam `simPred`. Onde um esmalte cobre outro, a cor do de baixo entra como fundo (é só uma ideia, e a tela diz). Teste real novo muda as peças da estante junto.
- **Medidas**: `d.r` é o raio de fora da peça pronta em 49 alturas e `d.sec` o contorno visto de cima. A parede é a placa crua (`d.esp`, mm) já encolhida. Peso do barro cru: volume × (1/(1 − retração))³ × 1,9 g/cm³ (barro plástico), sem a sobra. Capacidade: até a borda.
- **Desenho**: WebGL puro, sem biblioteca (`torGL`, `TOR_FS`, `TOR_FD`). A cor na parte iluminada fica a um ΔE de 2 a 5 da prevista. Sem WebGL, aparece um aviso e o resto funciona.
- **Fazer esta peça** abre a ficha com argila, esmaltes, a foto prevista (`refFoto`, com `refDe: 'torno'`, enviada só ao salvar) e o plano nas anotações. Peso e medidas da ficha ficam em branco de propósito: são para o que foi medido.
- Rascunho no aparelho (`cc-torno`); olhar uma peça da estante não apaga o rascunho.
- Aberto também no motor do Safari (WebKit, `t_wk.py`): desenha igual, sem erro. Não testado em celular de verdade: velocidade e toque no iPhone.

## Como ficou (Lulux e ateliê da Juliana)

Botão **Mostrar como ficou**: na peça da estante (Testes › Molde, verniz e fogo, no Fogo), na ficha da peça pronta (Peças) e na lista **Peças prontas para ensinar** (peças do caderno com foto final, argila e esmalte). Código em `index.html`, entre os comentários `COMO FICOU` e `FORNADAS`; tudo começa com `fic`. Sem IA, só conta.

- Três passos: **Foto** (nova ou a que já está na ficha), **Cores** e **Detalhes**.
- **Cores**: toca no papel branco (a luz), passa o dedo em cada verniz e toca na argila sem verniz. Um dedo lê, com lupa; dois dedos, ou + e −, aumentam a foto. Dá para pular o que não aparece. O papel é aceito só se for claro e sem cor.
- **Leitura** (`ficAmostra`, `ficLe`): quadradinhos ao longo do traço, em luz linear, divididos pela cor do papel (× 0,9); tira o reflexo (muito mais claro e sem cor) e fica com o miolo da claridade. Nas fotos de teste, com três luzes diferentes, erra de ΔE 2 a 6 com o papel e até 22 sem ele.
- **Manchas** (`ficMancha`, `ficPontas`): desconta o claro-escuro lento da luz e mede quanto a cor muda de um ponto para o vizinho. Acima de 8 vira "poucas" e acima de 16, "muitas"; aí guarda também a cor da parte fina (a que aparece mais em cima) e da grossa.
- **Detalhes**: previsto e real em palavras (`ficDif`); manchas, brilho e escorrido, que a pessoa pode corrigir; tamanho da peça pronta, se ela veio de um molde; queima.
- **O que aprende**: esmalte pronto vira teste do Mostruário e receita ou mistura vira teste do simulador. Um teste por parte da peça; outra foto da mesma peça troca o teste, não soma. A argila lida acerta `simCor` (o pé fica na sombra, então só metade do escuro a mais conta) e as medidas entram em `retConf`, com `de`. Foto sem papel branco entra com menos peso (`semRef`) e não mexe na cor da argila.
- **Previsão dos esmaltes prontos** (`epFab`, `epResto`, `epPred`): primeiro a conta com as fotos do fabricante; depois os testes do ateliê, que mandam mais. Um teste só já leva a previsão a uns 94% da cor vista na mesma argila; quanto mais diferente a argila, menos. Com fina e grossa, o acerto muda com a espessura, e a peça em 3D ganha as manchas de verdade.
- **Esquecer esta foto** apaga os testes dela. A cor da argila e a retração ficam (mudam em Cores e em Moldes › Conferir).
- **Surpresa e privacidade**: peça surpresa (Lulux) ou fechada (Juliana) ensina sem levar a foto nem o nome para o Mostruário, e não aparece na estante que os outros veem. No ateliê da Juliana, aluno não mexe na argila (regra do banco). As regras do Firestore não mudaram.
- Não testado com foto de celular de verdade: os testes usam fotos desenhadas pelo próprio app, com cor e luz conhecidas.

## Pendências e limites conhecidos

- **Imagens do Ceramic Arts Network não aparecem** no álbum (o site não deixa mostrar as imagens fora dele). São 10 fichas sem foto. Solução atual: abrir o link, tirar print e adicionar em Editar.
- Confirmado no uso real: login, peças, fotos, foto do usuário. Não dá para testar daqui: login de verdade, câmera do celular e WhatsApp.
- Corante amarelo: pelo catálogo da Arte Brasil é o n.700. O `estoque-inicial.json` já foi corrigido; o cadastro que o Marcelo importou antes pode ainda dizer "n.70" (corrigir o nome na ficha).
- Conferir na etiqueta o final do nome do esmalte Azul Céu.
- O transparente alcalino é de 1000 °C e as argilas são de cerca de 1240 °C: confirmar com a professora antes de usar em queima alta.
- O PDF de especificações das argilas fica no site do fabricante; não há cópia no Lulux.
- Existe uma versão antiga dentro do Claude (artifact), com dados separados. Não é mais usada.

## Ideias guardadas para depois

Escola (ateliê da Juliana): já existem identidade por ateliê, aulas e turmas, pedidos de cadastro, peças em dois níveis, queimas, pesos, contas com Pix e configurações do ateliê. Faltam comentários da professora, mural, notícias e módulos opcionais. O que está feito e o que falta: `ESCOLA.md`. A lista original de ideias (decidido, sugerido e em aberto): `ESCOLA-ideias.md`.

## Como publicar uma mudança

1. Editar os arquivos em `lulux/`, no repositório `ratto`.
2. Se mudar `index.html`, `ateliers.js`, ícones ou imagens, subir o número do cache em `sw.js` **e o `var VERSAO` no fim do `index.html` para o mesmo número** (é a bolinha de versão no topo; ela compara com o `sw.js` publicado e fica colorida quando há versão nova; tocar nela limpa o cache e recarrega) (`lulux-v55`, e assim por diante). **Trocar também o número em `ateliers.js?v=NN`, que aparece no alto do `index.html` e na lista do `sw.js`**: sem isso o celular reaproveita o arquivo antigo por até 10 minutos (aconteceu na v41: o app novo abriu sem o aviso do estoque da Juliana).
3. Rodar os testes de `ceramica-fonte/testes/` (`testa_ratto.sh`) e publicar com `publica_ratto.sh`, que só publica se eles passaram. Não publicar por fora: a v42 saiu sem teste e o app ficou preso na tela de entrada nos dois ateliês.
4. Esperar uns 5 minutos e recarregar o site.
5. Se mudar `firestore.rules` (ou as regras de um ateliê), o Marcelo precisa colar e publicar as regras no console do Firebase daquele ateliê.

Os testes usam uma cópia local com um banco de mentira que obedece às regras: nunca testar nos dados de verdade.

## Preferências do Marcelo neste projeto

- Respostas em português, curtas.
- Gosta de ver uma prévia da tela antes de publicar mudanças de visual. Não gosta de tela com muitos botões antes do conteúdo.
- Sem palavras técnicas; passo a passo numerado quando for ele que tem que fazer.
- Se o uso do Claude chegar a 95%, parar e dar as instruções para continuar em outro chat.
- Terracota aprovada. Botões tortos aprovados. Não usar os temas das plaquinhas dele, só o jeito do corte.
