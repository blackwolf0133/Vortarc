"""VORTARC efektleri — hepsi müzikle aynı tonda (Re minör pentatonik: D F G A C).

Kurallar (araştırmadan): kare/testere "bip" yok; sert 2–5 kHz bölgesi yumuşatılır; tepe ≤ -3 dBFS;
sık çalan sesler (tık, isabet, atış) kısa ve düşük seviyede, oyunda perde/varyasyonla çalınır;
büyük anlar (boss, parçalanma, ünvan) kısıtlı sayıda ve müzikle uyumlu akorlarla.
Her giriş: ad -> (üretici, hedef LUFS).
"""
import numpy as np
from dsp import *

D = {k: mtof(v) for k, v in dict(D3=50, F3=53, G3=55, A3=57, C4=60, D4=62, E4=64, F4=65, G4=67, A4=69, C5=72,
                                    D5=74, F5=77, G5=79, A5=81, C6=84, D6=86, F6=89, A6=93, D2=38, A2=45, D1=26).items()}
PENTA = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86]


def L(sec):
    return int(sec * SR)


def mix(n_sec, *parts):
    out = np.zeros((2, L(n_sec)))
    for x, at, p in parts:
        place(out, pan(x, p) if x.ndim == 1 else x, L(at))
    return out


def gliss(notes, step, dur=1.2, vel=.5, bright=1.0, spread=.5):
    n = len(notes)
    return [(pluck(mtof(m), dur, bright=bright, decay=.9, vel=vel * (.8 + .2 * k / max(1, n - 1))), k * step, -spread + 2 * spread * k / max(1, n - 1)) for k, m in enumerate(notes)]


def crackle(dur, density=60, vel=1.0):
    n = L(dur)
    x = np.zeros(n)
    k = int(density * dur)
    for i in RNG.integers(0, n - 400, k):
        g = RNG.uniform(.2, 1)
        x[i:i + 300] += hp(noise(300), 1500) * np.exp(-np.arange(300) / 40) * g
    t = np.arange(n) / SR
    return lp(x, 6000) * (1 - t / dur) * vel


def tinkles(dur, count=10, lo=2000, hi=4200, vel=.4, spread=.25):
    parts = []
    for _ in range(count):
        f = RNG.uniform(lo, hi)
        parts.append((bell(f, .5, .25, RNG.uniform(.3, 1) * vel), RNG.uniform(0, spread), RNG.uniform(-.7, .7)))
    return parts


# ---------------- temel oyun sesleri ----------------
def ui_tap():
    x = lp(marimba(D['D5'] * 2, .12, .6), 3000) + hp(noise(L(.12)), 3000) * expdec(L(.12), .002) * .08
    return mix(.15, (lp(x, 5000), 0, 0))


def coin():
    return reverb(mix(.5, (bell(D['A5'], .45, .22, .5), 0, -.1), (bell(D['D6'], .45, .2, .45), .06, .15)), .18, 'room')


def buy():
    parts = gliss([62, 65, 69, 74, 77, 81], .045, 1.3, .55)
    parts.append((bell(D['D6'], 1.2, .7, .35), .27, 0))
    return reverb(mix(1.6, *parts), .3)


def twang(v):
    f = (D['D2'], D['A2'] / 1.0, D['D2'] * 1.06)[v]
    s = pluck(f * 2, .35, bright=1.6, decay=.18, n_h=30, vel=.9)
    s = peq(s, 2600, -4, 1)
    air = whoosh(.22, 900 + v * 150, 2600, .22, 1.4)
    th = kick(.25, 90, 50, .15)
    return reverb(mix(.45, (s, 0, 0), (air, .015, .1 * (v - 1)), (th, 0, 0)), .1, 'room')


def hit(v):
    n = L(.35)
    t = np.arange(n) / SR
    thud = sine(150 * (1 + v * .06) * (1 + .6 * np.exp(-t / .02)) * np.ones(n), n) * np.exp(-t / .09)
    straw = bp(noise(n), 700 + v * 120, 1.0) * np.exp(-t / .035) * .7
    knock = marimba(D['D3'] * (1, 1.12, .94)[v], .3, .45)
    return reverb(mix(.4, (thud + straw, 0, 0), (knock, 0, 0)), .12, 'room')


