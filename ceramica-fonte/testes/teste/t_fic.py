# Como ficou: a foto da peça queimada acerta a previsão. A foto é de mentira: o próprio app desenha a peça com OUTRO esmalte (a "verdade" do forno),
# a página põe um papel branco ao lado e uma luz amarelada, e o teste confere se o programa lê a cor certa e passa a prever essa cor.
import asyncio, base64, json
from playwright.async_api import async_playwright

B = 'http://localhost:8765/lulux/index.html'
ruim = []
ESM = """[{id:'esmAzul01',nome:'Pedra Sabão Azul Céu Alta EABA2301',tipo:'pronto',temp:'1240',quant:1000,notas:''},{id:'esmGema02',nome:'Pedra Sabão Gema Alta EABA9301',tipo:'pronto',temp:'1240',quant:1000,notas:''},
 {id:'esmTart03',nome:'Tartaruga Oliva EABA5107',tipo:'pronto',temp:'1240',quant:10,notas:''},{id:'esmFlow05',nome:'Flow Aditivo EABA7000',tipo:'pronto',temp:'1240',quant:10,notas:'aditivo'},
 {id:'recCelest6',nome:'Verniz celeste',tipo:'receita',versoes:[{v:1,itens:[{m:'ab-transparente-alcalino',g:100},{m:'ab-azul-celeste-101',g:6},{m:'ab-cmc',g:1.1}]}]}]"""
JS = """window.__sim=async function(d,verd,luz){const f=__t.fic,T=__t.tor,v=T.le(JSON.parse(JSON.stringify(T.grava(d)))),W=900,H=1200;[v.fora,v.den].concat(v.fxs).forEach(e=>{if(e&&verd[e.k]){e.k=verd[e.k];delete e.mix}});
  const im=new Image();await new Promise(k=>{im.onload=k;im.src=f.foto(v,760,760)});const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#8d7a66';g.fillRect(0,0,W,H);g.drawImage(im,20,300,760,760);g.fillStyle=f.lh([.9,.9,.9]);g.fillRect(790,380,100,380);
  const D=g.getImageData(0,0,W,H),p=D.data,l=x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)},e=x=>{x=Math.max(0,Math.min(1,x));return 255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055)};let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647-.5};
  for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)p[i+k]=e(l(p[i+k])*luz[k])+rnd()*7;g.putImageData(D,0,0);return c.toDataURL('image/jpeg',.85)};
window.__mk=function(k,forma){const f=__t.fic,T=__t.tor,d=T.nova();f.forma(d,forma||'caneca');d.alca=false;d.arg='tn-branca-premium';d.q='alta';T.muda(d);d.fora=f.poe('e:'+k,f.base(d));d.den=f.poe('e:'+k);d.fxs=[];return d};
window.__prev=function(k,a){return __t.fic.corDe({k:'e:'+k,cam:3},{arg:a||'tn-branca-premium',q:'alta'})};window.__de=function(a,b){return __t.fic.de(__t.fic.hl(a),__t.fic.hl(b))};0"""
ZIG = [(250, 545), (430, 600), (250, 660), (430, 720), (250, 780), (430, 840)]


def ok(n, c, x=''):
    print(('ok ' if c else '  ** FALHOU ') + n, x if not c or x else '')
    if not c:
        ruim.append(n)


async def abre(p, q='', w=375, h=812):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    cx = await b.new_context(viewport={'width': w, 'height': h}, locale='pt-BR', has_touch=True)
    pg = await cx.new_page()
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.on('console', lambda m: pg.errs.append(m.text) if 'peça em 3D' in m.text else None)
    await pg.goto(B + q)
    await pg.wait_for_timeout(1000)
    await pg.evaluate("__t.S.esmaltes=" + ESM + ";__t.render(true);0")
    await pg.evaluate(JS)
    await pg.evaluate("__t.fic.ql().then(()=>0)")
    return b, pg


async def foto(pg, recl, verd, luz='[1,.84,.6]', forma='caneca'):
    u = await pg.evaluate(f"__sim(__mk('{recl}','{forma}'),{json.dumps(verd)},{luz})")
    return {'name': 'foto.jpg', 'mimeType': 'image/jpeg', 'buffer': base64.b64decode(u.split(',')[1])}


