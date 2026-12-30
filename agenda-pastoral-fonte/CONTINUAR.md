# Agenda Pastoral Familiar — arquivo de continuidade

Escrito em 07/12/2026, na versão **212** da agenda (atualizado em 30/12/2026, versão **225**), para continuar o trabalho em outra conta do Claude sem perder contexto. Quem ler isto (pessoa ou Claude) deve conseguir retomar de onde parou.

**Como usar:** numa conversa nova, anexe este arquivo (ou peça para ler `agenda-pastoral-fonte/CONTINUAR.md` no repositório) e diga: "Leia o arquivo de continuidade da Agenda Pastoral e siga as regras de trabalho dele."

---

## 1. O que é o projeto

- **Agenda Pastoral Familiar**, do Regional Leste 1: calendário litúrgico + eventos, avisos, escalas, cadastro e relatórios da Pastoral Familiar.
- Dono e administrador: **Marcelo Ratto**, coordenador do Decanato Nossa Senhora do Amor Divino; paróquia Nossa Senhora do Amor Divino – Corrêas (Diocese de Petrópolis).
- Site no ar: https://www.ciframem.com.br/agenda-pastoral/ · Manual público: https://www.ciframem.com.br/agenda-pastoral/manual.html
- É gratuita. Só entra quem é da Pastoral Familiar (login Google + cadastro aprovado).
- Nesta agenda só existe a Pastoral Familiar; "pastoral" e "paróquia" são a mesma coisa (a paróquia é a base da árvore).

## 2. Onde está o código

- Repositório GitHub: `marceloratto/ciframem` (GitHub Pages, ramo `main`). **A conta nova do Claude precisa de acesso de escrita a esse repositório** (convite de colaborador no GitHub, como foi feito antes).
- O mesmo repositório tem outros projetos e recebe commits automáticos ("Notícias atualizadas") e de outras conversas. **Sempre** `git pull --rebase` antes de mexer e antes de publicar.
- `agenda-pastoral-fonte/index.html` — **a fonte** (um arquivo só, ~1 MB). É aqui que se edita.
- `agenda-pastoral/` — o site publicado (gerado; não editar o `index.html` daqui à mão).
  - `firestore.rules` — regras do Firebase (o Marcelo cola no console; ver item 6).
  - `manual.html` — manual público (editado direto aqui; está na lista de arquivos do `sw.js`).
  - `em-familia/` — página pública do link "Em família" (v220), editada direto aqui: `index.html`, letras Alegreya (licença OFL) e `og.jpg` (prévia do WhatsApp).
  - `sw.js`, `firebase-config.js`, `noticias.json`, ícones.
- Os outros `.js` soltos em `agenda-pastoral-fonte/` (`app.js`, `ui.js`, …) são antigos; o que vale é o `index.html`.
- Backend: **Firebase** (Auth com Google + Firestore). Não há servidor próprio nem Cloud Functions: lembretes e alertas são gerados no aparelho, quando a pessoa abre a agenda.

## 3. Regras de trabalho combinadas com o Marcelo (valem sempre)

1. Respostas **curtas, em português, pensadas para ler no celular**.
2. **Mostrar rascunho antes** de mudança maior; ele costuma responder em itens numerados curtos.
3. **Antes de publicar, rodar a conferência geral** (item 5) e os testes do assunto.
4. Em toda versão, dizer **se precisa publicar regras novas no Firebase** ou não.
5. Dizer com clareza o que foi testado e o que não foi. Nada é conferido no site no ar nem no celular dele: dizer isso.
6. Quem usa a agenda são pessoas com pouca prática de celular: textos simples, ajuda detalhada, botões à vista (ele já teve dificuldade para achar botões escondidos em "Mais ações").
7. Ícone de data tem de mostrar a data real do evento.
8. Manual e exemplos: podem usar nomes reais de lugares e paróquias, **nunca nomes ou imagens de pessoas**.
9. Ele é sensível a limite de uso: evitar trabalho desnecessário; se ele pedir pausa até certa hora, respeitar.
10. **Chave da YouVersion Platform:** ele mandou uma App Key uma vez, usada só numa verificação de leitura no navegador dele. **Não guardar no site, no repositório nem em memória, e não repetir em respostas.** Se precisar, ele cola de novo.
11. A cada mudança visível, atualizar a **ajuda** (botão "?") e, se couber, as **Novidades** e o **manual**.

