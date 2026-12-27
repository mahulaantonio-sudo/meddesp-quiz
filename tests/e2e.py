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
        # HC e exame objetivo: cada região abre com todos os separadores; a pesquisa filtra
        await pg.click('#btnInicio'); await pg.click('text=HC e exame objetivo')
        ids = await pg.evaluate("window.HCEO.map(h => h.id)")
        for i in ids:
            await pg.click('#btnInicio'); await pg.click('text=HC e exame objetivo'); await pg.click(f'[data-hc="{i}"]')
            for k in range(await pg.locator('.chip[data-k]').count()):
                await pg.locator('.chip[data-k]').nth(k).click()
                if len(await pg.inner_text('.doc')) < 200: errs.append(f'HC/EO vazio em {i}')
                if await pg.evaluate('document.documentElement.scrollWidth') > 400: errs.append(f'largura excedida em {i}')
        await pg.click('#btnInicio'); await pg.click('text=HC e exame objetivo'); await pg.fill('.pesquisa', 'lachman')
        if not 0 < await pg.locator('[data-hc]').count() < len(ids): errs.append('pesquisa HC/EO não filtra')
        # Atlas 3D: cada região abre, aceita toques, camadas e vistas; o toque na âncora de uma estrutura seleciona-a
        for reg, alvo in [('Joelho', 'lcm'), ('Ombro', 'deltoide'), ('Tornozelo e pé', 'calcaneo'), ('Anca e virilha', 'gluteo_medio'), ('Coxa', 'vasto_lateral'),
                          ('Cotovelo', 'braquiorradial'), ('Punho e mão', 'mc5'), ('Coluna lombar', 'eretores'), ('Coluna cervical', 'trapezio')]:
            await pg.click('#btnInicio'); await pg.click('text=Atlas 3D'); await pg.click(f'.modo:has-text("{reg}")'); await pg.wait_for_selector('.a3d canvas')
            vistas = pg.locator('.a3d-barra .chips >> nth=0').locator('.chip')
            await pg.click('.chip:has-text("Ossos")'); await pg.click('.chip:has-text("Ossos")'); await vistas.nth(1).click(); await pg.click('text=Legendas')
            await vistas.nth(0).click(); await vistas.nth(2).click()
            await pg.wait_for_timeout(150); x, y = await pg.evaluate(f"window.__a3d.pontoDe('{alvo}')")
            hit = await pg.evaluate(f"window.__a3d.escolherEm({x},{y})")
            if hit is None: errs.append(f'toque em {alvo} ({reg}) não encontrou nenhuma estrutura')
        # mapa de dermátomos ao selecionar uma raiz (lombar e cervical)
        for reg, raiz in [('Coluna lombar', 'raiz_l5'), ('Coluna cervical', 'raiz_c6')]:
            await pg.click('#btnInicio'); await pg.click('text=Atlas 3D'); await pg.click(f'.modo:has-text("{reg}")'); await pg.wait_for_selector('.a3d canvas')
            await pg.evaluate(f"window.__a3dMostrar('{raiz}')")
            if await pg.locator('.a3d-info .dm-svg').count() != 1: errs.append(f'mapa de dermátomos em falta para {raiz}')
        # ligação questão → Atlas 3D: o botão abre o atlas com a estrutura selecionada
        await pg.click('#btnInicio'); await pg.click('text=Quiz rápido'); await pg.wait_for_timeout(300)
        for _ in range(9):
            await pg.click('.opcao >> nth=0'); await pg.wait_for_timeout(150)
            if await pg.locator('.a3link').count(): break
            await pg.click('.feedback .btn:not(.sec)'); await pg.wait_for_timeout(150)
        if await pg.locator('.a3link').count():
            await pg.click('.a3link'); await pg.wait_for_selector('.a3d-info h3')
        else: errs.append('nenhuma questão com ligação ao Atlas 3D em 9 tentativas')
        await pg.click('#btnInicio'); await pg.click('text=Atlas 3D'); await pg.click('.modo:has-text("Joelho")'); await pg.wait_for_selector('.a3d canvas')
        await pg.click('text=Quiz 3D'); await pg.wait_for_selector('.a3d canvas'); await pg.click('.a3d canvas', position={'x': 200, 'y': 230}); await pg.wait_for_timeout(300)
        await pg.click('#btnInicio'); await pg.click('text=Atlas 3D'); await pg.click('text=Quiz 3D misto'); await pg.wait_for_selector('.a3d canvas')
        await pg.click('#btnInicio'); await pg.click('#bDes'); await pg.click('.opcao >> nth=0'); await pg.wait_for_timeout(300)
        # exportar/importar progresso: o código tem de voltar a dar o mesmo objeto
        await pg.click('#btnInicio'); await pg.click('text=Exportar/importar progresso'); await pg.wait_for_selector('#txtExp')
        cod = await pg.input_value('#txtExp')
        ida = await pg.evaluate("(c) => JSON.stringify(window.__progresso.lerCodigo(c))", cod)
        if not cod.startswith('MEDDESP1:') or '"r"' not in ida: errs.append('código de progresso inválido')
        await pg.fill('#txtImp', cod); pg.once('dialog', lambda d: asyncio.ensure_future(d.accept())); await pg.click('#btnImportar'); await pg.wait_for_selector('.hero')
        await b.close()
        if errs: print('✘ erros JS:', errs); sys.exit(1)
        print('✔ teste de fumo sem erros')
asyncio.run(main())
