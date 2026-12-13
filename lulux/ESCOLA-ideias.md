# Lulux para o ateliê da professora e os alunos

Atualizado em 13/12/2026. Reúne o que foi conversado e **ainda não foi implementado**. Hoje o Lulux atende só Marcelo, Luciana e Felipe.

Cada item está marcado assim:

- **Decidido**: o Marcelo pediu ou aprovou.
- **Sugestão**: ideia do Claude que não chegou a ser confirmada.
- **Em aberto**: pergunta que ficou sem resposta.

## A ideia

A professora de cerâmica do Marcelo e da Luciana deve querer usar o programa quando vir os dois usando. Ela usaria com os alunos dela, com a cara da escola.

## Ateliês e identidade visual

- **Decidido:** o programa precisa ter identidade visual adaptável: fácil de deixar com a identidade do Marcelo e fácil de deixar com a da professora.
- **Decidido:** a professora usa e compartilha com os alunos dela.
- **Sugestão:** organizar o programa em "ateliês". O do Marcelo e o da professora seriam dois ateliês, cada um com nome, logo e cores próprios.

## Módulos opcionais

- **Decidido:** o controle de argilas e de estoque vira opcional. É uma configuração que a professora liga ou desliga.
- **Sugestão:** o mesmo vale para receitas de esmalte e matérias-primas.

## Quem vê a peça do aluno

**Decidido:** o aluno escolhe, peça por peça, entre três níveis.

| Nível | Quem vê |
| --- | --- |
| Privada | Só o aluno. Nem a professora vê |
| Só a professora | O aluno e a professora |
| Todo mundo | A escola toda |

- **Decidido:** privada é privada de verdade, sem exceção para a professora.
- **Decidido:** a professora pode deixar comentário na peça que o aluno abrir para ela.

## Mural da escola

- **Decidido:** uma parte tipo "Instagram de cerâmica", onde os alunos publicam as peças e comentam as peças dos outros.
- **Sugestão:** a peça marcada como "todo mundo" aparece sozinha no mural, com a foto final.
- **Sugestão:** os colegas também podem curtir.
- **Sugestão:** a professora pode apagar postagens e comentários.

## Notícias

- **Decidido:** o mural traz notícias de sites de cerâmica, do jeito que a Agenda Pastoral faz com o Vatican News.
- **Decidido:** notícia em inglês é bem-vinda. O que mais interessa é a foto que vem junto.
- **Decidido:** a foto aparece grande, com o título embaixo.
- **Decidido:** um botão "Traduzir" abre a matéria em português pelo Google Tradutor, sem custo e sem IA no app.
- **Sugestão:** a professora também posta avisos, dicas e links no mural, como feira de cerâmica ou data da próxima queima.
- Fontes levantadas: Ceramic Arts Network (revista Ceramics Monthly) e Ceramics Now, em inglês. Em italiano: Buongiorno Ceramica, MIC Faenza, Artribune e Finestre sull'Arte.
- **Em aberto:** confirmar quais desses sites liberam a leitura automática das matérias. Atenção: no álbum de inspiração, as imagens do Ceramic Arts Network não carregaram dentro do Lulux; as da Artribune carregaram.

## Agenda de aulas

- **Decidido:** o cadastro do aluno guarda o dia de aula, a frequência e as datas marcadas.
- **Decidido:** a professora tem uma agenda para controlar as datas das aulas dos alunos.
- **Sugestão:** a professora vê a agenda da semana com quem vem em cada dia, e o aluno vê as próximas aulas dele.
- **Em aberto:** registrar presença e falta?
- **Em aberto:** remarcar aula de reposição?

## Regras gerais que continuam valendo

- **Decidido:** sem inteligência artificial dentro do app.
- **Decidido:** o álbum de inspiração é alimentado à mão; quando quiserem renovar, pedem uma busca ao Claude.

## Ordem de construção

- **Sugestão:** fazer a escola como segunda etapa, depois da versão da família.
- **Decidido:** em 13/12/2026 o Marcelo mandou construir só a versão para ele e a Luciana, sem a parte da escola. O Felipe entrou depois como usuário.
- **Em aberto:** quando começar a etapa da escola.

## O que o Lulux de hoje já tem e ajuda

- Entrada com conta Google e cadastro de usuários pelo dono.
- Foto de cada usuário.
- Peça "surpresa", escondida dos outros. É o embrião do nível "privada".
- Material "de fora do ateliê", que não mexe no estoque.
- Álbum de inspiração e lista de sites com botão Traduzir.

## O que precisa mudar para a escola existir

Avaliação técnica do Claude, ainda não discutida com o Marcelo:

- **Separar os dados por ateliê.** Hoje todas as coleções são de um ateliê só. Cada ateliê precisa das suas próprias peças, materiais, mural e usuários.
- **Papéis.** Hoje existe dono e membro. A escola precisa de professora e aluno, com permissões diferentes.
- **Privacidade de verdade.** Hoje a peça surpresa é escondida só pelo app. Para "nem a professora vê", as regras do Firestore precisam barrar a leitura.
- **Fotos.** Hoje as fotos ficam dentro do Firestore, que serve para três pessoas. Com uma turma inteira, o volume cresce e pode pedir outro lugar de armazenamento, possivelmente pago.
- **Identidade visual.** As cores e o logo estão fixos no código. Precisam virar configuração do ateliê.
- **Notícias automáticas.** Precisam de uma rotina que busque as manchetes de tempos em tempos, como a da Agenda Pastoral.
- **Comentários e mural.** São coleções e telas novas.