## 4. Como o arquivo é organizado e como editar

- O script fica dentro de `<script>{ … }</script>` (um bloco). Por isso `let/const/async function` têm escopo de bloco; `var` e `function` comuns são globais.
- Editar com scripts Python de troca exata, conferindo a contagem:
  ```python
  def rep(old,new,n=1):
      global s; assert s.count(old)==n,(old[:60],s.count(old)); s=s.replace(old,new)
  ```
- Buscar com Python (não `grep` com `$(` ou `?`), imprimindo pouco contexto.
- Conferir sintaxe depois de cada edição:
  ```bash
  node -e "const s=require('fs').readFileSync('agenda-pastoral-fonte/index.html','utf8');new Function(s.slice(s.indexOf('<script>{')+8,s.lastIndexOf('</script>')));console.log('ok')"
  ```
- A ajuda fica em `openHelp()` (funções auxiliares `S(título, html, palavras)`, `P(passos…)`, `EX(exemplo)`, `G(grupo)`); as Novidades são a primeira lista dela.
- **Cuidado com nomes de classe CSS**: já houve colisão (`.avt` existia) que criou "bolas" na tela, e outra (`.fp` era do cartão de Notícias e do feriado, hoje `.ferp`) que deixou os cartões colados e rosados até a v224. Procurar antes de criar classe nova.
- Não usar `<form>` dentro do formulário do evento (`#fe`): o navegador descarta formulário aninhado.

## 5. Como publicar e como testar

**Publicar** (carimba a versão, monta o site, sobe o cache do `sw.js`, faz commit e push):
```bash
cd <repo> && git stash -q -u && git pull --rebase -q origin HEAD && git stash pop -q && \
AGP_TRAILER=$'<linhas de atribuição do commit>' agenda-pastoral-fonte/release.sh "vNNN: o que mudou"
```
O script imprime a versão publicada (`var APPV='NNN · data hora'`). Na fonte, `APPV` é `'__V__'`.

**Testes** (pasta `agenda-pastoral-fonte/testes/`; na conversa original ficavam em `/tmp/t`):
- Usam Playwright + Chrome, com a rede bloqueada e o Firestore simulado (`db` falso).
- Cada teste copia o `index.html` para `agenda-pastoral-fonte/_tNN.html`, injeta `window.T={…}` antes do marcador `// ===== Cantinho do carinho`, roda e apaga o arquivo.
- **Os caminhos estão fixos** (`/home/claude/ciframem/…`, `/opt/npm-tools/node_modules/playwright`, `/usr/bin/google-chrome`): ajustar ao ambiente novo.
- Conferência geral (clica em tudo e conta erros): `node crawl.js <caminho do index.html> | grep -i -E "cliques|erro"` → último resultado (30/12/2026): `cliques 891 erros 0`; o número de cliques varia (já deu 983 no mesmo dia), o que importa é `erros 0`. Leva alguns minutos. Não pega erro visual.

| Teste | Assunto | Situação |
|---|---|---|
| t46 | Avisos / "Quem vê" | 24 ok |
| t47 | Agendas sem "PF" | 13 ok |
| t48 | Quem altera evento | 16 ok |
| t49 | Meu cadastro | **desatualizado** (anterior à v192; não roda) |
| t50 | Relatório PDF/HTML (precisa do jsPDF local) | ok na época |
| t51 | Escala por turnos | 7 ok |
| t52 | "Quando: Escala" e foto com zoom | ok |
| t53 | Foto ao lado do nome (avatares) | ok |
| t54 | "Vou" abre a escala | ok |
| t55 | Importar horários das missas | ok |
| t56 | Cancelar evento e avisos parecidos | 18 ok |
| t57 | Evento online | 11 ok |
| t58 | Link pelo quadro "Reunião online" | 6 ok |
| t63 | "Em família" no aplicativo (usa `fdb.js`, um Firestore em memória, `msg-familia.txt` e `arte-teste.png`; com o jsPDF local testa também o PDF) | 89 ok |
| t64 | Página do link "Em família" (servidor local e Firestore simulado) | 33 ok |
| t65 | Lista Compartilhar do Android: o que chega, login, termos, prévia, repetida, manifesto e `sw.js` (servidor local); botão Colar o link | 81 ok |
| t66 | Dar parabéns: escrever, sugestões, casal, aviso, ♥, agradecer, apagar, bodas, véspera, tempo real, telas (usa o `fdb.js`, que agora simula `increment`, `arrayUnion` e `arrayRemove`) | 85 ok |

