/**
 * Merkezi istatistik sistemi — 0–100 tavan, HUD senkronu, eşik bildirimleri.
 * Yozlaşma (corruption) = "slut" ilerlemesi; Boyun Eğme (cuck) = cuckold puanı.
 */
const StatSystem = (() => {
  const CAP = 100;

  const LABELS = {
    player: {
      alpha: 'Alfa',
      cuck: 'Boyun Eğme',
      sissy: 'Sissy',
      strength: 'Güç',
      intelligence: 'Zeka',
      respect: 'Saygı',
    },
    wife: {
      corruption: 'Yozlaşma',
      love: 'Sevgi',
      horniness: 'Şehvet',
      secrecy: 'Gizlilik',
    },
  };

  const THRESHOLDS = {
    'player.cuck': [
      { at: 15, msg: 'İçinde garip bir heyecan uyandı — izlemekten korkmuyorsun.' },
      { at: 30, msg: 'Boyun Eğme 30: Derin teslimiyet görevi açıldı.' },
      { at: 50, msg: 'Artık yüzleşmekten çok izlemeyi düşünüyorsun.' },
      { at: 75, msg: 'Kontrolü bırakmış gibisin.' },
    ],
    'wife.corruption': [
      { at: 15, msg: 'Yakınlık: Öpüşme sahnesi açıldı (eş odadayken «Yakınlaş»).' },
      { at: 20, msg: 'Elif daha özgür davranıyor — sınırlar bulanıklaşıyor.' },
      { at: 28, msg: 'Yakınlık: Elle sahnesi açılabilir (önce öpüşmeyi tamamla).' },
      { at: 40, msg: 'Yozlaşma yükseliyor: iş yerindeki bakışmalar artık tesadüf değil.' },
      { at: 42, msg: 'Yakınlık: Oral sahne sırası geldi.' },
      { at: 58, msg: 'Yakınlık: Seks sahnesi açılabilir.' },
      { at: 60, msg: 'Eşin artık saklamıyor — sadece sen görmezden geliyorsun.' },
      { at: 75, msg: 'Yakınlık: Anal sahne — en üst seviye.' },
    ],
  };

  const _fired = new Set();

  const get = (cat, name) => {
    const s = GameState.getFullState();
    if (cat === 'player') return s.player.stats[name] || 0;
    if (cat === 'wife') return s.wife.stats[name] || 0;
    return 0;
  };

  const cap = (v) => Math.max(0, Math.min(CAP, Math.round(v)));

  const add = (cat, name, amount, opts = {}) => {
    if (!amount) return get(cat, name);
    const before = get(cat, name);
    GameState.addStat(cat, name, amount);
    const after = cap(get(cat, name));
    if (cat === 'player') GameState.getFullState().player.stats[name] = after;
    else if (cat === 'wife') GameState.getFullState().wife.stats[name] = after;

    checkThresholds(cat, name, before, after);
    if (typeof QuestSystem !== 'undefined') QuestSystem.onStatChange(cat, name, after);

    if (opts.notify !== false && Math.abs(amount) >= 2) {
      const label = LABELS[cat]?.[name] || name;
      const sign = amount > 0 ? '+' : '';
      UIRenderer.notify('İstatistik', `${label} ${sign}${amount} (şimdi ${after})`);
    }

    EventBus.emit('statChanged', { cat, name, value: after, delta: amount });
    UIRenderer.updateHUD();
    return after;
  };

  const checkThresholds = (cat, name, before, after) => {
    const key = `${cat}.${name}`;
    const list = THRESHOLDS[key] || [];
    for (const t of list) {
      const id = `${key}_${t.at}`;
      if (before < t.at && after >= t.at && !_fired.has(id)) {
        _fired.add(id);
        UIRenderer.notify('Dönüm noktası', t.msg);
      }
    }
  };

  const resetThresholdMemory = () => { _fired.clear(); };

  const getSlutTier = () => {
    const c = get('wife', 'corruption');
    if (c >= 75) return { label: 'Tamamen yozlaşmış', tier: 4 };
    if (c >= 50) return { label: 'Sınır tanımıyor', tier: 3 };
    if (c >= 30) return { label: 'Flörtöz / riskli', tier: 2 };
    if (c >= 15) return { label: 'İlk çatlaklar', tier: 1 };
    return { label: 'Sadık görünüm', tier: 0 };
  };

  return { get, add, cap, getSlutTier, LABELS, CAP, resetThresholdMemory };
})();