def tone_good():
    return reverb(mix(.9, (marimba(D['D5'], .8, .7), 0, 0), (marimba(D['D4'], .6, .3), 0, 0)), .22)


def tone_perfect():
    return reverb(mix(1.9, (bell(D['D5'], 1.8, 1.1, .7), 0, 0), (bell(D['A5'], 1.6, .8, .22), 0, 0), (pluck(D['D5'], 1.6, decay=1.0, vel=.35), 0, 0)), .35)


def miss():
    w = whoosh(.35, 1400, 450, .35, 1.3)
    th = lp(kick(.3, 80, 45, .25), 900)
    dirt = bp(noise(L(.2)), 500, 1) * expdec(L(.2), .04) * .25
    m1 = marimba(D['A3'], .4, .18)
    m2 = marimba(D['F3'], .5, .18)
    return reverb(mix(.9, (w, 0, .2), (th, .16, 0), (dirt, .16, 0), (m1, .2, 0), (m2, .34, 0)), .18)


def level_up():
    parts = gliss([62, 66, 69, 74, 78, 81, 86], .05, 1.5, .5)  # Re majör: aydınlık yükseliş
    sw = np.zeros(L(1.8))
    for m in (50, 57, 62, 66):
        place(sw, pad_note(mtof(m), .8, .25, 1.0, 2200, vel=.35), 0)
    parts.append((sw, 0, 0))
    parts.append((bell(D['D6'], 1.4, .9, .3), .35, 0))
    return reverb(mix(2.2, *parts), .32)


def rank_up():
    parts = [(taiko(.7), 0, 0)]
    for k, m in enumerate((62, 66, 69, 74, 78, 81)):
        parts.append((bell(mtof(m + 12), 1.6, 1.0, .35), .12 + k * .09, -.5 + k * .2))
    sw = np.zeros(L(2.6))
    for m in (38, 50, 57, 62, 66, 69):
        place(sw, pad_note(mtof(m), 1.4, .4, 1.1, 2600, vel=.3), 0)
    parts.append((sw, 0, 0))
    return reverb(mix(3.0, *parts), .38)


def fever():
    sh = whoosh(1.0, 400, 7000, .35, 1.6)
    sh = sh * np.linspace(.3, 1, len(sh))
    parts = [(sh, 0, 0)] + gliss([69, 74, 77, 81, 86, 89], .06, 1.0, .35, 1.2)
    parts += [(bell(D['A5'], 1.2, .8, .3), .4, 0)]
    return reverb(mix(1.8, *parts), .35)


def slowmo():
    n = L(1.8)
    t = np.arange(n) / SR
    drop = sine(90 * np.exp(-t / .5) + 38, n) * np.exp(-t / .7) * .9
    rev = whoosh(.6, 300, 5000, .4)[::-1]
    hb = kick(.6, 70, 42, .3)
    return reverb(mix(2.0, (rev, 0, 0), (drop, .02, 0), (hb, .45, 0), (hb * .7, .7, 0)), .3)


def shatter():
    n = L(.9)
    t = np.arange(n) / SR
    crack = (bp(noise(n), 1800, .8) * np.exp(-t / .05) + lp(noise(n), 500) * np.exp(-t / .12) * .8)
    boom = sine(70 * (1 + np.exp(-t / .04)) * np.ones(n), n) * np.exp(-t / .35)
    splinters = [(marimba(RNG.uniform(700, 1600), .25, RNG.uniform(.15, .35)), RNG.uniform(.01, .25), RNG.uniform(-.8, .8)) for _ in range(12)]
    chord = [(bell(mtof(m), 1.8, 1.0, .25), .05 + k * .04, -.4 + k * .27) for k, m in enumerate((74, 77, 81, 86))]
    return reverb(mix(2.4, (crack, 0, 0), (boom, 0, 0), *splinters, *chord), .3)


def boss():
    parts = [(taiko(.9), 0, 0), (taiko(.8), .38, 0), (taiko(1.0), .76, 0)]
    n = L(2.4)
    drone = np.zeros(n)
    for m in (26, 38, 45):
        place(drone, pad_note(mtof(m), 1.6, .6, .8, 700, vel=.6), 0)
    parts.append((drone, .2, 0))
    return reverb(mix(3.0, *parts), .32)


