# uso: testa_ratto.sh NN "t17 t18"  (NN = número novo da versão). Roda tudo e grava "geral 1" em /tmp/geral se passou
V=$1; rm -rf /home/claude/cx/teste; mkdir -p /home/claude/cx/teste; cp -r /home/claude/ratto/lulux /home/claude/ratto/juliana /home/claude/cx/teste/
# cópia de teste com o lote de estoque ligado (no site ele fica desligado)
sed -i 's/estoqueInicial: false/estoqueInicial: true/' /home/claude/cx/teste/lulux/ateliers.js; cp /home/claude/ciframem/ceramica-fonte/estoque-inicial.json /home/claude/cx/teste/lulux/; cp /home/claude/ciframem/ceramica-fonte/ateliers/juliana/estoque-inicial.json /home/claude/cx/teste/lulux/ateliers/juliana/
cd /home/claude/fbtest; pkill -f "server.js"; pkill -f server_cache.js; sleep .4
(nohup node server.js /home/claude/cx/teste 8790 /home/claude/ciframem/ceramica-fonte/ateliers/juliana/firestore.rules > srv.log 2>&1 &); sleep 1; ok=1
for t in t1 t2 t3 t4 t5 t6 t7 t9 t8 t13 t14 t16 $2; do [ -f $t.py ] || continue; timeout 200 python3 $t.py > /tmp/$t.log 2>&1; r=$(grep -i '\*\* \|traceback' /tmp/$t.log | grep -v "bruno@gmail.com list turmas/x" | cut -c1-200 | head -3); echo "$t: ${r:-ok}"; [ -n "$r" ] && ok=0; done; pkill -f "server.js"
cd /home/claude/teste; rm -rf lulux; cp -r /home/claude/ratto/lulux .; python3 harness.py | tail -1; (nohup python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 1
timeout 60 python3 t_lx.py 2>&1 | tail -1 | tee /tmp/lx.log; grep -q "Lulux OK: Torno v$V erros \[\]" /tmp/lx.log || ok=0
[ -f t_lx2.py ] && { timeout 90 python3 t_lx2.py 2>&1 | tail -6 | tee /tmp/lx2.log; grep -q "LX2 OK" /tmp/lx2.log || ok=0; }
[ -f t_3d.py ] && { timeout 200 python3 -W ignore t_3d.py > /tmp/t3d.log 2>&1; grep "FALHOU\|3D OK\|Error" /tmp/t3d.log | cut -c1-200; grep -q "3D OK" /tmp/t3d.log || ok=0; }
[ -f t_fic.py ] && { timeout 300 python3 -W ignore t_fic.py > /tmp/tfic.log 2>&1; grep "FALHOU\|FIC OK\|Error" /tmp/tfic.log | cut -c1-200; grep -q "FIC OK" /tmp/tfic.log || ok=0; }
timeout 100 python3 t_col.py > /tmp/tcol.log 2>&1; grep "^erros" /tmp/tcol.log | grep -v "erros \[\]" && ok=0; pkill -f "http.server 8765"
cd /home/claude/ratto; ant=$(git show HEAD:lulux/sw.js 2>/dev/null | grep -o "lulux-v[0-9]*" | head -1 | tr -dc 0-9); AO=/home/claude/ratto; [ -z "$ant" ] && { ant=47; AO=/home/claude/ciframem; }; rm -rf /home/claude/cx/v$ant /home/claude/cx/v$V; mkdir -p /home/claude/cx/v$ant /home/claude/cx/v$V; git -C $AO archive HEAD lulux juliana | tar x -C /home/claude/cx/v$ant; cp -r lulux juliana /home/claude/cx/v$V/
cd /home/claude/fbtest; (nohup node server_cache.js /home/claude/cx/site 8790 /home/claude/ciframem/ceramica-fonte/ateliers/juliana/firestore.rules > srv.log 2>&1 &); sleep 1; timeout 90 python3 t15.py v$ant v$V 2>&1 | grep "ATUALIZA\|->" | tee /tmp/t15.log; pkill -f server_cache.js; grep -q "ATUALIZA OK" /tmp/t15.log || ok=0
echo "geral $ok" | tee /tmp/geral
