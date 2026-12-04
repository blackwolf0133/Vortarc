"""VORTARC görsel üretici: ikonlar, Play mağaza grafiği ve ekran görüntüleri.
Kullanım: pip install playwright && playwright install chromium && python tools/render_assets.py
"""
import asyncio, pathlib, base64
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
WWW = ROOT / 'www'; RES = ROOT / 'resources'; STORE = ROOT / 'store'
for d in (RES, STORE / 'screenshots', WWW / 'icons'): d.mkdir(parents=True, exist_ok=True)

async def canvas_png(page, query, out, size):
    await page.goto((ROOT / 'tools' / 'icon.html').as_uri() + query); await page.wait_for_timeout(200)
    data = await page.evaluate(f"""(()=>{{const c=document.getElementById('c'),o=document.createElement('canvas');o.width=o.height={size};o.getContext('2d').drawImage(c,0,0,{size},{size});return o.toDataURL('image/png')}})()""")
    out.write_bytes(base64.b64decode(data.split(',')[1]))

BOT = """()=>{const t=window.__vortarc;window.__bot=setInterval(()=>{if(t.G.state!=='play'||t.reload>0||!t.T.alive||t.G.cine)return;
 const f=t.tY(t.T.phase+t.flightT()*t.omega());if(Math.abs(f-t.L.by)<t.T.R*.05)t.shoot()},4)}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1024, 'height': 1024})
        await canvas_png(pg, '', RES / 'icon.png', 1024)
        await canvas_png(pg, '?bg=0', RES / 'icon-foreground.png', 1024)
        await canvas_png(pg, '', WWW / 'icons' / 'icon-512.png', 512)
        await canvas_png(pg, '', WWW / 'icons' / 'icon-192.png', 192)
        await canvas_png(pg, '?mask=1', WWW / 'icons' / 'icon-maskable-512.png', 512)
        await canvas_png(pg, '', STORE / 'icon-512.png', 512)
        # arka plan rengi (adaptive icon)
        await pg.close()
        url = (WWW / 'index.html').as_uri() + '?dev=1'
        # Play mağaza grafiği 1024x500 (TR ve EN)
        for lang in ('tr', 'en'):
            pg = await b.new_page(viewport={'width': 1024, 'height': 500}, device_scale_factor=1)
            await pg.add_init_script(f"localStorage.setItem('vortarc',JSON.stringify({{lang:'{lang}',tut:false,arrow:'ejderha',arrows:['klasik','ejderha'],archers:['sovalye','akinci'],archer:'akinci'}}))")
            await pg.goto(url); await pg.wait_for_timeout(600)
            await pg.evaluate("""()=>{const L=__vortarc.L;L.bx=1024*.62;L.tx=1024*.88;L.sx=1024*.76;L.sy=230;document.querySelector('#menu').hidden=true;const d=document.createElement('div');
              d.innerHTML='<h1 class="logo" style="font-size:120px">VORTARC<small>'+t('subtitle')+'</small></h1>';
              Object.assign(d.style,{position:'fixed',left:'5%',top:'50%',transform:'translateY(-50%)',zIndex:9});document.body.appendChild(d)}""")
            await pg.wait_for_timeout(2600)
            await pg.screenshot(path=str(STORE / f'feature-graphic-{lang}.png'))
            if lang == 'tr': await pg.screenshot(path=str(WWW / 'icons' / 'feature-graphic.png'))
            await pg.close()
        # Ekran görüntüleri 1080x1920 (9:16)
        for lang in ('tr', 'en'):
            pg = await b.new_page(viewport={'width': 360, 'height': 640}, device_scale_factor=3)
            await pg.add_init_script(f"localStorage.setItem('vortarc',JSON.stringify({{lang:'{lang}',tut:false,coins:2400,gems:40,best:486,arrows:['klasik','ates','simsek','anka'],arrow:'anka',archers:['sovalye','alev'],archer:'alev',boards:['klasik','neon'],board:'neon'}}))")
            await pg.goto(url); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-1-menu.png'))
            await pg.click('#play', force=True); await pg.wait_for_timeout(500); await pg.evaluate(BOT)
            for _ in range(600):
                if await pg.evaluate("__vortarc.G.cine&&__vortarc.G.cine.ph==='fly'"): break
                await pg.wait_for_timeout(20)
            await pg.wait_for_timeout(650); await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-2-slowmo.png'))
            for _ in range(300):
                if await pg.evaluate("__vortarc.G.cine&&__vortarc.G.cine.ph==='hit'"): break
                await pg.wait_for_timeout(20)
            await pg.wait_for_timeout(250); await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-3-bullseye.png'))
            await pg.wait_for_timeout(9000); await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-4-play.png'))
            await pg.evaluate("clearInterval(window.__bot);__vortarc.G.state='menu';document.querySelector('#hud').hidden=true;__vortarc.show('#shop');document.querySelector('#bShop').click()")
            await pg.wait_for_timeout(500); await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-5-shop.png'))
            await pg.evaluate("__vortarc.show('#missions')"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(STORE / 'screenshots' / f'{lang}-6-missions.png'))
            await pg.close()
        await b.close()
asyncio.run(main())
