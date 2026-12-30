# Molde, verniz e fogo (peça em 3D): os quatro passos, todos os moldes, torno com o dedo, faixa, avisos, estante, ficha e Moldes
import asyncio,io,json,sys
from PIL import Image
from playwright.async_api import async_playwright
B='http://localhost:8765/lulux/index.html';ruim=[]
ESM="""[{id:'a1',nome:'Pedra Sabão Azul Céu Alta EABA2301',tipo:'pronto',temp:'1240',quant:1000,notas:''},{id:'a2',nome:'Pedra Sabão Gema Alta EABA9301',tipo:'pronto',temp:'1240',quant:1000,notas:''},{id:'a3',nome:'Tartaruga Oliva EABA5107',tipo:'pronto',temp:'1240',quant:0,notas:''},{id:'a4',nome:'Halley EABB2810',tipo:'pronto',temp:'1000',quant:500,notas:''},{id:'a5',nome:'Esmalte Zzz',tipo:'pronto',temp:'1240',quant:5,notas:''},{id:'a6',nome:'Flow Lua (aditivo que escorre)',tipo:'pronto',temp:'1240',quant:5,notas:''},
 {id:'r1',nome:'Verniz celeste',tipo:'receita',versoes:[{v:1,itens:[{m:'ab-transparente-alcalino',g:100},{m:'ab-azul-celeste-101',g:6},{m:'ab-cmc',g:1.1}]}]}]"""
def ok(n,c,x=''):
    print(('ok ' if c else '  ** FALHOU ')+n,x if not c or x else '')
    if not c:ruim.append(n)
async def abre(p,q='',w=375,h=812):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);cx=await b.new_context(viewport={'width':w,'height':h},locale='pt-BR',has_touch=True);pg=await cx.new_page();pg.errs=[]
    pg.on('pageerror',lambda e:pg.errs.append(str(e)));pg.on('console',lambda m:pg.errs.append(m.text) if 'peça em 3D' in m.text else None)
    await pg.goto(B+q);await pg.wait_for_timeout(1200);await pg.evaluate("__t.S.esmaltes="+ESM+";__t.render(true);0");await pg.click('.tabs [data-id=testes]');await pg.click('[data-act=sub][data-id=tor]');await pg.wait_for_timeout(400);return b,pg
async def arrasta(pg,l,n=8):
    m=pg.mouse;await m.move(*l[0]);await m.down()
    for a,c in zip(l,l[1:]):
        for i in range(1,n+1):await m.move(a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n);await pg.wait_for_timeout(16)
    await m.up();await pg.wait_for_timeout(120)
