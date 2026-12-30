# Monta a bancada de testes no computador do Claude. Rodar uma vez por conversa:
#   git clone https://github.com/marceloratto/ratto /home/claude/ratto
#   git clone https://github.com/marceloratto/cifrAmem /home/claude/ciframem
#   bash /home/claude/ciframem/ceramica-fonte/testes/prepara.sh
set -e
D=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude/fbtest /home/claude/teste /home/claude/build /home/claude/cx/site
cp "$D"/fbtest/* /home/claude/fbtest/; cp "$D"/teste/* /home/claude/teste/; cp "$D"/build/* /home/claude/build/
python3 - <<'P'
from PIL import Image,ImageDraw
for n,c in zip('abcd',((150,80,50),(70,100,130),(220,205,180),(40,120,90))):
    im=Image.new('RGB',(600,600),(205,196,180));ImageDraw.Draw(im).ellipse((120,160,480,460),fill=c);im.save('/home/claude/teste/%s.jpg'%n,quality=80)
P
python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright
command -v google-chrome >/dev/null || echo "Falta o Google Chrome em /usr/bin/google-chrome (os testes abrem a tela com ele)."
command -v node >/dev/null || echo "Falta o Node."
echo "bancada pronta"
