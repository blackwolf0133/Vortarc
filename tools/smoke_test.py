"""VORTARC duman testi: oyunu başsız Chromium'da açar, tüm ekranları ve akışları dener, konsol hatası arar.
Kullanım: python tools/smoke_test.py   (çıkış kodu 0 = başarılı)
"""
import asyncio, functools, http.server, pathlib, sys, threading
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
# Gerçek ortam gibi HTTP üzerinden sun (ses dosyaları fetch ile yüklenir; file:// bunu desteklemez)
_H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / 'www'))
_H.log_message = lambda *a: None
_SRV = http.server.ThreadingHTTPServer(('127.0.0.1', 0), _H)
threading.Thread(target=_SRV.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{_SRV.server_address[1]}/index.html'
BOT = """()=>{const t=window.__vortarc;window.__bot=setInterval(()=>{if(t.G.state!=='play'||t.reload>0||!t.T.alive||t.G.cine||t.G.paused)return;
 const f=t.tY(t.T.phase+t.flightT()*t.omega());if(Math.abs(f-t.L.by)<t.T.R*.05)t.shoot()},4)}"""
fails = []
def check(cond, msg):
    print(('  ok  ' if cond else '  FAIL ') + msg)
    if not cond: fails.append(msg)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'net::' not in m.text and errs.append(m.text))
        await pg.goto(URL + '?dev=1&demo=1'); await pg.wait_for_timeout(1200)
        v = pg.evaluate
        check(not await v("document.querySelector('#menu').hidden"), 'menü açılıyor')
        check(await v("document.querySelector('#play').textContent.trim().length>0"), 'metinler yerelleştirildi')
        # oyun + bot
        await pg.click('#play', force=True); await pg.wait_for_timeout(300)
        check(await v("__vortarc.G.state==='play'"), 'oyun başlıyor')
        await v(BOT); await pg.wait_for_timeout(12000)
        snd = await v("(()=>{const s=__vortarc.Snd;return {n:Object.keys(s.buf).length,need:Object.keys(AUDIO_DATA.sfx).length+2,mus:!!(s.mus&&s.mus.base&&s.mus.drive),mode:s.mode_}})()")
        check(snd['n'] == snd['need'] and snd['mus'] and snd['mode'] == 'game', f"ses dosyaları yüklendi, müzik katmanları oyunda ({snd})")
        sc = await v("__vortarc.G.score"); check(sc > 0, f'isabet ve puan ({sc})')
        check(await v("__vortarc.S().mis.list.length===3"), 'günlük görevler üretildi')
        # duraklat / devam
        await v("document.querySelector('#bPause').click()"); await pg.wait_for_timeout(200)
        check(await v("__vortarc.G.paused&&!document.querySelector('#pause').hidden"), 'duraklatma')
        await v("document.querySelector('#pResume').click()"); await pg.wait_for_timeout(200)
        check(await v("!__vortarc.G.paused"), 'devam etme')
        # bilerek ıskala -> oyun sonu
        await v("clearInterval(window.__bot)")
        for _ in range(60):
            if await v("__vortarc.G.state!=='play'"): break
            ok = await v("(()=>{const t=__vortarc;if(t.reload>0||!t.T.alive||t.G.cine)return false;const f=t.tY(t.T.phase+t.flightT()*t.omega());return Math.abs(f-t.L.by)>t.T.R*2})()")
            if ok: await v("__vortarc.shoot()")
            await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(1200)
        check(not await v("document.querySelector('#over').hidden"), 'oyun sonu ekranı')
        # demo reklamla devam
        await v("document.querySelector('#oRevAd').click()"); await pg.wait_for_timeout(5600)
        await v("document.querySelector('#adBtn').click()"); await pg.wait_for_timeout(300)
        check(await v("__vortarc.G.state==='play'&&__vortarc.G.hearts===1"), 'ödüllü reklamla devam')
        await v("document.querySelector('#bPause').click()"); await v("document.querySelector('#pQuit').click()"); await pg.wait_for_timeout(200)
        check(not await v("document.querySelector('#menu').hidden"), 'menüye dönüş')
        # mağaza: 5 sekme
        await v("document.querySelector('#bShop').click()"); await pg.wait_for_timeout(300)
        counts = {}
        for tb in ('archer', 'ok', 'board', 'tema'):
            await v(f"document.querySelector('.tab[data-t={tb}]').click()"); await pg.wait_for_timeout(150)
            counts[tb] = await v("document.querySelectorAll('#sgrid .card').length")
        check(counts == {'archer': 7, 'ok': 9, 'board': 7, 'tema': 4}, f'mağaza sekmeleri {counts}')
        check(await v("document.querySelectorAll('#sgrid .card.prem').length") == 0, 'temalarda premium yok')
        await v("document.querySelector('.tab[data-t=board]').click()"); await pg.wait_for_timeout(150)
        check(await v("document.querySelectorAll('#sgrid .card.prem').length") == 4, 'hedef sekmesinde 4 premium')
        await v("__vortarc.S().coins=5000")
        await v("document.querySelector('#sgrid button[data-id=sayili][data-x=buy]').click()"); await pg.wait_for_timeout(150)
        check(await v("__vortarc.S().board==='sayili'&&__vortarc.S().boards.includes('sayili')"), 'altınla hedef tahtası alma')
        await v("document.querySelector('#sgrid button[data-id=neon][data-x=iap]').click()"); await pg.wait_for_timeout(200)
        check(await v("__vortarc.S().boards.includes('neon')&&__vortarc.S().board==='neon'"), 'premium hedef (demo satın alma) + otomatik seçim')
        await v("document.querySelector('.tab[data-t=archer]').click()"); await pg.wait_for_timeout(150)
        await v("document.querySelector('#sgrid button[data-id=avci][data-x=buy]').click()"); await pg.wait_for_timeout(150)
        check(await v("__vortarc.S().archer==='avci'"), 'altınla okçu alma')
        await v("document.querySelector('.tab[data-t=paket]').click()"); await pg.wait_for_timeout(200)
        g0 = await v("__vortarc.S().gems"); await v("document.querySelector('#sgrid button[data-k=p]').click()"); await pg.wait_for_timeout(200)
        check(await v("__vortarc.S().gems") == g0 + 20, 'demo elmas paketi')
        await v("document.querySelector('#sgrid button[data-k=b]').click()"); await pg.wait_for_timeout(200)
        check(await v("['alev','ayaz','akinci','yildiz'].every(x=>__vortarc.S().archers.includes(x))&&__vortarc.S().arrows.includes('karadelik')&&__vortarc.S().boards.includes('ozel')"), 'Efsane Paket hepsini açıyor')
        await v("document.querySelector('#shop .back').click()")
        # deneme (ödüllü reklamla 1 oyun)
        await v("__vortarc.S().archers=['sovalye'];__vortarc.S().archer='sovalye'")
        await v("__vortarc.tryItem('archer','alev')"); await pg.wait_for_timeout(300)
        check(await v("__vortarc.G.state==='play'"), 'premium deneme oyunu başlıyor')
        await v("document.querySelector('#bPause').click()"); await v("document.querySelector('#pQuit').click()"); await pg.wait_for_timeout(200)
        # günlük ödül
        c0 = await v("__vortarc.S().coins"); await v("document.querySelector('#bDaily').click()"); await pg.wait_for_timeout(200)
        check(await v("__vortarc.S().coins") > c0, 'günlük ödül')
        # ayarlar + dil
        await v("document.querySelector('#bSet').click()"); await pg.wait_for_timeout(200)
        check(await v("document.querySelectorAll('#olist .opt').length===7"), 'ayarlar listesi')
        await pg.select_option('#oLang', 'en'); await pg.wait_for_timeout(200)
        check(await v("document.querySelector('#settings h2').textContent==='Settings'"), 'dil değiştirme (EN)')
        await pg.select_option('#oLang', 'tr'); await pg.wait_for_timeout(100)
        await v("document.querySelector('#olist input[data-o=slowmo]').click()"); check(await v("__vortarc.S().slowmo===false"), 'ağır çekim kapatma')
        await v("document.querySelector('#settings .back').click()")
        # görevler ekranı
        await v("document.querySelector('#bMis').click()"); await pg.wait_for_timeout(200)
        check(await v("document.querySelectorAll('#mlist .mrow').length===3"), 'görev ekranı')
        # ünvanlar
        await v("document.querySelector('#missions .back').click()")
        await v("document.querySelector('#bRank').click()"); await pg.wait_for_timeout(200)
        check(await v("document.querySelectorAll('#rlist .rrow').length===8"), 'ünvan listesi (8)')
        await v("document.querySelector('#ranks .back').click()")
        g1 = await v("__vortarc.S().gems")
        await v("document.querySelector('#play').click()"); await pg.wait_for_timeout(200)
        await v("__vortarc.G.score=59"); await v(BOT)
        for _ in range(200):
            if await v("__vortarc.S().rank>=1"): break
            await pg.wait_for_timeout(50)
        await v("clearInterval(window.__bot)")
        check(await v("__vortarc.S().rank") >= 1 and await v("__vortarc.S().gems") > g1, 'oyun içinde ünvan + elmas ödülü')
        await v("document.querySelector('#bPause').click()"); await v("document.querySelector('#pQuit').click()"); await pg.wait_for_timeout(200)
        # boss seviyesi (kalkan): 5. seviyede başlar, yenilince 6. seviyeye geçilir
        await v("document.querySelector('#ranks')&&0"); await v("document.querySelector('#play').click()"); await pg.wait_for_timeout(200)
        await v("Object.assign(__vortarc.G,{level:4,lh:4,hearts:99})"); await v(BOT)
        for _ in range(300):
            if await v("!!__vortarc.G.boss"): break
            await pg.wait_for_timeout(50)
        check(await v("__vortarc.G.boss&&__vortarc.G.boss.type==='shield'"), 'boss seviyesi başlıyor (kalkan)')
        for _ in range(900):
            if await v("__vortarc.G.level>=6"): break
            await pg.wait_for_timeout(50)
        check(await v("__vortarc.G.level>=6&&!__vortarc.G.boss&&(__vortarc.S().st.bosses||0)>=1"), 'boss yenildi, sonraki seviye')
        check(await v("__vortarc.S().ach.includes('ilk_boss')&&__vortarc.S().ach.includes('ilk_isabet')"), 'başarımlar açılıyor')
        await v("clearInterval(window.__bot)"); await v("document.querySelector('#bPause').click()"); await v("document.querySelector('#pQuit').click()"); await pg.wait_for_timeout(400)
        await v("document.querySelector('#offer').hidden||document.querySelector('#offLater').click()"); await pg.wait_for_timeout(200)
        await v("document.querySelector('#bAch').click()"); await pg.wait_for_timeout(200)
        check(await v("document.querySelectorAll('#achList .mrow').length===20"), 'başarım ekranı (20)')
        await v("document.querySelector('#ach .back').click()")
        # aktarım kodu: dışa aktar, değiştir, geri yükle
        await v("document.querySelector('#bSet').click()"); await v("document.querySelector('#oXfer').click()"); await v("document.querySelector('#xMake').click()"); await pg.wait_for_timeout(100)
        code = await v("document.querySelector('#xCode').value"); before = await v("__vortarc.S().coins")
        check(code.startswith('VTC1-'), 'aktarım kodu üretildi')
        await v("__vortarc.S().coins=1"); await v("document.querySelector('#xEnter').click()")
        await pg.fill('#xPaste', code); await v("document.querySelector('#xLoad').click()"); await v("document.querySelector('#xLoad').click()"); await pg.wait_for_timeout(200)
        check(await v("__vortarc.S().coins") == before, 'aktarım kodu geri yükleniyor')
        bad = code[:-2] + ('aa' if not code.endswith('aa') else 'bb')
        await v("document.querySelector('#bSet').click()"); await v("document.querySelector('#oXfer').click()"); await v("document.querySelector('#xEnter').click()")
        await pg.fill('#xPaste', bad); await v("document.querySelector('#xLoad').click()"); await v("document.querySelector('#xLoad').click()"); await pg.wait_for_timeout(200)
        check(await v("!document.querySelector('#xfer').hidden"), 'bozuk kod reddediliyor')
        await v("document.querySelector('#xBack').click()"); await v("document.querySelector('#settings .back').click()")
        # analitik olayları kaydediliyor (geliştirici modunda)
        evs = await v("(window.__events||[]).map(e=>e[0])")
        check(all(e in evs for e in ['game_start','level_up','boss_start','boss_win','game_over','achievement_unlock']), 'analitik olayları')
        check(await v("Object.keys(I18N.langs).join()==='tr,en,es,pt,de,ru'"), '6 dil yüklü')
        check(await v("(()=>{const o=I18N.lang;I18N.set('ru');const r=t('play')==='ИГРАТЬ'&&t('achNames').efsane==='Легенда';I18N.set(o);return r})()"), 'ek dil çevirileri çalışıyor')
        # kayıt kalıcılığı
        await pg.reload(); await pg.wait_for_timeout(800)
        check(await v("__vortarc.S().gems") >= g0 + 20, 'kayıt yeniden yüklemede korunuyor')
        # dar ekran: taşma yok
        await pg.set_viewport_size({'width': 320, 'height': 568}); await pg.wait_for_timeout(300)
        check(await v("document.documentElement.scrollWidth<=320"), '320px ekranda yatay taşma yok')
        check(not errs, 'konsol hatası yok' + ('' if not errs else ': ' + ' | '.join(errs[:3])))
        await b.close()
    print('\nSONUÇ:', 'BAŞARILI' if not fails else f'{len(fails)} HATA'); sys.exit(1 if fails else 0)
asyncio.run(main())
