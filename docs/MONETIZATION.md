# Para kazanma kurulumu

Tüm reklam ve satın alma çağrıları `www/js/platform.js` içinden geçer. Oyun kodu yalnızca `Platform.rewarded()`, `Platform.interstitial()` ve `Platform.buy()` çağırır; hangi ağın kullanılacağına ortam karar verir:

| Ortam | Nasıl algılanır | Reklam | Satın alma |
|---|---|---|---|
| `native` | Capacitor Android uygulaması | AdMob (UMP onayı ile) | Google Play Billing 9 |
| `crazygames` | alan adı `crazygames.*` veya `?crazygames` | CrazyGames SDK v3 | yok (portal kuralı) |
| `poki` | alan adı `poki.*` veya `?poki` | Poki SDK v2 | yok |
| `web` | diğer her şey (GitHub Pages) | yok, reklam düğmeleri gizlenir | yok, paketler "mobil uygulamada" der |
| demo | `?demo=1` veya `CONFIG.demo` | taklit ekran | taklit, para alınmaz |

## Reklam yerleşimleri

Araştırma özeti: web oyunlarında en çok gelir getiren biçim **ödüllü video**; oyuncu yorumlarında en büyük şikâyet de **zorla gösterilen sık reklamlar**. Bu yüzden:

| Yerleşim | Tür | Kural |
|---|---|---|
| Oyun sonu → "Reklam izle, devam et" | Ödüllü | Oyun başına 1 kez |
| Oyun sonu → "Altını 2 katına çıkar" | Ödüllü | Oyun başına 1 kez |
| Menü/Mağaza → "+100 altın" | Ödüllü | Günde 5 (`rewardedDailyLimit`) |
| "Tekrar oyna" öncesi | Ara reklam | 3 oyunda bir **ve** en az 3 dakika arayla; Reklamsız alındıysa hiç |

Ayarlar `www/js/config.js` içinde.

## AdMob

1. AdMob → Uygulamalar → Uygulama ekle → Android → "Henüz yayımlanmadı"
2. Reklam birimleri: **Ödüllü** (ödül: 1, öğe: "devam") ve **Geçiş**
3. Kimlikleri yaz:
   - Uygulama kimliği (`~` içeren) → `android/app/src/main/res/values/strings.xml` → `admob_app_id`
   - Birim kimlikleri (`/` içeren) → `www/js/config.js` → `admob.rewardedId`, `admob.interstitialId`
4. `admob.testing` → `false` (yalnızca yayın derlemesinde)
5. Gizlilik ve mesajlaşma → **Avrupa düzenlemeleri** mesajı oluştur ve yayımla. Uygulama her açılışta onay durumunu sorar, gerekiyorsa formu gösterir; reklamlar ancak `canRequestAds` doğruysa yüklenir. Ayarlar ekranındaki "Reklam gizlilik seçenekleri" düğmesi, onay gerektiren bölgelerde otomatik görünür.
6. Ödeme bilgileri ve vergi formu (AdMob → Ödemeler). Türkiye'den ödeme alırken banka SWIFT/IBAN bilgisi gerekir.

### app-ads.txt

AdMob'un verdiği satır şu biçimdedir:

```
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

Bu satırı içeren `app-ads.txt` dosyası, Play Store girişindeki geliştirici web sitesinin **alan adı kökünde** olmalı. GitHub Pages kullanıyorsan `blackwolf0133.github.io` adlı ayrı bir depo aç ve dosyayı köke koy → `https://blackwolf0133.github.io/app-ads.txt`. AdMob dosyayı 24 saat içinde tarar.

## Mağaza katmanları

| Katman | Nasıl açılır | Görsel düzey | İçerik |
|---|---|---|---|
| Ücretsiz | Başlangıçta açık | Temel | Şövalye, Klasik ok, Klasik hedef, Gün Batımı |
| Altın | Oyunda kazanılan altın | Sade: efekt yok veya az | Orman Avcısı (800), Samuray (2000), Sayılı (500), Kütük (1200), Ateş/Buz/Şimşek/Altın ok, Okyanus, Sakura |
| Elmas | Oyunda yavaş kazanılır veya satın alınır | Orta | Kozmik ok, Ejderha oku, Kozmos teması |
| PREMIUM | Gerçek para (Google Play) | En gösterişli: animasyonlu aura, pelerin efektleri, parlayan yay, özel çarpma efektleri | 4 okçu, 3 animasyonlu hedef + Kendi Resmin, 2 ok, Efsane Paket |

