from base import *
async def m(b):
    api(op='zera');pg=await b.new_page(viewport={'width':375,'height':812});await pg.goto('http://localhost:8790/');await pg.wait_for_timeout(400);await pg.screenshot(path='s_r0.png');print('capa',await pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.href+' '+a.querySelector('img').naturalWidth)"))
    await pg.goto('http://localhost:8790/juliana/');await pg.wait_for_timeout(1500);print('curto leva para',pg.url)
    ju=await abre(b,'Juliana Elael',JU);await ju.tab('mat');await ju.pg.wait_for_timeout(500);print('aviso de lote:',await ju.pg.locator('[data-act=packImporta]').count(),await ju.pg.inner_text('#versao'));confere(ju);await ju.pg.screenshot(path='s_r1.png')
roda(m)
