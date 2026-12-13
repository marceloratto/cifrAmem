# Lulux — como ativar o Firebase

O Lulux guarda peças e fotos num projeto Firebase só dele. Enquanto o projeto não existir, a tela de entrada mostra "Falta configurar o Firebase".

1. Em console.firebase.google.com, crie um projeto (por exemplo "lulux"). Não precisa de Analytics.
2. Em **Authentication → Sign-in method**, ative **Google**.
3. Em **Authentication → Settings → Authorized domains**, adicione `www.ciframem.com.br`.
4. Em **Firestore Database**, crie o banco (modo produção).
5. Em **Firestore → Regras**, cole o conteúdo de `firestore.rules` e publique.
6. Em **Configurações do projeto → Seus apps**, registre um app da Web e copie o `firebaseConfig`.
7. Cole o `firebaseConfig` em `ateliers.js`, no campo `firebase` do ateliê (ou mande para o Claude publicar).

Depois disso: o dono entra com o Google, toca no próprio nome no topo e cadastra os outros usuários pelo e-mail Google de cada um.

As fotos são reduzidas e guardadas no próprio Firestore (plano gratuito). O Storage não é usado.

## Outro ateliê (por exemplo, o da Juliana)

Cada ateliê tem o seu próprio projeto Firebase. Repita os passos acima com outro nome (por exemplo "Atelier-Juliana"), com duas diferenças:

- No passo 5, cole as regras do ateliê, de `ateliers/juliana/firestore.rules`. Já estão com o e-mail da Juliana (julianaelael.atelie@gmail.com).
- No passo 7, cole o `firebaseConfig` em `ateliers.js`, no campo `firebase` da Juliana. Os donos já estão lá.
