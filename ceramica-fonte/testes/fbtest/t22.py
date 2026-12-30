# foto solta: achar de volta e não perder mais (Lulux)
from base import *
import base64,io
from PIL import Image,ImageDraw
MA='marceloratto71@gmail.com';LU='luciana@x.com';U='http://localhost:8790/lulux/'
def ok(n,c,x=''):print(('ok ' if c else '  ** FALHOU ')+n,x)
def fo(cor,bola):
    im=Image.new('RGB',(300,300),cor);d=ImageDraw.Draw(im);d.ellipse((60,90,240,250),fill=bola);d.ellipse((90,105,210,165),fill=tuple(int(v*.7) for v in bola));o=io.BytesIO();im.save(o,'JPEG');return o.getvalue()
def du(b):return 'data:image/jpeg;base64,'+base64.b64encode(b).decode()
A1=fo((225,215,200),(150,80,50));A2=fo((190,205,210),(90,120,150))
async def tela(b,nome,email,atraso=0,nega=False):
    cx=await b.new_context(viewport={'width':375,'height':812},device_scale_factor=2,service_workers='block',locale='pt-BR',timezone_id='America/Sao_Paulo')
    await cx.add_init_script("if(!localStorage.getItem('__eu'))localStorage.setItem('__eu',"+json.dumps(json.dumps({'email':email,'displayName':nome}))+")")
    pg=await cx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    if atraso or nega:
        async def g(r):
            d=r.request.post_data or ''
            if '"path":"fotos/' in d and '"op":"set"' in d:
                if nega:await r.fulfill(status=200,content_type='application/json',body='{"err":"permission-denied"}');return
                await asyncio.sleep(atraso)
            await r.continue_()
        await cx.route('**/__api',g)
    await pg.goto(U);await pg.wait_for_timeout(2300);n=pg.locator('.msg.inst button',has_text='Agora não')
    if await n.count():await n.click()
    return pg
async def abrir(pg,nome):
    await pg.locator('.card',has_text=nome).click();await pg.wait_for_timeout(200);await pg.click('[data-act=editaPeca]');await pg.wait_for_timeout(200)
arq=lambda n,b:{'name':n,'mimeType':'image/jpeg','buffer':b}
async def m(b):
    api(op='zera');raw=lambda p,d:api(op='raw',path=p,data=d)
    raw('pessoas/'+MA,{'nome':'Marcelo'});raw('pessoas/'+LU,{'nome':'Luciana'})
    raw('pecas/portanov1',{'num':7,'nome':'Porta novelo','autor':'Luciana','etapa':'Pronta','fotos':{},'esmaltes':[],'notas':''})
    raw('pecas/vasoantig',{'num':1,'nome':'Vaso','autor':'Marcelo','etapa':'Pronta','fotos':{'crua2':'usada0000'},'esmaltes':[]})
    for i in range(60):raw('fotos/usada%04d'%i,{'d':du(A2),'por':'Marcelo','em':'2026-12-26T%02d:%02d:00.000Z'%(i//30+10,i%30)})
    raw('pecas/muitas001',{'num':2,'nome':'Muitas','autor':'Marcelo','etapa':'Pronta','fotos':{'x%d'%i:'usada%04d'%i for i in range(1,60)},'esmaltes':[]})
    raw('fotos/solta0001',{'d':du(A1),'por':'Luciana','em':'2026-12-20T18:20:00.000Z'});raw('fotos/solta0002',{'d':du(A2),'por':'Luciana','em':'2026-12-28T21:10:00.000Z'});raw('fotos/solta0003',{'d':du(A2),'por':'Marcelo','em':'2026-12-28T20:00:00.000Z'})
    if sys.argv[1:]!=['velho']:
        lu=await tela(b,'Luciana',LU);ok('lista mostra a foto que só está em crua2',await lu.locator('.card',has_text='Vaso').locator('img[src^="data:image/jpeg"]').count()>=1)
        await abrir(lu,'Porta novelo');await lu.fill('#p-notas','cabe três novelos');await lu.click('[data-act=achaFoto]');await lu.wait_for_timeout(900);t=await lu.inner_text('.ach');ok('acha a foto dela mais nova',t.count('Enviada em')==1 and '28/12 às 18:10' in t);ok('a do Marcelo só conta','1 foto solta enviada por Marcelo' in t)
        await lu.click('[data-act=achaFoto]');await lu.wait_for_timeout(900);t=await lu.inner_text('.ach');ok('procurar mais antigas acha a outra',t.count('Enviada em')==2 and '20/12 às 15:20' in t and 'mais antigas' not in t.split('Pôr')[-1]);ok('o que foi digitado continua',await lu.input_value('#p-notas')=='cabe três novelos')
        await lu.wait_for_timeout(400);await lu.screenshot(path='s_a1.png')
        await lu.click('[data-act=achaPoe][data-id=solta0001][data-k=final]');await lu.wait_for_timeout(300);await lu.click('#sheet .shead [data-act=fechar]');await lu.wait_for_timeout(200);ok('Fechar sem salvar avisa',await lu.locator('#sheet').is_visible() and 'ainda não foi salva' in await lu.inner_text('#toast'));await lu.screenshot(path='s_a2.png')
        await lu.click('[data-act=salvaPeca]');await lu.wait_for_timeout(600);p=api(op='dump')['D']['pecas/portanov1'];ok('ficha salva com a foto',p['fotos']=={'final':'solta0001'} and p['notas']=='cabe três novelos',str(p['fotos']));ok('aparece na lista',await lu.locator('.card',has_text='Porta novelo').locator('img[src^="data:image/jpeg"]').count()>=1);ok('sem erro',not lu.errs,lu.errs)
        ma=await tela(b,'Marcelo',MA);await abrir(ma,'Vaso');await ma.click('[data-act=achaFoto]');await ma.wait_for_timeout(900);t=await ma.inner_text('.ach');ok('Marcelo vê a dele e a contagem dela',t.count('Enviada em')==1 and 'enviada por Luciana' in t,t[-150:].replace('\n',' '))
    # salvar com a foto ainda subindo
    api(op='raw',path='pecas/portanov1',data={'num':7,'nome':'Porta novelo','autor':'Luciana','etapa':'Pronta','fotos':{},'esmaltes':[],'notas':''})
    lu=await tela(b,'Luciana',LU,atraso=2.5);await abrir(lu,'Porta novelo');await lu.set_input_files('#up-fotos-final-gal',[arq('a.jpg',A1)]);await lu.wait_for_timeout(500);await lu.fill('#p-notas','digitado enquanto subia');await lu.click('[data-act=salvaPeca]');await lu.wait_for_timeout(4500)
    D=api(op='dump')['D'];p=D['pecas/portanov1'];f=p['fotos'].get('final');ok('salvar com a foto subindo guarda a foto na ficha',bool(f) and 'fotos/'+f in D and p['notas']=='digitado enquanto subia',str(p['fotos'])+' '+p['notas'])
    if sys.argv[1:]==['velho']:return
    lu=await tela(b,'Luciana',LU,nega=True);await abrir(lu,'Vaso');await lu.set_input_files('#up-fotos-final-gal',[arq('a.jpg',A1)]);await lu.wait_for_timeout(900);ok('servidor recusou: tira da ficha e avisa','Não foi possível enviar' in await lu.inner_text('#toast') and '1 de 3' not in await lu.locator('.fase',has_text='Peça final').inner_text());ok('sem erro',not lu.errs,lu.errs)
roda(m)
