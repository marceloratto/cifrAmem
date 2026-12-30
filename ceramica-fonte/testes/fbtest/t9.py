from base import *
async def m(b):
    api(op='zera')
    ju=await abre(b,'Juliana Elael',JU);await ju.tab('mat');await ju.pg.wait_for_timeout(500);print((await ju.t())[:260]);await ju.foto('k0')
    # já cadastrou 2 à mão: um esmalte pelo catálogo e uma argila pelo nome
    await ju.act('sub',0,'[data-id=esmaltes]');await ju.act('novoEsmalte');await ju.f('#cat-q','EABA3013');await ju.pg.wait_for_timeout(300);await ju.pg.locator('#cat-res .card').first.click();await ju.act('salvaEsm');await ju.pg.wait_for_timeout(300)
    await ju.act('sub',0,'[data-id=argilas]');await ju.act('variasArgilas');await ju.pg.wait_for_timeout(300);await ju.act('alToca',0,'[data-id=tn-toscana]');await ju.act('alSalva');await ju.pg.wait_for_timeout(400)
    print('AVISO:',await ju.pg.inner_text('#main .msg'));await ju.pg.click('.pk-l summary');await ju.foto('k1',True);print(await ju.pg.locator('.pk-l span').count())
    await ju.act('packImporta');await ju.pg.wait_for_timeout(900);print('->',await ju.toast(),'| aviso ainda?',await ju.pg.locator('[data-act=packImporta]').count());print(await ju.t());await ju.foto('k2',True)
    await ju.act('sub',0,'[data-id=esmaltes]');print(await ju.t());await ju.foto('k3',True);confere(ju)
    D=api(op='dump')['D'];print(len([k for k in D if k.startswith('esmaltes/')]),len([k for k in D if k.startswith('argilas/')]))
    await ju.act('verEsmalte',0,'[data-id=cc-at715]');await ju.foto('k4');await ju.act('salvaEsm');await ju.pg.wait_for_timeout(300);print(api(op='dump')['D']['esmaltes/cc-at715'])
    await ju.act('sub',0,'[data-id=compras]');print(await ju.t());await ju.act('sub',0,'[data-id=argilas]')
    await ju.act('editaArgila',0,'[data-id=tn-argila-raku]');await ju.foto('k5',True);await ju.fecha()
    await ju.tab('moldes');await ju.pg.wait_for_timeout(300);print('MOLDES',await ju.pg.eval_on_selector_all('#mo-arg option','e=>e.map(x=>x.textContent)'))
    await ju.tab('testes');await ju.pg.wait_for_timeout(300);confere(ju)
    # recarrega: não oferece de novo
    await ju.pg.reload();await ju.pg.wait_for_timeout(1500);await ju.tab('mat');print('recarregou, aviso:',await ju.pg.locator('[data-act=packImporta]').count());confere(ju)
roda(m)
