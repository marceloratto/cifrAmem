# Skill Agenda Pastoral: página da loja e revisão da Amazon

Tudo o que se preenche no console da Alexa (developer.amazon.com) para liberar a skill a convidados (Beta Test) ou mandar para a loja. Os mesmos dados estão em `skill-package/skill.json`.

Ícones: `skill-package/assets/images/icone-108.png` e `icone-512.png` (calendário com cruz, cor do app). Desenho próprio: não usa o logotipo da Pastoral Familiar Brasil, para a Amazon não pedir autorização de uso de marca.

## 1. Distribution › Skill Preview (Portuguese BR)

**Public Name**
```
Agenda Pastoral
```

**One Sentence Description** (até 160 caracteres)
```
Ouça a Agenda da Pastoral Familiar e marque presença por voz: eventos, avisos, aniversários, liturgia do dia e escalas.
```

**Detailed Description**
```
Ouça pela Alexa a Agenda da Pastoral Familiar (ciframem.com.br/agenda-pastoral) e marque presença por voz.

Você pode perguntar:
• o que tem hoje, amanhã, num dia, na semana ou no mês;
• qual é o próximo evento, ou quando é a próxima reunião;
• tem aviso novo (e marcar que está ciente);
• quem faz aniversário esta semana;
• que santo é hoje, e o tempo e a cor litúrgica;
• qual é o meu turno, ou tem turno vago na escala (e assumir um turno).

Também pode dizer: eu vou na reunião de sábado (ou talvez, ou não vou). A Alexa confirma antes de marcar. E, se quiser, ela cria um lembrete uma hora antes do evento.

Você ouve e marca apenas o que já vê no aplicativo, com as mesmas permissões de lá.

Para usar:
1. Tenha cadastro aprovado na Agenda da Pastoral Familiar.
2. Ative a skill e vincule a mesma conta Google que você usa para entrar na agenda.

A skill não guarda seus eventos nem gravações de voz.
```

**What's new?**
```
Novidades: avisos do mural, aniversários, liturgia do dia, escala de trabalho, marcar presença por voz e lembretes.
```

**Example Phrases** (precisam bater com as frases do modelo de voz)
```
Alexa, abrir agenda pastoral
```
```
Alexa, pergunte para a agenda pastoral o que tem amanhã
```
```
Alexa, pergunte para a agenda pastoral quando é a próxima reunião
```

**Small Skill Icon:** `icone-108.png` · **Large Skill Icon:** `icone-512.png`

**Category:** Calendars & Reminders (Calendários e lembretes)

**Keywords**
```
agenda, pastoral, pastoral familiar, paróquia, igreja, eventos, calendário, santo do dia, escala
```

**Privacy Policy URL**
```
https://www.ciframem.com.br/agenda-pastoral/privacidade.html
```

**Terms of Use URL:** em branco (é opcional).

## 2. Distribution › Privacy & Compliance

| Pergunta | Resposta |
|---|---|
| Does this skill allow users to make purchases or spend real money? | **No** |
| Does this Alexa skill collect users' personal information? | **Yes** (usa o e-mail da conta Google para achar o cadastro) |
| Is this skill directed to or does it target children under the age of 13? | **No** |
| Does this skill contain advertising? | **No** |
| Export Compliance | **marcar** |

**Testing Instructions** (trocar o e-mail e a senha da conta de teste; quem cola é o Marcelo, direto no console)
```
This skill reads and updates Agenda Pastoral, the calendar web app of the Pastoral Familiar ministry (https://www.ciframem.com.br/agenda-pastoral/). It reads events, notices, birthdays, the liturgical day and work rosters. Only when the user asks and confirms with "sim" (yes), it records in the app the same things the user can record there: attendance to an event (vou / talvez / não vou), "ciente" (read) on a notice, and joining a work shift. It can also create Alexa reminders (permission "Reminders", asked by voice). It does not store events or voice recordings.

Account linking is required and uses Google Sign-In (the same Google account the person uses in the app). Only accounts registered and approved in the app can use it. Other accounts hear a message asking them to request access in the app.

Test account (Google):
E-mail: [E-MAIL DA CONTA DE TESTE]
Password: [SENHA DA CONTA DE TESTE]
This account is registered in the app and sees only a test agenda, with events, a notice and a work roster on the next days.

How to test:
1. Enable the skill and link the account with the Google account above.
2. "Alexa, abrir agenda pastoral" and then "o que tem nesta semana".
3. "quando é a próxima reunião" (she offers a reminder one hour before; answer "sim" to test the Reminders permission).
4. "tem aviso novo" (answer "sim" to mark it as read).
5. "eu vou na reunião" and confirm with "sim".
6. "tem turno vago" and answer "o primeiro".
7. "que santo é hoje".
8. "parar".
```

## 3. Conta de teste para os revisores

A Amazon entra na skill com uma conta Google. Para não expor eventos reais:
1. Criar um Gmail novo só para isso, **sem verificação em duas etapas**. Entrar uma vez com ele no computador antes do envio.
2. Na agenda, criar uma agenda **"Teste Alexa"** com 3 ou 4 eventos nos próximos dias (e mais alguns para as semanas seguintes, porque a revisão pode demorar). Um deles com o nome **Reunião**, outro com **escala de trabalho** (turnos com vaga), e um **aviso** nessa agenda, publicado perto do envio (a Alexa só lê como novos os avisos dos últimos 7 dias).
3. Pedir acesso na agenda com o Gmail novo e aprovar como agente que vê **só** a agenda "Teste Alexa".
4. Pôr o e-mail e a senha nas Testing Instructions. A senha não vai para mais ninguém.

## 4. Distribution › Availability

- **Public** (todos) e **Selected countries and regions › Brazil**.
- **Beta Test** (opcional, antes da loja): pôr o seu e-mail como administrador e os e-mails **da conta Amazon** de cada convidado (até 500). Vale 90 dias. Cada convidado recebe um e-mail da Amazon com o link para ativar.

## 5. Certification

1. **Validation › Run**: corrigir o que aparecer em vermelho.
2. **Functional test › Run**.
3. **Submission › Certify and publish now** › **Submit for review**.

A Amazon responde por e-mail (em geral em poucos dias). Se reprovar, o e-mail diz o motivo e o que mudar.
