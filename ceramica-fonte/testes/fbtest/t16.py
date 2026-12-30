from base import *
def D():return api(op='dump')['D']
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('mat');await ju.pg.wait_for_timeout(500);await ju.act('packImporta');await ju.pg.wait_for_timeout(900)
    await ju.tab('testes');await ju.act('sub',0,'[data-id=ep]');await ju.pg.wait_for_timeout(900);print((await ju.t())[:700]);await ju.foto('e1',True);confere(ju)
    await ju.pg.select_option('#f-epe',label='Saara EABA3013');await ju.pg.wait_for_timeout(300);await ju.foto('e2',True)
    await ju.act('sub',0,'[data-g=ep][data-id=arg]');await ju.foto('e3',True);print((await ju.t())[300:900])
    await ju.act('sub',0,'[data-g=ep][data-id=tab]');await ju.foto('e4',True);print('cel',await ju.pg.locator('.simcel').count(),'nao',await ju.pg.locator('.ep-nao').count(),(await ju.t())[-160:])
    await ju.act('epQ',0,'[data-id=baixa]');await ju.foto('e5',True);print('baixa nao',await ju.pg.locator('.ep-nao').count());await ju.act('epQ',0,'[data-id=alta]')
    await ju.pg.locator('.ep-cel[aria-label^="Marrocos em Toscana"]').click();await ju.pg.wait_for_timeout(300);print(await ju.t('#sheet'));await ju.foto('e6',True)
    await ju.act('epTeste');print([await ju.pg.input_value(x) for x in('#t-arg','#t-esm','#t-cam','#t-temp')])
    await ju.pg.set_input_files('#up-foto-gal','/home/claude/teste/a.jpg');await ju.pg.wait_for_timeout(1200);print('ensinar:',await ju.pg.locator('#pk-cv').count());bx=await ju.pg.locator('#pk-cv').bounding_box();print(bx)
    await ju.pg.locator('#pk-cv').scroll_into_view_if_needed();bx=await ju.pg.locator('#pk-cv').bounding_box()
    await ju.pg.mouse.click(bx['x']+bx['width']*.1,bx['y']+bx['height']*.1);await ju.pg.wait_for_timeout(200);print('modo',await ju.pg.evaluate("document.querySelector('.pk .chip.on').textContent"));bx=await ju.pg.locator('#pk-cv').bounding_box();print(bx,await ju.pg.evaluate("([x,y])=>document.elementFromPoint(x,y).id+'|'+document.elementFromPoint(x,y).tagName",[bx['x']+bx['width']*.5,bx['y']+bx['height']*.5]));await ju.pg.mouse.click(bx['x']+bx['width']*.5,bx['y']+bx['height']*.5);await ju.pg.wait_for_timeout(300);print(await ju.t('#lb-cor'));await ju.foto('e7',True)
    await ju.pg.evaluate("document.querySelector('#ci-cor').value='#3366cc';document.querySelector('#ci-cor').dispatchEvent(new Event('input',{bubbles:true}))");await ju.act('salvaTeste');await ju.pg.wait_for_timeout(500);print(await ju.toast(),[v for k,v in D().items() if k.startswith('testes/')])
    await ju.act('sub',0,'[data-g=ep][data-id=tab]') if await ju.pg.locator('[data-g=ep][data-id=tab]:visible').count() else None
    c=ju.pg.locator('.ep-cel[aria-label^="Marrocos em"]');print('depois do teste azul:',[await c.nth(i).get_attribute('aria-label') for i in range(await c.count())])
    await ju.act('sub',0,'[data-id=most]');print('mostruário:',(await ju.t())[:300]);confere(ju)
    # esmalte sem dados
    await ju.tab('mat');await ju.act('sub',0,'[data-id=esmaltes]');await ju.act('novoEsmalte');await ju.f('#e-nome','Mistério X');await ju.act('salvaEsm');await ju.pg.wait_for_timeout(300);await ju.tab('testes');await ju.act('sub',0,'[data-id=ep]');await ju.act('sub',0,'[data-g=ep][data-id=tab]');print('?:',await ju.pg.locator('.simcel:not(.ep-cel)').count());await ju.pg.locator('.simcel:not(.ep-cel)').first.click();print(await ju.t('#sheet'));await ju.fecha();confere(ju)
    await ju.pg.set_viewport_size({'width':320,'height':640});await ju.pg.wait_for_timeout(300);print('largura 320:',await ju.pg.evaluate('document.documentElement.scrollWidth'));await ju.foto('e8')
    await ju.act('sub',0,'[data-id=sim]');await ju.pg.wait_for_timeout(300);print((await ju.t())[:200]);confere(ju)
roda(m)
