/* VORTARC — platform katmanı
 * Oyunun geri kalanı reklam, satın alma, titreşim ve yaşam döngüsü için yalnızca bu nesneyi kullanır.
 * Ortamlar: native (Capacitor Android), crazygames, poki, web.
 */
window.Platform = (() => {
  const C = window.CONFIG;
  const qs = new URLSearchParams(location.search);
  const cap = window.Capacitor;
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  const host = location.hostname;
  const env = native ? 'native'
    : (/crazygames\./.test(host) || qs.has('crazygames')) ? 'crazygames'
    : (/poki\./.test(host) || qs.has('poki')) ? 'poki' : 'web';
  const demo = C.demo || qs.has('demo');
  const plug = n => native && cap.Plugins && cap.Plugins[n];
  const hooks = {};
  const st = { adsReady: false, canAds: true, privacyRequired: false, iap: null, products: {}, rewardBusy: false };

  const loadScript = src => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  const emit = (n, ...a) => { try { hooks[n] && hooks[n](...a); } catch (e) { console.error(e); } };

  /* ---------- başlatma ---------- */
  async function init() {
    try {
      if (env === 'crazygames') {
        await loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js');
        await window.CrazyGames.SDK.init();
        st.adsReady = true;
      } else if (env === 'poki') {
        await loadScript('https://game-cdn.poki.com/scripts/v2/poki-sdk.js');
        await window.PokiSDK.init();
        st.adsReady = true;
      } else if (native) {
        await initNative();
      }
    } catch (e) { console.warn('[platform] init', e); }
  }

  async function initNative() {
    const SB = plug('StatusBar'); SB && SB.hide().catch(() => {});
    const App = plug('App');
    if (App) {
      App.addListener('backButton', () => emit('back'));
      App.addListener('pause', () => emit('pause'));
      App.addListener('resume', () => emit('resume'));
    }
    const A = plug('AdMob');
    if (A) {
      try {
        let ci = await A.requestConsentInfo();
        if (ci.isConsentFormAvailable && ci.status === 'REQUIRED') ci = await A.showConsentForm();
        st.canAds = ci.canRequestAds !== false;
        st.privacyRequired = ci.privacyOptionsRequirementStatus === 'REQUIRED';
      } catch (e) { console.warn('[ads] consent', e); }
      try {
        await A.initialize({ initializeForTesting: C.admob.testing });
        st.adsReady = true;
        A.addListener('onRewardedVideoAdReward', () => { st.rewardEarned = true; });
        preloadRewarded(); preloadInterstitial();
      } catch (e) { console.warn('[ads] init', e); }
    }
    document.addEventListener('deviceready', initIAP, false);
    if (window.CdvPurchase) initIAP();
  }

  /* ---------- reklamlar ---------- */
  let rewardedLoaded = false, interLoaded = false;
  async function preloadRewarded() {
    const A = plug('AdMob'); if (!A || !st.canAds) return;
    try { await A.prepareRewardVideoAd({ adId: C.admob.rewardedId, isTesting: C.admob.testing }); rewardedLoaded = true; }
    catch (e) { rewardedLoaded = false; setTimeout(preloadRewarded, 30000); }
  }
  async function preloadInterstitial() {
    const A = plug('AdMob'); if (!A || !st.canAds) return;
    try { await A.prepareInterstitial({ adId: C.admob.interstitialId, isTesting: C.admob.testing }); interLoaded = true; }
    catch (e) { interLoaded = false; setTimeout(preloadInterstitial, 60000); }
  }

  // Ödüllü reklam: done(true) ödül verilir, done(false) verilmez.
  async function rewarded(done) {
    if (st.rewardBusy) return; st.rewardBusy = true;
    const fin = ok => { st.rewardBusy = false; emit('mute', false); done(!!ok); };
    emit('mute', true);
    try {
      if (env === 'crazygames') {
        window.CrazyGames.SDK.ad.requestAd('rewarded', { adFinished: () => fin(true), adError: () => fin(false) });
      } else if (env === 'poki') {
        const ok = await window.PokiSDK.rewardedBreak(); fin(ok);
      } else if (native) {
        const A = plug('AdMob');
        if (!A || !st.canAds) return fin(false);
        if (!rewardedLoaded) await preloadRewarded();
        if (!rewardedLoaded) return fin(false);
        st.rewardEarned = false; rewardedLoaded = false;
        try { const r = await A.showRewardVideoAd(); fin(st.rewardEarned || !!(r && r.amount !== undefined)); }
        catch (e) { fin(false); }
        preloadRewarded();
      } else if (demo) {
        emit('demoAd', true, fin);
      } else fin(false);
    } catch (e) { fin(false); }
  }

  // Ara reklam (oyunlar arasında). Her durumda next() çağrılır.
  async function interstitial(next) {
    const fin = () => { emit('mute', false); next(); };
    try {
      if (env === 'crazygames') { emit('mute', true); window.CrazyGames.SDK.ad.requestAd('midgame', { adFinished: fin, adError: fin }); return; }
      if (env === 'poki') { emit('mute', true); await window.PokiSDK.commercialBreak(); fin(); return; }
      if (native) {
        const A = plug('AdMob');
        if (!A || !st.canAds || !interLoaded) { next(); return; }
        emit('mute', true); interLoaded = false;
        try { await A.showInterstitial(); } catch (e) {}
        fin(); preloadInterstitial(); return;
      }
      if (demo) { emit('mute', true); emit('demoAd', false, fin); return; }
    } catch (e) {}
    next();
  }

  const hasRewarded = () => env === 'crazygames' || env === 'poki' || (native && st.adsReady && st.canAds) || demo;
  const hasInterstitial = () => env !== 'web' || demo;

  async function privacyOptions() {
    const A = plug('AdMob'); if (!A) return false;
    try { await A.showPrivacyOptionsForm(); return true; } catch (e) { return false; }
  }

  /* ---------- oyun olayları (portallar için) ---------- */
  function gameplay(on) {
    try {
      if (env === 'crazygames') window.CrazyGames.SDK.game[on ? 'gameplayStart' : 'gameplayStop']();
      if (env === 'poki') window.PokiSDK[on ? 'gameplayStart' : 'gameplayStop']();
    } catch (e) {}
  }
  function happy() { try { env === 'crazygames' && window.CrazyGames.SDK.game.happytime(); } catch (e) {} }
  function loaded() {
    try { env === 'poki' && window.PokiSDK.gameLoadingFinished(); } catch (e) {}
    try { env === 'crazygames' && window.CrazyGames.SDK.game.loadingStop && window.CrazyGames.SDK.game.loadingStop(); } catch (e) {}
    const SS = plug('SplashScreen'); SS && SS.hide().catch(() => {});
  }

  /* ---------- uygulama içi satın alma (Google Play Billing) ---------- */
  const PROD = C.products;
  const GEMS = { [PROD.gems20]: 20, [PROD.gems60]: 60, [PROD.gems150]: 150 };
  function initIAP() {
    if (st.iap || !window.CdvPurchase) return;
    const { store, ProductType, Platform: P } = window.CdvPurchase;
    st.iap = store;
    // Elmas paketleri tüketilebilir; diğer her ürün (Reklamsız, premium içerik, paket) bir kez alınır.
    store.register(Object.values(PROD).map(id => ({ id, type: GEMS[id] ? ProductType.CONSUMABLE : ProductType.NON_CONSUMABLE, platform: P.GOOGLE_PLAY })));
    store.when()
      .productUpdated(p => {
        st.products[p.id] = p.pricing ? p.pricing.price : (p.offers[0] && p.offers[0].pricingPhases[0] && p.offers[0].pricingPhases[0].price);
        if (!GEMS[p.id] && p.owned) grantNC(p.id);
        emit('products');
      })
      .approved(tr => tr.verify())
      .verified(rc => rc.finish())
      .finished(tr => {
        for (const p of tr.products) {
          if (GEMS[p.id]) emit('grant', { gems: GEMS[p.id], tx: tr.transactionId + ':' + p.id });
          if (!GEMS[p.id]) grantNC(p.id);
        }
      });
    store.error(e => { if (e && e.code !== 6777006) emit('iapError', e); });
    store.initialize([P.GOOGLE_PLAY]).then(() => emit('products'));
  }
  function grantNC(id) { if (id === PROD.noAds) emit('grant', { noAds: true }); else emit('grant', { item: id }); }
  const iapAvailable = () => !!st.iap || demo;
  function price(id) { return st.products[id] || null; }
  async function buy(id) {
    if (st.iap) {
      const p = st.iap.get(id); const o = p && p.getOffer();
      if (!o) { emit('iapError', { message: 'offer' }); return; }
      const err = await o.order(); if (err && err.code !== 6777006) emit('iapError', err);
      return;
    }
    if (demo) {
      if (GEMS[id]) emit('grant', { gems: GEMS[id], tx: 'demo:' + Date.now() });
      if (!GEMS[id]) grantNC(id);
    }
  }
  async function restore() { if (st.iap) { try { await st.iap.restorePurchases(); } catch (e) {} } }

  /* ---------- titreşim ---------- */
  function vibrate(ms) {
    const H = plug('Haptics');
    if (H) { const d = Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms; H.vibrate({ duration: Math.min(120, d) }).catch(() => {}); return; }
    try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {}
  }


  /* ---------- analitik + uzaktan ayar (Firebase, yalnızca Android ve CONFIG.firebase.enabled) ---------- */
  const fb = () => native && C.firebase && C.firebase.enabled;
  let analyticsOn = true;
  function setAnalytics(on) {
    analyticsOn = !!on; const FA = fb() && plug('FirebaseAnalytics'); if (!FA) return;
    FA.setEnabled({ enabled: analyticsOn }).catch(() => {});
    FA.setConsent({ type: 'ANALYTICS_STORAGE', status: analyticsOn ? 'GRANTED' : 'DENIED' }).catch(() => {});
  }
  function track(name, params) {
    if (qs.has('dev')) (window.__events = window.__events || []).push([name, params || {}]);
    if (!analyticsOn) return; const FA = fb() && plug('FirebaseAnalytics'); if (!FA) return;
    const p = {}; for (const k in (params || {})) { const v = params[k]; p[k] = typeof v === 'number' ? v : String(v).slice(0, 100); }
    FA.logEvent({ name, params: p }).catch(() => {});
  }
  function screen(name) { const FA = fb() && plug('FirebaseAnalytics'); FA && analyticsOn && FA.setCurrentScreen({ screenName: name }).catch(() => {}); }
  // Varsayılanların üstüne Firebase değerlerini yazar; sonuç bir sonraki açılış için önbelleğe alınır.
  async function remoteConfig(defaults) {
    let out = Object.assign({}, defaults);
    try { Object.assign(out, JSON.parse(localStorage.getItem('vortarc_rc') || '{}')); } catch (e) {}
    const RC = fb() && plug('FirebaseRemoteConfig'); if (!RC) return out;
    try {
      await RC.setMinimumFetchInterval({ minimumFetchIntervalInSeconds: 3600 });
      await RC.fetchAndActivate();
      for (const k in defaults) {
        const d = defaults[k];
        if (typeof d === 'number') { const r = await RC.getNumber({ key: k }); if (r && r.source !== 'static' && isFinite(r.value)) out[k] = r.value; }
        else if (typeof d === 'boolean') { const r = await RC.getBoolean({ key: k }); if (r && r.source !== 'static') out[k] = !!r.value; }
        else { const r = await RC.getString({ key: k }); if (r && r.source !== 'static' && r.value) out[k] = r.value; }
      }
      try { localStorage.setItem('vortarc_rc', JSON.stringify(out)); } catch (e) {}
    } catch (e) { console.warn('[rc]', e); }
    return out;
  }

  /* ---------- Google Play değerlendirme penceresi ---------- */
  async function review() { const R = plug('InAppReview'); if (!R) return false; try { await R.requestReview(); return true; } catch (e) { return false; } }

  /* ---------- yerel bildirimler ---------- */
  const LN = () => plug('LocalNotifications');
  async function notifyStatus() { const N = LN(); if (!N) return 'unavailable'; try { return (await N.checkPermissions()).display; } catch (e) { return 'unavailable'; } }
  async function notifyAsk() {
    const N = LN(); if (!N) return false;
    try { const r = await N.requestPermissions(); if (r.display !== 'granted') return false;
      await N.createChannel({ id: 'vortarc', name: 'Vortarc', description: 'Günlük ödül ve görev hatırlatmaları', importance: 3 }).catch(() => {}); return true; } catch (e) { return false; }
  }
  // list: [{id, at: Date, title, body}] — aynı kimlikler önce iptal edilir
  async function notifySchedule(list) {
    const N = LN(); if (!N) return;
    try { await N.cancel({ notifications: [1, 2, 3].map(id => ({ id })) }); } catch (e) {}
    if (!list.length) return;
    try { await N.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, channelId: 'vortarc', smallIcon: 'ic_stat_vortarc', iconColor: '#ff6b4a', schedule: { at: n.at, allowWhileIdle: true } })) }); } catch (e) { console.warn('[notify]', e); }
  }

  /* ---------- pano ---------- */
  async function copy(text) {
    const CB = plug('Clipboard'); if (CB) { try { await CB.write({ string: text }); return true; } catch (e) {} }
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  /* ---------- kalıcı kayıt yedeği (Android WebView depolaması temizlenirse geri yüklemek için) ---------- */
  function persist(key, value) { const P = plug('Preferences'); P && P.set({ key, value }).catch(() => {}); }
  async function restoreKey(key) { const P = plug('Preferences'); if (!P) return null; try { return (await P.get({ key })).value; } catch (e) { return null; } }

  function exitApp() { const App = plug('App'); App && App.exitApp && App.exitApp(); }

  return {
    env, native, demo, init, on: (n, f) => { hooks[n] = f; },
    rewarded, interstitial, hasRewarded, hasInterstitial, privacyOptions,
    get privacyRequired() { return st.privacyRequired; },
    gameplay, happy, loaded,
    iapAvailable, buy, restore, price, PROD,
    vibrate, exitApp,
    track, screen, setAnalytics, remoteConfig, review, notifyStatus, notifyAsk, notifySchedule, copy, persist, restoreKey
  };
})();
