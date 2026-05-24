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
      setTimeout(() => UIRenderer.notify('Epilog', 'Salon veya çalışma odasında «Alfa epilogu» aksiyonunu kullan.'), 1200);
    }
  };

  const canHirePI = () =>
    isActive()
    && GameState.getFlag('alphaPIResearched')
    && !GameState.getFlag('alpha_pi_hired')
    && (GameState.get('money') || 0) >= 800;

  const hirePI = () => {
    if (!canHirePI()) {
      UIRenderer.notify('Yetersiz para', '$800 gerekiyor. Ofiste çalış veya tasarruf et.');
      return false;
    }
    GameState.addMoney(-800);
    GameState.setFlag('alpha_pi_hired', true);
    GameState.setFlag('hasPIReport', true);
    StatSystem.add('player', 'alpha', 5, { notify: true });
    QuestSystem.syncCompleted();
    TimeSystem.advance('browse');
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: 'Üç gün sonra zarf geliyor. CD + fotoğraflar: otel lobisi, apartman girişi, Evans\'ın arabası.',
      dialogues: [
        { char: 'player', text: '"Çarşamba 11:43 — Meridian otel. Perşembe 19:18 — onun binası."' },
        { char: 'player', text: '"Artık tahmin değil. Kanıt."' },
      ],
      actions: [
        { id: 'alpha_pi_report_done', label: 'Dosyayı sakla — yüzleşmeye hazırlan', icon: '📁' },
      ],
    });
    return true;
  };

  const canShowEpilogue = () =>
    isActive()
    && GameState.getFlag('alpha_q5_done')
    && !GameState.getFlag('alpha_epilogue_seen')
    && ['living', 'study'].includes(LocationEngine.current());

  const startEpilogue = () => {
    if (!canShowEpilogue()) return false;
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Yönetici katında yüzleşme bitti. Evans masanın arkasında — sen ayaktasın.',
      dialogues: [
        { char: 'boss', text: '"Dosyaların yok. PI\'nın CD\'si de yok. Sadece sen, ben — ve eşin."' },
        { char: 'player', text: '"Biliyorum ne yaptığını. Artık sessiz kalmayacağım."' },
        { char: 'boss', text: '"Bakalım. Pazartesi HR\'a gidersen — ikimiz de kaybederiz. Seç."' },
      ],
      actions: [
        { id: 'alpha_epi_confront', label: 'HR\'a git — dosyayı teslim et', icon: '⚖' },
        { id: 'alpha_epi_deal', label: 'Anlaşma teklif et — borç karşılığı ayrılık', icon: '🤝' },
      ],
    });
    return true;
  };

  const finishEpilogue = (path) => {
    GameState.setFlag('alpha_epilogue_seen', true);
    StatSystem.add('player', 'alpha', path === 'confront' ? 8 : 5, { notify: true });
    StatSystem.add('player', 'respect', path === 'confront' ? 6 : 3, { notify: false });
    UIRenderer.showScene({
      bg: 'living',
      bgImg: 'assets/bg/living.jpg',
      image: null,
      narrator: path === 'confront'
        ? 'HR dosyayı aldı. Evans «izinli» sayıldı. Eşin gözlerinde korku — ve garip bir saygı.'
        : 'Anlaşma imzalandı. Borç donduruldu. Evans gülümsedi — «Akıllı adamdın» dedi.',
      dialogues: [
        { char: 'player', text: path === 'confront'
          ? '"Bedel ödendi. Ama en azından sessiz değilim."'
          : '"Kazandım mı kaybettim mi — henüz bilmiyorum."' },
      ],
      actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
    });
    UIRenderer.notify('Bölüm 5', 'Alfa epilogu tamamlandı.');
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
    if (!isActive()) return [];
    const actions = [];
    if (locId === 'study') {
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
      } else if (canHirePI()) {
        actions.push({
          id: 'alpha_hire_pi',
          label: 'Dedektifi tut — $800 (Görev 4)',
          icon: '💵',
          timeCost: 'browse',
          isAlphaQuest: true,
        });
      }
    }
    if (canShowEpilogue() && ['living', 'study'].includes(locId)) {
      actions.push({
        id: 'alpha_start_epilogue',
        label: 'Epilog: Evans yüzleşmesi (Bölüm 5)',
        icon: '⚖',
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
      case 'alpha_hire_pi':
        return hirePI();
      case 'alpha_pi_report_done':
        UIRenderer.renderLocation(LocationEngine.current(), { force: true });
        return true;
      case 'alpha_start_epilogue':
        return startEpilogue();
      case 'alpha_epi_confront':
        finishEpilogue('confront');
        return true;
      case 'alpha_epi_deal':
        finishEpilogue('deal');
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
    canHirePI,
    hirePI,
    canShowEpilogue,
    startEpilogue,
  };
})();
