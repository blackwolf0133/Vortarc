/* VORTARC — yayın yapılandırması
 * Yayına çıkmadan önce TEST kimliklerini kendi AdMob ve Play Console değerlerinle değiştir.
 * Ayrıntılar: docs/MONETIZATION.md
 */
window.CONFIG = {
  version: '1.3.0',
  build: 4,

  // Web'de (GitHub Pages vb.) reklam ve satın alma ekranlarını taklit eder.
  // Adres çubuğuna ?demo=1 eklemek de aynı işi görür. Yayında false kalmalı.
  demo: false,

  // Firebase (Analytics + Remote Config). android/app/google-services.json eklendikten SONRA true yap.
  firebase: { enabled: false },

  // Uzaktan ayarlanabilir oyun değerleri (Firebase Remote Config anahtarlarıyla aynı adlar).
  // Firebase kapalıyken bu varsayılanlar kullanılır.
  remote: {
    speed_base: 2.1,
    speed_cap: 3,
    speed_cap_late: 3.8,
    boss_every: 5,
    rank_thresholds: '0,60,150,300,500,800,1300,2000',
    interstitial_every_games: 3,
    interstitial_cooldown_sec: 180,
    rewarded_daily_limit: 5,
    starter_pack_enabled: true,
    starter_pack_after_games: 3,
    review_after_games: 5,
    ftue_assist_shots: 3
  },

  // Google AdMob (Android uygulaması)
  admob: {
    // true iken Google'ın resmi test reklamları gösterilir. Yayın derlemesinde false yap.
    testing: true,
    // Google'ın herkese açık test reklam birimleri. Kendi kimliklerinle değiştir.
    rewardedId: 'ca-app-pub-3940256099942544/5224354917',
    interstitialId: 'ca-app-pub-3940256099942544/1033173712',
    // Ara reklamlar arası en az süre (ms) ve kaç oyunda bir gösterileceği
    interstitialCooldown: 180000,
    interstitialEveryGames: 3
  },

  // Ödüllü reklam günlük sınırı (menüdeki +100 altın)
  rewardedDailyLimit: 5,

  // Google Play uygulama içi ürünler (Play Console > Para kazanma > Ürünler)
  products: {
    gems20: 'vortarc_gems_20',
    gems60: 'vortarc_gems_60',
    gems150: 'vortarc_gems_150',
    noAds: 'vortarc_no_ads',
    // Premium içerik (tüketilemez, bir kez alınır)
    archerFlame: 'vortarc_archer_flame',
    archerFrost: 'vortarc_archer_frost',
    archerAkinci: 'vortarc_archer_akinci',
    archerStar: 'vortarc_archer_star',
    boardNeon: 'vortarc_board_neon',
    boardDragon: 'vortarc_board_dragon',
    boardGalaxy: 'vortarc_board_galaxy',
    boardCustom: 'vortarc_board_custom',
    arrowPhoenix: 'vortarc_arrow_phoenix',
    arrowVoid: 'vortarc_arrow_void',
    bundle: 'vortarc_bundle_legend',
    starter: 'vortarc_starter_pack'
  },

  links: {
    privacy: 'privacy.html',
    support: 'mailto:destek@ornek.com'
  }
};
