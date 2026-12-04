# Değişiklik günlüğü

## 1.3.0 — ses ve müzik baştan
- Tarayıcıda anlık üretilen sert sesler (kare/testere dalga "bip"leri, sürekli vızıldayan arka plan) tamamen kaldırıldı
- Yeni özgün müzik "Vortex Pulse": Re minör, 90 BPM, 85 sn kusursuz döngü; menüde sakin katman, oyunda davul + flüt katmanı devreye girer
- Ateş modunda müzik parlıyor, ağır çekimde boğuklaşıyor, büyük anlarda (boss, parçalanma, ünvan) müzik kısa süre geri çekiliyor
- 37 yeni efekt, hepsi müzikle aynı tonda; isabet tonları kombo ile Re minör pentatonik dizide yükseliyor
- Sık çalan sesler (atış, isabet) her seferinde hafif farklı perde/seviyede ve 3 varyasyonlu: tekrar yorgunluğu yok
- Mobil için ses seviyesi ayarı (≈ -17 LUFS), telefon hoparlörü için sert 3 kHz bölgesi yumuşatıldı, kompresör + limiter
- Ayarlar: Ses efektleri ve Müzik için ayrı ses seviyesi kaydırıcıları
- Duraklatınca / uygulamadan çıkınca ses tamamen durur; menüye dönünce müzik geri gelir

## 1.2.0 — profesyonel yayın paketi
- Boss seviyeleri (her 5 seviyede): Kalkan Muhafızı, Hayalet Hedef, Fırtına (rüzgâr); boss yenince elmas ödülü
- Zorluk seviye 16'dan sonra da yükselmeye devam ediyor; ilk oyunda yardımlı ilk 3 atış
- 20 başarım ve Başarımlar ekranı
- Günlük hediye/görev hatırlatma bildirimleri (Android 13+ izinli, açıklamalı izin penceresi)
- Uygulama içi değerlendirme (yalnızca iyi oyunlardan sonra, kotalı)
- İlerleme aktarma kodu (telefon değiştirenler için), kayıt yedeği (Capacitor Preferences)
- Başlangıç paketi: 48 saatlik bir kerelik teklif
- Firebase Analytics (Ayarlar'dan kapatılabilir) ve Remote Config ile sürüm çıkarmadan denge ayarı
- Yeni diller: Español, Português, Deutsch, Русский

## 1.1.0 — karakterler, hedef tahtaları, premium mağaza
- Mağaza 5 sekme: Okçu, Ok, Hedef, Tema, Elmas
- 7 okçu: Şövalye (ücretsiz), Orman Avcısı ve Samuray (altın), Alev Lordu, Ayaz Valkürü, Altın Akıncı, Yıldız Bekçisi (premium; aura, pelerin efekti, parlayan yay)
- 7 hedef tahtası: Klasik, Sayılı ve Kütük (altın), Neon Nabız, Ejderha Gözü, Galaksi, Kendi Resmin (premium, animasyonlu)
- 2 premium ok: Anka ve Kara Delik; kendine özel iz, atış ve çarpma efektleri, sesleri
- Efsane Paket (tüm premium içerik), ödüllü reklamla 1 oyunluk deneme, oyun sonunda "Beğendin mi?" satın alma
- Hedef parçalanınca parçalar seçili tahtanın görünümünü taşıyor

## 1.0.0 — ünvanlar
- En iyi skora göre 8 ünvan: Acemi → Efsane; her yeni ünvanda elmas ödülü
- Oyun içinde ünvan kutlaması, oyun sonunda ünvan rozeti, menüde ilerleme çubuğu, Ünvanlar ekranı

## 1.0.0 — ilk yayın adayı
- Oyun: kayan hedef, 5 hareket deseni, seviye sistemi, kombo, Girdap Modu
- Tam on ikide hedef parçalanması ve ağır çekim kamera
- Zırhlı okçu karakteri; 7 ok, her birine özel atış/vuruş efekti ve sesi
- 4 tema, mağaza, günlük ödül serisi, günlük görevler
- Ayarlar, Türkçe/İngilizce, duraklatma, Android geri tuşu
- AdMob (UMP onayı dahil), Google Play Billing 9, CrazyGames SDK v3, Poki SDK
- PWA (çevrimdışı), gizlilik politikası, Play Store görselleri
- CI: uçtan uca test, GitHub Pages, Android APK/AAB
