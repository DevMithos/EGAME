/**
 * Eş yakınlık sahneleri — yozlaşma (corruption) ile sırayla açılır:
 * öpüşme → elle → oral → seks → anal
 */
const IntimacyEngine = (() => {
  const IMG = {
    neutral: 'assets/chars/sarah_neutral.jpg',
    happy: 'assets/chars/sarah_happy.jpg',
    suspicious: 'assets/chars/sarah_suspicious.jpg',
  };

  const TIERS = [
    {
      id: 'tease',
      flag: 'intimacy_tease_done',
      minCorruption: 12,
      prevFlag: null,
      label: 'Öpüş & okşa',
      icon: '💋',
      timeCost: 'talk',
      image: IMG.neutral,
    },
    {
      id: 'handjob',
      flag: 'intimacy_hj_done',
      minCorruption: 22,
      prevFlag: 'intimacy_tease_done',
      label: 'Elle tatmin',
      icon: '✋',
      timeCost: 'sex',
      image: IMG.happy,
    },
    {
      id: 'blowjob',
      flag: 'intimacy_bj_done',
      minCorruption: 36,
      prevFlag: 'intimacy_hj_done',
      label: 'Oral (o sana)',
      icon: '👄',
      timeCost: 'sex',
      image: IMG.happy,
    },
    {
      id: 'sex',
      flag: 'intimacy_sex_done',
      minCorruption: 50,
      prevFlag: 'intimacy_bj_done',
      label: 'Seks',
      icon: '❤️',
      timeCost: 'sex',
      image: IMG.happy,
    },
    {
      id: 'anal',
      flag: 'intimacy_anal_done',
      minCorruption: 65,
      prevFlag: 'intimacy_sex_done',
      label: 'Anal',
      icon: '🔥',
      timeCost: 'sex',
      image: IMG.suspicious,
    },
  ];

  const INTIMACY_ROOMS = ['bedroom', 'living', 'bathroom'];

  const wifeHere = () => LocationEngine.current() === GameState.get('wife.location');

  const getCorruption = () => StatSystem.get('wife', 'corruption');

  const dailyKey = (tierId) => `intimacy_${tierId}_day_${GameState.get('time.day')}`;

  const wasDoneToday = (tierId) => GameState.getFlag(dailyKey(tierId));

  const getTier = (id) => TIERS.find((t) => t.id === id);

  const getBlockReason = (tier) => {
    const c = getCorruption();
    if (c < tier.minCorruption) {
      return `Yozlaşma ${tier.minCorruption}+ gerekli (şu an ${Math.round(c)})`;
    }
    if (tier.prevFlag && !GameState.getFlag(tier.prevFlag)) {
      const prev = TIERS.find((t) => t.flag === tier.prevFlag);
      return `Önce «${prev?.label || 'önceki adım'}» tamamlanmalı`;
    }
    if (wasDoneToday(tier.id)) {
      return 'Bugün bu sahneyi zaten oynadın';
    }
    return null;
  };

  const canPlay = (tier) => !getBlockReason(tier);

  const getUnlockedTiers = () => TIERS.filter((t) => canPlay(t));

  const getNextLockedTier = () => {
    for (const t of TIERS) {
      if (!GameState.getFlag(t.flag)) return t;
    }
    return null;
  };

  const wifeName = () => GameState.get('wife.name') || 'Elif';

  const locBg = () => {
    const loc = LocationEngine.getData(LocationEngine.current());
    return { bg: loc?.id || 'bedroom', bgImg: loc?.bgImg || 'assets/bg/bedroom.jpg' };
  };

  const showVn = (payload) => {
    UIRenderer.showScene({
      ...locBg(),
      image: payload.image || null,
      narrator: payload.narrator || null,
      dialogues: payload.dialogues || [],
      actions: (payload.actions || []).map((a) => ({
        ...a,
        onClick: () => handleAction(a.id),
      })),
    });
  };

  const openMenu = (actionDef) => {
    if (!GameState.getFlag('nameChosen')) return false;
    if (!wifeHere()) {
      UIRenderer.notify('Eş burada değil', `${wifeName()} başka odada.`);
      return true;
    }
    if (!INTIMACY_ROOMS.includes(LocationEngine.current())) {
      UIRenderer.notify('Uygun değil', 'Yakınlık sahneleri yatak odası, salon veya banyoda.');
      return true;
    }

    if (actionDef?.timeCost) TimeSystem.advance(actionDef.timeCost);

    const unlocked = getUnlockedTiers();
    const nextLocked = getNextLockedTier();
    const c = Math.round(getCorruption());
    const tier = StatSystem.getSlutTier();

    const actions = [];

    if (unlocked.length === 0 && (!nextLocked || getBlockReason(nextLocked))) {
      showVn({
        image: IMG.neutral,
        narrator: `${wifeName()} sana bakıyor — mesafe hâlâ var.`,
        dialogues: [
          { char: 'wife', text: '"Can... bugün değil. Biraz yorgunum."' },
          { char: 'player', text: `(Yozlaşma: ${c} — ${tier.label}. Daha fazla olay / zaman gerek.)` },
        ],
        actions: [{ id: 'intimacy_menu_back', label: 'Tamam', icon: '↩' }],
      });
      return true;
    }

    unlocked.forEach((t, i) => {
      actions.push({
        id: `intimacy_start_${t.id}`,
        label: t.label,
        icon: t.icon,
        _idx: i,
      });
    });

    if (nextLocked) {
      const why = getBlockReason(nextLocked);
      actions.push({
        id: 'intimacy_locked_hint',
        label: `🔒 Sırada: ${nextLocked.label}`,
        icon: '🔒',
        lockedHint: why,
      });
    }

    actions.push({ id: 'intimacy_menu_back', label: 'Vazgeç', icon: '↩', isBack: true });

    showVn({
      image: IMG.neutral,
      narrator: `${wifeName()} yanında. Yozlaşma ${c}% — ${tier.label}.`,
      dialogues: [
        { char: 'wife', text: '"Ne istiyorsun?"' },
        { char: 'player', text: '(Açılan sahneler sırayla ilerler; her biri günde bir kez.)' },
      ],
      actions,
    });
    return true;
  };

  const finishTier = (tierId, statDeltas = {}) => {
    const tier = getTier(tierId);
    if (!tier) return;

    GameState.setFlag(tier.flag, true);
    GameState.setFlag(dailyKey(tierId), true);

    if (statDeltas.love) StatSystem.add('wife', 'love', statDeltas.love, { notify: false });
    if (statDeltas.corruption) StatSystem.add('wife', 'corruption', statDeltas.corruption, { notify: false });
    if (statDeltas.horniness) StatSystem.add('wife', 'horniness', statDeltas.horniness, { notify: false });
    if (statDeltas.cuck) StatSystem.add('player', 'cuck', statDeltas.cuck, { notify: false });
    if (statDeltas.alpha) StatSystem.add('player', 'alpha', statDeltas.alpha, { notify: false });

    GameState.addEnergy(-12);

    const next = TIERS[TIERS.findIndex((t) => t.id === tierId) + 1];
    UIRenderer.notify('Yakınlık', `${tier.label} tamamlandı.`);
    if (next && getCorruption() >= next.minCorruption && GameState.getFlag(tier.flag)) {
      setTimeout(() => {
        UIRenderer.notify('Yeni sahne', `Yozlaşma yeterliyse «${next.label}» menüde açılır.`);
      }, 900);
    }

    UIRenderer.renderLocation(LocationEngine.current(), { force: true });
  };

  const SCRIPTS = {
    tease: () => {
      showVn({
        image: IMG.neutral,
        narrator: 'Işığı kısıyorsun. Önce dudaklar — sonra boyun, sonra bel.',
        dialogues: [
          { char: 'wife', text: '"Hmm... yavaş."' },
          { char: 'player', text: '(İlk kez bu kadar istekli — telefonu kenara bırakıyor.)' },
        ],
        actions: [{ id: 'intimacy_scene_tease_2', label: 'Devam et', icon: '▶' }],
      });
    },
    tease_2: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Ellerin teninde geziniyor. Nefesi hızlanıyor; gözleri kapalı.',
        dialogues: [
          { char: 'wife', text: '"Can... bu gece sadece biz."' },
        ],
        actions: [
          { id: 'intimacy_finish_tease', label: 'Öpüşmeyi bitir', icon: '💋' },
        ],
      });
    },

    handjob: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Yatağın kenarında oturuyorsun. Elini tutup yönlendiriyor — utangaç ama kararlı.',
        dialogues: [
          { char: 'wife', text: '"Böyle mi...?"' },
          { char: 'player', text: '"Evet. Bana bak."' },
        ],
        actions: [{ id: 'intimacy_scene_hj_2', label: 'Devam et', icon: '▶' }],
      });
    },
    hj_2: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Ritim tutuyor. İnlemesi odada yankılanıyor; dış dünya uzak.',
        dialogues: [
          { char: 'wife', text: '"Durma... tam orada."' },
        ],
        actions: [
          { id: 'intimacy_finish_handjob', label: 'Bitir', icon: '✓' },
          { id: 'intimacy_hj_cuck_fantasy', label: 'Başkasını hayal et (cuck)', icon: '👁' },
        ],
      });
    },
    hj_cuck: () => {
      showVn({
        image: IMG.suspicious,
        narrator: 'Gözleri kapalı — kiminle hayal ettiğini sormuyorsun. Sen sadece devam ediyorsun.',
        dialogues: [
          { char: 'player', text: '(Evans mı? Bilinmeyen numara mı? İçinde acı ve heyecan.)' },
        ],
        actions: [{ id: 'intimacy_finish_handjob_cuck', label: 'Sessizce bitir', icon: '↩' }],
      });
    },

    blowjob: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Dizlerinin hizasına iniyor. Bakışı farklı — artık utanmıyor.',
        dialogues: [
          { char: 'wife', text: '"Sen istedin... ben de istiyorum."' },
        ],
        actions: [{ id: 'intimacy_scene_bj_2', label: 'Devam et', icon: '▶' }],
      });
    },
    bj_2: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Ağzı sıcak ve istekli. Saçlarına dokunuyorsun; o ritmi belirliyor.',
        dialogues: [
          { char: 'wife', text: '(Gözleri yukarıda — kontrol sende değil, onda.)' },
        ],
        actions: [{ id: 'intimacy_finish_blowjob', label: 'Bitir', icon: '✓' }],
      });
    },

    sex: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Çarşaflar karışıyor. İlk girişte ikisi de duraksıyor — sonra hızlanıyor.',
        dialogues: [
          { char: 'wife', text: '"Can... içime..."' },
          { char: 'player', text: '"Seni istiyorum."' },
        ],
        actions: [{ id: 'intimacy_scene_sex_2', label: 'Devam et', icon: '▶' }],
      });
    },
    sex_2: () => {
      showVn({
        image: IMG.happy,
        narrator: 'Yatak gıcırdıyor. Ter ve nefes — evlilik yatağında yabancı bir ateş.',
        dialogues: [
          { char: 'wife', text: '"Daha sert... evet..."' },
        ],
        actions: [
          { id: 'intimacy_finish_sex', label: 'Birlikte bitir', icon: '❤️' },
          { id: 'intimacy_sex_deny_climax', label: 'Onu durdur (alfa)', icon: '🛑' },
        ],
      });
    },
    sex_deny: () => {
      showVn({
        image: IMG.suspicious,
        narrator: 'Son anda çekiyorsun. Şaşkın — sonra öfkeli bir kıvılcım.',
        dialogues: [
          { char: 'wife', text: '"Ciddi misin?!"' },
          { char: 'player', text: '"Önce bana dürüst ol."' },
        ],
        actions: [{ id: 'intimacy_finish_sex_alpha', label: 'Konuşarak bitir', icon: '↩' }],
      });
    },

    anal: () => {
      showVn({
        image: IMG.suspicious,
        narrator: 'Sınırı aşıyorsunuz. Yavaş başlıyorsunuz — yağ, nefes, güven kelimesi.',
        dialogues: [
          { char: 'wife', text: '"Yavaş... tamam, devam."' },
          { char: 'player', text: '(Yozlaşma zirvede — bu evlilik artık eski değil.)' },
        ],
        actions: [{ id: 'intimacy_scene_anal_2', label: 'Devam et', icon: '▶' }],
      });
    },
    anal_2: () => {
      showVn({
        image: IMG.suspicious,
        narrator: 'Acı ve zevk iç içe. O inliyor; sen hem sahipleniyor hem kaybediyorsun.',
        dialogues: [
          { char: 'wife', text: '"Can... kimseye söyleme."' },
        ],
        actions: [{ id: 'intimacy_finish_anal', label: 'Sahneyi bitir', icon: '✓' }],
      });
    },
  };

  const startTier = (tierId) => {
    const tier = getTier(tierId);
    if (!tier || !canPlay(tier)) {
      UIRenderer.notify('Kilitli', getBlockReason(tier) || 'Bu sahne açık değil.');
      return true;
    }
    if (tier.timeCost) TimeSystem.advance(tier.timeCost);

    const fn = {
      tease: SCRIPTS.tease,
      handjob: SCRIPTS.handjob,
      blowjob: SCRIPTS.blowjob,
      sex: SCRIPTS.sex,
      anal: SCRIPTS.anal,
    }[tierId];
    if (fn) fn();
    return true;
  };

  const handleAction = (actionId) => {
    if (actionId === 'intimacy_menu' || actionId === 'sex_wife') {
      return openMenu({ timeCost: null });
    }
    if (actionId === 'intimacy_menu_back') {
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      return true;
    }
    if (actionId === 'intimacy_locked_hint') {
      const next = getNextLockedTier();
      UIRenderer.notify('Kilitli sahne', next ? getBlockReason(next) : '—');
      return true;
    }

    if (actionId.startsWith('intimacy_start_')) {
      return startTier(actionId.slice(15));
    }

    const sceneMap = {
      intimacy_scene_tease_2: SCRIPTS.tease_2,
      intimacy_scene_hj_2: SCRIPTS.hj_2,
      intimacy_hj_cuck_fantasy: SCRIPTS.hj_cuck,
      intimacy_scene_bj_2: SCRIPTS.bj_2,
      intimacy_scene_sex_2: SCRIPTS.sex_2,
      intimacy_sex_deny_climax: SCRIPTS.sex_deny,
      intimacy_scene_anal_2: SCRIPTS.anal_2,
    };
    if (sceneMap[actionId]) {
      sceneMap[actionId]();
      return true;
    }

    const finishMap = {
      intimacy_finish_tease: ['tease', { love: 4, horniness: 6, corruption: 3 }],
      intimacy_finish_handjob: ['handjob', { love: 3, horniness: 8, corruption: 5 }],
      intimacy_finish_handjob_cuck: ['handjob', { love: 2, horniness: 6, corruption: 7, cuck: 6 }],
      intimacy_finish_blowjob: ['blowjob', { love: 4, horniness: 10, corruption: 8 }],
      intimacy_finish_sex: ['sex', { love: 5, horniness: 12, corruption: 10 }],
      intimacy_finish_sex_alpha: ['sex', { love: -2, horniness: 4, corruption: 6, alpha: 5 }],
      intimacy_finish_anal: ['anal', { love: 3, horniness: 14, corruption: 12, cuck: 3 }],
    };
    if (finishMap[actionId]) {
      const [id, stats] = finishMap[actionId];
      finishTier(id, stats);
      return true;
    }

    return false;
  };

  const getWifeActions = (locId) => {
    if (!INTIMACY_ROOMS.includes(locId)) return [];
    if (!wifeHere()) return [];
    const c = getCorruption();
    const unlocked = getUnlockedTiers();
    const next = getNextLockedTier();
    let label = 'Yakınlaş';
    if (unlocked.length) {
      label = `Yakınlaş (${unlocked.length} sahne)`;
    } else if (next) {
      label = `Yakınlaş 🔒 ${next.minCorruption}%`;
    }
    return [{
      id: 'intimacy_menu',
      label,
      icon: '❤️',
      timeCost: 'talk',
      isWife: true,
      isIntimacy: true,
    }];
  };

  const getProgressSummary = () => {
    const done = TIERS.filter((t) => GameState.getFlag(t.flag)).length;
    return { done, total: TIERS.length, corruption: Math.round(getCorruption()) };
  };

  const getObjectiveHint = () => {
    const next = getNextLockedTier();
    if (!next) return null;
    if (GameState.getFlag(next.flag)) return null;
    const why = getBlockReason(next);
    if (!why || why.includes('Bugün')) return null;
    if (wifeHere() && INTIMACY_ROOMS.includes(LocationEngine.current()) && canPlay(next)) {
      return `Yakınlaş: «${next.label}» hazır`;
    }
    return `Yakınlaş: ${why}`;
  };

  return {
    TIERS,
    getWifeActions,
    openMenu,
    handleAction,
    getUnlockedTiers,
    getNextLockedTier,
    getProgressSummary,
    getObjectiveHint,
    canPlay,
    getBlockReason,
  };
})();
