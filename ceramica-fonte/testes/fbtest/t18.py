from base import *
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('insp');await ju.pg.wait_for_timeout(500)
    q=lambda:ju.pg.evaluate("[...document.querySelectorAll('#main .insp-f')].map(a=>[a.innerText.replace(/\\n/g,' | '),a.href,a.querySelector('img').naturalWidth])")
    print('album',await q());await ju.act('semente');await ju.pg.wait_for_timeout(900);await ju.pg.wait_for_timeout(3000);await ju.foto('i1');await ju.act('sub',0,'[data-id=sites]');print('sites',await q(),(await ju.t())[:170]);await ju.foto('i2');confere(ju)
    assert len(await q())==1
roda(m)
