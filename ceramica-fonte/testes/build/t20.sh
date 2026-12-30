rm -rf /home/claude/cx/t20; mkdir -p /home/claude/cx/t20; cp -r /home/claude/ratto/lulux /home/claude/ratto/juliana /home/claude/cx/t20/
python3 - <<'P'
import re
p='/home/claude/cx/t20/lulux/ateliers.js';s=open(p,encoding='utf-8').read();c=iter(['LX.apps','JU.apps'])
s,n=re.subn(r"google: \{ cliente: '[^']*', volta: 'https://ratto\.app\.br/",lambda m:"google: { cliente: '"+next(c)+"', volta: 'http://localhost:8790/",s);assert n==2;open(p,'w',encoding='utf-8').write(s)
P
cd /home/claude/fbtest; : > /tmp/t20.log
for a in lulux juliana; do R=/home/claude/ciframem/ceramica-fonte/firestore.rules; [ $a = juliana ] && R=/home/claude/ciframem/ceramica-fonte/ateliers/juliana/firestore.rules
pkill -f "server.js"; sleep .3; (nohup node server.js /home/claude/cx/t20 8790 $R > srv.log 2>&1 &); sleep 1; timeout 150 python3 t20.py $a 2>&1 | tee -a /tmp/t20.log; done; pkill -f "server.js"
