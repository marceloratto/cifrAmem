# Skill "Agenda Pastoral" para a Alexa — guia

## Como está organizado

- `lambda/` — código da skill (JavaScript, sem dependências). Roda na Supabase (via `supabase/alexa-agenda.ts`) ou no AWS Lambda.
  - `skill.js` — a conversa: o que a Alexa entende, o que fica esperando "sim" ou "não" e o que grava. `index.js` é só a entrada do Lambda.
  - `agenda.js` — monta as frases: agenda (dia, semana, mês, próximo, busca pelo nome), avisos, aniversários, liturgia, escala e o horário do lembrete.
  - `lembrete.js` — cria lembretes na Alexa da pessoa (API de Lembretes da Amazon) e pede a permissão por voz.
  - `firebase.js` — entra no Firebase **como a própria pessoa** (token Google da vinculação → `signInWithIdp` → API REST do Firestore). As regras do Firestore continuam valendo.
  - `core.js` e `config.js` — **gerados** por `gerar-core.js` a partir do `index.html` do app e de `agenda-pastoral/firebase-config.js`. Não editar à mão.
- `skill-package/` — modelo de voz (`interactionModels/custom/pt-BR.json`) e dados de publicação (`skill.json`).
- Política de privacidade: `agenda-pastoral/privacidade.html` (https://www.ciframem.com.br/agenda-pastoral/privacidade.html).

**Quando mudar no app** as regras de quem vê o quê ou de repetição de eventos: rodar `node alexa/gerar-core.js` (precisa de `npm i acorn`), depois `node alexa/gerar-supabase.js`, e colar o novo `alexa-agenda.ts` na Supabase.

## Fases

1. **Ouvir a agenda** (18/12/2026): hoje, amanhã, um dia, semana, fim de semana, mês, próximo evento.
2. **Versão 2** (20/12/2026), sem mudar as regras do Firebase:
   - conversa: "abrir agenda pastoral" continua perguntando "quer saber mais alguma coisa?"; a pergunta direta ("pergunte para a agenda pastoral…") responde e encerra; listas longas: "quer ouvir os outros?"; "repita";
   - busca pelo nome: "quando é a próxima reunião?", "tem reunião amanhã?";
   - avisos novos (últimos 7 dias, ainda não lidos) e "ciente";
   - aniversários (como no app: nome, paróquia, aniversário/bodas/ordenação, nunca a idade);
   - liturgia do dia (tempo, cor e santo do dia, do próprio app);
   - escala: "qual é o meu turno?", "tem turno vago?" (próximos 30 dias) e assumir um turno;
   - presença: "eu vou / talvez / não vou na reunião de sábado", sempre com confirmação;
   - lembrete na Alexa 1 hora antes (dia inteiro: 8h do dia).
   - (21/12) abertura do dia como a janela de boas-vindas do app: na primeira vez do dia que a pessoa abre a skill, saudação com o nome, felicitação (aniversário, bodas, ordenação), refrão do salmo do dia (liturgia.up.railway.app, igual ao app; sem resposta em 3,5 s usa as orações de reserva do app) e parabéns pelas presenças das atas na semana e no mês. Grava `alexaBv` (data) em `prefs/{email}`; nas outras vezes do dia, só a saudação. Também: "qual o salmo de hoje" e "em quantos eventos eu participei".
3. **Criar evento por voz** (coordenadores) — a fazer.

Gravações da versão 2 (como a própria pessoa; as regras atuais já permitem): `rsvp/{evento}~{1º dia}~{email}`, `cientes/{aviso}~{email}` e o campo `turnos` de `escalas/{evento}-turnos` (só esse campo, e só se ninguém gravou a escala depois da leitura; se gravou, lê de novo e tenta mais uma vez).

Teste sem Alexa: `node agenda-pastoral-fonte/testes/teste-alexa.js` (simula a Alexa e o Firestore).

## Onde o código roda

Desde 8/12/2026 a Amazon não cria mais skills "Alexa-hosted". Usamos uma **Edge Function da Supabase** (o mesmo projeto Supabase do Matarello, função `alexa-agenda`), sem custo e sem cartão. Alternativa: AWS Lambda (abaixo).

- `lambda/skill.js` tem toda a lógica, sem SDK. `lambda/index.js` é a entrada para o Lambda.
- `node alexa/gerar-supabase.js` gera `supabase/alexa-agenda.ts` (tudo num arquivo só, para colar no editor da Supabase), a partir de `supabase/casca.ts` + `lambda/*.js`.
- A casca confere que o pedido veio da Alexa, como a Amazon exige para endpoints HTTPS: endereço do certificado (s3.amazonaws.com/echo.api/), validade, nome echo-api.amazon.com, cadeia até raiz conhecida (Amazon/Starfield/DigiCert), assinatura `Signature-256` do corpo, horário (150 s) e Skill ID.

### Instalar na Supabase
1. supabase.com/dashboard › projeto do Matarello › **Edge Functions** › **Deploy a new function** › **Via Editor**.
2. Nome: `alexa-agenda`. Apagar o exemplo e colar todo o `supabase/alexa-agenda.ts` › **Deploy function**.
3. Na função › **Details** (ou Settings) › desligar **Verify JWT with legacy secret / Enforce JWT verification** › Save.
4. **Edge Functions › Secrets** › Add: `AGENDA_ALEXA_SKILL_ID` = Skill ID da skill.
5. Alexa › **Build › Endpoint** › **HTTPS** › Default Region: `https://<projeto>.supabase.co/functions/v1/alexa-agenda` › certificado: "My development endpoint is a sub-domain of a domain that has a wildcard certificate from a certificate authority" › **Save Endpoints**.
6. Alexa › **Build › Interaction Model › JSON Editor** › arrastar `skill-package/interactionModels/custom/pt-BR.json` › Save › **Build skill**.
7. Erros: Supabase › Edge Functions › alexa-agenda › **Logs**.

### Alternativa: AWS Lambda
Copiar `lambda/*.js` e `package.json` (não há dependências), compactar com `index.js` na raiz, criar função Node.js 22.x em us-east-1, Upload .zip, Timeout 10 s, gatilho **Alexa** com o Skill ID, e colar o ARN em Build › Endpoint › AWS Lambda ARN.

## Vinculação de conta com o Google

Usa o cliente Web que o Firebase já criou (assim o Firebase aceita o login sem configuração extra).

1. **Firebase** (console.firebase.google.com) › projeto agenda-pastoral-familiar › **Authentication** › **Sign-in method** › **Google** › **Web SDK configuration**: copiar **Web client ID** e **Web client secret**.
2. **Alexa** › Build › **Account linking**:
   - "Do you allow users to link accounts…": **ligado**. "Allow users to enable skill without account linking": **desligado**.
   - **Auth Code Grant**.
   - Your Web Authorization URI: `https://accounts.google.com/o/oauth2/v2/auth?access_type=offline&prompt=consent`
   - Access Token URI: `https://oauth2.googleapis.com/token`
   - Your Client ID / Your Secret: os do passo 1.
   - Your Authentication Scheme: **Credentials in request body**.
   - Scope: `openid`, `email`, `profile` (um por vez, em "+ Add scope").
   - **Save**. Copiar as 3 **Alexa Redirect URLs** que aparecem no fim da página.
3. **Google Cloud** (console.cloud.google.com) › projeto agenda-pastoral-familiar › **APIs e serviços** › **Credenciais** › **Web client (auto created by Google Service)** › **URIs de redirecionamento autorizados**: adicionar as 3 URLs › **Salvar**.
4. Conferir em **Google Auth Platform › Público-alvo** (ou "Tela de consentimento OAuth") que o app está **Em produção** (se estiver "Em teste", só entram os e-mails da lista de teste).

## Atualizar para a versão 2

1. Supabase › Edge Functions › `alexa-agenda` › **Code** › apagar tudo e colar o novo `supabase/alexa-agenda.ts` › **Deploy**.
2. Alexa › **Build › Interaction Model › JSON Editor** › arrastar `skill-package/interactionModels/custom/pt-BR.json` › **Save** › **Build skill** (leva 1 ou 2 minutos).
3. Alexa › **Build › Tools › Permissions** › ligar **Reminders** (Lembretes).
4. Alexa › **Distribution**: atualizar a descrição e as frases de exemplo (textos em `LOJA-ALEXA.md`).

## Testar

1. No celular, app Alexa › Mais › Skills e jogos › Suas skills › **Dev** › Agenda Pastoral › **Ativar** › entrar com a conta Google da agenda.
2. Na Alexa: "Alexa, abrir agenda pastoral", "Alexa, pergunte para a agenda pastoral o que tem amanhã", "…qual o próximo evento", "…quando é a próxima reunião", "…tem aviso novo", "…tem turno vago", "…que santo é hoje". Para marcar presença, abra a skill e diga "eu vou na reunião de sábado".
3. Também dá para testar no console: aba **Test** › "Development" › digitar a frase.
4. Erros aparecem na Supabase: Edge Functions › alexa-agenda › **Logs**.

## Loja e revisão da Amazon

Textos da página da loja, respostas de privacidade, instruções para os revisores, conta de teste e ícones: ver `LOJA-ALEXA.md`.