## 6. Firebase: regras

- O Claude não publica regras. O Marcelo copia `agenda-pastoral/firestore.rules` para **Firebase › Firestore › Regras**, trocando `SEU_EMAIL@gmail.com` (linha 7) pelo e-mail de administrador dele.
- As regras não podem ser testadas fora do Firebase; escrever só com construções já usadas no arquivo (ternário com parênteses, `.get(k, padrão)`, `matches`, `lower`).
- **Pendente de confirmação:** não sei se ele já colou a versão atual. Ela é necessária para: coordenadores alterarem eventos (v189), Meu cadastro (v190/192), foto no cadastro, e **fotos ao lado do nome — coleção `avatares` (v204)**. As versões 205 a 212 não mudaram regras.
- Se o console recusar as regras, pedir a mensagem de erro.

## 7. Conceitos centrais do código

**Árvore e visibilidade ("quem vê o quê")** — Regional › Diocese › Decanato › Paróquia.
- Funções: `visNovo`, `visOkFor(ME,e,cargo)`, `evVisOk`, `evLoc/memLoc`, `coordNv`, `isCoordM`, `evNivel`, `nivelDe`, `visLabel`, `pubTxt`, `nivFrase`, `acompVe`, `evMeu(e)`, `avMeu(a)`.
- Componente "Quem vê" (eventos, avisos, enquetes, orações): `qvHTML`, `qvStart({cur,livre})` → `{ag,nv,pub,niv,paroquia,decanato,diocese,refs}`.
- Agendas: `pf-paroquia` (Paróquia), `pf-decanato`, `pf-diocese`, `pf-regional`, `pf-brasil`; antigas `paroquia` e `musica` marcadas `velha:1`. `AGNIV` dá o nível de cada uma.
- Quem altera um evento: quem criou, administrador, e coordenador da área que organiza ou de cima — `evCoord(e,M)`; no cliente, `evPodeAlt(e)`.
- Notícias: lembretes e avisos só da própria área; fotos de eventos aparecem para todos.
- Filtros por nível: `NVFIL` (Todos, Regional, Diocese, Decanato, Paróquia). Onde há "Todos", não há "Brasil".

**Cadastro** — `openMeuCad()`, `cadMudaErro(V,N)` (não pode subir de nível nem virar coordenador sozinho; mudar de unidade é livre), foto com recorte `fotoAjuste`, miniatura pública em `avatares/{email}` (`avSync`, `avSpan`).

**Escala por turnos** — documento `escalas/{idDoEvento}-turnos` com `turnos:[{id,d,h,hf,t,min,p:[{uid,nome}]}]`; `escTDoc`, `openEscT(k)`; "Quando: Escala (turnos)" grava `esc:true`; "Vou" em evento com turnos abre a escala; `misHoras(texto,diaDaSemana)` lê o texto livre "Horário das missas" do Caderno das paróquias (`parDados(p).mis`).

**Cancelamento (v208/209)** — `e.canc={motivo,por,porNome,sol,em}` (evento todo) ou `e.cancD[data]` (uma data de evento repetido); `evCanc`, `cancTag`, `cancTit`, `cancBox`; `put()` preserva esses campos ao editar; lembretes param; `evRelac(e)`/`evRelacAviso` procuram avisos e recados parecidos ao cancelar ou excluir.

