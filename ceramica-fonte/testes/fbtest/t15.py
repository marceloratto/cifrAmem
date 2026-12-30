from base import *
import subprocess,sys,os,signal
CX='/home/claude/cx/';DE,PARA=sys.argv[1:3];n=PARA[1:]
def poe(v):subprocess.run(f'rm -rf {CX}site/* && cp -r {CX}{v}/* {CX}site/',shell=True)
async def m(b):
    poe(DE);api(op='zera')
    cx=await b.new_context(viewport={'width':375,'height':812},locale='pt-BR');await cx.add_init_script("if(!localStorage.getItem('__eu'))localStorage.setItem('__eu',"+json.dumps(json.dumps({'email':JU,'displayName':'Juliana'}))+");")
    pg=await cx.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto(URL);await pg.wait_for_timeout(2500);await pg.reload();await pg.wait_for_timeout(1500);a=await pg.inner_text('#versao');poe(PARA);await pg.click('#versao');await pg.wait_for_timeout(3500)
    d=await pg.inner_text('#versao');print(DE,'->',PARA,'| antes',a,'| depois',d,await pg.evaluate('[...document.scripts].map(s=>s.src).filter(x=>/ateliers/.test(x)).join()'))
    await pg.reload();await pg.wait_for_timeout(2500)
    ks=await pg.evaluate("caches.keys()");print('caches',ks)
    subprocess.run("pkill -f server_cache.js",shell=True);await pg.wait_for_timeout(400)
    try:await pg.reload(timeout=8000)
    except Exception as e:print('reload offline:',str(e)[:80])
    await pg.wait_for_timeout(1200);t=await pg.title();v=await pg.evaluate("!!document.querySelector('#versao')");print('sem internet: título',t,'| página abriu',v,'| erros',er)
    print('ATUALIZA OK' if d=='v'+n and v else 'ATUALIZA FALHOU')
roda(m)
