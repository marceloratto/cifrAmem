import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':375,'height':812});e=[];pg.on('pageerror',lambda x:e.append(str(x)))
    await pg.goto('http://localhost:8765/lulux/index.html');await pg.wait_for_timeout(1500);await pg.click('.tabs [data-id=pecas]',timeout=5000);await pg.click('[data-act=novaPeca] >> nth=0');print('Lulux OK:',await pg.input_value('#p-tec'),await pg.inner_text('#versao'),'erros',e);await b.close()
asyncio.run(main())
