"""VORTARC ses araç takımı: numpy ile çevrimdışı sentez, efekt ve mastering.

Tüm ses dosyaları bu modülle üretilir (tools/audio/build.py). Gerçek zamanlı tarayıcı sentezi
yerine çevrimdışı render: band sınırlı osilatörler, gerçek konvolüsyon reverb, LUFS normalizasyonu.
"""
import numpy as np
from scipy import signal

SR = 48000
RNG = np.random.default_rng(1337)


def seed(n):
    global RNG
    RNG = np.random.default_rng(n)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def db(x):
    return 10 ** (x / 20)


# ---------- zarflar ----------
def adsr(n, a=.01, d=.1, s=.7, r=.2, hold=None):
    """n örnek uzunluğunda ADSR. hold: notanın basılı kaldığı süre (sn); sonrası release."""
    t = np.arange(n) / SR
    hold = (n / SR - r) if hold is None else hold
    e = np.where(t < a, t / max(a, 1e-6), 0.0)
    dec = (t >= a) & (t < a + d)
    e = np.where(dec, 1 - (1 - s) * (t - a) / max(d, 1e-6), e)
    e = np.where((t >= a + d) & (t < hold), s, e)
    lvl_at_hold = s if hold >= a + d else (hold / max(a, 1e-6) if hold < a else 1 - (1 - s) * (hold - a) / max(d, 1e-6))
    rel = t >= hold
    e = np.where(rel, lvl_at_hold * np.exp(-(t - hold) * 5.0 / max(r, 1e-6)), e)
    return e


def expdec(n, tau, a=.003):
    t = np.arange(n) / SR
    att = np.clip(t / max(a, 1e-6), 0, 1)
    return att * np.exp(-t / tau)


# ---------- osilatörler ----------
def phase_of(freq, n):
    """freq: sabit ya da örnek başına dizi (Hz). 0..1 faz döndürür."""
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    return np.cumsum(f / SR) % 1.0, f / SR


def _blep(ph, dt):
    out = np.zeros_like(ph)
    m = ph < dt
    x = ph[m] / dt[m]
    out[m] = x + x - x * x - 1
    m2 = ph > 1 - dt
    x = (ph[m2] - 1) / dt[m2]
    out[m2] = x * x + x + x + 1
    return out


def saw(freq, n, ph0=0.0):
    ph, dt = phase_of(freq, n)
    ph = (ph + ph0) % 1.0
    return 2 * ph - 1 - _blep(ph, dt)


def sine(freq, n, ph0=0.0):
    ph, _ = phase_of(freq, n)
    return np.sin(2 * np.pi * (ph + ph0))


def tri(freq, n):
    s = sine(freq, n)
    return s - sine(np.asarray(freq) * 3, n) / 9 + sine(np.asarray(freq) * 5, n) / 25


def noise(n):
    return RNG.standard_normal(n)


# ---------- filtreler ----------
def lp(x, f, order=2):
    sos = signal.butter(order, min(f, SR * .45), 'low', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=-1)


def hp(x, f, order=2):
    sos = signal.butter(order, f, 'high', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=-1)


def bp(x, f, q=1.0, order=2):
    bw = f / q
    lo, hi = max(20, f - bw / 2), min(SR * .45, f + bw / 2)
    sos = signal.butter(order, [lo, hi], 'band', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=-1)


def peq(x, f, gain_db, q=1.0):
    """Tepe (bell) EQ — RBJ biquad."""
    A = 10 ** (gain_db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]
    a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=-1)


def shelf_hi(x, f, gain_db):
    A = 10 ** (gain_db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / 2 * np.sqrt(2)
    c = np.cos(w)
    b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
    a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=-1)