**Evento online (v210/211)** — `e.onde` (`''` presencial, `'on'` online, `'mix'` os dois), `e.link`, `e.linkObs`; `linkOk`, `onlBox`, `onlForm`, `icoE`, `ondeTxt`. O link **não** entra em páginas públicas (`locFull` devolve só "Online").

**Em família (v220)** — momento que cada família vive em sua casa (consagração, terço, novena). `e.fam={conv,passos[],leit,orT,orac,rec}`, com `e.onde`, `e.local` e `e.sede` vazios (versões antigas do app mostram como evento sem local). Funções `fam*`; `famLe` separa a mensagem do WhatsApp (título, dia pelo calendário litúrgico, passos, leitura, oração) e troca "Amanhã"/"Hoje" pela data. Cópia pública em `formularios/fam-{id}` (com a arte, até ~200 KB, **sem nomes nem e-mails**), lida sem login por `em-familia/?{id}` (REST; se falhar, SDK). A lista `FORMS` só assina documentos com `aberto`, para não baixar as artes. "Fizemos" = `rsvp` 'sim' com `paroquia`, `fk` (chave do casal: conta uma família) e `foto`. Fotos das famílias = `posts` com `ev` e **sem** `quando` (não entram nas 40 de Notícias; ficam no álbum do evento), nome do documento `fam-{tempo invertido}-…` para vir a mais nova primeiro. Cancelar, reativar, excluir e trocar para Presencial atualizam a cópia pública. `#em-familia-{id}` abre o evento na agenda. **Fizemos sem cadastro (v221)**: `formularios/fz-{id}` (`aberto`, `pars` = paróquias para escolher) abre a contagem; a página grava um documento por celular em `inscritos` (`form='fz-{id}'`, só com a paróquia; passa pela regra das inscrições públicas). Só a coordenação lê `inscritos`: `famSoma`, no aplicativo de quem pode alterar o evento, soma e grava em `fz-{id}` o total por data (`d`) e o geral (`tg`, `tp`), que todos leem; por isso o total anda quando alguém da coordenação está com a agenda aberta (15 a 45 s). Paróquia fora da lista vira "não informada". **Não precisou de regra nova no Firebase.**

**Lista Compartilhar do Android (v223)** — ele chama a aba Notícias de "insta da agenda". `manifest.webmanifest` tem `share_target` com **GET** (`comp_t`, `comp_x`, `comp_u`); **não trocar para POST nem pedir arquivos**: com POST a instalação pelo navegador da Samsung falha. Na abertura, `compLe` limpa o endereço na hora (antes da contagem de acessos), `compSep` separa link, título e texto e guarda em `agp-comp` por 30 minutos; `compRoute` espera o login, os termos e a tela livre, e abre `openPub({rec:true})` com a prévia. Nada é publicado sem o toque em Publicar. O `sw.js` busca a página sem o `?comp_…` (o conteúdo não vai para o servidor) e passou a guardar uma cópia só por página, sem o `?…`. `pubLink` limpa o endereço; `igCurto` = `instagram.com/share/…`, que não traz o código da publicação e vira o botão "Ver no Instagram"; `postEmb` monta a publicação no cartão e na prévia. Só aparece na lista com o ícone instalado pelo Chrome ou pelo navegador da Samsung; quem já tinha o ícone recebe a mudança em um ou dois dias, ou desinstala e cria de novo. No iPhone não existe (o Safari não aceita); lá vale o botão **Colar o link** (v224, `#pb-cola`), que lê o link copiado e abre a mesma janela enxuta.

**Dar parabéns (v225)** — decisões do Marcelo em 30/12/2026: as frases prontas viram **sugestões que a pessoa muda**; **todos os agentes leem**; o cartão fica **7 dias** em Notícias; foto e áudio ficaram para depois. Funções `bd*` (perto de `bdKey`). Cada mensagem é um documento em `comentarios` (`post`=chave da festa, `nome`=assinatura, `pb:1`, `par`, `cj`=cônjuge que assinou junto); o ♥ é um comentário com `am`={id}; o agradecimento, com `agr:1`. `reacoes/{chave}`: `likes`=quem já mandou, `ncom`=total de comentários (com `increment`); quando `ncom` muda, a lista é marcada como velha (`BDV`) e recarregada sem sumir da tela. Não precisou de regra nova. `bdPrim` acha o nome de chamar ("Pe. João", "Maria das Graças"). Quadro no Início: 7 dias, ou até 30 se houver mensagem não lida (`agp-bdlid`). WhatsApp do aniversariante continua **cancelado** (não oferecer).

