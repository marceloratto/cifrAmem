# Molde, verniz e fogo e Como ficou no motor do Safari (WebKitGTK), que é o mais perto do iPhone que dá para testar aqui.
# Antes: apt-get install -y webkit2gtk-driver xvfb ; na pasta teste: python3 harness.py e python3 -m http.server 8765
import base64,io,json,os,subprocess,time,urllib.error,urllib.request
from PIL import Image
P=4456;B=f'http://127.0.0.1:{P}';U='http://localhost:8765/lulux/index.html';ruim=[]
ESM=[{'id':'a1','nome':'Pedra Sabão Azul Céu Alta EABA2301','tipo':'pronto','temp':'1240','quant':1000,'notas':''},{'id':'a2','nome':'Pedra Sabão Gema Alta EABA9301','tipo':'pronto','temp':'1240','quant':1000,'notas':''}]
def ok(n,c,x=''):
    print(('ok ' if c else '  ** FALHOU ')+n,x)
    if not c:ruim.append(n)
def q(m,u,d=None):
    r=urllib.request.Request(B+u,method=m,data=None if d is None else json.dumps(d).encode(),headers={'Content-Type':'application/json'})
    try:return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(r,timeout=90).read())['value']
    except urllib.error.HTTPError as e:raise RuntimeError(e.read().decode()[:400])
