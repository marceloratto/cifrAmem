import asyncio,json,urllib.request,sys
from playwright.async_api import async_playwright
URL='http://localhost:8790/lulux/index.html?atelie=juliana';JU='julianaelael.atelie@gmail.com'
HOJE=None   # data fixa do navegador, para os testes de conta do mês não dependerem do dia em que rodam (ver t7)
def api(**b):
    return json.loads(urllib.request.urlopen(urllib.request.Request('http://localhost:8790/__api',data=json.dumps(b).encode())).read())
class P:
    def __init__(s,pg,nome):s.pg=pg;s.nome=nome;s.err=[];s.toasts=[]
    async def c(s,sel,n=0):await s.pg.locator(sel).nth(n).click(timeout=4000);await s.pg.wait_for_timeout(180)
    async def act(s,a,n=0,extra=''):await s.c(f'[data-act={a}]{extra}:visible',n)
    async def f(s,sel,v):await s.pg.fill(sel,str(v),timeout=4000)
    async def sel(s,q,**k):await s.pg.select_option(q,timeout=4000,**k)
    async def tab(s,t):await s.c(f'.tabs [data-id={t}]')
    async def t(s,sel='#main'):return ' | '.join(x.strip() for x in (await s.pg.inner_text(sel,timeout=4000)).split('\n') if x.strip())
    async def toast(s):return await s.pg.evaluate("(document.querySelector('#toast')||{}).textContent")
    async def foto(s,n,full=False):await s.pg.screenshot(path=f'/home/claude/fbtest/s_{n}.png',full_page=full)
    async def fecha(s):
        if await s.pg.locator('#sheet').is_visible():await s.pg.evaluate("document.querySelector('#sheet [data-act=fechar]').click()");await s.pg.wait_for_timeout(120)
async def abre(b,nome,email,w=375,h=812,espera=1500):
    cx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,service_workers='block',locale='pt-BR',timezone_id='America/Sao_Paulo')
    if email:await cx.add_init_script("if(!localStorage.getItem('__eu'))localStorage.setItem('__eu',"+json.dumps(json.dumps({'email':email,'displayName':nome}))+");")
    if HOJE:await cx.clock.set_fixed_time(HOJE)
    pg=await cx.new_page();p=P(pg,nome);p.email=email
    pg.on('pageerror',lambda e:p.err.append(str(e)));pg.on('console',lambda m:p.err.append('console: '+m.text) if m.type=='error' and 'ERR_' not in m.text and '404' not in m.text and '403' not in m.text else None)
    await pg.goto(URL);await pg.wait_for_timeout(espera);return p
def confere(*ps):
    neg=api(op='negados')['x']
    for x in neg:print('  ** NEGADO',x['quem'],x['op'],x['path'],x.get('dados'),'|',x['regra'][:150])
    for p in ps:
        if p.err:print('  ** ERRO na tela de',p.nome,p.err);p.err.clear()
def roda(f):
    async def m():
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);await f(b);await b.close()
    asyncio.run(m())
