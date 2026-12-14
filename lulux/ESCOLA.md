# Lulux para o ateliê da professora e os alunos

Atualizado em 13/12/2026. Plano da versão "escola", agora com o que já foi feito.

Marcas usadas:

- **Feito**: já está no programa.
- **Decidido**: o Marcelo pediu ou aprovou, ainda não feito.
- **Sugestão**: ideia do Claude que não chegou a ser confirmada.
- **Em aberto**: pergunta que ficou sem resposta.

## A ideia

A professora de cerâmica do Marcelo e da Luciana, Juliana Elael, usaria o programa com os alunos dela, com a cara do ateliê dela.

## Escola ou não

- **Decidido e feito:** cada ateliê é "escola" ou não (`escola` em `ateliers.js`). Não sendo escola, fica o caderno de sempre. Sendo escola, entra tudo o que está neste documento.
- **Feito:** o programa é um só. Atualizou, atualizou todos os ateliês.

## Ateliês e identidade visual

- **Feito:** cada ateliê tem nome, logo, cores, letras e ícone do celular próprios.
- **Feito:** Ateliê Juliana Elael com petróleo, areia e creme (do folheto e do logo dela), letra Andika e o logo redondo limpo.
- **Feito:** endereço curto: https://www.ciframem.com.br/juliana/
- **Feito:** cada ateliê usa o seu próprio projeto Firebase (dados, alunos e fotos separados).
- **Feito:** e-mail da Juliana (julianaelael.atelie@gmail.com) como administradora, em `ateliers.js` e nas regras.
- **Feito:** ícone do celular com o símbolo dela (espiral areia sobre petróleo).
- **Feito:** aviso "Instale o app no celular". No Android instala direto; no iPhone mostra o passo a passo do Safari.
- **Falta:** criar o projeto Firebase da Juliana.

## Professora como administradora

- **Feito:** quem está em `donos` administra: aceita alunos, monta turmas e horários.
- **Decidido (13/12/2026):** só a Juliana administra o ateliê dela. O Marcelo saiu de `donos` e entra como aluno. Para testar o lado da professora, ele usa a prévia com dados de mentira. O financeiro fica só entre a Juliana e cada aluno.
- **Feito:** pedidos de cadastro. Quem entra com o Google e ainda não é aluno vê os horários e valores do folheto e manda nome, WhatsApp, plano (semanal ou quinzenal), dia, horário e recado. A professora vê um aviso, aceita (a turma certa já vem escolhida; se ainda não existe, o app cria), recusa ou chama no WhatsApp.
- **Feito:** WhatsApp e plano de cada aluno ficam numa ficha que só a professora vê (coleção `fichas`). O aluno vê só a própria conta.
- **Feito:** os alunos não veem compras nem estoque. Em Materiais aparecem só argilas e esmaltes, sem quantidade e sem editar. Nas regras, só a professora altera argilas, esmaltes e matérias-primas.
- **Feito:** queimas e contas só a professora vê e altera (regras do Firestore).
- **Feito:** Configurações do ateliê (botão no nome da Juliana, em Queimas e em Contas): ligar ou desligar o controle de horários (aba Aulas) e o financeiro (aba Contas e valores), modo de cobrança, valores, Pix e nomes das etapas.

## Queimas, pesos e contas (feito em 13/12/2026)

- **Etapas da peça na escola:** Modelada, Secando, Na queima de biscoito, Biscoito, Esmaltada, Na queima de esmalte, Pronta. A Juliana troca os nomes em Configurações; por dentro o app guarda sempre os nomes originais.
- **Queimas (aba Fornadas, que vira Queimas e só a professora vê):** cadastro dos ateliês de queima com o prazo de costume; remessa com tipo, ateliê, data de envio, previsão de volta (sai do prazo), peças escolhidas e outras peças sem ficha. Ao enviar, as peças passam para "Na queima" e o aluno vê onde estão e quando voltam. "Voltou da queima" pede o peso de cada peça, leva as peças para Biscoito ou Pronta e abre os botões de WhatsApp por aluno e um aviso para o grupo.
- **Aviso no app:** o aluno vê "Sua peça voltou da queima" até tocar em Ok (vale por 14 dias).
- **Pesos:** em kg com três casas. Peso cru (o aluno ou a Juliana), peso do biscoito e peso pronta (só a Juliana; as regras barram o aluno). Se digitar mais de 50, o app entende gramas.
- **Cobrança:** padrão "tudo junto", R$ 65 por kg do biscoito (cobre argila e queimas). Opção "separado": argila pelo peso cru, biscoito e esmalte com valores próprios. A conta soma os kg do mês, multiplica e corta nos centavos, como no caderno da Juliana (3,573 kg × 65 = R$ 232,24).
- **Contas (aba nova):** a Juliana vê cada aluno no mês com a prévia (mensalidade da turma + peças pesadas no mês + lançamentos), lança o que faltar (peças pelo peso, valor ou desconto), fecha a conta, marca como paga e manda pelo WhatsApp. "Quem está devendo" junta as contas fechadas e não pagas.
- **Aluno:** vê as próprias contas, copia o Pix copia e cola (com o valor, gerado no app pela chave da Juliana) ou a chave, e toca em "Já paguei"; a Juliana recebe o aviso.
- Coleções novas: `fornos`, `lancamentos`, `contas`, `config` (documento `geral`).

## Agenda de aulas

