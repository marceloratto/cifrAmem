# Skill "Agenda Pastoral" para a Alexa — guia

## Como está organizado

- `lambda/` — código da skill (Node.js, Alexa-hosted).
  - `index.js` — o que a Alexa pergunta e responde.
  - `agenda.js` — monta as frases (hoje, amanhã, semana, mês, próximo evento).
  - `firebase.js` — entra no Firebase **como a própria pessoa** (token Google da vinculação → `signInWithIdp` → API REST do Firestore). As regras do Firestore continuam valendo.
  - `core.js` e `config.js` — **gerados** por `gerar-core.js` a partir do `index.html` do app e de `agenda-pastoral/firebase-config.js`. Não editar à mão.
- `skill-package/` — modelo de voz (`interactionModels/custom/pt-BR.json`) e dados de publicação (`skill.json`).
- Política de privacidade: `agenda-pastoral/privacidade.html` (https://www.ciframem.com.br/agenda-pastoral/privacidade.html).

**Quando mudar no app** as regras de quem vê o quê ou de repetição de eventos: rodar `node alexa/gerar-core.js` (precisa de `npm i acorn`) e mandar o código de novo para a skill.

## Fases

1. **Ouvir a agenda** (pronta): hoje, amanhã, um dia, semana, fim de semana, mês, próximo evento.
2. **Criar evento por voz** (coordenadores) — a fazer.
3. **Lembretes automáticos** — a fazer; vai precisar de um pequeno acréscimo nas regras do Firebase.

## Instalar o código (console da Amazon)

1. developer.amazon.com/alexa/console/ask › Agenda Pastoral › aba **Code**.
2. **Import Code** › escolher `alexa-skill-codigo.zip` › confirmar que substitui os arquivos.
3. **Deploy**.
4. Aba **Build** › **Interaction Model** › **JSON Editor** › arrastar `alexa-modelo-pt-BR.json` (ou colar o conteúdo) › **Save** › **Build skill**.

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

## Testar

1. No celular, app Alexa › Mais › Skills e jogos › Suas skills › **Dev** › Agenda Pastoral › **Ativar** › entrar com a conta Google da agenda.
2. Na Alexa: "Alexa, abrir agenda pastoral", "Alexa, perguntar à agenda pastoral o que tem amanhã", "…qual o próximo evento".
3. Também dá para testar no console: aba **Test** › "Development" › digitar a frase.
4. Erros aparecem em **Code** › **CloudWatch Logs**.
