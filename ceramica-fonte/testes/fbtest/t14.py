from base import *
import datetime as dt
def D():return api(op='dump')['D']
async def m(b):
    api(op='zera');ju=await abre(b,'Juliana Elael',JU);await ju.tab('aulas');await ju.act('turmasFolheto');await ju.pg.wait_for_timeout(500)
    # aluna semanal na turma de quarta à noite, desde nov/2026
    await ju.c('#who');await ju.f('#u-nome','Ana');await ju.f('#u-mail','ana@gmail.com');await ju.sel('#u-pl',value='7');await ju.f('#u-ini','2026-11-02');await ju.act('novoUser');await ju.pg.wait_for_timeout(400);await ju.fecha();await ju.tab('aulas')
    await ju.pg.locator('.gd',has_text='Qua').locator('.cel').nth(2).click();await ju.pg.wait_for_timeout(200);await ju.pg.locator('#sbody .alp',has_text='Ana').locator('input').check(force=True);await ju.act('salvaTurma');await ju.pg.wait_for_timeout(400)
    ana=await abre(b,'Ana','ana@gmail.com',espera=2000);await ana.tab('aulas');print('ANA antes:',(await ana.t())[:260])
    # férias 4 a 17/jan/2027, desconta
    await ju.act('ferias');await ju.act('editaFerias');await ju.act('salvaFerias');print('sem data:',await ju.toast());await ju.pg.fill('#fe-ini','2027-01-04');await ju.pg.dispatch_event('#fe-ini','change');print('fim sugerido',await ju.pg.input_value('#fe-fim'));await ju.pg.fill('#fe-fim','2027-01-17');await ju.pg.dispatch_event('#fe-fim','change');print('resumo:',await ju.t('#fe-res'));await ju.foto('f1');await ju.act('salvaFerias');await ju.pg.wait_for_timeout(400);print(await ju.toast(),D().get('config/ferias'));print('JU:',(await ju.t())[:300]);await ju.foto('f2')
    await ana.pg.wait_for_timeout(500);print('ANA depois:',(await ana.t())[:420]);await ana.foto('f3')
    await ju.act('semana',1);print('semana das férias:',(await ju.t())[:330]);await ju.foto('f4')
    async def jan(tag):
        await ju.tab('contas');
        for i in range(3):
            if 'janeiro' in (await ju.t()).lower():break
            await ju.act('mes',1)
        await ju.pg.locator('#main .card',has_text='Ana').click();await ju.pg.wait_for_timeout(200);t=await ju.t('#sbody');print(tag,t[:260]);await ju.fecha()
    await jan('JAN normal:')
    await ju.tab('aulas');await ju.act('ferias');print('lista:',await ju.t('#sbody'));await ju.pg.locator('#sbody .card').first.click();await ju.sel('#fe-mens',value='desconta');await ju.act('salvaFerias');await ju.pg.wait_for_timeout(400);await jan('JAN desconta:')
    # excluir em dois toques
    await ju.tab('aulas');await ju.act('ferias');await ju.pg.locator('#sbody .card').first.click();await ju.act('apagaFerias');print('1o toque:',len(D()['config/ferias']['lista']));await ju.act('apagaFerias');await ju.pg.wait_for_timeout(400);print(await ju.toast(),D()['config/ferias']['lista']);await jan('JAN sem férias:');confere(ju,ana)
    # aluna não consegue mexer
    r=await ana.pg.evaluate("firebase.firestore().collection('config').doc('ferias').set({lista:[]}).then(()=>'PASSOU',e=>e.code)");print('aluna tenta gravar:',r)
roda(m)