def sweep_filter(x, f0, f1, kind='low', blocks=64, q=.7):
    """Zamanla değişen filtre: blok blok (çakışmalı) işler. kind: low|band."""
    n = len(x)
    out = np.zeros(n)
    edges = np.linspace(0, n, blocks + 1).astype(int)
    zi = None
    for i in range(blocks):
        a, b = edges[i], edges[i + 1]
        f = f0 * (f1 / f0) ** ((i + .5) / blocks)
        if kind == 'low':
            sos = signal.butter(2, min(f, SR * .45), 'low', fs=SR, output='sos')
        else:
            bw = f / max(q, .1)
            sos = signal.butter(1, [max(20, f - bw / 2), min(SR * .45, f + bw / 2)], 'band', fs=SR, output='sos')
        if zi is None or zi.shape[0] != sos.shape[0]:
            zi = np.zeros((sos.shape[0], 2))
        out[a:b], zi = signal.sosfilt(sos, x[a:b], zi=zi)
    return out


# ---------- stereo ----------
def pan(x, p=0.0):
    """Eşit güç pan. p: -1 sol, +1 sağ. mono -> (2,n)."""
    a = (p + 1) * np.pi / 4
    return np.vstack([x * np.cos(a), x * np.sin(a)])


def to_st(x):
    return x if x.ndim == 2 else pan(x, 0)


def place(buf, x, at, fade_out=960):
    """x'i buf içine örnek konumuna ekler (buf taşmazsa kırpar)."""
    i = int(at)
    if i >= buf.shape[-1]:
        return
    x = to_st(x) if buf.ndim == 2 else x
    if i < 0:
        x = x[..., -i:]
        i = 0
    if fade_out and x.shape[-1] > 4 * fade_out:
        x = x.copy()
        x[..., -fade_out:] *= np.linspace(1, 0, fade_out) ** 2  # kesik nota sonu tıkırtı yapmasın
    m = min(x.shape[-1], buf.shape[-1] - i)
    if buf.ndim == 2:
        buf[:, i:i + m] += x[:, :m]
    else:
        buf[i:i + m] += x[:m]


# ---------- reverb / gecikme ----------
def make_ir(dur=2.4, decay=1.6, damp=4200, pre=.012, er=True, width=1.0, seed_=7):
    r = np.random.default_rng(seed_)
    n = int(dur * SR)
    t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for c in range(2):
        nz = r.standard_normal(n)
        # yüksek frekanslar daha hızlı söner: iki bant karışımı
        bright = hp(nz, 2500) * np.exp(-t * 6.9 / (decay * .45))
        dark = lp(nz, damp) * np.exp(-t * 6.9 / decay)
        ir[c] = bright * .35 + dark
    if er:
        for k in range(10):
            d = pre + r.uniform(.004, .06)
            g = r.uniform(.2, .55) * (1 - k / 12)
            for c in range(2):
                i = int((d + r.uniform(0, .004)) * SR)
                ir[c, i] += g * r.choice([-1, 1])
    p = int(pre * SR)
    ir[:, :p] = 0
    mid = (ir[0] + ir[1]) / 2
    side = (ir[0] - ir[1]) / 2 * width
    ir = np.vstack([mid + side, mid - side])
    return ir / np.sqrt((ir ** 2).sum() / 2)


IR_HALL = None
IR_ROOM = None


def irs():
    global IR_HALL, IR_ROOM
    if IR_HALL is None:
        IR_HALL = make_ir(3.2, 2.6, 3800, .02)
        IR_ROOM = make_ir(1.0, .55, 6000, .006, seed_=11)
    return IR_HALL, IR_ROOM


def reverb(x, mix=.25, kind='hall', hpf=200):
    """Islak sinyal yalnızca; çıktı uzunluğu = giriş + IR (kuyruk)."""
    ih, ir_ = irs()
    ir = ih if kind == 'hall' else ir_
    x = to_st(x)
    src = hp(x, hpf)
    wet = np.vstack([signal.fftconvolve(src[c], ir[c]) for c in range(2)])
    dry = np.zeros_like(wet)
    dry[:, :x.shape[1]] = x
    return dry + wet * mix


