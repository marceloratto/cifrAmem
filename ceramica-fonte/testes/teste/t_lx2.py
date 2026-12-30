import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':375,'height':812});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
    await pg.goto('http://localhost:8765/lulux/index.html');await pg.wait_for_timeout(1300);await pg.evaluate("__t.S.esmaltes=[{id:'a1',nome:'Pedra Sabão Azul Céu Alta EABA2301',tipo:'pronto',temp:'1240',notas:''},{id:'a2',nome:'Pedra Sabão Gema Alta EABA9301',tipo:'pronto',temp:'1240',notas:''}];0")
    await pg.click('.tabs [data-id=testes]');await pg.click('[data-act=sub][data-id=ep]');await pg.wait_for_timeout(800);await pg.click('[data-g=ep][data-id=tab]');await pg.wait_for_timeout(300);n=await pg.locator('.ep-cel').count();print('celulas',n,[await pg.locator('.ep-cel').nth(i).get_attribute('aria-label') for i in range(n)]);await pg.screenshot(path='lx_ep.png')
    await pg.click('[data-act=sub][data-id=sim]');await pg.wait_for_timeout(400);await pg.click('[data-g=sim][data-id=tab]');await pg.wait_for_timeout(400);await pg.screenshot(path='lx_sim.png',full_page=True)
    await pg.click('.tabs [data-id=mat]');await pg.click('[data-act=acertaEst]');await pg.fill('#ac-argilas-tn-damasco','4,2');await pg.fill('#ac-esmaltes-a1','350');await pg.fill('#ac-materiais-ab-cmc','80');await pg.click('[data-act=salvaAcerto]');await pg.wait_for_timeout(400);ac=await pg.evaluate("[__t.S.argilas.find(a=>a.id=='tn-damasco').ajusteG,__t.S.esmaltes.find(a=>a.id=='a1').quant,__t.S.materiais.find(a=>a.id=='ab-cmc').compradoG]");print('ACERTO',ac,await pg.inner_text('#toast'));n=n if ac==[4200,350,80] else 0
    await pg.click('.tabs [data-id=pecas]');await pg.click('[data-act=novaPeca] >> nth=0');n=n if await pg.locator('#p-peso').count() else 0
    print('erros',e);print('LX2 OK' if n==8 and not e else 'LX2 FALHOU');await b.close()
asyncio.run(main())
