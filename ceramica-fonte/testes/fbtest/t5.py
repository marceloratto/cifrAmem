from base import *
def D():return api(op='dump')['D']
def crc(s):
    c=0xFFFF
    for ch in s.encode():
        c^=ch<<8
        for _ in range(8):c=((c<<1)^0x1021)&0xFFFF if c&0x8000 else (c<<1)&0xFFFF
    return '%04X'%c
def emv(s):
    r={};i=0
    while i<len(s):r[s[i:i+2]]=s[i+4:i+4+int(s[i+2:i+4])];i+=4+int(s[i+2:i+4])
    return r
async def m(b):
    d=json.load(open('/home/claude/fbtest/d5.json'));api(op='carrega',data=d)
    A='ana@gmail.com';B='bruno@gmail.com'
    pb=[k for k,v in d.items() if k.startswith('pecas/') and v['por']==B][0];pa=[k for k,v in d.items() if k.startswith('pecas/') and v['nome']=='Caneca da Ana'][0];tu=[k for k,v in d.items() if k.startswith('turmas/') and B in v['alunos']][0];conta=[k for k in d if k.startswith('contas/')][0]
    fa=d[pa]['fotos']['crua']
    print('ATAQUES (tudo tem que dar negado):')
    T=[('ver ficha da Ana',B,dict(op='get',path='fichas/'+A)),('listar alunos',B,dict(op='list',path='pessoas')),('ver peça só da Juliana',B,dict(op='get',path=pa)),('listar peças todas',B,dict(op='list',path='pecas')),('peso da Ana',B,dict(op='get',path='pesos/'+pa[6:])),('foto particular',B,dict(op='get',path='fotos/'+fa)),('conta da Ana',B,dict(op='get',path=conta)),('turma alheia',A,dict(op='get',path=tu)),
     ('mudar própria conta p/ paga',A,dict(op='update',path=conta,data={'paga':True})),('baixar o próprio peso do biscoito',B,dict(op='update',path='pesos/'+pb[6:],data={'pesoBisc':0.1})),('entrar em turma',B,dict(op='update',path=tu,data={'alunos':[A,B]})),('mudar argila',B,dict(op='set',path='argilas/x1234567',data={'nome':'x'})),('mudar preço',B,dict(op='set',path='config/geral',data={'kg':1})),('virar aluno sozinho','eve@gmail.com',dict(op='set',path='pessoas/eve@gmail.com',data={'nome':'Eve'})),('estranho vê peças de todos','eve@gmail.com',dict(op='list',path='pecas',where=[['vis','==','todos']])),('estranho vê argilas','eve@gmail.com',dict(op='list',path='argilas')),('apagar peça da Ana',B,dict(op='delete',path=pa)),('lançamentos',B,dict(op='list',path='lancamentos')),('pedidos',B,dict(op='list',path='pedidos')),('peça em nome da Ana',B,dict(op='set',path='pecas/zzzz12345',data={'por':A,'vis':'todos'}))]
    for n,u,q in T:
        r=api(user=u,**q);print('  ','ok ' if r.get('err')=='permission-denied' else '!!! PASSOU',n)
    api(op='negados');api(op='carrega',data=d)
    ju=await abre(b,'Juliana',JU);ana=await abre(b,'Ana',A,360,740)
    # Pix
    await ju.tab('contas');await ju.act('sub',0,'[data-id=devendo]') ;await ju.act('sub',0,'[data-id=mes]');await ju.pg.locator('#main .card',has_text='Ana Souza').click();await ju.pg.wait_for_timeout(200);await ju.act('pagaConta');await ju.pg.wait_for_timeout(300);await ju.fecha()
    await ana.tab('contas');px=await ana.pg.get_attribute('[data-act=copia]','data-t');e=emv(px);print('PIX',px,'\n  valor',e['54'],'nome',e['59'],'cidade',e['60'],'chave',emv(e['26'])['01'],'crc ok',crc(px[:-4])==px[-4:])
    # corrida: pedido que muda de lugar enquanto a Juliana está com o dedo num campo
    for i,(n,ml) in enumerate([('Xavier','x@gmail.com'),('Yuri','y@gmail.com')]):api(op='raw',path='pedidos/'+ml,data={'nome':n,'tel':'24999990000','plano':'7','dia':'5','periodo':'Tarde','em':'2026-12-27T1%d:00:00Z'%i})
    await ju.pg.wait_for_timeout(300);await ju.c('#who');await ju.pg.focus('#pt-0');n0=await ju.pg.evaluate("document.querySelector('[data-act=aceita]').closest('.card').querySelector('strong').textContent")
    api(op='raw',path='pedidos/x@gmail.com',data={'nome':'Xavier','tel':'24999990000','plano':'7','dia':'5','periodo':'Tarde','em':'2026-12-27T15:00:00Z'});await ju.pg.wait_for_timeout(300)
    await ju.act('aceita',0);await ju.pg.wait_for_timeout(500);print('CORRIDA: toquei em Aceitar de',n0,'-> entrou:',[k for k in D() if k in('pessoas/x@gmail.com','pessoas/y@gmail.com')])
    # adicionar à mão quem tem pedido pendente, e quem já é aluno
    api(op='raw',path='pedidos/z@gmail.com',data={'nome':'Zeca','tel':'24999990009','em':'2026-12-27T16:00:00Z'});await ju.pg.wait_for_timeout(300);await ju.f('#u-nome','Zeca');await ju.f('#u-mail','z@gmail.com');await ju.act('novoUser');await ju.pg.wait_for_timeout(400);print('À MÃO com pedido pendente: pedido continua?','pedidos/z@gmail.com' in D());await ju.f('#u-nome','Aninha');await ju.f('#u-mail','ana@gmail.com');await ju.act('novoUser');await ju.pg.wait_for_timeout(300);print('REPETIDO:',await ju.toast(),D()['pessoas/ana@gmail.com']);await ju.fecha();confere(ju)
    api(op='carrega',data=d);await ju.pg.reload();await ana.pg.reload();await ju.pg.wait_for_timeout(1500)
    # foto da aluna
    await ana.c('#who');print('ANA conta:',await ana.t('#sbody'));await ana.pg.set_input_files('input[data-av] >> nth=1','/home/claude/teste/a.jpg');await ana.pg.wait_for_timeout(500);await ana.act('avSalva');await ana.pg.wait_for_timeout(400);print(await ana.toast());await ana.fecha();confere(ana)
    # catálogo
    await ju.tab('mat');await ju.c('.seg [data-id=argilas]');await ju.act('novaArgila');print(await ju.pg.evaluate("[...document.querySelectorAll('#sbody input')].map(e=>e.id+':'+(e.placeholder||'')).slice(0,4).join(' ')"));await ju.pg.locator('#sbody input').first.fill('terracota');await ju.pg.wait_for_timeout(900);n=await ju.pg.locator('[data-act=catUsa]').count();print('catálogo achou',n);
    if n:await ju.act('catUsa');print('preencheu',await ju.pg.input_value('#a-nome'),await ju.pg.input_value('#a-temp'));await ju.act('salvaArgila');await ju.pg.wait_for_timeout(300);print(await ju.toast())
    await ju.fecha();confere(ju)
    # aluna: teste, inspiração, coleção, moldes
    await ana.tab('testes');await ana.act('novoTeste');await ana.sel('#t-arg',index=1);await ana.sel('#t-esm',index=1);await ana.act('salvaTeste');await ana.pg.wait_for_timeout(300);print('teste:',await ana.toast());await ana.act('sub',0,'[data-id=sim]');await ana.pg.wait_for_timeout(300);print('simulador:',(await ana.t())[:160]);confere(ana)
    await ana.tab('insp');print((await ana.t())[:300]);confere(ana)
    # largura das telas
    for p,ts in [(ju,['pecas','aulas','mat','testes','fornadas','contas','moldes','insp']),(ana,['pecas','aulas','testes','contas','moldes','insp'])]:
        for w in (360,320):
            await p.pg.set_viewport_size({'width':w,'height':740})
            for t in ts:
                await p.tab(t);r=await p.pg.evaluate("(()=>{const W=innerWidth;const l=[...document.querySelectorAll('#main *,.tabs *,header *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>W+1&&getComputedStyle(e).position!=='absolute'&&!e.closest('.gsl,.grade,svg,.chips')}).slice(0,3).map(e=>e.tagName+'.'+e.className+':'+(e.innerText||'').slice(0,20));return [document.documentElement.scrollWidth>W,l]})()")
                if r[0] or r[1]:print('  largura',p.nome,w,t,r)
                if w==360:await p.foto('w_%s_%s'%(p.nome,t),True)
    confere(ju,ana)
    # ajuda
    for p in (ju,ana):
        await p.pg.set_viewport_size({'width':375,'height':812});await p.c('#ajuda');print(p.nome,'ajuda:',(await p.t('#sbody'))[:500]);await p.fecha()
roda(m)
