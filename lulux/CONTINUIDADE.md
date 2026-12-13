# Lulux — arquivo de continuidade

Atualizado em 13/12/2026. Serve para continuar o projeto em outra conversa sem perder nada.

## Como retomar em outro chat

Cole isto na nova conversa:

```
Vamos continuar o app Lulux (caderno de cerâmica).
O código está no repositório GitHub marceloratto/cifrAmem, na pasta lulux/.
Leia primeiro lulux/CONTINUIDADE.md, que explica tudo.
Responda em português, curto, pensando no celular.
```

## O que é

App de celular para registrar as peças de cerâmica feitas por hobby por Marcelo, Luciana e Felipe.
O problema que resolve: lembrar qual argila e quais esmaltes foram usados em cada peça, para repetir o que deu certo.

- Endereço: https://www.ciframem.com.br/lulux/
- Sem inteligência artificial dentro do app.
- Dados conjuntos: todos veem as mesmas peças, estoque e testes.

## Onde fica cada coisa

- Repositório: `marceloratto/cifrAmem`, pasta `lulux/`. Publicação pelo GitHub Pages, direto do ramo `main` (leva uns 5 minutos).
- Firebase: projeto **Atelier-Lulux** (`atelier-lulux`), só do Lulux. Usa Authentication (Google) e Firestore. Não usa Storage.
- Dono: `marceloratto71@gmail.com` (em `firebase-config.js` e em `firestore.rules`).

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | O app inteiro: estilos, telas e lógica num arquivo só |
| `firebase-config.js` | Configuração do Firebase e e-mail do dono |
| `firestore.rules` | Regras do Firestore (coladas à mão no console) |
| `seed.json` | 6 sites e 14 inspirações iniciais |
| `estoque-inicial.json` | 4 argilas, 8 matérias-primas, 2 esmaltes e a receita de verniz, lidos das etiquetas |
| `sw.js` | Cache para abrir sem internet. Hoje em `lulux-v14` |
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
| `pecas` | Fichas das peças |
| `argilas` | Argilas, com pacotes, temperatura, cone, ficha técnica, `fora` |
| `materiais` | Matérias-primas e pigmentos |
| `esmaltes` | Prontos e de receita própria (`versoes`, `lotes`), `fora` |
| `testes` | Mostruário: argila + esmalte + foto |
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
- Argila e esmalte "de fora do ateliê", direto na peça ou no cadastro.
- Materiais: compras, argilas, esmaltes, matérias-primas; receitas com versões e misturas.
- Testes de queima, fornadas (atualiza a etapa das peças), inspiração com filtros, sugestão e "fazer esta peça", sites com botão Traduzir.
- Fotos por Câmera ou Galeria.
- Visual: tons de barro, botões como placas de cerâmica tortas cortadas à mão, terracota nos principais, letras em baixo-relevo preenchidas de azul-cobalto, ícones nas abas, vaso do ícone na aba Peças.
- Ficha técnica das argilas Terra Nova (links do fabricante).

## Pendências e limites conhecidos

- **Imagens do Ceramic Arts Network não aparecem** no álbum (o site não deixa mostrar as imagens fora dele). São 10 fichas sem foto. Solução atual: abrir o link, tirar print e adicionar em Editar.
- Quase tudo foi conferido só em tela de teste, sem o Firebase de verdade. Falta confirmar no uso real: envio de fotos, foto do usuário, cadastro de Luciana e Felipe, atalho com o vaso no celular.
- Dúvida em aberto do Marcelo: "onde achamos as peças que cadastramos?". Ficou sem confirmação se as peças apareceram na aba Peças.
- Conferir nas etiquetas: número do corante amarelo ("n.70…") e o final do nome do esmalte Azul Céu.
- O transparente alcalino é de 1000 °C e as argilas são de cerca de 1240 °C: confirmar com a professora antes de usar em queima alta.
- O PDF de especificações das argilas fica no site do fabricante; não há cópia no Lulux.
- Existe uma versão antiga dentro do Claude (artifact), com dados separados. Não é mais usada.

## Ideias guardadas para depois

Versão para a professora e os alunos: identidade visual por ateliê, módulos opcionais, visibilidade em três níveis (privada, só a professora, todo mundo), comentários da professora, mural tipo Instagram, notícias de sites de cerâmica e agenda de aulas. O detalhe do que foi decidido, sugerido e deixado em aberto está em `lulux/ESCOLA-ideias.md`. Há também um documento do Claude chamado "Programa de cerâmica: resumo da ideia".

## Como publicar uma mudança

1. Editar os arquivos em `lulux/`.
2. Se mudar `index.html`, ícones ou imagens, subir o número do cache em `sw.js` (`lulux-v15`, e assim por diante).
3. Commit e push no ramo `main`.
4. Esperar uns 5 minutos e recarregar o site.
5. Se mudar `firestore.rules`, o Marcelo precisa colar e publicar as regras no console do Firebase.

Para testar sem Firebase: copiar o `index.html`, trocar o bloco de início (de `var cfg=window.LULUX_FIREBASE;` até o registro do service worker) por dados de mentira em `S` e abrir num navegador. Não publicar essa cópia.

## Preferências do Marcelo neste projeto

- Respostas em português, curtas.
- Gosta de ver uma prévia da tela antes de publicar mudanças de visual.
- Terracota aprovada. Botões tortos aprovados. Não usar os temas das plaquinhas dele, só o jeito do corte.
