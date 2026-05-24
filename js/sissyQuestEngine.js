/**
 * Sissy rotası — gardırop / ayna serbest oyun aksiyonları.
 */
const SissyQuestEngine = (() => {
  const isActive = () =>
    GameState.get('quests.activeRoute') === 'sissy' && GameState.getFlag('routeChosen');

  const QUEST_HINTS = {
    sissy_q1: 'Hikâyede Sissy yolunu seç.',
    sissy_q2: 'Yatak odası → Gardırop veya hikâye gardırop sahnesi.',
    sissy_q3: 'Gardırop sonrası banyo → Aynaya bak veya hikâye "Bir şey dene".',
    sissy_q4: 'Sissy puanını 15+ yap (ayna, gardırop, AVM alışverişi).',
    sissy_q5: 'Sissy 35+ olunca AVM → Giyim → Günlük kıyafet al.',
  };

  const onQuestCompleted = (questId) => {
    const q = QuestSystem.getList('sissy').find((x) => x.id === questId);
    if (!q) return;
    UIRenderer.notify(`✓ Görev ${q.num} tamamlandı`, q.title);
    const next = QuestSystem.getActiveQuest();
    if (next && QUEST_HINTS[next.id]) {
      setTimeout(() => UIRenderer.notify('Sıradaki adım', QUEST_HINTS[next.id]), 1200);
    } else if (questId === 'sissy_q5') {
      setTimeout(() => UIRenderer.notify('Bölüm tamamlandı', 'Sissy görev zinciri bitti.'), 1200);
    }
  };

  const openWardrobe = () => {
    if (!isActive() || GameState.getFlag('sissyWardrobeSeen')) return false;
    TimeSystem.advance('browse');
    GameState.setFlag('sissyWardrobeSeen', true);
    StatSystem.add('player', 'sissy', 5, { notify: true });
    QuestSystem.syncCompleted();
    UIRenderer.showScene({
      bg: 'bedroom',
      bgImg: 'assets/bg/bedroom.jpg',
      image: null,
      narrator: 'Elbiseleri. İç çamaşırları. Gerekenden uzun süre orada duruyorsun.',
      dialogues: [{ char: 'player', text: '"Ne yapıyorum ben?"' }],
      actions: [
        { id: 'sissy_try_mirror', label: 'Aynaya git, bir şey dene', icon: '👗' },
        { id: 'return_room', label: 'Kapat', icon: '↩' },
      ],
    });
    return true;
  };

  const tryMirror = () => {
    if (!isActive() || GameState.getFlag('sissyFirstStep')) return false;
    if (!GameState.getFlag('sissyWardrobeSeen')) {
      UIRenderer.notify('Önce gardırop', 'Yatak odasında gardıroba bak.');
      return false;
    }
    TimeSystem.advance('browse');
    GameState.setFlag('sissyFirstStep', true);
    StatSystem.add('player', 'sissy', 10, { notify: true });
    QuestSystem.syncCompleted();
    UIRenderer.showScene({
      bg: 'bathroom',
      bgImg: 'assets/bg/bathroom.jpg',
      image: null,
      narrator: 'Aynanın karşısında duruyorsun. Beklediğinden iyi oturuyor.',
      dialogues: [{ char: 'player', text: '"Ben buyum. Belki hep buydum."' }],
      actions: [{ id: 'return_room', label: 'Üstünü değiştir', icon: '↩' }],
    });
    return true;
  };

  const getExtraActions = (locId) => {
    if (!isActive()) return [];
    const actions = [];
    if (locId === 'bedroom' && !GameState.getFlag('sissyWardrobeSeen')) {
      actions.push({
        id: 'sissy_open_wardrobe',
        label: 'Gardırop (Görev 2)',
        icon: '👗',
        timeCost: 'browse',
        isSissyQuest: true,
      });
    }
    if (locId === 'bathroom' && GameState.getFlag('sissyWardrobeSeen') && !GameState.getFlag('sissyFirstStep')) {
      actions.push({
        id: 'sissy_try_mirror',
        label: 'Aynada dene (Görev 3)',
        icon: '🪞',
        timeCost: 'browse',
        isSissyQuest: true,
      });
    }
    return actions;
  };

  const handleAction = (actionId) => {
    switch (actionId) {
      case 'sissy_open_wardrobe':
        return openWardrobe();
      case 'sissy_try_mirror':
        return tryMirror();
      default:
        return false;
    }
  };

  const handleRoomFlavor = (actionId) => {
    if (!isActive()) return false;
    if (actionId === 'wardrobe' && !GameState.getFlag('sissyWardrobeSeen')) {
      return openWardrobe();
    }
    if (actionId === 'mirror' && GameState.getFlag('sissyWardrobeSeen') && !GameState.getFlag('sissyFirstStep')) {
      return tryMirror();
    }
    return false;
  };

  return {
    isActive,
    onQuestCompleted,
    handleAction,
    getExtraActions,
    handleRoomFlavor,
  };
})();
