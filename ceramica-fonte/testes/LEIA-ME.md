# Testes do app de cerâmica

Rodam numa cópia local, com um banco de mentira que obedece às `firestore.rules`. Nunca tocam nos dados do Marcelo nem nos da Juliana. Os alunos (Ana, Bruno, Carla…) são inventados.

1. Clonar os dois repositórios em `/home/claude/ratto` e `/home/claude/ciframem` e rodar `prepara.sh` (os caminhos são fixos).
2. Mudar o programa em `/home/claude/ratto/lulux` e subir o número da versão (ver `CONTINUIDADE.md`).
3. `bash /home/claude/build/testa_ratto.sh NN "t17 t18"` (NN = versão nova; leva uns 9 minutos). No fim tem que aparecer `geral 1`.
4. Se mexeu no login: `bash /home/claude/build/t20.sh`. Se mexeu em fotos: `bash /home/claude/build/t22.sh`. Se mexeu em Molde, verniz e fogo: `bash /home/claude/build/t23.sh`. Se mexeu em Como ficou: `bash /home/claude/build/t24.sh`. Tudo tem que sair com `ok`.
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
| `t23` | Molde, verniz e fogo no banco: estante do Lulux, surpresa, ficha com a foto prevista, aluno da Juliana |
| `t24` | Como ficou no banco: teste, foto e argila, surpresa (Lulux), peça fechada, colega, aluno e professora (Juliana) |
| `t_3d` | Molde, verniz e fogo na tela: os quatro passos, todos os moldes, torno com o dedo, contas de barro e capacidade, avisos, ida e volta com Moldes |
| `t_fic` | Como ficou na tela: leitura da cor com três luzes, manchas, toques com a foto aumentada, medidas, antes e agora, trocar a foto, esquecer, surpresa, receita, aluno. As fotos são desenhadas pelo próprio app, com cor e luz conhecidas |
| `t_wk` | Opcional, fora do `testa_ratto.sh`: Molde, verniz e fogo e Como ficou no motor do Safari. Antes: `apt-get install -y webkit2gtk-driver xvfb`. Roda na pasta `teste`, com o servidor da porta 8765 ligado |
| `t_lx`, `t_lx2`, `t_col` | Lulux: telas, estoque e coleções |

O `t7` roda sempre como se fosse 28/12/2026 (`base.HOJE`), porque confere a conta de quem entra no fim do mês. Sem a data fixa ele parava em 01/01/2027, sem defeito nenhum no app.

Não dá para testar aqui: login de verdade, câmera de celular e WhatsApp.