async def na(pg, pts):
    """pontos da foto (900 x 1200) na tela, com o aumento que estiver"""
    r = await pg.evaluate("(l)=>{const c=document.querySelector('#fic-cv').getBoundingClientRect(),v=__t.F.v||{s:1,x:.5,y:.5},k=Math.min(c.width/900,c.height/1200)*v.s;return l.map(([x,y])=>[c.left+c.width/2+(x-v.x*900)*k,c.top+c.height/2+(y-v.y*1200)*k])}", [list(t) for t in pts])
    return r


async def risca(pg, pts):
    l = await na(pg, pts)
    m = pg.mouse
    await m.move(*l[0])
    await m.down()
    for a, c in zip(l, l[1:]):
        for i in range(1, 7):
            await m.move(a[0] + (c[0] - a[0]) * i / 6, a[1] + (c[1] - a[1]) * i / 6)
    await m.up()
    await pg.wait_for_timeout(120)


async def toca(pg, x, y):
    a = (await na(pg, [(x, y)]))[0]
    await pg.mouse.click(*a)
    await pg.wait_for_timeout(120)


async def poe(pg, f):
    await pg.set_input_files('#fic-gal', f)
    await pg.wait_for_selector('#fic-cv', timeout=8000)
    await pg.wait_for_timeout(250)

T = lambda pg, c: pg.evaluate("JSON.parse(JSON.stringify(__t.S." + c + "))")
DIZ = lambda pg: pg.inner_text('#fic-diz')


