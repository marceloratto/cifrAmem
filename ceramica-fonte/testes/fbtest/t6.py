from base import *
def D():return api(op='dump')['D']
async def m(b):
    d=json.load(open('/home/claude/fbtest/d5.json'));api(op='carrega',data=d);A='ana@gmail.com'
    ju=await abre(b,'Juliana',JU,360,740);ana=await abre(b,'Ana',A,360,740)
    for p in (ju,ana):print('cabeçalho cortado?',p.nome,await p.pg.evaluate("[...document.querySelectorAll('.wm b')].map(e=>e.scrollWidth>e.clientWidth+1)"),'aba encosta?',await p.pg.evaluate("(()=>{const l=[...document.querySelectorAll('.tabs button')].filter(b=>!b.hidden).map(b=>{const r=document.createRange();r.selectNodeContents(b.lastElementChild);return r.getBoundingClientRect()});return Math.min(...l.slice(1).map((r,i)=>r.left-l[i].right)).toFixed(1)})()"))
    await ju.foto('fx0')
    await ju.tab('mat');await ju.c('.seg [data-id=argilas]');print('1 estoque:',(await ju.t())[-60:]);await ju.pg.locator('#main .card',has_text='Argila Tabaco').click();await ju.pg.wait_for_timeout(200);t=await ju.t('#sbody');print('  ',t[t.find('Comprado:'):][:70]);await ju.fecha()
    # compras avisa argila acabando
    k=[k for k in d if k.startswith('argilas/')][0];x=D()[k];x['minimoG']=11000;api(op='raw',path=k,data=x);await ju.pg.wait_for_timeout(300);await ju.c('.seg [data-id=compras]');print('  compras:',(await ju.t())[-150:])
    # corrida
    for i,(n,ml) in enumerate([('Xavier','x@gmail.com'),('Yuri','y@gmail.com')]):api(op='raw',path='pedidos/'+ml,data={'nome':n,'tel':'24999990000','plano':'15','dia':'5','periodo':'Tarde','em':'2026-12-27T1%d:00:00Z'%i})
    await ju.pg.wait_for_timeout(300);await ju.c('#who');await ju.pg.focus('#pt-0');api(op='raw',path='pedidos/x@gmail.com',data={'nome':'Xavier','tel':'24999990000','plano':'15','dia':'5','periodo':'Tarde','em':'2026-12-27T15:00:00Z'});await ju.pg.wait_for_timeout(300)
    await ju.act('aceita',0);await ju.pg.wait_for_timeout(600);y=D();print('2 corrida: entrou',[q for q in y if q in('pessoas/x@gmail.com','pessoas/y@gmail.com')],y['fichas/x@gmail.com'],[(v['nome'],v['planos']) for q,v in y.items() if q.startswith('turmas/') and 'x@gmail.com' in v['alunos']])
    await ju.act('aceita',0);await ju.pg.wait_for_timeout(600);print('   segundo:','pessoas/y@gmail.com' in D(),'pedidos restantes',[q for q in D() if q.startswith('pedidos')]);confere(ju)
    # à mão
    api(op='raw',path='pedidos/z@gmail.com',data={'nome':'Zeca','tel':'24999990009','plano':'15','em':'2026-12-27T16:00:00Z'});await ju.pg.wait_for_timeout(300);await ju.f('#u-nome','Zeca');await ju.f('#u-mail','z@gmail.com');await ju.act('novoUser');await ju.pg.wait_for_timeout(500);print('4',await ju.toast(),'pedido' ,'pedidos/z@gmail.com' in D(),D()['fichas/z@gmail.com'],D()['pessoas/z@gmail.com'])
    await ju.f('#u-nome','Ana S.');await ju.f('#u-mail',A);await ju.act('novoUser');await ju.pg.wait_for_timeout(400);print('  ',await ju.toast(),D()['pessoas/'+A],D()['fichas/'+A]);confere(ju)
    # excluir com conta aberta
    c=ju.pg.locator('#sbody .card',has_text='Bruno Lima').locator('[data-act=del]');await c.click();print('10',await ju.toast(),'|',await c.inner_text());await ju.fecha()
    # contas mês anterior
    await ju.tab('contas');await ju.act('mes',0);print('3 novembro:',(await ju.t())[95:420]);await ju.act('mes',1);print('  dezembro:',(await ju.t())[95:420]);await ju.act('mes',1);print('  janeiro:',(await ju.t())[95:420]);await ju.act('mes',0);await ju.pg.locator('#main .card',has_text='Ana S').click();await ju.pg.wait_for_timeout(200);t=await ju.t('#sbody');print('8',t[t.find('Desconto'):][:40],(await ju.pg.evaluate("[...document.querySelectorAll('#sbody a')].map(a=>decodeURIComponent(a.href))")));await ju.fecha()
    # grade e vagas
    await ju.tab('aulas');t=await ju.t();print('5',t[t.find('Seg |'):][:420]);print('6',[x for x in t.split(' | ') if 'vaga' in x]);await ju.pg.locator('.cel',has_text='Iniciantes').first.click();await ju.pg.wait_for_timeout(200);await ju.act('salvaTurma');await ju.pg.wait_for_timeout(300);print('  ',await ju.toast());await ju.foto('fx1',True)
    await ju.act('novaAvulsa');print('7',await ju.pg.evaluate("[...document.querySelectorAll('#sbody input[data-al]')].map(e=>e.dataset.al)"));await ju.fecha();confere(ju,ana)
roda(m)