env={k:v for k,v in os.environ.items() if 'proxy' not in k.lower()};env.update(DISPLAY=':77',LIBGL_ALWAYS_SOFTWARE='1',WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1',NO_AT_BRIDGE='1')
x=subprocess.Popen(['Xvfb',':77','-screen','0','1000x1100x24'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
w=subprocess.Popen(['WebKitWebDriver',f'--port={P}'],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);s=''
try:
    r=q('POST','/session',{'capabilities':{'alwaysMatch':{}}});s='/session/'+r['sessionId'];print('motor',r['capabilities'].get('browserVersion'))
    js=lambda c,*a:q('POST',s+'/execute/sync',{'script':c,'args':list(a)})
    def toca(sel,n=0,t=.6):
        r=js("var e=document.querySelectorAll(arguments[0])[arguments[1]];if(!e)return 'nao achei '+arguments[0];e.scrollIntoView({block:'center'});e.click();return ''",sel,n);time.sleep(t)
        if r:raise RuntimeError(r)
    def tons():
        js("document.querySelector('#sheet').scrollTop=0;return 0");time.sleep(.2);im=Image.open(io.BytesIO(base64.b64decode(q('GET',s+'/screenshot')))).convert('RGB');b=js("var r=document.querySelector('#tor-palco').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]")
        c=im.crop(tuple(int(v) for v in b));W,H=c.size;return len(set(c.crop((W//4,H//4,W*3//4,H*3//4)).getdata()))
    q('POST',s+'/window/rect',{'width':420,'height':980});q('POST',s+'/url',{'url':U});time.sleep(3)
    js("window.__e=[];addEventListener('error',function(e){__e.push(e.message)});addEventListener('unhandledrejection',function(e){__e.push(''+e.reason)});var c=console.warn;console.warn=function(){__e.push([].join.call(arguments,' '));c.apply(console,arguments)};__t.S.esmaltes=arguments[0];__t.render(true);return 0",ESM)
    toca('.tabs [data-id=testes]');toca('[data-act=sub][data-id=tor]');toca('[data-act=torNova]',0,2);ok('argila desenhada',tons()>200)
    toca('#tor-passos [data-id="2"]',0,2);ok('molde desenhado',tons()>200);toca('[data-act=torTipo][data-id=torno]',0,1.5);a=js("return __t.tor.conta(__t.tor.T.d).dm")
    b=js("var e=document.querySelector('#tor-palco');e.scrollIntoView({block:'start'});var r=e.getBoundingClientRect();return [r.left+r.width/2,r.top]");px,py=int(b[0]+70),int(b[1]+220)
    q('POST',s+'/actions',{'actions':[{'type':'pointer','id':'dedo','parameters':{'pointerType':'mouse'},'actions':[{'type':'pointerMove','duration':0,'x':px,'y':py},{'type':'pointerDown','button':0}]+[{'type':'pointerMove','duration':30,'x':px+7*i,'y':py} for i in range(1,9)]+[{'type':'pointerUp','button':0}]}]});time.sleep(1)
    c=js("return __t.tor.conta(__t.tor.T.d).dm");ok('o dedo abre a parede',c>a+.5,'%.1f -> %.1f cm'%(a,c))
    toca('#tor-passos [data-id="3"]');toca('[data-act=torEsm]');toca('#tor-passos [data-id="4"]',0,1)
    for i in range(40):
        if js("return !!document.querySelector('#tor-nome')"):break
        time.sleep(.5)
    ok('sai do fogo',tons()>200 and 'azul' in js("return document.querySelector('#tor-painel').innerText"));toca('[data-act=torGuarda]',0,1);toca('[data-act=fechar]',0,2)
    ok('estante com a foto',js("var i=document.querySelector('.tile img');return !!i&&i.src.indexOf('data:image/jpeg')===0&&i.naturalWidth>100"))
    # como ficou: foto de mentira (peça, pé sem verniz e papel branco), toques de verdade e a previsão muda
    toca('[data-act=torVer]',0,1);toca('[data-act=torFicou]',0,.8)
    js("""var c=document.createElement('canvas'),g=c.getContext('2d'),b,a,i,d=new DataTransfer(),t=document.querySelector('#fic-gal');c.width=900;c.height=1200;g.fillStyle='#7d6a55';g.fillRect(0,0,900,1200);g.fillStyle='#9a5a35';g.fillRect(200,500,280,380);g.fillStyle='#e3d3b4';g.fillRect(200,880,280,60);g.fillStyle='#f3e4c6';g.fillRect(760,380,130,380);
      b=atob(c.toDataURL('image/jpeg',.88).split(',')[1]);a=new Uint8Array(b.length);for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);d.items.add(new File([a],'foto.jpg',{type:'image/jpeg'}));t.files=d.files;t.dispatchEvent(new Event('change',{bubbles:true}));return 0""");time.sleep(1.2)
    def na(x,y):return js("var c=document.querySelector('#fic-cv').getBoundingClientRect(),k=Math.min(c.width/900,c.height/1200);return [Math.round(c.left+c.width/2+(arguments[0]-450)*k),Math.round(c.top+c.height/2+(arguments[1]-600)*k)]",x,y)
    def risca(*l):
        l=[na(*v) for v in l];q('POST',s+'/actions',{'actions':[{'type':'pointer','id':'dedo','parameters':{'pointerType':'mouse'},'actions':[{'type':'pointerMove','duration':0,'x':l[0][0],'y':l[0][1]},{'type':'pointerDown','button':0}]+[{'type':'pointerMove','duration':60,'x':v[0],'y':v[1]} for v in l[1:]]+[{'type':'pointerUp','button':0}]}]});time.sleep(.4)
    risca((830,560));risca((240,540),(440,620),(240,700),(440,780),(240,850));risca((340,910));t=js("return document.querySelector('#fic-fita').innerText");ok('lê as cores da foto','luz acertada' in t and t.count('?')==0,t.replace('\n',' | '))
    toca('.acts [data-act=ficPasso][data-id="3"]');toca('[data-act=ficEnsina]',0,1)
    for i in range(20):
        if js("return !!document.querySelector('.fic-tri')"):break
        time.sleep(.5)
    t=js("return document.querySelector('#fic-corpo').innerText");ok('ensina e mostra antes e agora','aprendeu' in t and 'quase igual' in t,t[:200].replace('\n',' | '));toca('[data-act=fechar]',0,1)
    for i in range(20):toca('[data-act=torNova]',0,.3);toca('[data-act=fechar]',0,.2)
    toca('[data-act=torNova]',0,1.5);ok('abre e fecha 20 vezes e continua desenhando',tons()>200);e=js("return __e");ok('sem erro',not e,str(e))
finally:
    if s:
        try:q('DELETE',s)
        except Exception:pass
    w.terminate();x.terminate()
print('WK OK' if not ruim else 'WK FALHOU '+str(ruim))
