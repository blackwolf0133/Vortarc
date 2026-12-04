"""VORTARC müziği: "Vortex Pulse" — Re dorian/minör, 90 BPM, 32 ölçü (85.33 sn) kusursuz döngü.

İki senkron katman (stem) üretir:
  base  — pad + arp ostinatosu (hipnotik öğe) + sub bas  → menüde tek başına çalar
  drive — davullar + flüt melodisi + geçiş swell'leri     → oyunda base'in üstüne biner
Akor yürüyüşü: A = Dm9 | B♭maj7 | Fmaj7 | C6/9 ;  B = Gm9 | B♭maj7 | Dm9 | A7sus4→A7
Sıra: A A B A | A B A B  (son ölçüdeki A7, döngü başındaki Dm9'a çözülür)
"""
import numpy as np
from dsp import *

BPM = 90
BEAT = 60 / BPM
BAR = BEAT * 4
BARS = 32
LOOP = BAR * BARS                # 85.333 sn
N = int(round(LOOP * SR))        # 4 096 000 örnek
TAIL = int(7 * SR)

CH = {
    'Dm9':  dict(bass=38, pad=[57, 60, 64, 65], arp=[62, 65, 69, 72, 76, 77]),
    'Bb':   dict(bass=34, pad=[58, 62, 65, 69], arp=[62, 65, 69, 70, 74, 77]),
    'F':    dict(bass=41, pad=[57, 60, 64, 67], arp=[60, 64, 65, 69, 72, 76]),
    'C':    dict(bass=36, pad=[55, 60, 62, 64], arp=[60, 62, 64, 67, 69, 74]),
    'Gm9':  dict(bass=43, pad=[58, 62, 65, 69], arp=[62, 65, 67, 69, 70, 74]),
    'Asus': dict(bass=33, pad=[55, 57, 62, 64], arp=[62, 64, 67, 69, 74, 76]),
    'A7':   dict(bass=33, pad=[55, 57, 61, 64], arp=[61, 64, 67, 69, 73, 76]),
}
PA = ['Dm9', 'Bb', 'F', 'C']
PB = ['Gm9', 'Bb', 'Dm9', 'Asus']
ORDER = ['A', 'A', 'B', 'A', 'A', 'B', 'A', 'B']

MEL = {
    'A': [(0, 1, 69), (1, 1, 72), (2, 2, 74), (4, 3, 77), (7, 1, 74), (8, 2, 72), (10, 1, 69), (11, 1, 67), (12, 2.5, 67), (14.5, 1.5, 69)],
    'B': [(0, 1, 74), (1, 1, 77), (2, 2, 79), (4, 2, 77), (6, 2, 74), (8, 1, 69), (9, 1, 72), (10, 2, 74), (12, 2, 74), (14, 2, 73)],
}

ARP_PAT = [0, 2, 4, 3, 5, 3, 4, 2]
ARP_PAT2 = [1, 3, 5, 4, 2, 4, 3, 1]
ARP_VEL = [1, .55, .78, .55, .9, .55, .75, .6]


def bars():
    out = []
    for p, name in enumerate(ORDER):
        for i, c in enumerate(PA if name == 'A' else PB):
            out.append((p, name, i, c))
    return out


def s(beat):
    return int(round(beat * BEAT * SR))


def wrap(x):
    """Döngünün sonundan taşan kuyruğu başa ekleyip tam N örnek döndürür."""
    x = to_st(x)
    y = x[:, :N].copy()
    extra = x[:, N:]
    k = 0
    while extra.shape[1]:
        m = min(N, extra.shape[1])
        y[:, :m] += extra[:, :m]
        extra = extra[:, m:]
        k += 1
    return y


