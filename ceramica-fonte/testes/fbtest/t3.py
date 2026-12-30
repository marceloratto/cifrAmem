from base import *
def D():return api(op='dump')['D']
def pc(n):return [(k,v) for k,v in D().items() if k.startswith('pecas/') and v['nome']==n][0]
IMG='/home/claude/teste/a.jpg'
async def m(b):
    api(op='carrega',data=json.load(open('/home/claude/fbtest/d3.json')))
    ju=await abre(b,'Juliana',JU);ana=await abre(b,'Ana','ana@gmail.com');bru=await abre(b,'Bruno','bruno@gmail.com')
    # receita
    await ju.tab('mat');await ju.c('.seg [data-id=esmaltes]');await ju.pg.locator('.card',has_text='Azul da Ju').click();await ju.pg.wait_for_timeout(200);print(await ju.t('#sbody'))
    await ju.act('novaVersao');await ju.act('addRow');print(await ju.pg.evaluate("[...document.querySelectorAll('#sbody select,#sbody input')].map(e=>e.id).join(' ')"));await ju.foto('re1',True)
    ids=await ju.pg.evaluate("[...document.querySelectorAll('#sbody .rowx select')].map(e=>e.id)");inps=await ju.pg.evaluate("[...document.querySelectorAll('#sbody .rowx input')].map(e=>e.id)")
    if len(ids)<2:await ju.act('addRow');ids=await ju.pg.evaluate("[...document.querySelectorAll('#sbody .rowx select')].map(e=>e.id)");inps=await ju.pg.evaluate("[...document.querySelectorAll('#sbody .rowx input')].map(e=>e.id)")
    await ju.sel('#'+ids[0],label='Feldspato');await ju.f('#'+inps[0],95);await ju.sel('#'+ids[1],label='Óxido de cobalto');await ju.f('#'+inps[1],5);await ju.act('salvaVersao');await ju.pg.wait_for_timeout(300);print(await ju.toast());
    if not await ju.pg.is_visible('#sheet'):await ju.pg.locator('.card',has_text='Azul da Ju').click();await ju.pg.wait_for_timeout(200)
    print(await ju.t('#sbody'));await ju.act('novoLote');print(await ju.t('#sbody'),await ju.pg.evaluate("[...document.querySelectorAll('#sbody select,#sbody input')].map(e=>e.id+'='+e.value).join(' ')"));await ju.f('#l-f',7) ;await ju.act('salvaLote');await ju.pg.wait_for_timeout(300);print(await ju.toast());await ju.fecha();await ju.c('.seg [data-id=materias]');print(await ju.t());await ju.c('.seg [data-id=compras]');print('COMPRAS',await ju.t());confere(ju)
    # ANA cadastra peça
    await ana.tab('pecas');print('ANA abas:',await ana.pg.evaluate("[...document.querySelectorAll('.tabs button')].filter(b=>!b.hidden).map(b=>b.innerText.trim()).join(' ')"),await ana.t());await ana.act('novaPeca');print(await ana.t('#sbody'));await ana.foto('pe1',True)
    print('argilas',await ana.pg.evaluate("[...document.querySelector('#p-arg').options].map(o=>o.text)"))
    await ana.f('#p-nome','Caneca da Ana');await ana.sel('#p-arg',label='Argila Tabaco · 1240 °C');await ana.f('#p-pcru','850');await ana.pg.set_input_files('#up-fotos-crua-gal',IMG);await ana.pg.wait_for_timeout(700);print('foto:',await ana.toast(),'| peso ficou',await ana.pg.input_value('#p-pcru'),'| nome',await ana.pg.input_value('#p-nome'))
    await ana.act('addRow');await ana.sel('#pe-id-0',label='Azul cobalto');await ana.act('salvaPeca');await ana.pg.wait_for_timeout(400);print(await ana.toast());k,v=pc('Caneca da Ana');print(k,v);print('peso',D().get('pesos/'+k[6:]));confere(ana)
    # segunda, para todos
    await ana.act('novaPeca');await ana.f('#p-nome','Prato aberto');await ana.sel('#p-arg',label='Argila Tabaco · 1240 °C');await ana.f('#p-pcru','1,2');await ana.pg.check('input[name=p-vis][value=todos]',force=True);await ana.pg.set_input_files('#up-fotos-crua-gal',IMG);await ana.pg.wait_for_timeout(600);await ana.act('salvaPeca');await ana.pg.wait_for_timeout(400);print(await ana.toast(),await ana.t())
    await ana.pg.locator('.card',has_text='Prato aberto').click();await ana.pg.wait_for_timeout(300);print('ANA ficha:',await ana.t('#sbody'));await ana.foto('pe2',True);await ana.act('etapa',1);await ana.pg.wait_for_timeout(300);await ana.fecha();confere(ana)
    # BRUNO vê
    await bru.tab('pecas');await bru.act('sub',0,'[data-id=escola]');print('BRUNO colegas:',await bru.t());await bru.pg.locator('.card',has_text='Prato aberto').click();await bru.pg.wait_for_timeout(300);print('BRUNO ficha:',await bru.t('#stitle'),await bru.t('#sbody'),'foto ok:',await bru.pg.evaluate("[...document.querySelectorAll('#sbody img')].map(i=>i.src.slice(0,22)+i.className)"));await bru.fecha()
    await bru.act('novaPeca');await bru.f('#p-nome','Vaso do Bruno');await bru.sel('#p-arg',label='Argila Tabaco · 1240 °C');await bru.sel('#p-etapa',value='Secando');await bru.act('salvaPeca');await bru.pg.wait_for_timeout(300);confere(bru)
    # JULIANA
    await ju.tab('mat');await ju.c('.seg [data-id=argilas]');print('ESTOQUE com 2,05 kg usados:',await ju.t())
    await ju.tab('pecas');await ju.act('sub',0,'[data-id=escola]');print('JU alunos:',await ju.t());await ju.pg.locator('.card',has_text='Caneca da Ana').click();await ju.pg.wait_for_timeout(300);print('JU ficha:',await ju.t('#sbody'));await ju.act('etapa',1);await ju.pg.wait_for_timeout(300);print(await ju.toast());await ju.foto('pe3',True);await ju.fecha();confere(ju)
    json.dump(D(),open('/home/claude/fbtest/d4.json','w'))
roda(m)
