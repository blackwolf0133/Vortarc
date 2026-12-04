"""Tüm sesleri üretir: python3 tools/audio/build.py [--preview KLASÖR]

Çıktı: www/audio/*.ogg (Opus) ve *.m4a (AAC, Safari yedeği) + www/js/audio-data.js
--preview: dinleme için tam mix MP3'leri (depoya girmez).
Gereken: numpy, scipy, pyloudnorm, ffmpeg (libopus, aac, libmp3lame).
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(__file__))
import music  # noqa: E402
import sfx  # noqa: E402
from dsp import SR, lufs, peak_db  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'www', 'audio')


def wav(path, x):
    x = np.clip(np.asarray(x), -1, 1)
    wavfile.write(path, SR, (x.T * 32767).astype(np.int16))


def enc(src, dst, kind):
    if kind == 'ogg':
        args = ['-c:a', 'libopus', '-b:a', '96k' if 'music' in dst else '56k', '-vbr', 'on', '-application', 'audio']
    elif kind == 'm4a':
        args = ['-c:a', 'aac', '-b:a', '128k' if 'music' in dst else '80k', '-movflags', '+faststart']
    else:
        args = ['-c:a', 'libmp3lame', '-q:a', '2']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', *args, dst], check=True)


def main():
    preview = None
    if '--preview' in sys.argv:
        preview = sys.argv[sys.argv.index('--preview') + 1]
        os.makedirs(preview, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp()
    meta = {'loop': round(music.N / SR, 6), 'bpm': music.BPM, 'music': ['music_base', 'music_drive'], 'sfx': {}}

    print('müzik render ediliyor…')
    base, drive = music.render()
    print(f'  base  {lufs(base):.1f} LUFS, tepe {peak_db(base):.1f} dBFS')
    print(f'  drive {lufs(drive):.1f} LUFS, tepe {peak_db(drive):.1f} dBFS')
    for name, x in (('music_base', base), ('music_drive', drive)):
        w = os.path.join(tmp, name + '.wav')
        wav(w, x)
        for k in ('ogg', 'm4a'):
            enc(w, os.path.join(OUT, f'{name}.{k}'), k)
    if preview:
        w = os.path.join(tmp, 'mix.wav')
        two = np.concatenate([base + drive, base + drive], axis=1)  # iki tur: döngü geçişi duyulsun
        wav(w, two)
        enc(w, os.path.join(preview, 'VORTARC muzik - oyun.mp3'), 'mp3')
        wav(w, base)
        enc(w, os.path.join(preview, 'VORTARC muzik - menu.mp3'), 'mp3')

    print('efektler render ediliyor…')
    reel = []
    for name in sfx.SFX:
        x = sfx.render(name)
        meta['sfx'][name] = round(x.shape[1] / SR, 3)
        w = os.path.join(tmp, name + '.wav')
        wav(w, x)
        for k in ('ogg', 'm4a'):
            enc(w, os.path.join(OUT, f'{name}.{k}'), k)
        reel.append(x)
    if preview:
        gap = np.zeros((2, int(.35 * SR)))
        seq = np.concatenate(sum(([x, gap] for x in reel), []), axis=1)
        w = os.path.join(tmp, 'reel.wav')
        wav(w, seq)
        enc(w, os.path.join(preview, 'VORTARC efektler.mp3'), 'mp3')

    js = ('/* tools/audio/build.py tarafından üretildi — elle düzenleme. */\n'
          'window.AUDIO_DATA = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
    open(os.path.join(ROOT, 'www', 'js', 'audio-data.js'), 'w').write(js)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'bitti: {len(os.listdir(OUT))} dosya, {total / 1e6:.2f} MB')


if __name__ == '__main__':
    main()
