# Testes do app de cerâmica

Rodam numa cópia local, com um banco de mentira que obedece às `firestore.rules`. Nunca tocam nos dados do Marcelo nem nos da Juliana. Os alunos (Ana, Bruno, Carla…) são inventados.

1. Clonar os dois repositórios em `/home/claude/ratto` e `/home/claude/ciframem` e rodar `prepara.sh` (os caminhos são fixos).
2. Mudar o programa em `/home/claude/ratto/lulux` e subir o número da versão (ver `CONTINUIDADE.md`).
3. `bash /home/claude/build/testa_ratto.sh NN "t17 t18"` (NN = versão nova; leva uns 6 minutos). No fim tem que aparecer `geral 1`.
4. Se mexeu no login: `bash /home/claude/build/t20.sh`. Se mexeu em fotos: `bash /home/claude/build/t22.sh`. Tudo tem que sair com `ok`.
5. `bash /home/claude/build/publica_ratto.sh "mensagem"` publica, e só se o passo 3 passou e nada mudou depois.

**Publicar sempre por esse caminho.** A v42 foi publicada sem ele e o app ficou preso na tela de entrada nos dois ateliês.

| Teste | O que confere |
| --- | --- |
| `t1` a `t7`, `t9` | Ateliê da Juliana de ponta a ponta: pedidos, turmas, aulas, peças, queimas, contas, acessos indevidos |
| `t13`, `t14` | Lote de estoque, férias |
| `t15` | Atualização de uma versão para a outra e abertura sem internet |
| `t16` | Esmaltes prontos |
| `t17`, `t18` | Controle e acerto de estoque, Inspiração |
| `t19` | Capa do ratto.app.br e endereço curto da Juliana |
| `t20` | Login direto no Google, com o Google simulado |
| `t22` | Foto que some da ficha |
| `t_lx`, `t_lx2`, `t_col` | Lulux: telas, estoque e coleções |

Não dá para testar aqui: login de verdade, câmera de celular e WhatsApp.