def render_base():
    seed(101)
    L = N + TAIL
    pad_bus = np.zeros((2, L))
    arp_bus = np.zeros((2, L))
    bass_bus = np.zeros((2, L))
    for bi, (p, name, i, c) in enumerate(bars()):
        t0 = bi * 4
        chords = [(c, 0, 4)]
        if c == 'Asus':
            chords = [('Asus', 0, 2), ('A7', 2, 2)]
        for cname, off, ln in chords:
            ch = CH[cname]
            dur = ln * BEAT
            for j, m in enumerate(ch['pad']):
                cutoff = 1300 if p != 4 else 900
                x = pad_note(mtof(m), dur, attack=.7 if off == 0 else .25, release=1.5, cutoff=cutoff, vel=.55)
                place(pad_bus, pan(x, (-.55, -.18, .18, .55)[j]), s(t0 + off))
            place(bass_bus, pan(sub(mtof(ch['bass']), dur - .05, .9, a=.05, r=.35), 0), s(t0 + off))
        # arp: 8'lik notalar; kırılma bölümünde (5. cümle) bir oktav yukarı ve yumuşak
        for k in range(8):
            cname = 'A7' if (c == 'Asus' and k >= 4) else c
            tones = CH[cname]['arp']
            pat = ARP_PAT if (bi % 2 == 0) else ARP_PAT2
            m = tones[pat[k]] + (12 if p == 4 else 0)
            v = ARP_VEL[k] * (.55 if p == 4 else 1) * (.75 if p == 0 and i < 2 else 1)
            hum = RNG.normal(0, .004)
            x = pluck(mtof(m), 2.2, bright=.9 if p != 4 else .7, decay=1.3, vel=v * .5)
            place(arp_bus, pan(x, .35 * np.sin(k * np.pi / 4)), s(t0 + k * .5) + int(hum * SR))
    arp_bus = delay(arp_bus, BEAT * .75, fb=.38, mix=.22, damp=3000)[:, :L]
    pad_bus = hp(pad_bus, 120)
    mix = pad_bus * .85 + arp_bus * 1.0 + bass_bus * .9
    out = reverb(mix, mix=.32, kind='hall', hpf=250)[:, :L]
    return wrap(out)


def render_drive():
    seed(202)
    L = N + TAIL
    dr = np.zeros((2, L))
    mel = np.zeros((2, L))
    fx = np.zeros((2, L))
    for bi, (p, name, i, c) in enumerate(bars()):
        t0 = bi * 4
        full = p in (1, 2, 3, 5, 6, 7)
        # kick
        if p != 4:
            kb = [0] if p == 0 else [0, 2]
            if full and i == 3:
                kb = [0, 2, 3.5]
            for b in kb:
                place(dr, pan(kick(.85 if b == 0 else .7), 0), s(t0 + b))
        # snap 2 & 4
        if full:
            for b in (1, 3):
                place(dr, pan(snap(.55), .1), s(t0 + b) + int(RNG.normal(0, .003) * SR))
        # shaker 16'lıklar
        for k in range(16):
            acc = (1, .35, .65, .35)[k % 4]
            v = acc * (.5 if p in (0, 4) else .8)
            place(dr, pan(shaker(v), .4), s(t0 + k * .25) + int(RNG.normal(0, .004) * SR))
        # frame drum dolguları
        if p in (2, 4, 5, 7):
            for b in ((1.5, 2.75) if i % 2 else (2.5,)):
                place(dr, pan(frame_drum(.5, 92 if b < 2 else 110), -.35), s(t0 + b))
        if p in (3, 6, 7) and i == 3:
            for k, b in enumerate((2, 2.5, 3, 3.25, 3.5, 3.75)):
                place(dr, pan(frame_drum(.35 + k * .08, 120 - k * 5), -.25 + k * .1), s(t0 + b))
        # taiko cümle başlarında
        if i == 0 and p in (2, 3, 5, 6):
            place(dr, pan(taiko(.9), 0), s(t0))
        # ters swell (geçişler): 3., 6. cümle öncesi ve döngü sonu
        if (p, i) in ((1, 3), (4, 3), (7, 3)):
            w = whoosh(BAR, 300, 6000, .25, 1.5)
            w = w * np.linspace(0, 1, len(w)) ** 2
            place(fx, pan(w, 0), s(t0))
        # melodi
        if i == 0 and p in (2, 3, 5, 6):
            up = 12 if p == 6 else 0
            for (b, d, m) in MEL[name]:
                place(mel, pan(flute(mtof(m + up), d * BEAT * .95, .55 if p != 6 else .45), -.15), s(t0 + b))
    mel = delay(mel, BEAT * 1.5, fb=.3, mix=.18, damp=2500)[:, :L]
    drums = hp(dr, 35)
    drums = reverb(drums, .14, 'room', 300)[:, :L]  # oda ambiyansı
    out = drums + reverb(mel, .38, 'hall', 300)[:, :L] + reverb(fx, .5, 'hall', 300)[:, :L]
    return wrap(out)


def render():
    base = render_base()
    drive = render_drive()
    # denge: drive base'den biraz geride (müzik kendini dayatmasın)
    base = norm_lufs(base, -19)
    drive = norm_lufs(drive, -22.5)
    both = base + drive
    g = db(-16 - lufs(both))
    base, drive = base * g, drive * g
    # yumuşak tepe kontrolü: katmanlar tek başına ve birlikte -1 dBFS altında
    pk = max(peak_db(base), peak_db(drive), peak_db(base + drive))
    if pk > -1.2:
        r = db(-1.2 - pk)
        base, drive = base * r, drive * r
    return base, drive
