# Molde, verniz e fogo com o banco que obedece às regras. uso: t23.py lulux | juliana
from base import *
MA='marceloratto71@gmail.com';LU='luciana@x.com';AL='ana@gmail.com';ruim=[]
def ok(n,c,x=''):
    print(('ok ' if c else '  ** FALHOU ')+n,'' if c else x)
def D(c):return {k.split('/')[1]:v for k,v in api(op='dump')['D'].items() if k.startswith(c+'/')}
async def tela(b,nome,email,q):
    cx=await b.new_context(viewport={'width':375,'height':812},service_workers='block',locale='pt-BR',timezone_id='America/Sao_Paulo')
    await cx.add_init_script("if(!localStorage.getItem('__eu'))localStorage.setItem('__eu',"+json.dumps(json.dumps({'email':email,'displayName':nome}))+")")
    pg=await cx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)));await pg.goto('http://localhost:8790/lulux/'+q);await pg.wait_for_timeout(2300);n=pg.locator('.msg.inst button',has_text='Agora não')
    if await n.count():await n.click()
    await pg.click('.tabs [data-id=testes]');await pg.click('[data-act=sub][data-id=tor]');await pg.wait_for_timeout(500);return pg
async def queima(pg,esm,nome,surpresa=False):
    await pg.click('[data-act=torNova]');await pg.click('#tor-passos [data-id="3"]');await pg.click(f'[data-act=torEsm][data-id="e:{esm}"]');await pg.click('#tor-passos [data-id="4"]');await pg.wait_for_selector('#tor-nome',timeout=15000);await pg.fill('#tor-nome',nome)
    if surpresa:await pg.check('#tor-sur')
    await pg.click('[data-act=torGuarda]');await pg.wait_for_timeout(700)
def negados():return [x for x in api(op='negados')['x'] if x['path'].split('/')[0] in ('torno','pecas','fotos')]
async def m(b):
    L=sys.argv[1]!='juliana';q='' if L else '?atelie=juliana';api(op='zera');raw=lambda p,d:api(op='raw',path=p,data=d)
    raw('argilas/tn-branca-premium',{'nome':'Branca Premium (Terra Nova)','temp':'1222','pacotes':[{'kg':'10'}]});raw('argilas/tn-damasco',{'nome':'Damasco (Terra Nova)','temp':'1222','pacotes':[]})
    raw('esmaltes/ab-ceu00001',{'nome':'Pedra Sabão Azul Céu Alta EABA2301','tipo':'pronto','temp':'1240','quant':1000,'notas':''});raw('esmaltes/ab-gema0001',{'nome':'Pedra Sabão Gema Alta EABA9301','tipo':'pronto','temp':'1240','quant':1000,'notas':''})
    if L:
        raw('pessoas/'+MA,{'nome':'Marcelo'});raw('pessoas/'+LU,{'nome':'Luciana'});ma=await tela(b,'Marcelo',MA,q);lu=await tela(b,'Luciana',LU,q)
        await queima(ma,'ab-ceu00001','Copo azul');t=D('torno');ok('guardou no banco',len(t)==1 and list(t.values())[0]['nome']=='Copo azul' and list(t.values())[0]['autor']=='Marcelo',str(t)[:300]);await ma.click('[data-act=fechar]')
        await lu.wait_for_timeout(1500);ok('a Luciana vê, com a foto',await lu.locator('.tile',has_text='Copo azul').locator('img[src^="data:image/jpeg"]').count()==1);await lu.click('[data-act=torVer]');await lu.wait_for_timeout(400);await lu.fill('#tor-nome','Copo azul da Lu');await lu.click('[data-act=torGuarda]');await lu.wait_for_timeout(600);t=D('torno');ok('mudou a mesma peça, sem trocar o autor',[(v['nome'],v['autor']) for v in t.values()]==[('Copo azul da Lu','Marcelo')],str(t)[:300]);await lu.click('[data-act=fechar]')
        await queima(ma,'ab-gema0001','Presente',True);await ma.click('[data-act=fechar]');await lu.wait_for_timeout(700);ok('surpresa: só quem fez vê',await ma.locator('.tile',has_text='Presente').count()==1 and await lu.locator('.tile',has_text='Presente').count()==0)
        await lu.click('[data-act=torVer]');await lu.wait_for_timeout(400);await lu.click('[data-act=torFazer]');await lu.wait_for_timeout(700);ok('nada subiu antes de salvar',not D('fotos'));await lu.click('[data-act=salvaPeca]');await lu.wait_for_timeout(1200);p=list(D('pecas').values());f=D('fotos');ok('peça da Luciana com a previsão',len(p)==1 and p[0]['refDe']=='torno' and f.get(p[0]['refFoto'],{}).get('d','').startswith('data:image/jpeg') and p[0]['esmaltes'][0]['esmalteId']=='ab-ceu00001' and p[0]['esmaltes'][0]['lado']=='Dentro e fora',str(p)[:400])
        await ma.click('.tabs [data-id=pecas]');await ma.wait_for_timeout(700);ok('capa na lista do Marcelo',await ma.locator('.card',has_text='Copo azul da Lu').locator('img[src^="data:image/jpeg"]').count()==1);await ma.click('.card[data-act=verPeca]');await ma.wait_for_timeout(300);ok('na ficha: Previsão','Previsão' in await ma.inner_text('#sbody'))
        await ma.click('[data-act=fechar]');await ma.click('.tabs [data-id=testes]');await ma.wait_for_timeout(500);await ma.locator('.tile',has_text='Presente').click();await ma.wait_for_timeout(400);await ma.click('[data-act=torApaga]');await ma.click('[data-act=torApaga]');await ma.wait_for_timeout(600);ok('excluir',len(D('torno'))==1);ok('sem erro',not ma.errs and not lu.errs,str(ma.errs+lu.errs))
    else:
        raw('pessoas/'+AL,{'nome':'Ana','desde':'2026-01-10'});an=await tela(b,'Ana',AL,q);await queima(an,'ab-ceu00001','Copo da Ana');ok('aluna: nada vai para o banco',not D('torno'));await an.click('[data-act=torFazer]');await an.wait_for_timeout(700);ok('começa só para a professora',await an.is_checked('input[name=p-vis][value=prof]'));await an.click('[data-act=salvaPeca]');await an.wait_for_timeout(1200);p=list(D('pecas').values());f=D('fotos');ok('peça e previsão com a dona certa',len(p)==1 and p[0]['por']==AL and f[p[0]['refFoto']]['e']==AL and f[p[0]['refFoto']]['vis']=='prof',str(p)[:300])
        ju=await tela(b,'Juliana',JU,q);await ju.click('.tabs [data-id=pecas]');await ju.click('[data-act=sub][data-id=escola]');await ju.wait_for_timeout(700);ok('a Juliana vê a capa',await ju.locator('.card',has_text='Copo da Ana').locator('img[src^="data:image/jpeg"]').count()==1);ok('sem erro',not an.errs and not ju.errs,str(an.errs+ju.errs))
    n=negados();ok('nenhuma gravação recusada',not n,str(n)[:300])
roda(m)
