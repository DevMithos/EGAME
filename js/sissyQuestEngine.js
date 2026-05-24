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
      setTimeout(() => UIRenderer.notify('Epilog', 'Salonda «Sissy epilogu» aksiyonunu kullan.'), 1200);
    }
  };

  const canShowEpilogue = () =>
    isActive()
    && GameState.getFlag('sissy_q5_done')
    && !GameState.getFlag('sissy_epilogue_seen')
    && ['living', 'bedroom'].includes(LocationEngine.current());

  const startEpilogue = () => {
    if (!canShowEpilogue()) return false;
    UIRenderer.showScene({
      bg: 'living',
      bgImg: 'assets/bg/living.jpg',
      image: null,
      narrator: 'Akşam. Evans mesaj attı — «Kapı açık. Gel.» Eşin işte. Sen evdesin.',
      dialogues: [
        { char: 'player', text: '(Aynada kendine baktın. Günlük kıyafet — ama içinde farklı hissediyorsun.)' },
        { char: 'player', text: '"Belki sadece konuşmak için..."' },
      ],
      actions: [
        { id: 'sissy_epi_open', label: 'Kapıyı aç — Evans içeri girsin', icon: '🚪' },
        { id: 'sissy_epi_hide', label: 'Mesajı sil — gardıroba saklan', icon: '👗' },
      ],
    });
    return true;
  };

  const finishEpilogue = (caught) => {
    GameState.setFlag('sissy_epilogue_seen', true);
    StatSystem.add('player', 'sissy', caught ? 10 : 6, { notify: true });
    if (caught) StatSystem.add('player', 'cuck', 4, { notify: false });
    UIRenderer.showScene({
      bg: caught ? 'living' : 'bedroom',
      bgImg: caught ? 'assets/bg/living.jpg' : 'assets/bg/bedroom.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: caught
        ? 'Evans seni iç çamaşırıyla yakaladı. Gülüyor — eşinin adını söylüyor.'
        : 'Gardıropta saklandın. Evans kapıda bekledi — sonra gitti. Mesaj: «Yarın.»',
      dialogues: caught
        ? [
          { char: 'boss', text: '"Can... ilginç bir kocaymış. Belki eşinle konuşuruz."' },
          { char: 'player', text: '(Utanç — ama vücudun titriyor. Ne istediğini artık biliyorsun.)' },
        ]
        : [
          { char: 'player', text: '"Henüz değil. Ama bir gün kapıyı açacağım."' },
        ],
      actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
    });
    UIRenderer.notify('Bölüm 5', 'Sissy epilogu tamamlandı.');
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
    if (canShowEpilogue() && ['living', 'bedroom'].includes(locId)) {
      actions.push({
        id: 'sissy_start_epilogue',
        label: 'Epilog: Evans mesajı (Bölüm 5)',
        icon: '🚪',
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
      case 'sissy_start_epilogue':
        return startEpilogue();
      case 'sissy_epi_open':
        finishEpilogue(true);
        return true;
      case 'sissy_epi_hide':
        finishEpilogue(false);
        return true;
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
    canShowEpilogue,
    startEpilogue,
  };
})();
