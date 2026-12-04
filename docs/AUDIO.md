# VORTARC ses tasarımı

## Eski seste neler yanlıştı (1.2.0 ve öncesi)

| Sorun | Neden rahatsız ediyordu |
|---|---|
| Arka planda rezonanslı filtreli testere dalga "drone"u | Melodisi ve ritmi olmayan sürekli vızıltı; birkaç dakikada yorar |
| Kare/testere dalga "bip"leri (altın, ıskalama) | 8-bit tarzı sert harmonikler; oyunun görsel kalitesiyle çelişiyordu |
| Hiç perde/varyasyon yok | Aynı atış/isabet sesi yüzlerce kez birebir aynı → tekrar yorgunluğu |
| Ana çıkışta kompresör/limiter yok | Parçalanma gibi anlarda üst üste binen sesler kırpılıp cızırdıyordu |
| Ödül sesi (arpej) 11 farklı yerde | Satın alma, görev, günlük hediye, seviye… hepsi aynı ses |
| Müzik ile efektler farklı tonlarda | Kombo notaları arka planla çatışıyordu |

## Yeni yaklaşım

- **Çevrimdışı üretim**: Tüm sesler `tools/audio` içindeki Python kodu ile (numpy/scipy) üretilir: band sınırlı osilatörler,
  modal tel/çan sentezi, gerçek konvolüsyon reverb, LUFS normalizasyonu ve limiter. Oyun sadece hazır dosyaları çalar.
- **Tek tonalite**: Müzik Re minör/dorian; tüm efekt tonları Re minör pentatonik (D F G A C) içinde.
  Kombo arttıkça isabet tonu bu dizide yükselir (0, 3, 5, 7, 10, 12, 15, 17 yarım ses).
- **Uyarlanabilir müzik**: Senkron iki katman. `base` (pad, arp ostinatosu, sub bas) menüde tek başına;
  oyunda `drive` (davul, flüt melodisi) yumuşakça girer. Ateş modunda filtre açılır, ağır çekimde kapanır,
  büyük anlarda müzik kısa süre kısılır (ducking).
- **Tekrar yorgunluğuna karşı**: atış ve isabet 3 varyasyon + çalışta ±%3–5 perde ve ±%8 seviye farkı;
  aynı ses 35 ms içinde tekrar tetiklenmez; en fazla 24 eş zamanlı ses.
- **Mobil miksaj**: ortalama ≈ -17 LUFS (mobil hedefi -16…-18), efekt tepeleri ≤ -3 dBFS,
  100 Hz altı efektlerde kesik, sert 3.3 kHz bölgesi -2 dB. Ana çıkışta kompresör + limiter.
- **Biçim**: Opus (.ogg) öncelikli, desteklemeyen tarayıcılar (Safari) için AAC (.m4a). Döngü örnek hassasiyetinde
  (`AudioBufferSourceNode.loopEnd = 85.333 sn`), boşluksuz.

## Müzik: "Vortex Pulse"

- 90 BPM, 32 ölçü = 85,33 sn döngü
- A cümlesi: Dm9 – B♭maj7 – Fmaj7 – C6/9 · B cümlesi: Gm9 – B♭maj7 – Dm9 – A7sus4→A7
- Sıra: A A B A | A B A B — son ölçüdeki A7 döngü başındaki Dm9'a çözülür, geçiş hissedilmez
- 5. cümle "nefes" bölümü: kick yok, arp bir oktav yukarıda ve yumuşak

## Yeniden üretmek

```bash
pip install numpy scipy pyloudnorm   # ffmpeg (libopus, aac, libmp3lame) gerekli
python3 tools/audio/build.py                      # www/audio/* ve www/js/audio-data.js
python3 tools/audio/build.py --preview /tmp/dinle # + dinleme MP3'leri
```

Bir sesi değiştirmek için `tools/audio/sfx.py` içindeki ilgili fonksiyonu, müziği değiştirmek için `tools/audio/music.py`
dosyasındaki akor/melodi tablolarını düzenleyip komutu tekrar çalıştır.