async def cores(pg):
    im=Image.open(io.BytesIO(await pg.locator('#tor-palco').screenshot())).convert('RGB');w,h=im.size;return len(set(im.crop((w//4,h//4,w*3//4,h*3//4)).getdata()))
D=lambda pg:pg.evaluate("JSON.parse(JSON.stringify(__t.tor.grava(__t.tor.T.d)))")
async def main():
  async with async_playwright() as p:
    b,pg=await abre(p)
    ok('lista vazia convida a começar','Começar' in await pg.inner_text('#main'))
    await pg.click('[data-act=torNova]');await pg.wait_for_timeout(700)
    ok('começa pela argila',await pg.inner_text('#tor-passos .on')=='Argila' and await pg.locator('.tor-args [data-act=torArg]').count()==4)
    await pg.click('[data-act=torArg][data-id=tn-sepia]');ok('escolhe a argila',(await D(pg))['arg']=='tn-sepia');await pg.click('[data-act=torArg][data-id=tn-branca-premium]')
    await pg.click('.btn[data-act=torPasso][data-id="2"]');await pg.wait_for_timeout(1100);ok('desenha',await cores(pg)>200)
    # todos os moldes, com números sadios
    r=await pg.evaluate("""()=>{const T=__t.tor,L=[['cil'],['cil',{base:false}],['cone'],['cone',{db:12,dt:5}],['perfil'],['esfera'],['esfera',{boca:0,fundo:0,gar:0}],['caixa'],['caixa',{tampa:true}],['prato'],['prato',{f:'oval'}],['prato',{f:'ret'}],['prato',{f:'ret',r:0,ab:2}],['prato',{f:'flor',pet:12}]],o=[];
      L.forEach(x=>{const d=T.nova();d.tipo=x[0];d.mv=Object.assign(JSON.parse(JSON.stringify(T.PAD[x[0]])),x[1]||{});const er=T.muda(d),c=T.conta(d),ps=T.partes(d),fin=ps.every(p=>p.P.every(Number.isFinite)&&p.U.every(Number.isFinite)),v=T.le(JSON.stringify(T.grava(d)));o.push([x.join(),er,fin,c.barro>50&&c.barro<5000,c.cabe>=0,!!v&&Math.abs(v.H-d.H)<1e-6])});return o}""")
    ok('14 moldes viram peça',all(x[1]=='' and all(x[2:]) for x in r),str([x for x in r if x[1] or not all(x[2:])]))
    # conta que dá para fazer na mão: cilindro de Ø 10 × 10 pronto, argila que encolhe 14%, placa crua de 6 mm (5,16 mm pronta)
    c=await pg.evaluate("(()=>{const T=__t.tor,d=T.nova();d.arg='tn-branca-premium';d.tipo='cil';d.mv={d:10,h:10,base:true};d.esp=6;T.muda(d);return T.conta(d)})()")
    e=.516;f=e*1.05;vo=3.14159265*25*10;vi=3.14159265*(5-e)**2*(10-f);ok('conta de barro e de capacidade',abs(c['cabe']-vi)<vi*.01 and abs(c['barro']-(vo-vi)/.86**3*1.9)<c['barro']*.01,'%.0f mL %.0f g'%(c['cabe'],c['barro']))
    for t in ['cone','perfil','esfera','caixa','prato','torno','cil']:
        await pg.click(f'[data-act=torTipo][data-id={t}]');await pg.wait_for_timeout(150);d=await D(pg)
        if d['tipo']!=t:ok('troca para '+t,False,d['tipo'])
    await pg.fill('#tm-v-h','');ok('medida em branco avisa','Falta a altura' in await pg.inner_text('#tor-er'));await pg.click('#tor-passos [data-id="3"]');ok('e segura no molde',await pg.inner_text('#tor-passos .on')=='Molde')
    await pg.fill('#tm-v-h','9,5'.replace(',','.'));await pg.fill('#tm-v-d','8.5');ok('medidas entram','Ø 8,5 × 9,5 cm' in await pg.inner_text('#tor-med') and not await pg.inner_text('#tor-er'));await pg.check('#tor-alca')
    # torno com o dedo
    await pg.click('[data-act=torTipo][data-id=torno]');await pg.wait_for_timeout(1000);d0=await D(pg);bx=await pg.locator('#tor-palco').bounding_box();cx=bx['x']+bx['width']/2;y=bx['y']
    await arrasta(pg,[(cx+60,y+190),(cx+95,y+190)]);d1=await D(pg);ok('o dedo abre a parede',d1['r'][24]>d0['r'][24]+.5,'%.1f -> %.1f'%(d0['r'][24],d1['r'][24]));await pg.click('#tor-volta');ok('desfazer volta',abs((await D(pg))['r'][24]-d0['r'][24])<.01)
    await pg.click('[data-act=torTipo][data-id=cil]');await pg.wait_for_timeout(800);ok('volta ao cilindro com as medidas dele',(await D(pg))['mv']=={'d':8.5,'h':9.5,'base':True},str((await D(pg))['mv']))
    # verniz
    await pg.click('#tor-passos [data-id="3"]');await pg.wait_for_timeout(500);t=await pg.inner_text('.tor-fita');ok('mostra estoque e receita, sem aditivo','1 kg' in t and 'receita' in t and 'acabou' in t and 'Flow' not in t and 'Mistura' in t or 'Só o transparente' in t,t.replace('\n',' | ')[:300])
    ok('esmalte sem cor fica desligado',await pg.locator('[data-act=torEsm][data-id="e:a5"]').is_disabled())
    await pg.click('[data-act=torEsm][data-id="e:a1"]');d=await D(pg);ok('peça toda, menos o pé',d['fora']['k']=='e:a1' and d['den']['k']=='e:a1' and .03<d['fora']['fx'][0]['a']<.1)
    await pg.click('[data-act=torOnde][data-id=den]');await pg.click('[data-act=torEsm][data-id="e:r1"]');d=await D(pg);ok('por dentro troca só dentro',d['fora']['k']=='e:a1' and d['den']['k']=='e:r1')
    await pg.click('[data-act=torOnde][data-id=fx]');await pg.click('[data-act=torEsm][data-id="e:a2"]');await arrasta(pg,[(cx,y+200),(cx+2,y+225)]);d=await D(pg);ok('faixa com o dedo',len(d['fxs'])==1 and d['fxs'][0]['k']=='e:a2',str(d['fxs']))
    await pg.click('[data-act=torOnde][data-id=esp]');await arrasta(pg,[(cx,y+212),(cx+1,y+212)],2);d=await D(pg);ok('esponja corta a faixa',len(d['fxs'][0]['fx'])==2 or d['fxs'][0]['fx'][0]['b']-d['fxs'][0]['fx'][0]['a']<.2,str(d['fxs']))
    await pg.click('[data-act=torCam][data-id=fora][data-d="1"]');ok('camadas',(await D(pg))['fora']['cam']==4)
    # fogo
    await pg.click('.btn[data-act=torPasso][data-id="4"]');await pg.wait_for_timeout(600);ok('no fogo','No fogo' in await pg.inner_text('#tor-painel'));await pg.wait_for_selector('#tor-nome',timeout=15000);t=await pg.inner_text('#tor-painel');ok('resultado','Como deve sair do forno' in t and 'azul' in t and 'encolhe 14%' in t and 'O pó transparente é de 1000 °C' in t,t[:200])
    await pg.click('[data-act=torQ][data-id=baixa]');await pg.wait_for_selector('#tor-nome',timeout=15000);t=await pg.inner_text('#tor-painel');ok('a 1000 °C avisa','A 1000 °C ele não derrete' in t and 'porosa' in t);await pg.click('[data-act=torQ][data-id=alta]');await pg.wait_for_selector('#tor-nome',timeout=15000)
    # estante
    await pg.fill('#tor-nome','Caneca teste');await pg.click('[data-act=torGuarda]');await pg.wait_for_timeout(300);s=await pg.evaluate("JSON.stringify(__t.S.torno)");l=json.loads(s)
    def aninha(v,em=False):return (em or any(aninha(x,True) for x in v)) if isinstance(v,list) else any(aninha(x) for x in v.values()) if isinstance(v,dict) else False
    ok('guardou uma, no formato do banco',len(l)==1 and l[0]['nome']=='Caneca teste' and not aninha(l[0]) and l[0]['autor']=='Marcelo' and len(s)<3000,str(len(s)))
    await pg.click('[data-act=fechar]');await pg.wait_for_timeout(1500);ok('estante com a foto',await pg.locator('.tile img[src^="data:image/jpeg"]').count()==1)
    await pg.click('[data-act=torVer]');await pg.wait_for_timeout(500);ok('abre da estante já queimada',await pg.input_value('#tor-nome')=='Caneca teste')
    await pg.click('[data-act=torFazer]');await pg.wait_for_timeout(700);n=await pg.input_value('#p-notas');ok('ficha preenchida',await pg.input_value('#p-nome')=='Caneca teste' and await pg.input_value('#p-tec')=='Molde' and await pg.input_value('#p-arg')=='tn-branca-premium' and await pg.input_value('#pe-id-0')=='a1' and await pg.input_value('#pe-l-1')=='Por dentro' and await pg.input_value('#p-peso')=='' and 'Plano: pronta com Ø 8,5 × 9,5 cm; molde com Ø 9,9 × 11 cm' in n,n)
    await pg.click('[data-act=salvaPeca]');await pg.wait_for_timeout(500);q=json.loads(await pg.evaluate("JSON.stringify(__t.S.pecas)"));ok('peça salva com a previsão',len(q)==1 and q[0].get('refDe')=='torno' and len(q[0].get('refFoto',''))>8 and not [k for k in q[0] if k[0]=='_'],str(list(q[0])))
    # Moldes: ida e volta
    await pg.click('[data-act=torVer]');await pg.click('[data-act=torMolde]');await pg.wait_for_timeout(400);ok('leva para Moldes',await pg.input_value('#mo-v-d')=='8.5' and await pg.input_value('#mo-arg')=='tn-branca-premium' and 'Cilindro Ø 8,5 × 9,5 cm' in await pg.inner_text('#mo-res'))
    await pg.click('[data-act=moTipo][data-id=caixa]');await pg.fill('#mo-v-c','14');await pg.wait_for_timeout(400);await pg.click('[data-act=torMo]');await pg.wait_for_timeout(500);d=await D(pg);ok('de Moldes abre no verniz',d['tipo']=='caixa' and d['mv']['c']==14 and await pg.inner_text('#tor-passos .on')=='Verniz');await pg.click('[data-act=fechar]')
    await pg.click('[data-act=moTipo][data-id=alca]');await pg.wait_for_timeout(300);await pg.click('[data-act=torMo]');await pg.wait_for_timeout(400);d=await D(pg);ok('molde de alça vira caneca com aquela alça',d['tipo']=='cil' and d['alca'] and d['al']['alt']==7);await pg.click('[data-act=fechar]')
    # torno para Moldes: silhueta em poucas medidas
    await pg.click('.tabs [data-id=testes]');await pg.wait_for_timeout(200);await pg.click('[data-act=torNova]');await pg.click('#tor-passos [data-id="2"]');await pg.click('[data-act=torTipo][data-id=torno]');await pg.click('[data-act=torForma][data-id=vaso]');await pg.wait_for_timeout(300);await pg.click('#tor-passos [data-id="4"]');await pg.wait_for_selector('#tor-nome',timeout=15000);await pg.click('[data-act=torMolde]');await pg.wait_for_timeout(300);q=await pg.evaluate("__t.tor.MO.v.perfil.pts");ok('silhueta do torno vira medidas',3<=len(q)<=8 and q[0]==[0,8.8] and q[-1]==[19,8.4] and 'Confira' not in await pg.inner_text('#mo-res'),str(q))
    # rascunho e outros simuladores
    await pg.click('.tabs [data-id=testes]');await pg.wait_for_timeout(200);ok('dá para continuar a última','Continuar a última' in await pg.inner_text('#main'))
    await pg.click('[data-act=sub][data-id=ep]');await pg.wait_for_timeout(300);await pg.click('[data-act=epVer] >> nth=0');await pg.click('[data-act=torEp]');await pg.wait_for_timeout(500);d=await D(pg);ok('Esmaltes prontos: ver numa peça',d['fora']['k'].startswith('e:') and d['den']['k']==d['fora']['k']);await pg.click('[data-act=fechar]')
    await pg.click('[data-act=sub][data-id=sim]');await pg.wait_for_timeout(300);await pg.click('[data-act=torSim]');await pg.wait_for_timeout(500);ok('Verniz com corante: ver numa peça',(await D(pg))['fora']['k']=='m')
    ok('sem sobrar na largura',not await pg.evaluate("document.querySelector('#sheet').scrollWidth>innerWidth"));ok('sem erro',not pg.errs,str(pg.errs));await b.close()
    # ateliê com alunos: a estante fica só no aparelho e o estoque não aparece para o aluno
    b,pg=await abre(p,'?atelie=juliana&aluno=1');await pg.click('[data-act=torNova]');await pg.click('#tor-passos [data-id="3"]');await pg.wait_for_timeout(300);t=await pg.inner_text('.tor-fita');ok('aluno não vê quantidade','1 kg' not in t and 'Pedra Sabão' in t);await pg.click('[data-act=torEsm][data-id="e:a1"]');await pg.click('#tor-passos [data-id="4"]');await pg.wait_for_selector('#tor-nome',timeout=15000);await pg.click('[data-act=torGuarda]');await pg.wait_for_timeout(200)
    ok('estante do aluno só no aparelho',await pg.evaluate("__t.S.torno===undefined&&JSON.parse(localStorage.getItem('cc-juliana-torno-est')).length===1"));await pg.click('[data-act=torApaga]');await pg.click('[data-act=torApaga]');await pg.wait_for_timeout(300);ok('exclui da estante',await pg.evaluate("localStorage.getItem('cc-juliana-torno-est')")=='[]');ok('aluno sem erro',not pg.errs,str(pg.errs));await b.close()
    # Moldes sem mexer na argila: a peça abre com a argila que a tela mostra; com argila de fora, abre em Argila
    b,pg=await abre(p);await pg.click('.tabs [data-id=moldes]');await pg.wait_for_timeout(300);a=await pg.input_value('#mo-arg');cru=(await pg.inner_text('#mo-res')).split('No molde: ')[1].split(' cm')[0];await pg.click('[data-act=torMo]');await pg.wait_for_timeout(500);d=await D(pg);await pg.click('#tor-passos [data-id="4"]');await pg.wait_for_selector('#tor-nome',timeout=15000);t=await pg.inner_text('#tor-painel');ok('mesma argila e mesmo corte de Moldes',d['arg']==a and 'corte com '+cru in t,a+' '+d['arg']+' '+cru+' '+t[:260]);await pg.click('[data-act=fechar]')
    await pg.select_option('#mo-arg','outra');await pg.wait_for_timeout(300);await pg.fill('#mo-ret','12');await pg.wait_for_timeout(300);await pg.click('[data-act=torMo]');await pg.wait_for_timeout(500);ok('argila de fora: começa pela argila',await pg.inner_text('#tor-passos .on')=='Argila');
    await pg.click('[data-act=torArg][data-id=tn-branca-premium]');await pg.click('#tor-passos [data-id="2"]');await pg.click('[data-act=torTipo][data-id=perfil]');await pg.wait_for_timeout(300);await pg.click('#tor-passos [data-id="3"]');await pg.click('[data-act=torEsm][data-id="e:a4"]');await pg.click('#tor-passos [data-id="4"]');await pg.wait_for_selector('#tor-nome',timeout=15000);await pg.click('[data-act=torQ][data-id=baixa]');await pg.wait_for_selector('#tor-nome',timeout=15000);n=await pg.get_attribute('#tor-nome','placeholder');ok('nome automático no feminino',n.startswith('Tigela azul') and n.endswith('a'),n)
    ok('Moldes sem erro',not pg.errs,str(pg.errs));await b.close()
    print('3D OK' if not ruim else '3D FALHOU '+str(ruim))
asyncio.run(main())
