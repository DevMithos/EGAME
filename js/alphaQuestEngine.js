/**
 * Alfa rotası — çalışma odası araştırma ve görev ipuçları.
 */
const AlphaQuestEngine = (() => {
  const isActive = () =>
    GameState.get('quests.activeRoute') === 'alpha' && GameState.getFlag('routeChosen');

  const QUEST_HINTS = {
    alpha_q1: 'Hikâyede Alfa yolunu seç veya rota sahnesini bitir.',
    alpha_q2: 'Çalışma odası → Bilgisayar ile Evans dosyasını araştır.',
    alpha_q3: 'Çalışma odasında özel dedektif seçeneklerine bak.',
    alpha_q4: 'Ofiste çalış (+$100) veya mağazalardan tasarruf et — $800 hedef.',
    alpha_q5: 'Alfa 25+ olunca ofiste asansör → Yönetici katı.',
  };

  const onQuestCompleted = (questId) => {
    const q = QuestSystem.getList('alpha').find((x) => x.id === questId);
    if (!q) return;
    UIRenderer.notify(`✓ Görev ${q.num} tamamlandı`, q.title);
    const next = QuestSystem.getActiveQuest();
    if (next && QUEST_HINTS[next.id]) {
      setTimeout(() => UIRenderer.notify('Sıradaki adım', QUEST_HINTS[next.id]), 1200);
    } else if (questId === 'alpha_q5') {
      setTimeout(() => UIRenderer.notify('Bölüm tamamlandı', 'Alfa görev zinciri bitti. Yeni sahneler yakında.'), 1200);
    }
  };

  const advanceEvansResearch = () => {
    if (!isActive() || GameState.getFlag('researchedEvans')) {
      UIRenderer.notify('Bilgisayar', 'Evans hakkında zaten yeterli notun var.');
      return;
    }
    TimeSystem.advance('browse');
    GameState.setFlag('researchedEvans', true);
    StatSystem.add('player', 'alpha', 4, { notify: true });
    StatSystem.add('player', 'intelligence', 3, { notify: false });
    QuestSystem.syncCompleted();
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Richard Evans. 52 yaşında. İki kez boşanmış. 18 ayda üç eski sekreter Meridian\'dan ayrılmış.',
      dialogues: [
        { char: 'player', text: `"${GameState.get('wife.name')} sekiz aydır orada."` },
        { char: 'player', text: '"O binanın içine girmem lazım."' },
      ],
      actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
    });
  };

  const advancePIResearch = () => {
    if (!isActive() || !GameState.getFlag('researchedEvans')) {
      UIRenderer.notify('Önce Evans', 'Önce patronu araştır.');
      return;
    }
    if (GameState.getFlag('alphaPIResearched')) {
      UIRenderer.notify('Dedektif', 'PI seçeneklerini zaten inceledin.');
      return;
    }
    TimeSystem.advance('browse');
    GameState.setFlag('alphaPIResearched', true);
    StatSystem.add('player', 'alpha', 3, { notify: true });
    QuestSystem.syncCompleted();
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: null,
      narrator: 'Bölgedeki özel dedektifler. "Gizli kurumsal ve aile içi davalar" — haftalık gözetleme $800.',
      dialogues: [{ char: 'player', text: '"Parayı biriktirirsem tutabilirim."' }],
      actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
    });
  };

  const getExtraActions = (locId) => {
    if (!isActive() || locId !== 'study') return [];
    const actions = [];
    if (!GameState.getFlag('researchedEvans')) {
      actions.push({
        id: 'alpha_research_evans',
        label: 'Evans dosyasını araştır (Görev 2)',
        icon: '🔍',
        timeCost: 'browse',
        isAlphaQuest: true,
      });
    } else if (!GameState.getFlag('alphaPIResearched')) {
      actions.push({
        id: 'alpha_research_pi',
        label: 'Özel dedektif seçenekleri (Görev 3)',
        icon: '🕵',
        timeCost: 'browse',
        isAlphaQuest: true,
      });
    }
    return actions;
  };

  const handleAction = (actionId) => {
    switch (actionId) {
      case 'alpha_research_evans':
        advanceEvansResearch();
        return true;
      case 'alpha_research_pi':
        advancePIResearch();
        return true;
      default:
        return false;
    }
  };

  const getActiveHint = () => {
    const q = QuestSystem.getActiveQuest();
    if (!q || GameState.get('quests.activeRoute') !== 'alpha') return null;
    return QUEST_HINTS[q.id] || null;
  };

  return {
    isActive,
    onQuestCompleted,
    handleAction,
    getExtraActions,
    getActiveHint,
    advanceEvansResearch,
    advancePIResearch,
  };
})();