**Outros** — relatório de um evento em PDF/HTML (`openRelEv`, `mkPdf`); INAPAF Pegue e Pague só para administrador; selo de versão no PC é botão de atualizar (`#vtagb`); login Google com alternativa por redirecionamento.

## 8. Histórico das versões desta etapa

| Versão | O que entrou |
|---|---|
| 186 | Pegue e Pague do INAPAF só para administrador |
| 187 | Avisos, enquetes e orações com a mesma tela "Quem vê" |
| 188 | Agendas sem "PF" |
| 189 | Coordenadores da área e de cima alteram eventos (regras) · texto do cantinho |
| 190 | Meu cadastro (regras) |
| 191 | Endereço da matriz vindo do Caderno das paróquias |
| 192 | Mudança de unidade livre no Meu cadastro · desenho da árvore na ajuda |
| 193 | Alternativa de login Google (Samsung A26, `auth/network-request-failed`) |
| 194–195 | Relatório de um evento em PDF/HTML com fotos e filtros · caixinha com foto |
| 196–198 | Sem "Brasil" onde há "Todos" · correção das "bolas" (classe `.avt`) |
| 199–203 | Escala por turnos · "Quando: Escala (turnos)" · foto com zoom |
| 204 | Foto no lugar das iniciais (regras: `avatares`) · "Vou" abre a escala |
| 205 | Ajuda atualizada |
| 206 | Manual público + botão na ajuda |
| 207 | Importar horários das missas na escala · manual diz que é gratuito |
| 208 | Cancelar evento com motivo, quem cancelou e quem pediu |
| 209 | Motivo na lista · conferência de avisos/recados parecidos |
| 210 | Evento online (três opções, link e senha) |
| 211 | Ícone de vídeo · incluir link tocando no quadro |
| 212 | Selo de versão com ícone de atualizar, no PC |
| 213–214 | Colar convite do Zoom, Meet ou Teams no evento |
| 215 | Backup feito por um administrador vale para todos (`config/backup`) |
| 216 | Link do resumo da reunião online, por data (`atas.rsmLink`) |
| 217 | Colar foto em Resultado e fotos · botão "Ver ata" na tela do evento |
| 218 | Setas do mês fixas · cabeçalho não sai da tela em telas médias |
| 219 | Cobrança do backup só depois de o servidor responder |
| 220 | **Em família**: convite para rezar em casa, com link sem login, Fizemos, álbum e relatório |
| 221 | Em família: quem não tem cadastro marca Fizemos na página do link, dizendo só a paróquia |
| 222 | Em família: copiar o link e passo a passo para o Instagram, na tela Mandar o convite |
| 223 | A agenda na lista **Compartilhar** do Android: publicação do Instagram (carrossel inteiro) ou vídeo do YouTube abre pronta em Publicar em Notícias |
| 224 | Botão **Colar o link** em + Publicar (para o iPhone, que não tem a lista), com a prévia e "Trocar o link" |
| 225 | **Dar parabéns** por escrito (botão único em Notícias, Início e calendário; sugestões; casal assina junto; aviso ao aniversariante, ♥ e Agradecer a todos) · cartões de Notícias com espaço e fundo normal · Notícias não trava mais com comentário em item sem curtida |

Decisões que ele tomou e não devem ser refeitas: WhatsApp do aniversariante no aviso foi **cancelado** (exigiria mudar os termos de uso); avaliação do INAPAF é por dia (por isso pede voto duas vezes); turnos são criados depois de salvar o evento.

## 8b. Skill da Alexa (em andamento, dez/2026)