async def main():
    async with async_playwright() as p:
        b, pg = await abre(p)
        # 1. a leitura: com papel branco a luz não engana; sem papel, engana
        r = await pg.evaluate("""async()=>{const f=__t.fic,o=[];for(const v of ['esmGema02','esmTart03'])for(const luz of [[1,1,1],[1,.84,.6],[.5,.56,.66]]){const im=new Image(),u=await __sim(__mk('esmAzul01'),{'e:esmAzul01':'e:'+v},luz);await new Promise(k=>{im.onload=k;im.src=u});
          const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.drawImage(im,0,0);const px={w:900,h:1200,d:g.getImageData(0,0,900,1200).data},ref=f.meio(f.amostra(px,[[840,560]],16)),l=f.amostra(px,[[330,560],[330,860]],20);o.push([__de(f.le(l,ref).cor,__prev(v)),__de(f.le(l,null).cor,__prev(v))])}return o}""")
        ok('com papel branco a cor sai certa nas três luzes', all(x[0] < 7 for x in r), ' '.join('%.1f' % x[0] for x in r))
        ok('sem papel a luz engana', max(x[1] for x in r) > 15, ' '.join('%.1f' % x[1] for x in r))
        # 2. da estante: guardar, foto, cores, detalhes, ensinar
        await pg.evaluate("__t.sub.tes='tor';__t.A.tab('testes');0")
        await pg.evaluate("localStorage.setItem('cc-torno',JSON.stringify({p:4,d:__t.tor.grava(__mk('esmAzul01'))}));__t.render(true);0")
        ok('a tela explica o passo depois de queimar', 'Mostrar como ficou' in await pg.inner_text('#main'))
        await pg.click('[data-act=torno]')
        await pg.wait_for_selector('#tor-nome', timeout=20000)
        ok('peça que ainda não está na estante não pede foto', await pg.locator('[data-act=torFicou]').count() == 0 and 'Guarde na estante' in await pg.inner_text('#tor-painel'))
        await pg.click('[data-act=torGuarda]')
        await pg.wait_for_selector('[data-act=torFicou]')
        antes = await pg.evaluate("[__prev('esmAzul01'),__prev('esmGema02'),__prev('esmAzul01','tn-azul-netuno')]")
        await pg.click('[data-act=torFicou]')
        ok('abre na foto', await pg.inner_text('#fic-passos .on') == 'Foto' and await pg.locator('#fic-passos button:disabled').count() == 2)
        fo = await foto(pg, 'esmAzul01', {'e:esmAzul01': 'e:esmGema02'})
        await poe(pg, fo)
        ok('pede o papel branco primeiro', 'Toque no papel branco' in await DIZ(pg))
        await toca(pg, 330, 700)
        ok('verniz não passa por papel', 'papel' in await pg.inner_text('#toast') and 'Toque no papel branco' in await DIZ(pg))
        await toca(pg, 840, 560)
        ok('depois pede o verniz pelo nome', 'Passe o dedo em Pedra Sabão Azul Céu' in await DIZ(pg), await DIZ(pg))
        await risca(pg, ZIG)
        ok('depois a argila', 'argila sem verniz' in await DIZ(pg))
        await pg.click('#sheet [data-act=fechar]')
        ok('fechar sem ensinar avisa', 'Ensinar o programa' in await pg.inner_text('#toast') and not await pg.evaluate("document.querySelector('#sheet').hidden"))
        for _ in range(3):
            await pg.click('[data-act=ficZoom][data-id="1"]')
        await pg.evaluate("__t.F.v.x=300/900;__t.F.v.y=905/1200;0")
        await toca(pg, 301, 905)
        x = await pg.evaluate("[__t.F.d.L.arg.r.cor,__t.fic.argCor({id:'tn-branca-premium',nome:'Branca Premium'},'alta').cor]")
        ok('com a foto aumentada, toca certo no pé', await pg.evaluate("([a,b,c])=>__de(a,b)<__de(a,c)*.6", x + [await pg.evaluate("__prev('esmGema02')")]), str(x))
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        t = await pg.inner_text('#fic-corpo')
        ok('previsto e real em palavras', 'Previa azul' in t and 'saiu' in t and 'Branca Premium' in t, t[:160].replace('\n', ' '))
        await pg.fill('#fic-h', '20')
        ok('medida impossível avisa', 'não teria encolhido' in await pg.inner_text('#fic-enc'))
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_timeout(200)
        ok('e não deixa guardar', len(await T(pg, 'testes')) == 0)
        cru = await pg.evaluate("(()=>{const d=__mk('esmAzul01'),c=__t.tor.conta(d);return [c.dm*c.k,c.H*c.k]})()")
        await pg.fill('#fic-dm', '%.2f' % (cru[0] * .84))
        await pg.fill('#fic-h', '%.2f' % (cru[1] * .84))
        ok('mostra quanto encolheu', 'Encolheu 16%' in await pg.inner_text('#fic-enc'), await pg.inner_text('#fic-enc'))
        await pg.select_option('#fic-esc-0', '2')
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('.fic-tri', timeout=15000)
        t = await pg.inner_text('#fic-corpo')
        ok('fim: antes e agora', 'quase igual' in t and 'bem diferente' in t and 'encolhe 16%' in t and 'Mostruário' in t, t[:300].replace('\n', ' '))
        te = await T(pg, 'testes')
        a = te[0]
        ok('virou um teste do Mostruário', len(te) == 1 and a['esmalteId'] == 'esmAzul01' and a['argilaId'] == 'tn-branca-premium' and a['temp'] == '1240' and a['foto'] and a['ref'] and a['esc'] == 2 and 'semRef' not in a and a['de'].startswith('t:'), json.dumps(a)[:300])
        ag = await pg.evaluate("[__prev('esmAzul01'),__prev('esmGema02'),__prev('esmAzul01','tn-azul-netuno')]")
        d = await pg.evaluate("([a,g,v])=>[__de(a[0],v),__de(g[0],v),__de(a[1],g[1]),__de(a[2],g[2])]", [antes, ag, a['cor']])
        ok('a previsão vai para a cor do forno', d[0] > 20 and d[1] < 7, '%.0f -> %.1f' % (d[0], d[1]))
        ok('outro esmalte quase não muda; argila bem diferente muda menos', d[2] < 6 and d[3] < d[0] * .8, '%.1f %.1f' % (d[2], d[3]))
        ar = (await T(pg, 'argilas'))[0]
        ok('argila: cor e retração', ar['simCor']['alta'] and abs(ar['retracao'] - 16) < .2 and len(ar['retConf']) == 2, json.dumps(ar)[:200])
        await pg.click('[data-act=ficVer]')
        await pg.wait_for_selector('.fic-q', timeout=8000)
        t = await pg.inner_text('#tor-painel')
        ok('a peça em 3D mostra como ficou e avisa do escorrido', 'Como ficou de verdade' in t and 'escorreu muito' in t, t[:200].replace('\n', ' '))
        # 3. outra foto da mesma peça troca o teste, não soma
        await pg.click('[data-act=torFicou]')
        ok('oferece a foto já guardada', await pg.locator('[data-act=ficFoto]').count() == 1)
        await pg.click('[data-act=ficFoto]')
        await pg.wait_for_selector('#fic-cv')
        await pg.wait_for_timeout(250)
        await pg.click('[data-act=ficPula]')
        await risca(pg, ZIG)
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        ok('sem papel, avisa', 'Sem o papel branco' in await pg.inner_text('#fic-corpo'))
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('.fic-tri', timeout=15000)
        t2 = await T(pg, 'testes')
        ok('troca o teste antigo', len(t2) == 1 and t2[0]['id'] == a['id'] and t2[0].get('semRef') is True and len((await T(pg, 'argilas'))[0]['retConf']) == 2, str(len(t2)))
        await pg.click('#sheet [data-act=fechar]')
        await pg.wait_for_timeout(500)
        ok('estante com previsto e real', await pg.locator('.fic-duo img').count() == 2 and 'previsto e real' in await pg.inner_text('#main'))
        # 4. esquecer
        await pg.click('[data-act=torVer]')
        await pg.wait_for_selector('[data-act=ficEsquece]')
        await pg.click('[data-act=ficEsquece]')
        await pg.click('[data-act=ficEsquece]')
        await pg.wait_for_timeout(400)
        d = await pg.evaluate("a=>__de(a,__prev('esmAzul01'))", antes[0])
        ok('esquecer volta a previsão', len(await T(pg, 'testes')) == 0 and d < 8 and await pg.locator('[data-act=torFicou]').count() == 1 and not (await T(pg, 'torno'))[0].get('real'), '%.1f' % d)
        # 5. vira peça do caderno e ensina pela ficha; a estante acompanha
        await pg.click('[data-act=torFazer]')
        await pg.wait_for_selector('#p-nome')
        await pg.click('[data-act=salvaPeca]')
        await pg.wait_for_timeout(500)
        pc = (await T(pg, 'pecas'))[0]
        ok('a ficha guarda o plano em 3D', pc['torno']['id'] and pc['torno']['tipo'] == 'torno' and 'real' not in pc['torno'])
        await pg.evaluate("id=>__t.A.verPeca(id)", pc['id'])
        ok('peça crua não pede foto', await pg.locator('#sbody [data-act=ficPeca]').count() == 0)
        await pg.evaluate("id=>{__t.S.pecas=__t.S.pecas.map(p=>Object.assign({},p,{etapa:'Pronta'}));__t.A.verPeca(id)}", pc['id'])
        await pg.click('#sbody [data-act=ficPeca]')
        await poe(pg, fo)
        await toca(pg, 840, 560)
        await risca(pg, ZIG)
        await pg.click('[data-act=ficPula]')
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('.fic-tri', timeout=15000)
        pc = (await T(pg, 'pecas'))[0]
        to = (await T(pg, 'torno'))[0]
        te = await T(pg, 'testes')
        ok('ficha, foto final e estante juntas', pc['real']['ts'] == to['real']['ts'] and pc['fotos'].get('final') == pc['real']['foto'] and len(te) == 1 and te[0]['de'] == 'p:' + pc['id'])
        await pg.click('#sheet [data-act=fechar]')
        await pg.evaluate("id=>__t.A.verPeca(id)", pc['id'])
        ok('a ficha mostra previsto e real', 'Como ficou de verdade' in await pg.inner_text('#sbody'))
        await pg.click('#sheet [data-act=fechar]')
        # surpresa feita a partir de uma peça da estante que todos veem: nem a foto aparece lá, nem o resultado vai para lá
        await pg.evaluate("""()=>{const t=__t.S.torno[0],base=JSON.parse(JSON.stringify(__t.S.pecas[0].torno));__t.S.torno=[Object.assign({},t,{real:null})];
          __t.S.pecas=[{id:'surpLuci01',num:8,nome:'Dela',autor:'Luciana',surpresa:true,etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{final:'fotoDaLuciana1'},torno:base,esmaltes:[{esmalteId:'esmAzul01',camadas:3,lado:'Dentro e fora'}]},
            {id:'surpMarc01',num:9,nome:'Dele',autor:'Marcelo',surpresa:true,etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{},torno:base,esmaltes:[{esmalteId:'esmAzul01',camadas:3,lado:'Dentro e fora'}]},
            {id:'normal0001',num:10,nome:'Prato liso',autor:'Luciana',etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{final:'fotoDoPrato01'},esmaltes:[{esmalteId:'esmGema02',camadas:3}]}];__t.sub.tes='tor';__t.A.tab('testes')}""")
        t = await pg.inner_text('#main')
        ok('peças prontas para ensinar, sem a surpresa dela', 'Peças prontas para ensinar' in t and 'Prato liso' in t and 'Dela' not in t and 'Dele' not in t)
        await pg.click('[data-act=torVer]')
        await pg.click('[data-act=torFicou]')
        ok('a estante não oferece foto de surpresa', await pg.locator('[data-act=ficFoto]').count() == 0)
        await pg.click('#sheet [data-act=fechar]')
        await pg.evaluate("__t.A.verPeca('surpMarc01')")
        await pg.click('#sbody [data-act=ficPeca]')
        await poe(pg, fo)
        await toca(pg, 840, 560)
        await risca(pg, ZIG)
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('.fic-tri', timeout=15000)
        ok('surpresa não chega à estante de todos', not (await T(pg, 'torno'))[0].get('real') and [x for x in await T(pg, 'pecas') if x['id'] == 'surpMarc01'][0]['real']['zs'])
        await pg.click('[data-act=ficVer]')
        await pg.wait_for_selector('#tor-nome', timeout=8000)
        ok('e o 3D dela abre como peça à parte', await pg.evaluate("!__t.tor.T.d.id&&__t.tor.T.d.surpresa"))
        await pg.click('#sheet [data-act=fechar]')
        ok('sem erro na página', not pg.errs, str(pg.errs))
        await b.close()
        # 6. peças do caderno sem plano em 3D: surpresa não mostra a foto; receita vira teste do simulador; aditivo e esmalte de fora não entram
        b, pg = await abre(p, w=320, h=640)
        u = await foto(pg, 'esmAzul01', {'e:esmAzul01': 'e:esmTart03'})
        await pg.evaluate("""()=>{__t.S.pecas=[{id:'pecaSurp01',num:1,nome:'Presente da Ana',autor:'Marcelo',surpresa:true,etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{},esmaltes:[{esmalteId:'esmAzul01',camadas:2,lado:'Por fora'},{esmalteId:'recCelest6',camadas:2,lado:'Por dentro'},{esmalteId:'esmFlow05',camadas:1},{esmalteId:'__outro',outro:'Azul da escola',camadas:1}]},
           {id:'pecaSemEsm',num:2,nome:'Sem esmalte',autor:'Marcelo',etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{},esmaltes:[]}];__t.A.verPeca('pecaSemEsm')}""")
        ok('peça sem esmalte do ateliê não pede foto', await pg.locator('#sbody [data-act=ficPeca]').count() == 0)
        await pg.evaluate("__t.A.verPeca('pecaSurp01')")
        await pg.click('#sbody [data-act=ficPeca]')
        await poe(pg, u)
        t = await pg.inner_text('#fic-fita')
        ok('lê só o que dá para ensinar', 'Azul Céu' in t and 'celeste' in t and 'Flow' not in t and 'escola' not in t, t.replace('\n', ' | '))
        await toca(pg, 840, 560)
        await risca(pg, ZIG)
        await risca(pg, [(300, 470), (420, 470)])
        ok('não sobra para o lado em 320 px', await pg.evaluate("document.querySelector('#sheet').scrollWidth<=innerWidth"))
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        t = await pg.inner_text('#fic-corpo')
        ok('surpresa: diz que a foto não vai', 'é surpresa' in t and await pg.locator('#fic-most').count() == 0 and await pg.locator('#fic-dm').count() == 0 and await pg.evaluate("document.querySelector('#sheet').scrollWidth<=innerWidth"))
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('#fic-corpo h3:has-text("aprendeu")', timeout=15000)
        te = await T(pg, 'testes')
        si = await T(pg, 'simtestes')
        ok('surpresa: teste sem foto e sem nome', len(te) == 1 and te[0]['foto'] == '' and 'Ana' not in te[0]['notas'] and te[0]['camadas'] == 2, te[0]['notas'] if te else '')
        ok('receita ensina o simulador', len(si) == 1 and si[0]['itens'] == [{'m': 'ab-azul-celeste-101', 'p': 6}] and si[0]['queima'] == 'alta' and si[0]['foto'] == '' and await pg.evaluate("__t.fic.corDe({k:'e:recCelest6',cam:2},{arg:'tn-branca-premium',q:'alta'})&&__t.simC.n") == 1, json.dumps(si)[:200])
        pc = [x for x in await T(pg, 'pecas') if x['id'] == 'pecaSurp01'][0]
        ok('a foto fica na peça', pc['fotos'].get('final') and pc['real']['foto'] == pc['fotos']['final'])
        await pg.click('#sheet [data-act=fechar]')
        await pg.click('.tabs [data-id=testes]')
        await pg.evaluate("__t.sub.tes='most';__t.render(true);0")
        ok('Mostruário mostra a cor quando não há foto', await pg.locator('.fic-so').count() == 1)
        ok('sem erro na página (caderno)', not pg.errs, str(pg.errs))
        await b.close()
        # 7. manchas: esmalte que muda de cor com a espessura ensina a parte fina e a grossa
        b, pg = await abre(p)
        await pg.evaluate("__t.S.testes=[{id:'verdade01',argilaId:'tn-branca-premium',esmalteId:'esmTart03',camadas:3,temp:'1240',ref:'#ffffff',cor:'#5a7f8c',fino:'#8a6a3c',grosso:'#2f5f8a',man:2,data:'2027-01-01'}];0")
        fo = await foto(pg, 'esmAzul01', {'e:esmAzul01': 'e:esmTart03'})
        await pg.evaluate("__t.S.testes=[];__t.S.torno=[Object.assign(__t.tor.grava(__mk('esmAzul01')),{id:'estante001',autor:'Marcelo',nome:'Vaso'})];__t.sub.tes='tor';__t.A.tab('testes');0")
        await pg.click('[data-act=torVer]')
        await pg.click('[data-act=torFicou]')
        await poe(pg, fo)
        await toca(pg, 840, 560)
        await risca(pg, ZIG)
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        ok('vê as manchas na foto', await pg.input_value('#fic-man-0') == '2')
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('.fic-tri', timeout=15000)
        a = (await T(pg, 'testes'))[0]
        d = await pg.evaluate("a=>[__de(a.fino,'#8a6a3c'),__de(a.fino,'#2f5f8a'),__de(a.grosso,'#2f5f8a'),__de(a.grosso,'#8a6a3c')]", a)
        ok('fino em cima, grosso embaixo', a['man'] == 2 and d[0] < d[1] and d[2] < d[3], ' '.join('%.0f' % x for x in d))
        ok('sem erro na página (manchas)', not pg.errs, str(pg.errs))
        await b.close()
        # 8. aluno no ateliê da Juliana: ensina o esmalte, não mexe na argila; peça fechada não mostra a foto
        b, pg = await abre(p, '?atelie=juliana&aluno')
        fo = await foto(pg, 'esmAzul01', {'e:esmAzul01': 'e:esmGema02'})
        await pg.evaluate("""()=>{__t.S.pecas=[{id:'pecaAluna1',num:1,nome:'Caneca',autor:'Aluna',por:'aluna@gmail.com',vis:'prof',etapa:'Pronta',argilaId:'tn-branca-premium',fotos:{},esmaltes:[{esmalteId:'esmAzul01',camadas:3}]}];__t.A.verPeca('pecaAluna1')}""")
        await pg.click('#sbody [data-act=ficPeca]')
        await poe(pg, fo)
        await toca(pg, 840, 560)
        await risca(pg, ZIG)
        await toca(pg, 301, 905)
        await pg.click('.acts [data-act=ficPasso][data-id="3"]')
        await pg.click('[data-act=ficEnsina]')
        await pg.wait_for_selector('#fic-corpo h3:has-text("aprendeu")', timeout=15000)
        te = await T(pg, 'testes')
        ok('aluno: teste sem foto e argila intocada', len(te) == 1 and te[0]['foto'] == '' and 'simCor' not in (await T(pg, 'argilas'))[0])
        ok('sem erro na página (escola)', not pg.errs, str(pg.errs))
        await b.close()
    print('FIC OK' if not ruim else 'FIC FALHOU ' + str(ruim))


asyncio.run(main())
