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
- **Feito:** pedidos de cadastro. Quem entra com o Google e ainda não é aluno vê os horários e valores do folheto e manda nome, WhatsApp, plano (semanal ou quinzenal), dia, horário e recado. A professora vê um aviso, aceita (a turma certa já vem escolhida; se ainda não existe, o app cria), recusa ou chama no WhatsApp.
- **Feito:** WhatsApp e plano de cada aluno ficam numa ficha que só a professora vê (coleção `fichas`). O aluno vê só a própria conta.
- **Feito:** os alunos não veem compras nem estoque. Em Materiais aparecem só argilas e esmaltes, sem quantidade e sem editar. Nas regras, só a professora altera argilas, esmaltes e matérias-primas.
- **Sugestão:** fornadas só a professora altera.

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

**Feito (13/12/2026).** Cada peça tem "Quem pode ver esta peça": Privada, Só a Juliana ou Todo o ateliê. Vale nas regras do Firestore, não só na tela: o app nem recebe a peça que a pessoa não pode ver. As fotos seguem o nível da peça.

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
