from base import *
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('pecas');await ju.act('novaPeca');print('nova:',await ju.pg.input_value('#p-tec'),await ju.pg.eval_on_selector_all('#p-tec option','e=>e.map(x=>x.textContent)'));await ju.f('#p-nome','Teste');await ju.act('salvaPeca');await ju.pg.wait_for_timeout(400);print(await ju.toast(),[v.get('tecnica') for k,v in api(op='dump')['D'].items() if k.startswith('pecas/')]);confere(ju)
roda(m)
