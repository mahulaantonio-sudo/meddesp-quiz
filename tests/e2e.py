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
        # Atlas 3D: abrir, tocar no modelo, mudar camadas/vistas e fazer uma questão do quiz 3D
        await pg.click('#btnInicio'); await pg.click('text=Atlas 3D do joelho'); await pg.wait_for_selector('.a3d canvas')
        await pg.click('.a3d canvas'); await pg.click('text=Ossos'); await pg.click('text=Planalto'); await pg.click('text=Legendas'); await pg.wait_for_timeout(200)
        await pg.click('text=Quiz 3D'); await pg.wait_for_selector('.a3d canvas'); await pg.click('.a3d canvas', position={'x': 200, 'y': 230}); await pg.wait_for_timeout(300)
        await pg.click('#btnInicio'); await pg.click('#bDes'); await pg.click('.opcao >> nth=0'); await pg.wait_for_timeout(300)
        await b.close()
        if errs: print('✘ erros JS:', errs); sys.exit(1)
        print('✔ teste de fumo sem erros')
asyncio.run(main())