Tudo em `agenda-pastoral-fonte/alexa/` — ler `alexa/GUIA-ALEXA.md`. Skill "Agenda Pastoral", pt-BR, criada pelo Marcelo no console da Amazon. A Amazon parou de criar skills Alexa-hosted em 8/12/2026: o código roda numa **Edge Function da Supabase** (`alexa-agenda`, no projeto Supabase do Matarello), gerada por `alexa/gerar-supabase.js`; confere assinatura da Alexa e Skill ID (segredo `AGENDA_ALEXA_SKILL_ID`). Login: vinculação de conta com o **Google** (cliente Web criado pelo Firebase); a skill troca o token por login do Firebase e lê o Firestore como a própria pessoa, então as regras valem. `core.js` é **gerado** do `index.html` (`node alexa/gerar-core.js`). Fase 1 (ouvir) pronta. **Versão 2 (20/12/2026)**: conversa com "quer saber mais?" e "quer ouvir os outros?", busca pelo nome, avisos + ciente, aniversários, liturgia, escala (meu turno, vagos, assumir), presença por voz com confirmação e lembretes da própria Alexa (1 h antes; dia inteiro 8h) — sem regras novas no Firebase. Teste simulado: `node agenda-pastoral-fonte/testes/teste-alexa.js` (65 conferências). Guia para os testadores: `alexa/guia-testadores.html` → PDF com `alexa/gerar-guia-pdf.js` (o PDF não fica no repositório). Ainda a fazer: criar evento por voz. A skill continua em teste por um tempo; a ajuda do app não fala dela de propósito. Plano combinado: testar com um grupo pequeno (beta, até 500, vence em 90 dias) e depois publicar na loja. Política de privacidade: `agenda-pastoral/privacidade.html`. Página da loja, ícones (desenho próprio, sem o logotipo da Pastoral Familiar Brasil), respostas de privacidade e conta de teste dos revisores: `alexa/LOJA-ALEXA.md`. Frases de exemplo usam "pergunte para a agenda pastoral" (forma listada pela Amazon para pt-BR).

## 9. O que ficou em aberto

**Pedido e ainda não feito**
- **Convidados por nome**: ele pediu o rascunho ("pode preparar o rascunho de convidados por nome"). Mostrar rascunho antes de fazer.

**Ofereci e ele não respondeu**
- Botão para **editar** um turno da escala (hoje só apaga e cria outro).
- Lembrete do turno da pessoa no Início.
- Avaliação única por evento, em vez de por dia.
- Evento cancelado sair (ou ir marcado) na exportação para a agenda do celular e na impressão.
- Restringir quem pode cancelar só a criador e administrador (hoje coordenadores da área também podem) e tirar o botão de dentro de "Mais ações".
- Em família, próximos passos possíveis: novena com uma oração por dia; lembrar a coordenação umas duas semanas antes das datas fortes; a Alexa rezar com a família.

**Adiado por ele**
- Vários cargos por pessoa, com datas de início e fim.
- Bíblia completa na agenda: aguardando autorização (pediu ao A12/Aparecida por e-mail; modelo de e-mail para a CNBB feito; YouVersion Platform com app registrado). "Vamos esperar."
- Aplicar as regras de visibilidade também no Firebase (hoje parte delas só vale no aplicativo).

**Nunca conferido**
- Gravar um evento online de ponta a ponta pelo botão Salvar.
- Excluir evento com avisos parecidos (usa a mesma tela do cancelamento, sem teste próprio).
- Qualquer versão no site no ar ou no celular; as regras no Firebase real.
- v220/221: a leitura pública de `formularios` e a gravação pública em `inscritos` pelo endereço REST, com o Firebase de verdade.
- O teste t49 precisa ser refeito.

**Fora deste arquivo**
- O documento de estudo "Agenda Pastoral · Estudo: quem vê o quê" ficou na conta antiga do Claude e está atualizado só até a v190. O essencial dele está no item 7 e na ajuda do aplicativo (assunto "Quem vê o quê: o desenho da árvore"). Para levar, abra-o na conta antiga e baixe em PDF ou Markdown.
- As regras de eventos originais estão em `agenda-pastoral-fonte/regras-eventos-original.md`.
