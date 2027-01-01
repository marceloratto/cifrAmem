# Como ficou (foto da peça queimada) com o banco e as regras de cada ateliê
cd /home/claude/fbtest
for a in lulux juliana; do R=/home/claude/ciframem/ceramica-fonte/firestore.rules; [ $a = juliana ] && R=/home/claude/ciframem/ceramica-fonte/ateliers/juliana/firestore.rules
pkill -f "server.js"; sleep .3; (nohup node server.js /home/claude/ratto 8790 $R > srv.log 2>&1 &); sleep 1; echo "== $a"; timeout 150 python3 t24.py $a 2>&1 | grep "^ok\|\*\*\|Error\|Traceback"; done; pkill -f "server.js"
