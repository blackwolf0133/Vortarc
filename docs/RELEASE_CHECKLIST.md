# Yayın kontrol listesi

Kod tarafı hazır. Aşağıdakiler senin hesaplarınla yapılması gereken adımlar. Sırayla ilerle; ⏱ işaretli adımlar bekleme süresi içerir, erken başlat.

## 0. Bilinmesi gereken kurallar (Aralık 2026 itibarıyla)

| Kural | Durum |
|---|---|
| Google Play'e gönderilen yeni uygulamalar API 36 veya üstünü hedeflemeli (31 Ağustos 2026'dan beri) | ✅ Proje API 37 hedefliyor (Capacitor 9) |
| Yeni uygulamalar Play Billing Library 8 veya üstünü kullanmalı (31 Ağustos 2026'dan beri) | ✅ Billing 9.0.0 (cordova-plugin-purchase 13.20) |
| 13 Kasım 2023'ten sonra açılmış **kişisel** geliştirici hesapları, üretime çıkmadan önce **en az 12 test kullanıcısıyla 14 gün kesintisiz kapalı test** yapmalı | ⏱ Senin yapman gerek, aşağıda |
| AB/İngiltere/İsviçre kullanıcıları için Google onaylı onay formu (UMP) | ✅ Kodda var; AdMob panelinde mesajı oluşturman gerek |
| app-ads.txt dosyası geliştirici web sitesinin kök dizininde olmalı | Senin yapman gerek, aşağıda |
| Gizlilik politikası URL'si | ✅ `www/privacy.html` hazır; adını ve e-postanı doldur |

## 1. Hesaplar

- [ ] **Google Play Console** geliştirici hesabı (tek seferlik 25 $). Şirketin varsa "kuruluş" hesabı aç: 12 test kullanıcısı / 14 gün kuralı kuruluş hesaplarına uygulanmıyor, ama D-U-N-S numarası ister.
- [ ] **Google AdMob** hesabı (ücretsiz), Play Console ile aynı Google hesabı önerilir.
- [ ] (İsteğe bağlı) **CrazyGames** ve **Poki** geliştirici hesapları (web sürümü için).

## 2. Kimlik bilgilerini doldur

- [ ] `www/privacy.html`: sarı işaretli alanlar (ad/unvan, e-posta, tarih)
- [ ] `www/js/config.js`: `links.support` e-posta adresi
- [ ] AdMob'da uygulamayı oluştur (Android, "henüz yayımlanmadı"), iki reklam birimi aç: **Ödüllü** ve **Geçiş (interstitial)**
- [ ] `www/js/config.js` → `admob.rewardedId`, `admob.interstitialId` ve `admob.testing: false`
- [ ] `android/app/src/main/res/values/strings.xml` → `admob_app_id` (ca-app-pub-…~… biçiminde)

> Uyarı: Kendi reklamlarına asla tıklama. Geliştirirken `testing: true` bırak veya cihazını AdMob'da test cihazı olarak ekle. Aksi halde hesap kapatılabilir.

## 2b. Firebase (analiz + uzaktan ayar) — önerilir

- [ ] console.firebase.google.com → Proje ekle → "VORTARC" (Google Analytics'i etkinleştir)
- [ ] Android uygulaması ekle → paket adı **`io.github.blackwolf0133.vortarc`** → `google-services.json` dosyasını indir → `android/app/` klasörüne koy
  - Dosya gizli anahtar içermez ama depo herkese açık olduğundan istersen GitHub Secret olarak (`GOOGLE_SERVICES_JSON_BASE64`) da saklayabilirsin; Android iş akışı varsa dosyayı oradan yazar.
- [ ] `www/js/config.js` → `firebase: { enabled: true }`
- [ ] Remote Config → `MONETIZATION.md` içindeki tablodaki parametreleri aynı adlarla ekle → Yayımla (eklemezsen oyun varsayılanlarla çalışır)
- [ ] Play Console Veri güvenliği formunu `STORE_LISTING.md`'deki Firebase satırlarıyla güncelle
- Kilitlenme raporları: Crashlytics Gradle eklentisi henüz AGP 9 ile uyumlu olmadığı için kapalı; Play Console → Android vitals → Kilitlenmeler ve ANR'ler bölümü aynı bilgiyi verir. Uyumlu sürüm çıkınca eklenecek.

## 3. Gizlilik politikasını ve web sürümünü yayımla

- [ ] Bu depoyu GitHub'a gönder; `Web` iş akışı oyunu otomatik olarak `https://blackwolf0133.github.io/Vortarc/` adresine yayımlar — **ilk seferde bir kez** Settings → Pages → Build and deployment → Source: **GitHub Actions** seç, sonra Actions sekmesinden son "Web" çalıştırmasını "Re-run all jobs" ile yeniden başlat.
- [ ] Gizlilik politikası adresi: `https://blackwolf0133.github.io/Vortarc/privacy.html`
- [ ] **app-ads.txt**: AdMob → Uygulamalar → app-ads.txt bölümündeki satırı kopyala. Dosya alan adının köküne konmalı, yani `https://blackwolf0133.github.io/app-ads.txt`. Bunun için `blackwolf0133.github.io` adında ayrı bir depo açıp içine yalnızca `app-ads.txt` koy. Kendi alan adın varsa onun kökünü kullan. Play Store girişindeki "geliştirici web sitesi" aynı alan adı olmalı.

## 4. İmza anahtarı (bir kez, kaybetme!)

```bash
keytool -genkeypair -v -keystore vortarc-upload.jks -alias vortarc -keyalg RSA -keysize 2048 -validity 10000
```

- [ ] Anahtarı ve şifreleri güvenli bir yerde (şifre yöneticisi + çevrimdışı yedek) sakla. Depoya **ekleme** (`.gitignore` engelliyor).
- [ ] GitHub → Settings → Secrets and variables → Actions'a ekle:
  - `VORTARC_KEYSTORE_BASE64` → `base64 -w0 vortarc-upload.jks` çıktısı
  - `VORTARC_KEYSTORE_PASSWORD`, `VORTARC_KEY_ALIAS` (vortarc), `VORTARC_KEY_PASSWORD`
- [ ] Play Console'da **Play App Signing**'i etkin bırak (varsayılan). Bu anahtar "yükleme anahtarı" olur; kaybedersen Google üzerinden sıfırlanabilir.

## 4b. Bildirim ve değerlendirme testi

- [ ] Android 13+ cihazda ilk günlük hediyeyi al → "Hatırlatayım mı?" penceresi → izin ver → Ayarlar'da Bildirimler açık görünmeli
- [ ] Bildirim simgesi (beyaz siluet) ve turuncu renk doğru mu bak
- [ ] Uygulama içi değerlendirme yalnızca Play'den (dahili test kanalı dahil) kurulan sürümde görünür; sideload APK'da görünmemesi normal

## 5. İlk derleme

- [ ] `git tag v1.0.0 && git push --tags` → GitHub Actions'ta `Android` iş akışı APK ve AAB üretir (Actions → çalıştırma → Artifacts).
- [ ] APK'yı kendi telefonuna kurup dene: test reklamları, satın alma ekranı, geri tuşu, duraklatma, dil.

## 6. Play Console'da uygulama

- [ ] Uygulama oluştur: ad **VORTARC: Girdap Okçusu**, varsayılan dil Türkçe, Oyun, Ücretsiz
- [ ] **Uygulama içeriği** bölümü:
  - Gizlilik politikası URL'si
  - Reklamlar: **Evet, reklam içeriyor**
  - Uygulama erişimi: tüm işlevler kısıtlamasız
  - İçerik derecelendirmesi (IARC anketi): şiddet yok (yalnızca hedef tahtası), kumar yok, kullanıcı etkileşimi yok, dijital satın alma var → beklenen sonuç PEGI 3 / Everyone
  - Hedef kitle: **13 yaş ve üstü** (13 altı seçilirse Aileler politikası ve sertifikalı reklam SDK'sı zorunlu olur)
  - Veri güvenliği formu: `docs/STORE_LISTING.md` içindeki tabloyu kullan
  - Reklam kimliği beyanı: **Evet, reklam için kullanılıyor**
- [ ] **Para kazanma → Ürünler → Uygulama içi ürünler**: `docs/MONETIZATION.md` içindeki 4 ürünü aynı kimliklerle oluştur ve etkinleştir
- [ ] **Mağaza girişi**: metinler `docs/STORE_LISTING.md`, görseller `store/` (ikon 512, özellik grafiği 1024×500, en az 2 telefon ekran görüntüsü)

## 7. ⏱ Kapalı test (kişisel hesaplar için zorunlu)

- [ ] Test → Kapalı test → yeni kanal → AAB'yi yükle → incelemeye gönder
- [ ] İnceleme bitince katılım bağlantısını en az **15–20 kişiye** gönder (12'nin altına düşerse sayaç durur). Test kullanıcıları uygulamayı **Play üzerinden** kurmalı ve 14 gün boyunca katılımda kalmalı.
- [ ] Bu sürede Play Console'daki geri bildirimleri topla, gerekirse güncelleme yükle (sayaç sıfırlanmaz).
- [ ] 14 gün dolunca **Üretime erişim başvurusu**: test sürecini, aldığın geri bildirimleri ve yaptığın düzeltmeleri dürüstçe anlat.

## 8. Üretim

- [ ] AdMob'da uygulamayı Play Store girişine bağla, **onay mesajı (GDPR)** oluştur: Gizlilik ve mesajlaşma → Avrupa düzenlemeleri → mesaj oluştur → yayımla
- [ ] Üretim kanalına AAB yükle, kademeli yayın %20 → %50 → %100
- [ ] Yayından sonraki ilk hafta: Android Vitals (çökme, ANR), AdMob doldurma oranı, ilk gün tutma oranı

## 9. Web portalları (isteğe bağlı, paralel)

- [ ] `vortarc-web.zip` (Actions → Web → Artifacts) dosyasını CrazyGames geliştirici portalına yükle. Oyun portal adresinde açıldığında SDK otomatik devreye girer, `gameplayStart/Stop`, ödüllü ve ara reklamlar hazır.
- [ ] Poki için başvuru formu; onaylanırsa aynı paket çalışır (Poki SDK otomatik yüklenir).

## Sürüm güncelleme

1. `www/js/config.js` → `version`, `build`
2. `android/app/build.gradle` → `versionCode` (+1), `versionName`
3. `www/sw.js` → `CACHE` adını değiştir
4. `CHANGELOG.md`
5. `git tag vX.Y.Z && git push --tags`

## Ağustos 2027 hatırlatması

Google her yıl hedef API seviyesini yükseltir. Ağustos 2027 öncesinde Capacitor'ı bir sonraki ana sürüme yükselt (`npx cap migrate`) ve faturalandırma kütüphanesinin desteklendiğini kontrol et (Billing 9, 31 Ağustos 2028'e kadar geçerli).
