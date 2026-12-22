# Rifa: como ligar o banco de dados

Enquanto `firebase-config.json` estiver vazio, a página é só demonstração: cada aparelho tem a sua própria cartela. Com ele preenchido, todos veem a mesma.

Use um projeto Firebase só da rifa, separado do da Agenda e do Lulux. O plano gratuito (Spark) basta, e não pede cartão.

1. Em console.firebase.google.com, crie um projeto (por exemplo "Rifa-Pastoral"). Não precisa de Analytics.
2. Em **Realtime Database**, toque em **Criar banco de dados** e escolha **modo bloqueado**. Não é o Firestore.
3. Em **Authentication → Método de login**, ative **Google** e **Anônimo**. O anônimo permite que o comprador reserve sem criar conta.
4. Em **Authentication → Configurações → Domínios autorizados**, adicione `www.ciframem.com.br`.
5. Em **Realtime Database → Regras**, apague o que estiver lá, cole o conteúdo de `database.rules.json` e publique. Antes, `COLOQUE-AQUI-O-EMAIL-DO-DONO` precisa ser trocado pelo e-mail Google do dono, em letras minúsculas, em todos os lugares em que aparece.
6. Em **Configurações do projeto → Seus apps**, registre um app da Web e copie o `firebaseConfig`. Faça isso depois do passo 2, para ele já vir com o `databaseURL`.
7. Preencha `firebase-config.json`: o e-mail do dono em `dono` e o `firebaseConfig` em `firebase`.

Depois disso, o dono abre a página, toca em Configurar e entra com o Google. A rifa é criada no banco nesse momento, e ele cadastra ali mesmo o e-mail dos tesoureiros.

O `firebaseConfig` não é senha e pode ficar público. Quem protege os dados são as regras.

## O que as regras garantem

- Um número só é reservado se estiver livre ou com a reserva vencida. Se dois tentam juntos, só o primeiro consegue.
- Comprador não marca nada como pago, não muda preço, prazo ou configuração e não apaga reserva.
- Nome completo e WhatsApp só aparecem para o próprio comprador e para quem tem acesso.
- Só o dono dá e tira acesso.

## Limites

- O plano gratuito aceita até 100 aparelhos conectados ao mesmo tempo.
- Reserva é gratuita e não exige conta, então alguém pode reservar números sem intenção de pagar. O tesoureiro libera, ou eles voltam sozinhos no fim do prazo.
