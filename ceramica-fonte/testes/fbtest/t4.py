from base import *
def D():return api(op='dump')['D']
async def m(b):
    api(op='carrega',data=json.load(open('/home/claude/fbtest/d4.json')))
    ju=await abre(b,'Juliana',JU);ana=await abre(b,'Ana','ana@gmail.com');bru=await abre(b,'Bruno','bruno@gmail.com')
    await ju.tab('fornadas');print('QUEIMAS',await ju.t());await ju.c('.seg [data-id=fornos]');await ju.act('novoForno');await ju.f('#fo-nome','Forno do Zé');await ju.f('#fo-db',10);await ju.act('salvaForno');await ju.pg.wait_for_timeout(300);print(await ju.t());await ju.c('.seg [data-id=fora]')
    print(await ju.t());await ju.act('novaRemessa');print(await ju.t('#sbody'),'| volta',await ju.pg.input_value('#r-volta'),'| marcadas',await ju.pg.evaluate("[...document.querySelectorAll('#sbody input[data-p]')].filter(x=>x.checked).length"));await ju.foto('q1',True)
    await ju.pg.evaluate("[...document.querySelectorAll('#sbody input[data-p]')].forEach(x=>{if(!x.checked)x.click()})");await ju.act('salvaRemessa');await ju.pg.wait_for_timeout(500);print(await ju.toast(),await ju.t());confere(ju)
    await ana.tab('pecas');await ana.pg.locator('#main .card',has_text='Caneca da Ana').click();await ana.pg.wait_for_timeout(200);t=await ana.t('#sbody');print('ANA na queima:',t[t.find('Quem fez'):][:300])
    # Ana edita a peça enquanto está na queima
    await ana.act('editaPeca');await ana.f('#p-notas','fiz com carinho');await ana.act('salvaPeca');await ana.pg.wait_for_timeout(300);print('edita na queima:',await ana.toast());confere(ana)
    # volta
    await ju.act('verRemessa');print(await ju.t('#sbody'));await ju.act('voltou');print(await ju.t('#sbody'));await ju.foto('q2',True)
    noms=await ju.pg.evaluate("[...document.querySelectorAll('#sbody .card strong')].map(x=>x.textContent)");print(noms)
    for i,n in enumerate(noms):await ju.f('#v-kg-%d'%i,{'Caneca':'0,780','Prato ':'1,105','Vaso d':'950'}[n[3:9]])
    await ju.act('salvaVolta');await ju.pg.wait_for_timeout(500);print(await ju.toast(),'|',await ju.t('#sbody'));print([a for a in await ju.pg.evaluate("[...document.querySelectorAll('#sbody a')].map(a=>decodeURIComponent(a.href))")]);await ju.foto('q3',True);await ju.fecha();confere(ju)
    await ana.pg.wait_for_timeout(300);print('ANA aviso:',(await ana.t())[:200]);await ana.act('vistoVolta');print((await ana.t())[:80]);await ana.pg.locator('#main .card',has_text='Caneca da Ana').click();await ana.pg.wait_for_timeout(200);t=await ana.t('#sbody');print(t[t.find('Pesos'):][:200]);await ana.fecha()
    # esmalte
    await bru.tab('pecas');await bru.pg.locator('#main .card',has_text='Vaso do Bruno').click();await bru.pg.locator('#sbody .chip',has_text='Esmaltada').click();await bru.pg.wait_for_timeout(300);await bru.fecha();confere(bru)
    print('JU esperando:',(await ju.t())[:400])
    # contas
    await ju.tab('contas');print(await ju.t());await ju.pg.locator('#main .card',has_text='Ana Souza').click();await ju.pg.wait_for_timeout(200);print(await ju.t('#sbody'));await ju.act('novoLan');await ju.sel('#l-tipo',value='desc');await ju.f('#l-v','10,50');await ju.f('#l-desc','Desconto de Natal');await ju.act('salvaLan');await ju.pg.wait_for_timeout(300);print(await ju.t('#sbody'));await ju.foto('co1',True);await ju.act('fechaConta');await ju.pg.wait_for_timeout(300);print(await ju.toast(),await ju.t('#sbody'));print(await ju.pg.evaluate("[...document.querySelectorAll('#sbody a')].map(a=>decodeURIComponent(a.href))"));await ju.fecha();confere(ju)
    await ana.pg.wait_for_timeout(300);print('ANA:',(await ana.t())[:200]);await ana.act('verConta');print(await ana.t());await ana.foto('co2',True);await ana.act('jaPaguei');await ana.pg.wait_for_timeout(300);print(await ana.toast());confere(ana)
    await bru.tab('contas');print('BRUNO contas:',await bru.t())
    await ju.tab('pecas');print('JU:',(await ju.t())[:200]);await ju.act('verDevendo');print(await ju.t());await ju.pg.locator('.lnk').first.click();await ju.pg.wait_for_timeout(200);await ju.act('pagaConta');await ju.pg.wait_for_timeout(300);print(await ju.t('#sbody'));await ju.fecha();confere(ju)
    # configurações: nomes, separado, desligar aulas
    await ju.act('ajustes') if await ju.pg.locator('[data-act=ajustes]:visible').count() else None;print(await ju.t('#sbody'));await ju.pg.check('input[name=aj-modo][value=separado]',force=True);await ju.pg.wait_for_timeout(150);await ju.f('#aj-argila','12,5');await ju.f('#aj-bisc','20');await ju.f('#aj-esm','25');await ju.f('#aj-e-1','Secando na prateleira');await ju.act('salvaAjustes');await ju.pg.wait_for_timeout(300);print(await ju.toast());print({k:v for k,v in D().items() if k.startswith('config')});await ju.c('.seg [data-id=mes]');print(await ju.t());await ju.pg.locator('#main .card',has_text='Bruno Lima').click();await ju.pg.wait_for_timeout(200);print(await ju.t('#sbody'));await ju.fecha();confere(ju,ana,bru)
    json.dump(D(),open('/home/claude/fbtest/d5.json','w'))
    # excluir aluno
    await ju.act('fechar') if await ju.pg.is_visible('#sheet') else None;await ju.c('#who');await ju.pg.locator('#sbody .card',has_text='Bruno Lima').locator('[data-act=del]').click();await ju.pg.locator('#sbody .card',has_text='Bruno Lima').locator('[data-act=del]').click();await ju.pg.wait_for_timeout(500);print('excluir:',await ju.toast());confere(ju);print({k:v for k,v in D().items() if 'bruno' in json.dumps(v)+k})
    await ju.tab('contas');print(await ju.t());await ju.tab('fornadas');await ju.c('.seg [data-id=fora]');print(await ju.t())
    await bru.pg.wait_for_timeout(400);print('BRUNO depois de excluído:',(await bru.t())[:200],await bru.t('#note') if await bru.pg.is_visible('#note') else '');await bru.pg.reload();await bru.pg.wait_for_timeout(1500);print('BRUNO recarrega:',(await bru.t('#splash'))[:120]);confere(bru,ju)
roda(m)
