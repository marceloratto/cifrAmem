# Como ficou (a foto da peça queimada ensina a previsão) com o banco que obedece às regras. uso: t24.py lulux | juliana
import io
from PIL import Image, ImageDraw
from base import *

MA = 'marceloratto71@gmail.com'
LU = 'luciana@x.com'
AL = 'ana@gmail.com'
BR = 'bruno@gmail.com'
ruim = []


def ok(n, c, x=''):
    print(('ok ' if c else '  ** FALHOU ') + n, '' if c else x)


def D(c):
    return {k.split('/')[1]: v for k, v in api(op='dump')['D'].items() if k.startswith(c + '/')}


def foto(cor):
    """foto de mentira: a peça, o pé sem verniz e um papel branco, com a luz um pouco amarela"""
    im = Image.new('RGB', (900, 1200), '#7d6a55')
    d = ImageDraw.Draw(im)
    d.rectangle((200, 500, 480, 880), fill=cor)
    d.rectangle((200, 880, 480, 940), fill='#e3d3b4')
    d.rectangle((760, 380, 890, 760), fill='#f3e4c6')
    b = io.BytesIO()
    im.save(b, 'JPEG', quality=88)
    return {'name': 'foto.jpg', 'mimeType': 'image/jpeg', 'buffer': b.getvalue()}


async def tela(b, nome, email, q, aba='tor'):
    cx = await b.new_context(viewport={'width': 375, 'height': 812}, service_workers='block', locale='pt-BR', timezone_id='America/Sao_Paulo')
    await cx.add_init_script("if(!localStorage.getItem('__eu'))localStorage.setItem('__eu'," + json.dumps(json.dumps({'email': email, 'displayName': nome})) + ")")
    pg = await cx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    await pg.goto('http://localhost:8790/lulux/' + q)
    await pg.wait_for_timeout(2300)
    n = pg.locator('.msg.inst button', has_text='Agora não')
    if await n.count():
        await n.click()
    await pg.click('.tabs [data-id=testes]')
    await pg.click(f'[data-act=sub][data-id={aba}]')
    await pg.wait_for_timeout(500)
    return pg


async def na(pg, x, y):
    return await pg.evaluate("([x,y])=>{const c=document.querySelector('#fic-cv').getBoundingClientRect(),k=Math.min(c.width/900,c.height/1200);return [c.left+c.width/2+(x-450)*k,c.top+c.height/2+(y-600)*k]}", [x, y])


async def ensina(pg, f, nova=True, most=True):
    """já com a folha Como ficou aberta: põe a foto, toca no papel, risca o verniz, toca na argila e ensina"""
    if nova:
        await pg.set_input_files('#fic-gal', f)
    else:
        await pg.click('[data-act=ficFoto]')
    await pg.wait_for_selector('#fic-cv', timeout=8000)
    await pg.wait_for_timeout(300)
    await pg.mouse.click(*await na(pg, 830, 560))
    await pg.wait_for_timeout(150)
    a, c = await na(pg, 260, 540), await na(pg, 420, 840)
    await pg.mouse.move(*a)
    await pg.mouse.down()
    for i in range(1, 11):
        await pg.mouse.move(a[0] + (c[0] - a[0]) * i / 10, a[1] + (c[1] - a[1]) * i / 10)
    await pg.mouse.up()
    await pg.wait_for_timeout(150)
    await pg.mouse.click(*await na(pg, 340, 910))
    await pg.wait_for_timeout(150)
    await pg.click('.acts [data-act=ficPasso][data-id="3"]')
    if not most:
        await pg.uncheck('#fic-most')
    await pg.click('[data-act=ficEnsina]')
    await pg.wait_for_selector('#fic-corpo h3:has-text("aprendeu")', timeout=12000)
    await pg.wait_for_timeout(500)


async def guarda(pg, esm, nome):
    await pg.click('[data-act=torNova]')
    await pg.click('#tor-passos [data-id="3"]')
    await pg.click(f'[data-act=torEsm][data-id="e:{esm}"]')
    await pg.click('#tor-passos [data-id="4"]')
    await pg.wait_for_selector('#tor-nome', timeout=15000)
    await pg.fill('#tor-nome', nome)
    await pg.click('[data-act=torGuarda]')
    await pg.wait_for_selector('[data-act=torFicou]', timeout=8000)


def negados():
    return [x for x in api(op='negados')['x'] if x['path'].split('/')[0] in ('torno', 'pecas', 'fotos', 'testes', 'simtestes', 'argilas')]