Premium içerik **oyun avantajı satmaz** gibi davranmaz: oklar küçük bonuslar verir (Kara Delik merkez alanını genişletir, Anka hız ve altın verir) ama okçular ve hedef tahtaları tamamen görseldir. Puan halkalarının boyutu her tahtada aynıdır.

**Ödüllü deneme:** Premium bir içeriğin altındaki "Dene" düğmesi bir ödüllü reklamdan sonra o içerikle 1 oyun açar. Oyun sonunda "Beğendin mi?" düğmesi doğrudan satın alma ekranını açar. Bu, premium dönüşümünü artıran bilinen bir yöntemdir ve reklam gelirini de artırır.

**Kendi Resmin:** Seçilen fotoğraf cihazda 360×360 JPEG'e küçültülür ve yalnızca yerel depoda tutulur; hiçbir sunucuya gönderilmez. Bu yüzden Veri güvenliği formunda "Fotoğraflar" **toplanmıyor** olarak işaretlenir. Satın almadan önce de resim seçilip mağaza önizlemesinde denenebilir.

**Başlangıç paketi:** `starter_pack_after_games` (varsayılan 3) oyundan sonra 48 saatlik, sayaçlı ve **bir kerelik** teklif olarak açılır. Hiper-casual oyunlarda ilk satın almayı yapan oyuncunun ikinci satın alma ihtimali çok daha yüksek olduğu için fiyatı bilerek düşük tutuldu. Süre dolarsa veya kapatılırsa bir daha gösterilmez; Remote Config'te `starter_pack_enabled=false` ile tamamen kapatılabilir.

## Google Play uygulama içi ürünler

Play Console → Para kazanma → Ürünler → Uygulama içi ürünler. Kimlikler **birebir** aynı olmalı (`www/js/config.js` → `products`):

| Ürün kimliği | Tür | Önerilen fiyat (TR) | İçerik |
|---|---|---|---|
| `vortarc_gems_20` | Tüketilebilir | 29,99 ₺ | 20 elmas |
| `vortarc_gems_60` | Tüketilebilir | 69,99 ₺ | 60 elmas |
| `vortarc_gems_150` | Tüketilebilir | 149,99 ₺ | 150 elmas |
| `vortarc_no_ads` | Tüketilemez | 49,99 ₺ | Ara reklamları kaldırır |
| `vortarc_archer_flame` | Tüketilemez | 59,99 ₺ | Okçu: Alev Lordu |
| `vortarc_archer_frost` | Tüketilemez | 59,99 ₺ | Okçu: Ayaz Valkürü |
| `vortarc_archer_akinci` | Tüketilemez | 59,99 ₺ | Okçu: Altın Akıncı |
| `vortarc_archer_star` | Tüketilemez | 59,99 ₺ | Okçu: Yıldız Bekçisi |
| `vortarc_board_neon` | Tüketilemez | 39,99 ₺ | Hedef: Neon Nabız |
| `vortarc_board_dragon` | Tüketilemez | 39,99 ₺ | Hedef: Ejderha Gözü |
| `vortarc_board_galaxy` | Tüketilemez | 39,99 ₺ | Hedef: Galaksi |
| `vortarc_board_custom` | Tüketilemez | 49,99 ₺ | Hedef: Kendi Resmin |
| `vortarc_arrow_phoenix` | Tüketilemez | 44,99 ₺ | Ok: Anka |
| `vortarc_arrow_void` | Tüketilemez | 44,99 ₺ | Ok: Kara Delik |
| `vortarc_bundle_legend` | Tüketilemez | 249,99 ₺ | Efsane Paket: yukarıdaki 10 premium içeriğin hepsi |
| `vortarc_starter_pack` | Tüketilemez | 19,99 ₺ | Başlangıç Paketi: 150 elmas + 3000 altın + Samuray okçu (bir kerelik, 48 saatlik teklif) |

Fiyatlar örnek; Play Console diğer ülkeler için otomatik dönüştürür. Mağazadaki fiyat etiketleri Play'den canlı okunur, kodda sabit fiyat yok.

Test: Play Console → Ayarlar → Lisans testi → kendi Gmail adresini ekle. Uygulamayı kapalı/dahili test kanalından kurduğunda gerçek para çekilmeden satın alma yapabilirsin.

### Güvenlik notu