- **Feito:** dados do folheto em `ateliers.js` (`aulas`): turmas de terça a sábado, manhã 10h–12h, tarde 14h–16h, noite 18h–20h (consultar disponibilidade); quinzenal R$ 180 e semanal R$ 300; aulas de 2 horas; argilas e queimas à parte.
- **Feito:** turmas com dia, horário, vagas por aula e alunos. A frequência é de cada aluno: semanal, ou quinzenal a partir de uma data. Na mesma turma convivem os dois.
- **Feito:** botão "Criar as turmas do folheto" (15 turmas de uma vez) e grade de horários por dia, com alunos e turma lotada.
- **Feito:** total previsto das mensalidades, só para a professora.
- **Feito:** aulas marcadas fora das turmas (reposição, aula experimental, vale-presente), com alunos e convidados sem cadastro.
- **Feito:** a professora vê os próximos 7 dias com quem vem em cada aula e pode cancelar só uma aula (feriado, por exemplo).
- **Feito:** o aluno vê as suas próximas aulas.
- **Em aberto:** registrar presença e falta?
- **Em aberto:** o aluno pedir reposição pelo app?

## Quem vê a peça do aluno

**Mudou em 13/12/2026:** o Marcelo decidiu que não existe peça que a Juliana não veja, porque complica a organização. Ficaram dois níveis: "Só a Juliana" (os colegas não veem) e "Todo o ateliê". A professora vê todas as peças.

**Feito antes (13/12/2026).** Cada peça tem "Quem pode ver esta peça": Privada, Só a Juliana ou Todo o ateliê. Vale nas regras do Firestore, não só na tela: o app nem recebe a peça que a pessoa não pode ver. As fotos seguem o nível da peça.

- Aluno: começa em "Só a Juliana". Professora: escolhe entre Privada e Todo o ateliê.
- Aba Peças com "Minhas peças" e "Do ateliê" (para a professora, "Dos alunos").
- A professora muda a etapa das peças que os alunos abriram para ela (depois da queima, por exemplo), mas não edita o resto.
- Quem é a professora fica em `professoras` (ateliers.js) e em `professora()` (regras). O Marcelo administra o ateliê, mas não vê as peças "só a Juliana".
- Falta: comentário da professora na peça.

**Decidido:** o aluno escolhe, peça por peça, entre três níveis.

| Nível | Quem vê |
| --- | --- |
| Privada | Só o aluno. Nem a professora vê |
| Só a professora | O aluno e a professora |
| Todo mundo | A escola toda |

- **Decidido:** a professora pode deixar comentário na peça que o aluno abrir para ela.

## Mural da escola

- **Decidido:** uma parte tipo "Instagram de cerâmica", onde os alunos publicam as peças e comentam as dos outros.
- **Sugestão:** a peça marcada como "todo mundo" aparece sozinha no mural, com a foto final. Colegas curtem; a professora pode apagar postagens e comentários.

## Notícias

- **Decidido:** o mural traz notícias de sites de cerâmica, com foto grande, título embaixo e botão "Traduzir" (Google Tradutor, sem IA no app).
- **Sugestão:** a professora também posta avisos, dicas e links (feira, data da próxima queima).
- Fontes levantadas: Ceramic Arts Network (Ceramics Monthly) e Ceramics Now, em inglês; Buongiorno Ceramica, MIC Faenza, Artribune e Finestre sull'Arte, em italiano.
- **Em aberto:** quais desses sites liberam a leitura automática. As imagens do Ceramic Arts Network não carregaram no álbum do Lulux; as da Artribune carregaram.

## Módulos opcionais

- **Decidido:** o controle de argilas e de estoque vira opcional, ligado ou desligado pela professora.
- **Sugestão:** o mesmo para receitas de esmalte e matérias-primas.

## Catálogo e QR code

- **Feito (nos dois ateliês):** catálogo da Arte Brasil com 424 produtos no cadastro de argila, esmalte e matéria-prima. Para atualizar: `python catalogo/atualizar-artebrasil.py`.
- **Feito:** botão "Ler QR code" (câmera ou foto).
- **Em aberto:** o que traz o QR das embalagens de argila. Falta uma foto da etiqueta para ajustar.

## Regras gerais que continuam valendo

- Sem inteligência artificial dentro do app.
- O álbum de inspiração é alimentado à mão; para renovar, pedem uma busca ao Claude.

## Cuidados técnicos

- **Fotos:** ficam dentro do Firestore (1 GB grátis por projeto). Com uma turma inteira, isso enche; vai precisar de outro lugar para as fotos, possivelmente pago.
- **Leituras:** o plano grátis tem limite diário de leituras. Com muitos alunos abrindo o app, pode ser preciso carregar só as peças de cada um.

## Privacidade entre alunos (decidido em 13/12/2026)

- **Decidido:** o colega vê só a foto, o nome da peça e quem fez. Argila e esmaltes aparecem só se o autor marcar "Mostrar argila e esmaltes para os colegas".
- **Decidido:** peso e valor nunca aparecem para outros alunos. Eles ficam na coleção `pesos`, que as regras do Firebase deixam ler só o autor e a professora.
- **Decidido:** o aluno não vê dados dos outros alunos. Ele lê só a própria ficha e a própria foto (`pessoas`, `avatares`) e só as turmas e aulas em que está. Na aula aparece "2 alunos, com você", sem nomes.
- **Decidido:** o aluno não tem a aba Materiais. Ao cadastrar uma peça, as listas de argila e esmalte já trazem o que a professora cadastrou.
- Etapa, data, técnica e anotações da peça de um colega ficam escondidas na tela. Elas continuam no registro da peça; separar por completo pediria uma coleção "vitrine" só com o que é público.

## Ajuda (botão ?)

- O botão "?" no alto abre "Como usar", com um assunto por vez, ícone, passo a passo e exemplo.
- Os assuntos mudam conforme quem usa: família (Lulux), aluno ou professora. Os valores do exemplo saem das configurações do ateliê.
- Ao mudar um botão de nome, conferir o texto da ajuda (função `A.ajuda` em `index.html`).