def boss_win():
    parts = [(taiko(.8), 0, 0)]
    sw = np.zeros(L(2.6))
    for m in (38, 50, 57, 62, 66, 69, 74):
        place(sw, pad_note(mtof(m), 1.4, .15, 1.2, 3000, vel=.3), 0)
    parts.append((sw, 0, 0))
    parts += gliss([74, 78, 81, 86, 90, 93], .07, 1.4, .4, 1.1)
    return reverb(mix(3.0, *parts), .35)


def clang():
    n = L(.7)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for r, a, d in ((1, 1, .35), (2.41, .6, .22), (3.9, .4, .15), (5.2, .25, .1)):
        x += a * np.sin(2 * np.pi * 620 * r * t) * np.exp(-t / d)
    x = lp(x, 4200) * .5
    th = kick(.4, 130, 70, .2)
    return reverb(mix(.9, (x, 0, 0), (th, 0, 0)), .2, 'room')


def game_over():
    parts = [(marimba(mtof(m), 1.0, .45), k * .16, -.2 + k * .15) for k, m in enumerate((69, 65, 62, 57))]
    sw = np.zeros(L(2.2))
    for m in (50, 57, 60, 65):
        place(sw, pad_note(mtof(m), 1.0, .3, 1.0, 1200, vel=.25), 0)
    parts.append((sw, .1, 0))
    return reverb(mix(2.4, *parts), .3)


# ---------------- ok türleri: atış ----------------
def rel_fire():
    w = whoosh(.5, 300, 2400, .5, 1.1)
    return reverb(mix(.7, (w, 0, 0), (crackle(.5, 50, .5), .03, .2)), .15)


def rel_ice():
    return reverb(mix(1.0, (whoosh(.35, 1500, 5000, .25, 2), 0, 0), *tinkles(.6, 6, 2200, 3600, .25, .2)), .3)


def rel_bolt():
    n = L(.28)
    t = np.arange(n) / SR
    f = 180 + 900 * np.exp(-t / .05) + 60 * RNG.standard_normal(n).cumsum() / 400
    z = lp(saw(np.abs(f), n), 3500) * np.exp(-t / .09) * .35
    return reverb(mix(.6, (z, 0, 0), (whoosh(.25, 2000, 4500, .2, 2), 0, 0)), .15)


def rel_gold():
    return reverb(mix(.9, *tinkles(.6, 7, 1800, 3200, .3, .25)), .25)


def rel_rainbow():
    return reverb(mix(1.1, *gliss([69, 72, 74, 77, 81, 84], .035, .9, .35, 1.2)), .3)


def rel_dragon():
    n = L(.7)
    t = np.arange(n) / SR
    g = lp(saw(55 * (1 + .02 * np.sin(2 * np.pi * 7 * t)), n), 700) * np.sin(np.pi * t / .7) * .5
    return reverb(mix(.9, (g, 0, 0), (whoosh(.6, 200, 1800, .45), .05, 0)), .2)


def rel_phoenix():
    n = L(.45)
    t = np.arange(n) / SR
    chirp = sine(1100 + 1300 * (t / .45) ** 2, n) * np.sin(np.pi * t / .45) * .18
    return reverb(mix(.8, (whoosh(.5, 500, 3800, .45), 0, 0), (chirp, .05, .2)), .3)


def rel_void():
    sw = whoosh(.6, 4000, 300, .45)[::-1]
    n = L(.7)
    t = np.arange(n) / SR
    s_ = sine(60 - 20 * t, n) * np.sin(np.pi * t / .7) * .5
    return reverb(mix(.9, (sw, 0, 0), (s_, 0, 0)), .25)


# ---------------- ok türleri: isabet ----------------
def imp_fire():
    n = L(.8)
    t = np.arange(n) / SR
    burst = sweep_filter(noise(n), 1600, 180, 'low') * np.exp(-t / .2)
    return reverb(mix(1.2, (burst, 0, 0), (crackle(.8, 70, .5), .02, .3)), .2)


def imp_ice():
    n = L(.3)
    crunch = bp(noise(n), 3000, 1.2) * expdec(n, .05) * .5
    return reverb(mix(1.0, (crunch, 0, 0), *tinkles(.5, 12, 2400, 4800, .35, .2)), .3)