async def abre_peca(pg, n):
    await pg.click('.tabs [data-id=pecas]')
    await pg.wait_for_timeout(500)
    await pg.locator('.card[data-act=verPeca]', has_text=n).click()
    await pg.wait_for_timeout(400)


async def m(b):
    L = sys.argv[1] != 'juliana'
    q = '' if L else '?atelie=juliana'
    api(op='zera')
    raw = lambda p, d: api(op='raw', path=p, data=d)
    raw('argilas/tn-branca-premium', {'nome': 'Branca Premium (Terra Nova)', 'temp': '1222', 'pacotes': [{'kg': '10'}]})
    raw('esmaltes/ab-ceu00001', {'nome': 'Pedra Sabão Azul Céu Alta EABA2301', 'tipo': 'pronto', 'temp': '1240', 'quant': 1000, 'notas': ''})
    raw('esmaltes/ab-gema0001', {'nome': 'Pedra Sabão Gema Alta EABA9301', 'tipo': 'pronto', 'temp': '1240', 'quant': 1000, 'notas': ''})
    if L:
        raw('pessoas/' + MA, {'nome': 'Marcelo'})
        raw('pessoas/' + LU, {'nome': 'Luciana'})
        raw('pecas/pecaSurpresa1', {'num': 7, 'nome': 'Presente do Marcelo', 'autor': 'Luciana', 'surpresa': True, 'etapa': 'Pronta', 'argilaId': 'tn-branca-premium', 'fotos': {}, 'esmaltes': [{'esmalteId': 'ab-gema0001', 'camadas': 3, 'lado': 'Dentro e fora'}]})
        ma = await tela(b, 'Marcelo', MA, q)
        lu = await tela(b, 'Luciana', LU, q)
        await guarda(ma, 'ab-ceu00001', 'Copo azul')
        await ma.click('[data-act=torFicou]')
        await ensina(ma, foto('#9a5a35'))
        t, f, to = D('testes'), D('fotos'), list(D('torno').values())[0]
        a = list(t.values())[0] if t else {}
        ok('teste, foto e resumo no banco', len(t) == 1 and len(f) == 1 and a['foto'] in f and a['esmalteId'] == 'ab-ceu00001' and to['real']['ts'][0]['i'] in t and to['real']['foto'] == a['foto'], str(t)[:300])
        ok('argila acertada', D('argilas')['tn-branca-premium'].get('simCor', {}).get('alta', '').startswith('#'))
        await ma.click('#sheet [data-act=fechar]')
        await lu.wait_for_timeout(900)
        ok('a Luciana vê previsto e real na estante', await lu.locator('.fic-duo img[src^="data:image/jpeg"]').count() == 2, str(await lu.locator('.fic-duo img').count()))
        await lu.click('[data-act=torVer]')
        await lu.wait_for_selector('[data-act=torFicou]')
        await lu.click('[data-act=torFicou]')
        await ensina(lu, foto('#8a4f30'))
        t2 = D('testes')
        ok('outra foto troca o mesmo teste', list(t2) == list(t) and list(t2.values())[0]['foto'] != a['foto'], str(t2)[:300])
        await lu.click('#sheet [data-act=fechar]')
        await abre_peca(lu, 'Presente do Marcelo')
        await lu.click('[data-act=ficPeca]')
        await ensina(lu, foto('#3f5f4a'))
        t3 = [v for k, v in D('testes').items() if k not in t]
        p = D('pecas')['pecaSurpresa1']
        ok('surpresa: ensina sem foto e sem nome', len(t3) == 1 and t3[0]['foto'] == '' and 'Presente' not in json.dumps(t3[0], ensure_ascii=False) and p['fotos']['final'] == p['real']['foto'] and p['real']['foto'] in D('fotos'), str(t3)[:300])
        await ma.click('[data-act=sub][data-id=most]')
        await ma.wait_for_timeout(700)
        x = await ma.inner_text('#main')
        ok('o Marcelo não descobre a surpresa no Mostruário', await ma.locator('.fic-so').count() == 1 and 'Presente' not in x, x[:200])
        await ma.click('[data-act=sub][data-id=tor]')
        await ma.click('[data-act=torVer]')
        await ma.wait_for_selector('[data-act=ficEsquece]')
        await ma.click('[data-act=ficEsquece]')
        await ma.click('[data-act=ficEsquece]')
        await ma.wait_for_timeout(900)
        ok('esquecer apaga só o teste desta foto', len(D('testes')) == 1 and not list(D('torno').values())[0].get('real'), str(D('testes'))[:200])
        ok('sem erro', not ma.errs and not lu.errs, str(ma.errs + lu.errs))
    else:
        raw('pessoas/' + AL, {'nome': 'Ana', 'desde': '2026-01-10'})
        raw('pessoas/' + BR, {'nome': 'Bruno', 'desde': '2026-01-10'})
        pc = lambda n, nome, vis, por=AL, aut='Ana': raw('pecas/' + n, {'num': 1, 'nome': nome, 'autor': aut, 'por': por, 'vis': vis, 'etapa': 'Pronta', 'argilaId': 'tn-branca-premium', 'fotos': {}, 'criadoEm': '2026-12-01', 'esmaltes': [{'esmalteId': 'ab-ceu00001', 'camadas': 3}]})
        pc('pecaFechada1', 'Tigela fechada', 'prof')
        pc('pecaAberta01', 'Tigela aberta', 'todos')
        pc('pecaSemMost1', 'Tigela discreta', 'todos')
        pc('pecaDaJu0001', 'Prato da professora', 'todos', JU, 'Juliana')
        an = await tela(b, 'Ana', AL, q)
        await abre_peca(an, 'Tigela fechada')
        await an.click('[data-act=ficPeca]')
        await ensina(an, foto('#9a5a35'))
        t, f, p = D('testes'), D('fotos'), D('pecas')['pecaFechada1']
        x = f.get(p['fotos'].get('final'), {})
        ok('peça fechada: teste sem foto, foto só dela e da professora', len(t) == 1 and list(t.values())[0]['foto'] == '' and x.get('vis') == 'prof' and x.get('e') == AL, str(t)[:300])
        ok('aluna não mexe na argila', 'simCor' not in D('argilas')['tn-branca-premium'])
        await an.click('#sheet [data-act=fechar]')
        await abre_peca(an, 'Tigela aberta')
        await an.click('[data-act=ficPeca]')
        await ensina(an, foto('#8a4f30'))
        y = [v for k, v in D('testes').items() if k not in t]
        ok('peça aberta: a foto vai para o Mostruário', len(y) == 1 and D('fotos').get(y[0]['foto'], {}).get('vis') == 'todos', str(y)[:300])
        await an.click('#sheet [data-act=fechar]')
        await abre_peca(an, 'Tigela discreta')
        await an.click('[data-act=ficPeca]')
        await ensina(an, foto('#7a4630'), most=False)
        z = [v for v in D('testes').values() if v['de'] == 'p:pecaSemMost1']
        ok('dá para não mostrar a foto', len(z) == 1 and z[0]['foto'] == '' and D('fotos')[D('pecas')['pecaSemMost1']['fotos']['final']]['vis'] == 'todos', str(z)[:200])
        await an.click('#sheet [data-act=fechar]')
        br = await tela(b, 'Bruno', BR, q, 'most')
        ok('o colega vê só a foto da peça aberta', await br.locator('.tile[data-act=editaTeste] img[src^="data:image/jpeg"]').count() == 1 and await br.locator('.fic-so').count() == 2, str(await br.locator('.tile[data-act=editaTeste]').count()))
        await an.click('.tabs [data-id=testes]')
        await an.click('[data-act=sub][data-id=tor]')
        await guarda(an, 'ab-gema0001', 'Copo da Ana')
        await an.click('[data-act=torFicou]')
        await ensina(an, foto('#4a6a5a'))
        loc = json.loads(await an.evaluate("localStorage.getItem('cc-juliana-torno-est')"))
        ok('estante da aluna continua só no aparelho', not D('torno') and loc[0]['real']['zs'] and len(D('testes')) == 4, str(loc)[:200])
        ju = await tela(b, 'Juliana', JU, q)
        await abre_peca(ju, 'Prato da professora')
        await ju.click('[data-act=ficPeca]')
        await ensina(ju, foto('#8f5233'))
        ok('a professora acerta a argila', D('argilas')['tn-branca-premium'].get('simCor', {}).get('alta', '').startswith('#'))
        ok('sem erro', not an.errs and not ju.errs and not br.errs, str(an.errs + ju.errs + br.errs))
    n = negados()
    ok('nenhuma gravação recusada', not n, str(n)[:400])

roda(m)
