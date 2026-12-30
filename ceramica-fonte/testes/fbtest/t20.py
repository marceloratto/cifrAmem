# login direto no Google (ida e volta), com o Google simulado
from base import *
import base64,re
from urllib.parse import urlparse,parse_qs,quote
R='/home/claude/cx/t20'
def b64(o):return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
def ok(n,c,x=''):print(('ok ' if c else '  ** FALHOU ')+n,x)
async def novo(b,resp,cred=None):
    cx=await b.new_context(viewport={'width':375,'height':812},service_workers='block');pedidos=[]
    if cred:await cx.add_init_script("window.__credErro='"+cred+"'")
    async def g(route):
        q={k:v[0] for k,v in parse_qs(urlparse(route.request.url).query).items()};pedidos.append(q)
        await route.fulfill(status=302,headers={'location':q['redirect_uri']+'#'+resp(q)})
    await cx.route('https://accounts.google.com/**',g)
    pg=await cx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)));return pg,pedidos
def cracha(email,nome,nonce=None):
    return lambda q:'state='+q['state']+'&id_token='+'x.'+b64({'email':email,'name':nome,'nonce':nonce or q['nonce'],'aud':q['client_id']})+'.y&authuser=0&prompt=none'
async def splash(pg):return (await pg.inner_text('#splash-x')).strip().replace('\n',' | ')
async def entrar(pg,url):
    await pg.goto(url);await pg.wait_for_selector('[data-act=login]:visible');await pg.click('[data-act=login]:visible');await pg.wait_for_timeout(1800)
async def m(b):
    api(op='zera')
    for nome,url,email,cli,volta in (('lulux','http://localhost:8790/lulux/','marceloratto71@gmail.com','LX.apps','http://localhost:8790/lulux/'),('juliana','http://localhost:8790/juliana/',JU,'JU.apps','http://localhost:8790/juliana/')):
        if nome!=sys.argv[1]:continue
        pg,ped=await novo(b,cracha(email,'José '+nome));await entrar(pg,url);q=ped[0]
        ok(nome+' pedido',q['client_id']==cli and q['redirect_uri']==volta and q['response_type']=='id_token' and 'email' in q['scope'] and len(q['state'])==48 and q['state']!=q['nonce'])
        ok(nome+' entrou',await pg.locator('#splash').is_hidden() and await pg.locator('.tabs').is_visible(),pg.url)
        ok(nome+' endereço limpo','#' not in pg.url and ('atelie=juliana' in pg.url)==(nome=='juliana'))
        ok(nome+' sem sobra',not await pg.evaluate("Object.keys(localStorage).filter(k=>/glogin/.test(k)&&localStorage[k]).length"));ok(nome+' sem erro',not pg.errs,pg.errs)
        await pg.reload();await pg.wait_for_timeout(2500);ok(nome+' continua dentro ao recarregar',await pg.locator('#splash').is_hidden())
        if nome=='lulux':await pg.screenshot(path='s_g1.png')
    if sys.argv[1]!='juliana':return
    L='http://localhost:8790/lulux/'
    pg,_=await novo(b,lambda q:'state=outro&id_token=x.'+b64({'nonce':q['nonce'],'email':'x@x'})+'.y');await entrar(pg,L);ok('pedido de outro aparelho recusado','pedido-vencido' in await splash(pg),await splash(pg));await pg.screenshot(path='s_g2.png')
    pg,_=await novo(b,cracha('x@x','X','nonce-errado'));await entrar(pg,L);ok('resposta trocada recusada','resposta-invalida' in await splash(pg))
    pg,_=await novo(b,lambda q:'state='+q['state']+'&id_token=lixo');await entrar(pg,L);ok('resposta quebrada','resposta-invalida' in await splash(pg) and not pg.errs,pg.errs)
    pg,_=await novo(b,lambda q:'error=access_denied&state='+q['state']);await entrar(pg,L);ok('desistiu no Google: só o botão',await splash(pg)=='Entrar com Google',await splash(pg))
    pg,_=await novo(b,cracha('x@x','X'),'auth/invalid-credential');await entrar(pg,L);ok('Firebase recusou: mostra o código e o botão','auth/invalid-credential' in await splash(pg) and 'Entrar com Google' in await splash(pg),await splash(pg))
roda(m)