def delay(x, time, fb=.35, mix=.25, taps=6, damp=3500, pingpong=True):
    x = to_st(x)
    d = int(time * SR)
    n = x.shape[1] + d * taps
    out = np.zeros((2, n))
    out[:, :x.shape[1]] += x
    cur = x
    for k in range(1, taps + 1):
        cur = lp(cur, damp) * fb
        if pingpong:
            cur = cur[::-1]
        place(out, cur * (mix / fb if k == 1 else mix / fb), d * k)
    return out


# ---------- dinamik / mastering ----------
def soft_clip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def limiter(x, ceiling_db=-1.0, release=.08, look=.004):
    """Basit ileri bakışlı tepe sınırlayıcı (stereo bağlı)."""
    x = to_st(x).copy()
    c = db(ceiling_db)
    peak = np.max(np.abs(x), axis=0)
    la = int(look * SR)
    # ileri bakış: kayan maksimum
    from scipy.ndimage import maximum_filter1d
    pk = maximum_filter1d(peak, size=2 * la + 1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    # yumuşak release: tek kutuplu filtre (yalnızca yukarı yönde yavaş)
    def smooth(v, tc):
        a = np.exp(-1 / (tc * SR))
        y, _ = signal.lfilter([1 - a], [1, -a], v, zi=[a * v[0]])
        return y
    # atak anında (ileri bakış penceresi içinde) iner, release ile yavaşça geri gelir
    gs = np.minimum(smooth(g, release), g)
    gs = np.minimum(smooth(gs, .0015), g)
    return x * gs


def lufs(x):
    import pyloudnorm as pyln
    m = pyln.Meter(SR)
    y = to_st(x).T
    if y.shape[0] < SR * .5:
        y = np.vstack([y, np.zeros((int(SR * .5) - y.shape[0], 2))])
    return m.integrated_loudness(y)


def norm_lufs(x, target):
    L = lufs(x)
    return x * db(target - L)


def peak_db(x):
    return 20 * np.log10(np.max(np.abs(x)) + 1e-12)


def fade(x, fin=.002, fout=.02):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    n = x.shape[-1]
    if a:
        x[..., :a] *= np.linspace(0, 1, a)
    if b and b < n:
        x[..., -b:] *= np.linspace(1, 0, b) ** 2
    return x


def trim_tail(x, thresh_db=-60):
    """Sondaki sessizliği kes."""
    env = np.max(np.abs(to_st(x)), axis=0)
    idx = np.where(env > db(thresh_db))[0]
    end = (idx[-1] + int(.02 * SR)) if len(idx) else len(env)
    return x[..., :min(end, x.shape[-1])]


def phone_safe(x, low=110, harsh=3200, harsh_db=-2.5):
    """Telefon hoparlörü için: subsonik kes, sert 3 kHz bölgesini yumuşat."""
    return peq(hp(x, low), harsh, harsh_db, .9)


# ---------- enstrümanlar ----------
def pluck(f, dur, bright=1.0, decay=1.4, n_h=24, inharm=0.0004, vel=1.0):
    """Arp/koto benzeri modal tel: yüksek harmonikler daha hızlı söner."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, n_h + 1):
        fk = f * k * np.sqrt(1 + inharm * k * k)
        if fk > SR * .42:
            break
        amp = (1 / k ** (1.35 - .35 * bright)) * (np.sin(np.pi * k * .18) if k > 1 else 1)
        tau = decay / (1 + .55 * (k - 1) ** 1.25 / bright)
        out += amp * np.sin(2 * np.pi * fk * t + RNG.uniform(0, .3)) * np.exp(-t / tau)
    att = np.clip(t / .0025, 0, 1)
    return out * att * vel / 2.2


def bell(f, dur, decay=2.0, vel=1.0, partials=((1, 1, 1), (2.0, .45, .6), (2.76, .5, .45), (4.07, .25, .3), (5.4, .18, .22), (6.8, .08, .16))):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for ratio, amp, dk in partials:
        fk = f * ratio
        if fk > SR * .42:
            continue
        out += amp * np.sin(2 * np.pi * fk * t + RNG.uniform(0, 1)) * np.exp(-t / (decay * dk))
    att = np.clip(t / .002, 0, 1)
    return out * att * vel / 2.0


def marimba(f, dur, vel=1.0):
    return bell(f, dur, .55, vel, ((1, 1, 1), (3.93, .3, .35), (9.2, .08, .12)))


def pad_note(f, dur, attack=.9, release=1.6, cutoff=1500, detune=7, vel=1.0, voices=3):
    n = int((dur + release) * SR)
    out = np.zeros(n)
    for v in range(voices):
        cents = (v - (voices - 1) / 2) * detune
        fv = f * 2 ** (cents / 1200)
        # yavaş vibrato/drift
        tt = np.arange(n) / SR
        drift = 1 + .0015 * np.sin(2 * np.pi * (.13 + .05 * v) * tt + v)
        out += saw(fv * drift, n, RNG.uniform())
    out = lp(out / voices, cutoff, 2)
    out = lp(out, cutoff * 1.6, 1)
    env = adsr(n, attack, .6, .8, release, hold=dur)
    return out * env * vel * .5


def sub(f, dur, vel=1.0, a=.04, r=.5):
    n = int((dur + r) * SR)
    x = sine(f, n) + .32 * sine(f * 2, n) + .12 * sine(f * 3, n)
    return x * adsr(n, a, .3, .85, r, hold=dur) * vel * .55


def flute(f, dur, vel=1.0, vib=5.2):
    n = int((dur + .35) * SR)
    t = np.arange(n) / SR
    vdepth = .0045 * np.clip((t - .25) / .4, 0, 1)
    fv = f * (1 + vdepth * np.sin(2 * np.pi * vib * t))
    x = sine(fv, n) + .22 * sine(fv * 2, n) + .07 * sine(fv * 3, n)
    br = bp(noise(n), f * 2, 1.5) * .05
    env = adsr(n, .07, .2, .85, .3, hold=dur)
    return (x + br) * env * vel * .35


def kick(vel=1.0, f0=118, f1=46, dur=.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .035)
    x = sine(f, n) * np.exp(-t / .16)
    x += .15 * np.tanh(3 * x)
    click = hp(noise(n), 2000) * np.exp(-t / .003) * .12
    return lp(x + click, 4000) * vel


def frame_drum(vel=1.0, f=96):
    n = int(.6 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + .25 * np.exp(-t / .03))
    body = sine(fr, n) * np.exp(-t / .22)
    skin = bp(noise(n), 260, 1.2) * np.exp(-t / .06) * .5
    slap = bp(noise(n), 1600, 1.5) * np.exp(-t / .012) * .2
    return (body + skin + slap) * vel * .8


def taiko(vel=1.0):
    n = int(1.8 * SR)
    t = np.arange(n) / SR
    fr = 58 * (1 + .35 * np.exp(-t / .05))
    body = sine(fr, n) * np.exp(-t / .5) + .35 * sine(fr * 1.52, n) * np.exp(-t / .25)
    skin = lp(noise(n), 500) * np.exp(-t / .09) * .6
    return soft_clip((body + skin) * vel, 1.4) * .9


def shaker(vel=1.0):
    n = int(.09 * SR)
    t = np.arange(n) / SR
    env = np.clip(t / .006, 0, 1) * np.exp(-t / .025)
    return bp(noise(n), 7500, 1.2) * env * vel * .35


def snap(vel=1.0):
    n = int(.25 * SR)
    t = np.arange(n) / SR
    env = np.zeros(n)
    for k, d in enumerate((0, .009, .018)):
        env += np.where(t >= d, np.exp(-(t - d) / (.006 if k < 2 else .05)), 0)
    return bp(noise(n), 1700, 1.1) * env * vel * .4


def whoosh(dur=.5, f0=500, f1=3000, vel=1.0, q=1.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return sweep_filter(noise(n), f0, f1, 'band', 48, q) * env * vel
