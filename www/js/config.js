/* VORTARC — yayın yapılandırması
 * Yayına çıkmadan önce TEST kimliklerini kendi AdMob ve Play Console değerlerinle değiştir.
 * Ayrıntılar: docs/MONETIZATION.md
 */
window.CONFIG = {
  version: '1.1.0',
  build: 2,

  // Web'de (GitHub Pages vb.) reklam ve satın alma ekranlarını taklit eder.
  // Adres çubuğuna ?demo=1 eklemek de aynı işi görür. Yayında false kalmalı.
  demo: false,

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
    bundle: 'vortarc_bundle_legend'
  },

  links: {
    privacy: 'privacy.html',
    support: 'mailto:destek@ornek.com'
  }
};
