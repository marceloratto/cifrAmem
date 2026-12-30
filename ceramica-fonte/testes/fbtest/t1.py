from base import *
async def m(b):
    api(op='zera')
    ju=await abre(b,'Juliana Elael',JU);print('JULIANA abas:',await ju.pg.evaluate("[...document.querySelectorAll('.tabs button')].filter(b=>!b.hidden).map(b=>b.innerText.trim()).join(' ')"));await ju.foto('ju0');confere(ju)
    # turmas do folheto
    await ju.tab('aulas');print(await ju.t());await ju.act('turmasFolheto');await ju.pg.wait_for_timeout(600);print('->',await ju.toast(),len([k for k in api(op='dump')['D'] if k.startswith('turmas/')]));await ju.foto('ju1',True);print(await ju.t());confere(ju)
    # pedidos
    al={}
    for nome,mail,tel,pl,dia,per,rec in [('Ana Souza','ana@gmail.com','24999990001','15','3','Noite','Nunca fiz'),('Bruno Lima','bruno@gmail.com','(24) 98888-0002','7','2','Manhã',''),('Diego','diego@gmail.com','24977770003','','','','')]:
        x=await abre(b,nome,mail);al[nome.split()[0]]=x
        if nome=='Ana Souza':print('ANA vê:',(await x.t('#splash'))[:600]);await x.foto('ana0',True);await x.act('enviaPedido');print('  sem telefone:',await x.toast())
        await x.f('#pd-tel',tel);await x.f('#pd-rec',rec)
        if pl:await x.sel('#pd-pl',value=pl)
        if dia:await x.sel('#pd-dia',value=dia);await x.sel('#pd-per',value=per)
        await x.act('enviaPedido');print(nome,'->',await x.toast(),'|',(await x.t('#splash'))[-160:]);confere(x)
    ana=al['Ana'];await ana.act('editaPedido');print('corrigir mantém:',await ana.pg.input_value('#pd-tel'),await ana.pg.input_value('#pd-pl'),await ana.pg.input_value('#pd-dia'),await ana.pg.input_value('#pd-per'));await ana.act('enviaPedido')
    await ju.pg.wait_for_timeout(300);await ju.tab('pecas');print('JULIANA aviso:',(await ju.t())[:120]);await ju.act('quem');print(await ju.t('#sbody'));await ju.foto('ju2',True)
    # aceita/recusa: olha a ordem
    ps=await ju.pg.evaluate("[...document.querySelectorAll('[data-act=aceita]')].map(b=>b.closest('.card').querySelector('strong').textContent)");print(ps)
    i=ps.index('Ana Souza');print('turma sugerida Ana:',await ju.pg.eval_on_selector('#pt-%d'%i,'e=>e.selectedOptions[0].text'),await ju.pg.eval_on_selector('#pp-%d'%i,'e=>e.selectedOptions[0].text'));await ju.act('aceita',i);await ju.pg.wait_for_timeout(500);print(await ju.toast());confere(ju)
    ps=await ju.pg.evaluate("[...document.querySelectorAll('[data-act=aceita]')].map(b=>b.closest('.card').querySelector('strong').textContent)");i=ps.index('Bruno Lima');await ju.act('aceita',i);await ju.pg.wait_for_timeout(400)
    await ju.act('recusa');await ju.act('recusa');await ju.pg.wait_for_timeout(300);print(await ju.toast());confere(ju)
    # adiciona à mão
    await ju.f('#u-nome','Carla Dias');await ju.f('#u-mail','Carla.Dias@Gmail.com');await ju.f('#u-tel','24 96666-0004');await ju.act('novoUser');await ju.pg.wait_for_timeout(300);print(await ju.toast());print(await ju.t('#sbody'));await ju.foto('ju3',True);await ju.fecha();confere(ju)
    # telas dos alunos abrem sozinhas
    await ana.pg.wait_for_timeout(1800)
    for n in al:
        x=al[n];sp=await x.pg.is_visible('#splash');print(n,'splash aberto:',sp);
        if n!='Diego':
            await x.tab('aulas');print('  ',await x.t());await x.foto('al_'+n,True)
        else:print('  ',(await x.t('#splash'))[:150])
        confere(x)
    D=api(op='dump')['D'];[print(k,json.dumps(v,ensure_ascii=False)) for k,v in D.items() if not k.startswith('turmas') or v['alunos']]
    json.dump(D,open('/home/claude/fbtest/d1.json','w'))
roda(m)