Şu an satın almalar cihazda doğrulanıyor (işlem kimliği tekrar kullanılamıyor, aynı ödül iki kez verilmiyor). Oyunda sunucu, hesap veya liderlik tablosu olmadığı için bu düzey çoğu hiper-casual oyun için yeterli. Gelir büyürse sunucu tarafı makbuz doğrulaması ekle: `cordova-plugin-purchase` için `store.validator` alanına bir doğrulama uç noktası (ör. iaptic.com veya kendi Cloud Function'ın) vermek yeterli.

## Remote Config (Firebase) — yeni sürüm çıkarmadan ayar değiştir

`CONFIG.firebase.enabled = true` ve `android/app/google-services.json` mevcutsa oyun açılışta şu parametreleri çeker (yoksa `config.js` → `remote` içindeki varsayılanlar kullanılır, son başarılı değerler cihazda saklanır):

| Parametre | Varsayılan | Ne yapar |
|---|---|---|
| `speed_base` | 2.1 | Hedefin başlangıç hızı |
| `speed_cap` / `speed_cap_late` | 3 / 3.8 | Hız tavanı (seviye 16'ya kadar / sonrası) |
| `boss_every` | 5 | Kaç seviyede bir boss |
| `rank_thresholds` | `0,60,150,300,500,800,1300,2000` | Ünvan puan eşikleri |
| `interstitial_every_games` | 3 | Kaç oyunda bir ara reklam |
| `interstitial_cooldown_sec` | 180 | İki ara reklam arası en az süre |
| `rewarded_daily_limit` | 5 | Günlük "+100 altın" reklam hakkı |
| `starter_pack_enabled` | true | Başlangıç paketi açık mı |
| `starter_pack_after_games` | 3 | Teklif kaçıncı oyundan sonra çıksın |
| `review_after_games` | 5 | Değerlendirme isteği kaç oyundan sonra |
| `ftue_assist_shots` | 3 | İlk oyunda kaç atış yardım (yavaş hedef) |

Firebase konsolunda Remote Config → Parametre ekle ile aynı adları gir. A/B testi (Firebase A/B Testing) ile örneğin `interstitial_every_games` 3 ve 4'ü karşılaştırıp hangisinin gelir/tutunma dengesinin iyi olduğunu ölçebilirsin.

## AdMob arabuluculuk (mediation) — gelir artışı

İlk yayından sonra, günlük birkaç yüz aktif kullanıcıya ulaşınca: AdMob → Arabuluculuk → Arabuluculuk grubu oluştur (Ödüllü ve Geçiş için ayrı). **Teklif verme (bidding)** kaynakları ekle: Meta Audience Network, AppLovin, Unity Ads, Liftoff, Mintegral. Her ağın Capacitor/Android adaptörü Gradle bağımlılığı olarak `android/app/build.gradle` dosyasına eklenir (AdMob arayüzü her ağ için tam satırı verir). Teklif veren ağlar aynı gösterim için yarıştığından eCPM genellikle belirgin şekilde artar.

## Değerlendirme ve bildirim kuralları

- **Uygulama içi değerlendirme:** Google kotalıdır ve düğmeyle tetiklenmemelidir. Oyun bunu yalnızca `review_after_games` oyundan sonra, **iyi bir oyunun** (yeni rekor veya ünvan) bitiminde ve en fazla 60 günde bir ister.
- **Bildirimler:** Android 13+ izin ister; izin, ilk günlük hediye alındıktan sonra açıklamalı bir pencereyle sorulur (soğuk izin isteği yok). Günde en fazla 1 hatırlatma (19:00) + 3 gün oynanmazsa 1 "seni bekliyor" bildirimi. Ayarlardan kapatılabilir.

## CrazyGames

- Teknik sınırlar: ilk indirme ≤ 50 MB (mobil ana sayfa için ≤ 20 MB), en fazla 1500 dosya. VORTARC paketi ~1 MB.
- SDK v3 otomatik yüklenir ve `init()` edilir; `gameplayStart` / `gameplayStop` çağrıları oyuna giriş, duraklatma ve oyun sonunda yapılır; yeni rekorda `happytime()` çağrılır.
- Reklam engelleyici açıkken ödüllü düğmeye basılırsa oyun ödül vermez ama donmaz (kural gereği).

## Poki

- SDK otomatik yüklenir; `gameLoadingFinished`, `gameplayStart/Stop`, `commercialBreak` (ara), `rewardedBreak` (ödüllü) bağlı.
