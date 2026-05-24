/**
 * Görev ağacı — rota bazlı numaralı görevler, istatistik eşikleriyle kilit açma.
 */
const QuestSystem = (() => {
  const CUCK_THRESH_Q5 = 30;

  const DEFINITIONS = {
    cuck: [
      { id: 'cuck_q1', num: 1, title: 'Boyun eğen yolu', desc: 'İzle ve kabul et rotasını seç.',
        complete: () => GameState.get('quests.activeRoute') === 'cuck' && GameState.getFlag('routeChosen') },
      { id: 'cuck_q2', num: 2, title: 'İzleme planı', desc: 'Ev izleme fikrini araştır.',
        complete: () => GameState.getFlag('knowsAboutSpyCam') },
      { id: 'cuck_q3', num: 3, title: 'Kurulum', desc: 'Kamera al ve evde kur.',
        complete: () =>
          (GameState.getFlag('ownsSpyCam') || InventorySystem.hasItem('hidden_cam_kit'))
          && GameState.getFlag('cuck_cams_installed') },
      { id: 'cuck_q4', num: 4, title: 'İlk gizli izleme', desc: 'Ofiste Evans ile yakınlaşmayı izle ve sessiz kal.',
        complete: () => (GameState.get('voyeur_watch_count') || 0) >= 1 },
      { id: 'cuck_q5', num: 5, title: 'Derin teslimiyet', desc: 'Boyun Eğme 30+ iken ofiste tekrar izle.',
        unlock: () => StatSystem.get('player', 'cuck') >= CUCK_THRESH_Q5,
        complete: () => GameState.getFlag('cuck_q5_done') },
    ],
    alpha: [
      { id: 'alpha_q1', num: 1, title: 'Alfa yolu', desc: 'Kontrolü ele al.',
        complete: () => GameState.get('quests.activeRoute') === 'alpha' && GameState.getFlag('routeChosen') },
      { id: 'alpha_q2', num: 2, title: 'Evans dosyası', desc: 'Patronu araştır.',
        complete: () => GameState.getFlag('researchedEvans') },
      { id: 'alpha_q3', num: 3, title: 'Dedektif', desc: 'Özel dedektif seçeneklerini incele.',
        complete: () => GameState.getFlag('alphaPIResearched') },
      { id: 'alpha_q4', num: 4, title: 'Savaş sandığı', desc: 'En az $800 biriktir ve dedektifi tut.',
        complete: () => GameState.getFlag('alpha_pi_hired') },
      { id: 'alpha_q5', num: 5, title: 'Yüzleşme', desc: 'Alfa 25+ ve patron katına git.',
        unlock: () => StatSystem.get('player', 'alpha') >= 25,
        complete: () => GameState.getFlag('alpha_q5_done') },
    ],
    sissy: [
      { id: 'sissy_q1', num: 1, title: 'Sissy yolu', desc: 'İçindeki sesi dinle.',
        complete: () => GameState.get('quests.activeRoute') === 'sissy' && GameState.getFlag('routeChosen') },
      { id: 'sissy_q2', num: 2, title: 'Gardırop', desc: 'Gardırop sahnesini oyna.',
        complete: () => GameState.getFlag('sissyWardrobeSeen') },
      { id: 'sissy_q3', num: 3, title: 'İlk adım', desc: 'Aynada kendini dene.',
        complete: () => GameState.getFlag('sissyFirstStep') },
      { id: 'sissy_q4', num: 4, title: 'Gizlilik', desc: 'Sissy puanı 15+.',
        unlock: () => StatSystem.get('player', 'sissy') >= 15,
        complete: () => StatSystem.get('player', 'sissy') >= 15 },
      { id: 'sissy_q5', num: 5, title: 'Açığa çıkma', desc: 'Sissy 35+ ve AVM\'den kıyafet al.',
        unlock: () => StatSystem.get('player', 'sissy') >= 35,
        complete: () => GameState.getFlag('sissy_q5_done') },
    ],
  };

  const getRoute = () => GameState.get('quests.activeRoute');

  const getList = (route) => DEFINITIONS[route] || [];

  const isUnlocked = (quest) => {
    if (!quest.unlock) return true;
    return quest.unlock();
  };

  const isComplete = (quest) => quest.complete();

  const getStatus = (quest) => {
    if (isComplete(quest)) return 'complete';
    if (!isUnlocked(quest)) return 'locked';
    const route = getRoute();
    const list = getList(route);
    const idx = list.findIndex((q) => q.id === quest.id);
    if (idx <= 0) return 'active';
    const prev = list[idx - 1];
    if (prev && !isComplete(prev)) return 'locked';
    return 'active';
  };

  const getActiveQuest = () => {
    const route = getRoute();
    if (!route) return null;
    return getList(route).find((q) => getStatus(q) === 'active') || null;
  };

  let _prevCompleted = [];

  const syncCompleted = () => {
    const route = getRoute();
    if (!route) return;
    const completed = [];
    for (const q of getList(route)) {
      if (isComplete(q)) completed.push(q.id);
    }
    const newly = completed.filter((id) => !_prevCompleted.includes(id));
    newly.forEach((id) => {
      if (route === 'cuck' && typeof CuckQuestEngine !== 'undefined') {
        CuckQuestEngine.onQuestCompleted(id);
      } else if (route === 'alpha' && typeof AlphaQuestEngine !== 'undefined') {
        AlphaQuestEngine.onQuestCompleted(id);
      } else if (route === 'sissy' && typeof SissyQuestEngine !== 'undefined') {
        SissyQuestEngine.onQuestCompleted(id);
      } else {
        const q = getList(route).find((x) => x.id === id);
        if (q) UIRenderer.notify('Görev tamamlandı', `${q.num}. ${q.title}`);
      }
    });
    _prevCompleted = completed.slice();
    GameState.set('quests.completed', completed);
    const active = getActiveQuest();
    GameState.set('quests.currentId', active ? active.id : null);
  };

  const onStatChange = (cat, name, value) => {
    if (cat === 'player' && name === 'cuck' && value >= CUCK_THRESH_Q5) {
      if (!GameState.getFlag('cuck_q5_unlocked')) {
        GameState.setFlag('cuck_q5_unlocked', true);
        UIRenderer.notify('Görev açıldı', 'Boyun Eğme 30 — 5. görev: Derin teslimiyet');
      }
    }
    syncCompleted();
  };

  const completeById = (id) => {
    if (id === 'cuck_q5_done') GameState.setFlag('cuck_q5_done', true);
    if (id === 'alpha_q5_done') GameState.setFlag('alpha_q5_done', true);
    if (id === 'sissy_q5_done') GameState.setFlag('sissy_q5_done', true);
    syncCompleted();
  };

  EventBus.on('flagChanged', syncCompleted);
  EventBus.on('gameLoaded', () => {
    StatSystem.resetThresholdMemory();
    _prevCompleted = [];
    syncCompleted();
  });

  return {
    DEFINITIONS,
    CUCK_THRESH_Q5,
    getRoute,
    getList,
    getStatus,
    getActiveQuest,
    isUnlocked,
    isComplete,
    syncCompleted,
    onStatChange,
    completeById,
  };
})();
