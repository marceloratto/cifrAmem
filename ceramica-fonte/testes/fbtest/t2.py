from base import *
def D():return api(op='dump')['D']
async def m(b):
    api(op='carrega',data=json.load(open('/home/claude/fbtest/d1.json')))
    ju=await abre(b,'Juliana',JU);carla=await abre(b,'Carla Dias','carla.dias@gmail.com');ana=await abre(b,'Ana','ana@gmail.com')
    await carla.tab('aulas');print('CARLA antes:',(await carla.t())[:140])
    await ju.tab('aulas');await ju.act('novaTurma');await ju.act('salvaTurma');print('sem nome:',await ju.toast())
    await ju.f('#t2-nome','Iniciantes de segunda e quinta');await ju.act('salvaTurma');print('sem dia:',await ju.toast())
    await ju.pg.check('#t2-d1',force=True);await ju.pg.check('#t2-d4',force=True);await ju.f('#t2-h','09:00');await ju.f('#t2-f','11:00');await ju.f('#t2-v',1)
    print(await ju.t('#sbody'));await ju.foto('tu1',True)
    for i in range(3):await ju.pg.check('#al-%d'%i,force=True)
    print('planos',await ju.pg.evaluate("[...document.querySelectorAll('select[data-pl]')].map(s=>s.dataset.pl+'='+s.selectedOptions[0].text)"))
    await ju.act('salvaTurma');await ju.pg.wait_for_timeout(300);print(await ju.toast());print(await ju.t());await ju.foto('tu2',True);confere(ju)
    T=[v for k,v in D().items() if k.startswith('turmas/') and 'Iniciantes' in v['nome']][0];print(T)
    await carla.pg.wait_for_timeout(300);print('CARLA depois:',await carla.t());
    # cancelar aula
    await ju.act('verOc');print(await ju.t('#sbody'));await ju.act('cancelaOc');await ju.pg.wait_for_timeout(300);print('cancelada:',(await ju.t('#sbody'))[:120]);await ju.fecha();await carla.pg.wait_for_timeout(300);print('CARLA vê:',(await carla.t())[:900]);confere(ju,carla)
    # aula marcada
    await ju.act('novaAvulsa');print(await ju.t('#sbody'));await ju.f('#av2-t','Vale-presente');await ju.f('#av2-d','2026-12-29');await ju.f('#av2-h','15:00');await ju.pg.check('#al-0',force=True);await ju.f('#av2-c','Rita');await ju.act('salvaAvulsa');await ju.pg.wait_for_timeout(300);print(await ju.toast());print((await ju.t())[:700]);confere(ju)
    await ana.tab('aulas');print('ANA',(await ana.t())[:900]);await ana.act('verOc');print('ANA abre:',await ana.t('#sbody'));await ana.fecha();confere(ana)
    # editar turma: tirar aluno, mudar plano
    await ju.pg.locator('.cel',has_text='Iniciantes').first.click();await ju.pg.wait_for_timeout(200);await ju.pg.uncheck('#al-1',force=True);await ju.act('salvaTurma');await ju.pg.wait_for_timeout(300);T=[v for k,v in D().items() if k.startswith('turmas/') and 'Iniciantes' in v['nome']][0];print(T['alunos'],T['planos'],T['canceladas'])
    confere(ju,carla,ana);json.dump(D(),open('/home/claude/fbtest/d2.json','w'))
    # contas com 2 turmas
    await ju.tab('contas');print(await ju.t());await ju.act('mes',0);print('mês anterior:',(await ju.t())[:300]);confere(ju)
    # MATERIAIS
    await ju.tab('mat');print('MAT',await ju.t());await ju.foto('ma0')
    await ju.c('.seg [data-id=argilas]');await ju.act('novaArgila');print(await ju.t('#sbody'));await ju.foto('ma1',True)
    await ju.act('salvaArgila');print(await ju.toast())
    await ju.f('#a-nome','Argila Tabaco');await ju.f('#a-temp',1240);await ju.f('#a-min',2);await ju.f('#a-ret',13);await ju.act('addRow');await ju.f('#ap-kg-0',10);await ju.act('abrePac');await ju.act('addRow');await ju.f('#ap-kg-1',1.5);print('dois pacotes:',await ju.pg.input_value('#ap-kg-0'),await ju.pg.input_value('#ap-a-0'),await ju.pg.input_value('#ap-kg-1'));await ju.foto('ma2',True);await ju.act('salvaArgila');await ju.pg.wait_for_timeout(300);print(await ju.toast(),'|',await ju.t());confere(ju)
    await ju.c('.seg [data-id=esmaltes]');await ju.act('novoEsmalte');print(await ju.t('#sbody'));await ju.f('#e-nome','Azul cobalto');await ju.f('#e-cor','azul');await ju.f('#e-temp',1240);await ju.f('#e-q',500);await ju.f('#e-min',600);await ju.act('salvaEsm');await ju.pg.wait_for_timeout(300);print(await ju.t());confere(ju)
    await ju.c('.seg [data-id=materias]')
    for n,q in [('Feldspato',1000),('Óxido de cobalto',50)]:
        await ju.act('novoMat');await ju.f('#m-nome',n);await ju.f('#m-est',q);await ju.f('#m-min',20);await ju.act('salvaMat');await ju.pg.wait_for_timeout(250)
    print(await ju.t());confere(ju)
    await ju.c('.seg [data-id=esmaltes]');await ju.act('novoEsmalte');await ju.f('#e-nome','Azul da Ju');await ju.sel('#e-tipo',value='receita');await ju.act('salvaEsm');await ju.pg.wait_for_timeout(400);print('receita:',await ju.t('#stitle'),await ju.t('#sbody'));await ju.foto('ma3',True)
    confere(ju);json.dump(D(),open('/home/claude/fbtest/d3.json','w'))
roda(m)
