from base import *
def D():return api(op='dump')['D']
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('mat');await ju.pg.wait_for_timeout(500);await ju.act('packImporta');await ju.pg.wait_for_timeout(900)
    await ju.act('sub',0,'[data-id=materias]');await ju.act('novoMat');await ju.f('#m-nome','Óxido de cobalto');await ju.f('#m-est','100');await ju.act('salvaMat');await ju.pg.wait_for_timeout(300)
    # peça com peso cru 1,2 kg de Âmbar
    await ju.tab('pecas');await ju.act('novaPeca');print('peso cru aparece:',await ju.pg.locator('#p-pcru').count());await ju.f('#p-nome','Caneca');await ju.pg.select_option('#p-arg','tn-ambar');await ju.pg.wait_for_timeout(200);await ju.f('#p-pcru','1,2');await ju.act('salvaPeca');await ju.pg.wait_for_timeout(500)
    await ju.tab('mat');await ju.act('sub',0,'[data-id=argilas]');await ju.pg.wait_for_timeout(3300);await ju.foto('s1',True);print((await ju.t())[:330])
    # acertar
    await ju.act('acertaEst');t=await ju.t('#sbody');print(t[:420]);await ju.act('salvaAcerto');print('vazio:',await ju.toast())
    await ju.f('#ac-argilas-tn-ambar','7,35');await ju.f('#ac-esmaltes-ab-eaba7042','1.050');await ju.f('#ac-esmaltes-cc-at715','abc');await ju.act('salvaAcerto');print('ruim:',await ju.toast());await ju.f('#ac-esmaltes-cc-at715','180');await ju.pg.locator('[data-ac=materiais]').first.fill('62,5');await ju.pg.wait_for_timeout(3300);await ju.foto('s2')
    await ju.act('salvaAcerto');await ju.pg.wait_for_timeout(500);print(await ju.toast());d=D();print({k:d['argilas/tn-ambar'][k] for k in('ajusteG','acertoEm','pacotes')},d['esmaltes/ab-eaba7042']['quant'],d['esmaltes/cc-at715']['quant'],[v['compradoG'] for k,v in d.items() if k.startswith('materiais/')])
    t=await ju.t();print(t[t.find('Âmbar'):][:90]);await ju.act('editaArgila',0,'[data-id=tn-ambar]');t=await ju.t('#sbody');print(t[t.find('Comprado:'):][:140]);await ju.act('salvaArgila');await ju.pg.wait_for_timeout(300)
    # segundo acerto e peça nova descontam certo
    await ju.act('acertaEst');await ju.f('#ac-argilas-tn-ambar','0');await ju.act('salvaAcerto');await ju.pg.wait_for_timeout(400);await ju.act('sub',0,'[data-id=compras]');print('compras:',(await ju.t())[-120:])
    # desliga
    await ju.pg.click('#est-liga');await ju.pg.wait_for_timeout(500);print(await ju.toast(),D()['config/estoque']);await ju.pg.wait_for_timeout(3300);print((await ju.t())[:420]);await ju.foto('s3',True)
    await ju.act('novaArgila');print('ficha sem estoque:',await ju.pg.locator('#a-min').count(),await ju.pg.locator('[data-act=addRow]').count());await ju.f('#a-nome','Teste');await ju.act('salvaArgila');await ju.pg.wait_for_timeout(300)
    await ju.act('editaArgila',0,'[data-id=tn-baunilha]');await ju.act('salvaArgila');await ju.pg.wait_for_timeout(300);print('pacote preservado:',D()['argilas/tn-baunilha']['pacotes'])
    await ju.act('variasArgilas');await ju.pg.wait_for_timeout(300);await ju.act('alToca',0,'[data-id=tn-damasco]');print('sem pacotes:',await ju.pg.locator('.al-p').count());await ju.act('alToca',0,'[data-id=tn-ambar]');print(await ju.toast());await ju.act('alSalva');await ju.pg.wait_for_timeout(400);print(await ju.toast(),D()['argilas/tn-damasco']['pacotes'])
    await ju.act('sub',0,'[data-id=esmaltes]');await ju.act('verEsmalte',0,'[data-id=ab-eaba7042]');print('qtd na ficha:',await ju.pg.locator('#e-q').count());await ju.act('salvaEsm');await ju.pg.wait_for_timeout(300);print('quant preservada:',D()['esmaltes/ab-eaba7042']['quant']);await ju.act('sub',0,'[data-id=materias]');await ju.pg.locator('#main .list .card').first.click();await ju.act('salvaMat');await ju.pg.wait_for_timeout(300);print('matéria preservada',[v['compradoG'] for k,v in D().items() if k.startswith('materiais/')])
    await ju.tab('pecas');await ju.act('novaPeca');print('peso cru:',await ju.pg.locator('#p-pcru').count());await ju.f('#p-nome','Prato');await ju.act('salvaPeca');await ju.pg.wait_for_timeout(300);print(await ju.toast())
    await ju.tab('moldes');await ju.pg.wait_for_timeout(200);print('moldes:',(await ju.t()).count('sem estoque'));confere(ju)
    # não pisa na marca do lote nem o contrário; ajustes não apagam
    await ju.c('#who');await ju.act('ajustes');await ju.act('salvaAjustes');await ju.pg.wait_for_timeout(300);await ju.pg.reload();await ju.pg.wait_for_timeout(2000);await ju.tab('mat');print('continua desligado:',await ju.pg.is_checked('#est-liga'))
    await ju.pg.click('#est-liga');await ju.pg.wait_for_timeout(500);print(await ju.toast(),'| compras voltou:',await ju.pg.locator('[data-g=mat][data-id=compras]').count())
    al=await abre(b,'Ana','ana@gmail.com');confere(ju)
roda(m)
