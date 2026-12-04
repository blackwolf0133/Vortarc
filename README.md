# VORTARC — Girdap Okçusu

Zamanlama tabanlı, tek dokunuşla oynanan bir okçuluk oyunu. Hedef ray üzerinde aşağı yukarı kayar; oyuncu okunu tam doğru anda bırakır. Tam merkez ("tam on iki") vuruşta kamera ağır çekime geçer ve hedef paramparça olur.

| | |
|---|---|
| Platformlar | Web (tarayıcı, PWA), Android (Capacitor 9, hedef API 37) |
| Gelir modeli | Ödüllü + ara reklam (AdMob, CrazyGames, Poki), uygulama içi satın alma (Google Play Billing 9) |
| Diller | Türkçe, İngilizce |
| Bağımlılık | Oyun motoru saf JavaScript + Canvas 2D; çalışma anında harici kütüphane yok |

## Özellikler

- 7 okçu karakteri, 7 hedef tahtası (biri oyuncunun kendi fotoğrafı), 9 ok, 4 tema; ücretsiz, altın, elmas ve PREMIUM katmanları
- Tam on ikide parçalanan hedef, ağır çekim kamera, kombo çarpanı, Girdap Modu (2 kat puan)
- 5 farklı hedef hareketi, her 5 isabette seviye atlama
- Günlük ödül serisi, her gün yenilenen 3 görev
- En iyi skora göre 8 ünvan (Acemi, Çırak, Nişancı, Keskin Göz, Şahin Göz, Okçu Ustası, Girdap Lordu, Efsane), her biri elmas ödüllü
- Mağaza: altınla ok/tema, elmas paketleri, Reklamsız, Efsane Paket, ödüllü deneme
- Ayarlar: ses efekti, müzik, titreşim, ağır çekim, ekran sarsıntısı, dil, bildirimler, anonim kullanım verisi, reklam gizlilik seçenekleri, ilerleme aktarma, ilerlemeyi sıfırlama
- 5 seviyede bir **boss**: Kalkan Muhafızı, Hayalet Hedef, Fırtına (rüzgâr sapması); seviye 16'dan sonra zorluk artmaya devam eder
- 20 başarım (elmas/altın ödüllü), ilk oyunda yardımlı ilk atışlar
- Yerel bildirim hatırlatmaları (izinli), uygulama içi değerlendirme, ilerleme aktarma kodu, başlangıç paketi teklifi
- Firebase Analytics + Remote Config (isteğe bağlı, Ayarlar'dan kapatılabilir); kayıt Capacitor Preferences'a yedeklenir
- Özgün uyarlanabilir müzik ve 37 efekt (tools/audio ile yeniden üretilebilir, ayrıntı: docs/AUDIO.md)
- 6 dil: Türkçe, English, Español, Português, Deutsch, Русский
- Duraklatma (Android geri tuşu dahil), çevrimdışı çalışma (PWA önbelleği), sesler tamamen kod ile üretilir (ses dosyası yok)

## Klasör yapısı

```
www/                 Oyunun kendisi (web ve Android aynı dosyaları kullanır)
  index.html         Ekranlar ve stiller
  js/config.js       Reklam kimlikleri, ürün kimlikleri, sürüm  ← yayından önce düzenle
  js/i18n.js         Türkçe / İngilizce metinler
  js/platform.js     AdMob, Google Play Billing, CrazyGames, Poki, titreşim, geri tuşu
  js/skins.js        Okçu karakterleri ve hedef tahtaları (katalog + çizim)
  js/game.js         Oyun motoru, çizim, arayüz
  privacy.html       Gizlilik politikası + KVKK aydınlatma metni
android/             Capacitor Android projesi (Android Studio ile açılır)
resources/           Uygulama ikonu ve açılış ekranı kaynakları
store/               Play Store grafikleri ve ekran görüntüleri (TR + EN)
tools/               Görsel üretici ve uçtan uca duman testi
docs/                Yayın kontrol listesi, para kazanma ve mağaza metinleri
.github/workflows/   Otomatik test, GitHub Pages yayını, Android derlemesi
```

## Hızlı başlangıç

```bash
npm ci                      # Node 24+ gerekir
npm run serve               # http://localhost:8080 — tarayıcıda oyna
# demo reklam/satın alma akışlarını denemek için: http://localhost:8080/?demo=1
```

Test:

```bash
pip install playwright && python -m playwright install chromium
npm test                    # 20 adımlık uçtan uca test
```

Android:

```bash
npm run sync                # www → android kopyala
npm run open:android        # Android Studio'da aç, cihazda çalıştır
npm run build:android:debug # APK: android/app/build/outputs/apk/debug/
```

Görselleri yeniden üretmek için: `npm run assets`.

## Yayına çıkış

Adım adım liste: [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md). Reklam ve satın alma kurulumu: [docs/MONETIZATION.md](docs/MONETIZATION.md). Mağaza metinleri: [docs/STORE_LISTING.md](docs/STORE_LISTING.md).

## Otomasyon

- `main` dalına her gönderimde oyun Chromium'da test edilir, geçerse GitHub Pages'e yayımlanır ve portal paketi (`vortarc-web.zip`) eklenir.
- Uygulama dosyaları her değiştiğinde ve `v1.0.0` gibi bir etiket gönderildiğinde Android hata ayıklama APK'sı derlenir (Actions → Android → Artifacts). İmza sırları tanımlıysa Google Play'e yüklenecek AAB de üretilir.

## Lisans

Tüm hakları saklıdır. Yazı tipleri (Lilita One, Nunito) SIL Open Font License 1.1 ile dağıtılır; bkz. `www/fonts/`.
