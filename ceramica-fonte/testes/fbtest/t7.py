import base
from base import *
base.HOJE='2026-12-28T10:00:00-03:00'   # quem entra no fim do mês paga só as aulas que teve; no dia 1º isso não aparece
def D():return api(op='dump')['D']
async def campos(p,sel):return await p.pg.evaluate("s=>[...document.querySelectorAll(s)].map(e=>e.id+'='+(e.tagName=='SELECT'?e.selectedOptions[0].text:e.value))",sel)
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('aulas');await ju.act('turmasFolheto');await ju.pg.wait_for_timeout(500)
    # preços
    await ju.c('#who');await ju.act('ajustes');t=await ju.t('#sbody');print(t[t.find('Mensalidades'):][:330]);print(await campos(ju,'[id^=aj-p-]'));await ju.f('#aj-p-7','320');await ju.f('#aj-p-2x','560');await ju.foto('pl0',True);await ju.act('salvaAjustes');await ju.pg.wait_for_timeout(300);print(await ju.toast(),{k:v.get('planos') for k,v in D().items() if k.startswith('config')});confere(ju)
    # pedido vê preço novo
    x=await abre(b,'Ana Souza','ana@gmail.com');t=await x.t('#splash');print('ANA vê',t[t.find('Quinzenal'):][:120]);print(await x.pg.evaluate("[...document.querySelector('#pd-pl').options].map(o=>o.text)"));await x.f('#pd-tel','24999990001');await x.sel('#pd-pl',value='7');await x.sel('#pd-dia',value='3');await x.sel('#pd-per',value='Noite');await x.act('enviaPedido')
    y=await abre(b,'Beto','beto@gmail.com');await y.f('#pd-tel','24999990002');await y.sel('#pd-pl',value='2x');await y.sel('#pd-dia',value='2');await y.sel('#pd-per',value='Manhã');await y.act('enviaPedido');print('Beto',await y.toast());confere(x,y)
    await ju.pg.wait_for_timeout(300);await ju.c('#who');print(await campos(ju,'#sbody [id^=pp-],#sbody [id^=pv-],#sbody [id^=pi-]'));await ju.foto('pl1',True)
    i=(await ju.pg.evaluate("[...document.querySelectorAll('[data-act=aceita]')].map(b=>b.dataset.id)")).index('ana@gmail.com');await ju.sel('#pp-%d'%i,value='15');print('troca p/ quinzenal:',await ju.pg.input_value('#pv-%d'%i));await ju.sel('#pp-%d'%i,value='7');print('volta semanal:',await ju.pg.input_value('#pv-%d'%i));await ju.act('aceita',i);await ju.pg.wait_for_timeout(500);print(await ju.toast(),D()['fichas/ana@gmail.com']);await ju.act('aceita',0);await ju.pg.wait_for_timeout(500);print(await ju.toast(),D()['fichas/beto@gmail.com']);confere(ju)
    # à mão com valor combinado, aluna antiga
    await ju.f('#u-nome','Carla');await ju.f('#u-mail','carla@gmail.com');await ju.sel('#u-pl',value='7');await ju.f('#u-val','250');await ju.f('#u-ini','2026-03-01');await ju.act('novoUser');await ju.pg.wait_for_timeout(400);print(await ju.toast(),D()['fichas/carla@gmail.com'],D()['pessoas/carla@gmail.com'])
    await ju.f('#u-nome','Dani');await ju.f('#u-mail','dani@gmail.com');await ju.sel('#u-pl',value='outro');await ju.act('novoUser');print('outro sem valor:',await ju.toast());await ju.sel('#u-pl',value='av');await ju.act('novoUser');await ju.pg.wait_for_timeout(400);print(D()['fichas/dani@gmail.com']);t=await ju.t('#sbody');print(t[:900]);await ju.foto('pl2',True);await ju.fecha();confere(ju)
    # Carla na turma de quinta de manhã; Beto na segunda turma
    await ju.tab('aulas')
    async def poe(dia,cel,nome):
        await ju.pg.locator('.gd',has_text=dia).locator('.cel').nth(cel).click();await ju.pg.wait_for_timeout(200);await ju.pg.locator('#sbody .alp',has_text=nome).locator('input').check(force=True);await ju.act('salvaTurma');await ju.pg.wait_for_timeout(400);print(' turma',dia,nome,'->',await ju.toast())
    await poe('Qui',0,'Carla');await poe('Sex',0,'Beto');await poe('Sex',0,'Dani');t=await ju.t();print(t[t.find('Mensalidades'):][:140],{k[7:]:v for k,v in D().items() if k.startswith('fichas')});confere(ju)
    # contas dezembro
    await ju.tab('contas');print(await ju.t())
    await ju.pg.locator('#main .card',has_text='Ana').click();await ju.pg.wait_for_timeout(200);print('ANA dez:',await ju.t('#sbody'));await ju.foto('pl3',True);await ju.act('parcProx');await ju.pg.wait_for_timeout(300);print(' somar em jan:',(await ju.t('#sbody'))[90:420]);await ju.foto('pl4',True);await ju.fecha()
    await ju.act('mes',1);print('JAN',await ju.t());await ju.pg.locator('#main .card',has_text='Ana').click();await ju.pg.wait_for_timeout(200);print('ANA jan:',await ju.t('#sbody'));await ju.foto('pl5',True);await ju.fecha();await ju.pg.locator('#main .card',has_text='Beto').click();await ju.pg.wait_for_timeout(200);print('BETO jan:',await ju.t('#sbody'));
    await ju.act('fechaConta');await ju.pg.wait_for_timeout(300);await ju.fecha();await ju.act('mes',0);await ju.pg.locator('#main .card',has_text='Beto').click();await ju.pg.wait_for_timeout(200);print('BETO dez com jan fechada:',await ju.t('#sbody'));await ju.act('fechaConta');await ju.pg.wait_for_timeout(300);await ju.fecha();confere(ju)
    # editar aluno: quinzenal muda turma; valor combinado; conta fechada não muda
    await ju.c('#who');await ju.pg.locator('#sbody .card',has_text='Carla').locator('[data-act=editaAluno]').click();await ju.pg.wait_for_timeout(200);print(await ju.t('#sbody'),await campos(ju,'#sbody input,#sbody select'));await ju.foto('pl6',True);await ju.sel('#ed-pl',value='15');print('valor ao trocar:',await ju.pg.input_value('#ed-val'));await ju.act('salvaAluno');await ju.pg.wait_for_timeout(500);print(await ju.toast(),D()['fichas/carla@gmail.com'],[v['planos'] for k,v in D().items() if k.startswith('turmas') and 'carla@gmail.com' in v['alunos']]);confere(ju)
    # muda preço da semanal: Ana segue, conta fechada do Beto não
    await ju.c('#sheet [data-act=ajustes]');await ju.f('#aj-p-7','340');await ju.act('salvaAjustes');await ju.pg.wait_for_timeout(300);await ju.act('mes',1);print('JAN com semanal 340:',(await ju.t())[60:400])
    # turma muda o plano sozinha
    await ju.tab('aulas');await ju.pg.locator('.gd',has_text='Qua').locator('.cel').nth(2).click();await ju.pg.wait_for_timeout(200);await ju.pg.locator('select[data-pl="ana@gmail.com"]').select_option(index=1);await ju.act('salvaTurma');await ju.pg.wait_for_timeout(500);print('SINCRONIZA:',await ju.toast(),D()['fichas/ana@gmail.com']);await ju.c('#ajuda');t=await ju.t('#sbody');print('ajuda','Mensalidades' in t);await ju.pg.locator('.aj',has_text='Mensalidades').first.click();await ju.pg.wait_for_timeout(100);await ju.foto('pl7');await ju.fecha();await ju.tab('contas')
    # ficha antiga (sem valor) continua pelas turmas
    api(op='raw',path='fichas/ana@gmail.com',data={'tel':'24999990001','plano':'7'});await ju.pg.wait_for_timeout(300);print('ficha antiga:',[z for z in (await ju.t()).split(' | ') if 'prévia' in z])
    await x.pg.wait_for_timeout(1500);await x.tab('aulas');await x.tab('contas');print('ANA aluna:',(await x.t())[:200]);r=api(op='list',path='fichas',user='ana@gmail.com');print('aluna lê fichas?',r,api(op='get',path='config/precos',user='estranho@gmail.com').get('doc'),api(op='get',path='config/geral',user='estranho@gmail.com'));api(op='negados');confere(ju,x,y)
roda(m)
