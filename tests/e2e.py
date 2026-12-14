# Teste de fumo no browser (Playwright): python3 tests/e2e.py — falha se houver erros de JavaScript.
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / 'www' / 'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 400, 'height': 860})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('.hero')
        for modo in ['Quiz rápido', 'Ecografia', 'Atlas de técnicas', 'Clase Taller', 'Casos clínicos']:
            await pg.click('#btnInicio'); await pg.click(f'text={modo}'); await pg.wait_for_timeout(400)
            if await pg.locator('.opcao').count(): await pg.click('.opcao >> nth=0'); await pg.wait_for_timeout(300)
        await pg.click('#btnInicio'); await pg.click('#bDes'); await pg.click('.opcao >> nth=0'); await pg.wait_for_timeout(300)
        await b.close()
        if errs: print('✘ erros JS:', errs); sys.exit(1)
        print('✔ teste de fumo sem erros')
asyncio.run(main())
