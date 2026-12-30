import asyncio
from playwright.async_api import async_playwright
B='http://localhost:8765/lulux/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for q,nome in [('','lulux'),('?atelie=juliana&aluno=1','aluna'),('?atelie=juliana','prof')]:
      pg=await b.new_page(viewport={'width':375,'height':812},device_scale_factor=2);errs=[]
      pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(B+q);await pg.wait_for_timeout(1200);await pg.click('.tabs [data-id=pecas]')
      J=lambda e:pg.evaluate(e)
      T=lambda:pg.inner_text('#toast')
      await pg.click('[data-act=novaPeca] >> nth=0');await pg.fill('#p-nome','Caneca folha')
      print('==',nome,'avulsa padrão',await pg.is_checked('#p-cm-av'))
      await pg.check('#p-cm-col');await pg.click('[data-act=salvaPeca]');print('sem nome:',await T())
      await pg.fill('#c-nome','Folhas');await pg.set_input_files('#up-_nc-foto-gal','/home/claude/teste/a.jpg');await pg.wait_for_timeout(700)
      await pg.fill('#c-link','pinterest.com/folhas');await pg.fill('#c-desc','Folhas do jardim\nem verde')
      await pg.locator('#p-nome').scroll_into_view_if_needed();await pg.screenshot(path=f'/home/claude/teste/c1_{nome}.png')
      await pg.click('[data-act=salvaPeca]');await pg.wait_for_timeout(400)
      print(await J("JSON.stringify([__t.S.colecoes,__t.S.pecas].map(l=>l.map(x=>{var {fotos,...r}=x;return r})))"))
      # segunda, antiga, escolhendo existente, + outra
      await pg.click('[data-act=novaAntiga]');await pg.fill('#g-nome','Prato folha');await pg.check('#p-cm-col');await pg.click('[data-act=salvaAntiga] >> nth=0');print('sem escolher:',await T())
      await pg.select_option('#p-col',label='Folhas');await pg.click('[data-mais]');await pg.wait_for_timeout(300)
      print('herdou',await pg.is_checked('#p-cm-col'),await pg.eval_on_selector('#p-col','e=>e.selectedOptions[0].text'));await pg.click('[data-act=fechar]')
      # avulsa
      await pg.click('[data-act=novaPeca] >> nth=0');await pg.fill('#p-nome','Vaso só');await pg.click('[data-act=salvaPeca]');await pg.wait_for_timeout(300)
      # peça que já existia, sem coleção
      await J("__t.S.pecas=__t.S.pecas.concat([{id:'velha001',num:50,nome:'Velha',autor:'Marcelo',por:__t.S.pecas[0].por,vis:'prof',etapa:'Pronta',criadoEm:'2026-01-01'}]);__t.render(true)")
      await pg.click('.card[data-id=velha001]');v0='Coleção' in await pg.inner_text('#sbody dl');await pg.click('[data-act=editaPeca]');av=await pg.is_checked('#p-cm-av')
      await pg.check('#p-cm-col');await pg.select_option('#p-col',label='Folhas');await pg.click('[data-act=salvaPeca]');await pg.wait_for_timeout(300)
      await pg.click('.card[data-id=velha001]');print('velha: antes',v0,'avulsa',av,'depois',(await pg.inner_text('#sbody dl')).split('Quem')[0].replace('\n',' '));await pg.click('[data-act=fechar]')
      # nome repetido
      await pg.click('[data-act=novaPeca] >> nth=0');await pg.fill('#p-nome','X');await pg.check('#p-cm-col');await pg.select_option('#p-col','__nova');await pg.fill('#c-nome','folhas');await pg.click('[data-act=salvaPeca]');print('repetido:',await T());await pg.click('[data-act=fechar]')
      print('overflow',await J("document.documentElement.scrollWidth>innerWidth"));await pg.screenshot(path=f'/home/claude/teste/c0_{nome}.png')
      await pg.click('[data-act=colecoes]');await pg.wait_for_timeout(200);print('lista:',(await pg.inner_text('#sbody')).replace('\n',' | '))
      await pg.click('[data-act=verCol]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'/home/claude/teste/c2_{nome}.png')
      print('link',await pg.get_attribute('#sbody a.btn','href'))
      await pg.click('#sbody [data-act=verPeca] >> nth=0');await pg.click('[data-act=editaPeca]');await pg.wait_for_timeout(200)
      print('editar mantém',await pg.is_checked('#p-cm-col'));await pg.check('#p-cm-av');await pg.click('[data-act=salvaPeca]');await pg.wait_for_timeout(300)
      print('ids',await J("JSON.stringify(__t.S.pecas.map(p=>[p.nome,p.colecaoId||'',Object.keys(p).filter(k=>k[0]=='_')]))"))
      await pg.click('[data-act=colecoes]');await pg.click('[data-act=verCol]');await pg.click('[data-act=pecaNaCol]');print('nova na coleção',await pg.is_checked('#p-cm-col'));await pg.click('[data-act=fechar]')
      await pg.click('[data-act=colecoes]');await pg.click('[data-act=verCol]');await pg.click('[data-act=editaCol]');await pg.fill('#c-nome','Folhas verdes');await pg.click('[data-act=salvaCol]');await pg.wait_for_timeout(300)
      await pg.click('[data-act=verCol]');await pg.click('[data-act=editaCol]');await pg.click('[data-act=del]');await pg.click('[data-act=del]');await pg.wait_for_timeout(300)
      print('coleções',await J("__t.S.colecoes.length"),'peças',await J("__t.S.pecas.length"))
      if nome=='lulux':
        await J("__t.S.colecoes=[{id:'colsurp01',nome:'Segredo',autor:'Luciana'}];__t.S.pecas.push({id:'s1',num:9,nome:'P',autor:'Luciana',surpresa:true,colecaoId:'colsurp01',etapa:'Pronta'})")
        await pg.click('[data-act=colecoes]');print('surpresa escondida','Segredo' not in await pg.inner_text('#sbody'))
      print('erros',errs);await pg.close()
    await b.close()
asyncio.run(main())