def imp_bolt():
    n = L(1.2)
    t = np.arange(n) / SR
    crack = bp(noise(n), 2200, 1) * np.exp(-t / .03) * .6
    rumble = lp(noise(n), 160) * np.exp(-t / .35) * 2.2
    return reverb(mix(1.5, (crack, 0, 0), (rumble, .02, 0)), .25)


def imp_gold():
    parts = [(bell(mtof(m), .8, .5, .35), k * .05, -.3 + k * .2) for k, m in enumerate((81, 86, 89, 93))]
    return reverb(mix(1.2, *parts, *tinkles(.4, 6, 2500, 3800, .2, .3)), .25)


def imp_rainbow():
    return reverb(mix(1.6, *[(bell(mtof(m), 1.2, .8, .3), k * .05, -.5 + k * .2) for k, m in enumerate((74, 77, 79, 81, 84, 86))]), .35)


def imp_dragon():
    n = L(1.3)
    t = np.arange(n) / SR
    boom = sine(62 * (1 + .8 * np.exp(-t / .05)) * np.ones(n), n) * np.exp(-t / .45)
    roar = lp(saw(70 * (1 + .03 * np.sin(2 * np.pi * 6 * t)), n), 900) * np.exp(-t / .4) * .35
    burst = sweep_filter(noise(n), 2000, 150, 'low') * np.exp(-t / .25) * .6
    return reverb(mix(1.6, (soft_clip(boom + roar, 1.3), 0, 0), (burst, 0, 0)), .25)


def imp_phoenix():
    n = L(.9)
    t = np.arange(n) / SR
    up = sweep_filter(noise(n), 600, 4000, 'band', 48, 1.2) * np.exp(-t / .3) * .7
    return reverb(mix(1.6, (up, 0, 0), (bell(D['A5'], 1.2, .8, .35), .05, 0), (bell(D['D6'], 1.0, .7, .25), .12, .2)), .35)


def imp_void():
    n = L(1.3)
    t = np.arange(n) / SR
    suck = whoosh(.4, 300, 4000, .5)[::-1]
    drop = sine(48 - 14 * t, n) * np.exp(-t / .5) * .9
    return reverb(mix(1.7, (suck, 0, 0), (drop, .35, 0)), .3)


SFX = {
    'ui_tap': (ui_tap, -27), 'coin': (coin, -24), 'buy': (buy, -21),
    'twang0': (lambda: twang(0), -22), 'twang1': (lambda: twang(1), -22), 'twang2': (lambda: twang(2), -22),
    'hit0': (lambda: hit(0), -20), 'hit1': (lambda: hit(1), -20), 'hit2': (lambda: hit(2), -20),
    'tone_good': (tone_good, -23), 'tone_perfect': (tone_perfect, -20),
    'miss': (miss, -25), 'level': (level_up, -21), 'rank': (rank_up, -19), 'fever': (fever, -21),
    'slowmo': (slowmo, -20), 'shatter': (shatter, -18), 'boss': (boss, -18), 'boss_win': (boss_win, -19),
    'clang': (clang, -21), 'over': (game_over, -23),
    'r_fire': (rel_fire, -23), 'r_ice': (rel_ice, -24), 'r_bolt': (rel_bolt, -24), 'r_gold': (rel_gold, -24),
    'r_rainbow': (rel_rainbow, -24), 'r_dragon': (rel_dragon, -23), 'r_phoenix': (rel_phoenix, -23), 'r_void': (rel_void, -23),
    'i_fire': (imp_fire, -21), 'i_ice': (imp_ice, -22), 'i_bolt': (imp_bolt, -21), 'i_gold': (imp_gold, -22),
    'i_rainbow': (imp_rainbow, -22), 'i_dragon': (imp_dragon, -20), 'i_phoenix': (imp_phoenix, -21), 'i_void': (imp_void, -20),
}


def render(name):
    fn, target = SFX[name]
    seed(sum(map(ord, name)))
    x = to_st(fn())
    x = phone_safe(x, 70, 3300, -2)
    x = trim_tail(x, -58)
    x = fade(x, .001, .03)
    x = norm_lufs(x, target)
    x = limiter(x, -3.0)
    return x
