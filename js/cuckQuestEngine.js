/**
 * Boyun Eğen rotası — 5 görevlik ilerleme, sahneler ve rehber metinleri.
 */
const CuckQuestEngine = (() => {
  const isActive = () =>
    GameState.get('quests.activeRoute') === 'cuck' && GameState.getFlag('routeChosen');

  const homeFeedFlag = () => `cuck_home_feed_day_${GameState.get('time.day')}`;

  const QUEST_HINTS = {
    cuck_q1: 'Çalışma odasında izleme planını araştır veya hikâyede "Ev izleme sistemlerini araştır" seçeneğini kullan.',
    cuck_q2: 'Çalışma odası → Bilgisayar ile gizli kamera sitelerine bak. Sonra AVM → Teknoloji Mağazası.',
    cuck_q3: 'Kameraları satın aldıysan çalışma odasında "Kameraları kur" aksiyonunu kullan.',
    cuck_q4: '09:00–17:00 arası ofise git. Eş işteyken "Koridordan gizlice izle" → İzle ve sessiz kal.',
    cuck_q5: 'Boyun Eğme 30+ olunca ertesi gün ofiste tekrar izle — derin sahne açılır.',
  };

  const onQuestCompleted = (questId) => {
    const q = QuestSystem.getList('cuck').find((x) => x.id === questId);
    if (!q) return;
    UIRenderer.notify(`✓ Görev ${q.num} tamamlandı`, q.title);
    const next = QuestSystem.getActiveQuest();
    if (next && QUEST_HINTS[next.id]) {
      setTimeout(() => UIRenderer.notify('Sıradaki adım', QUEST_HINTS[next.id]), 1200);
    } else if (questId === 'cuck_q5') {
      setTimeout(() => UIRenderer.notify('Bölüm 5', 'Eve dön → Salonda "Epilog: Gece mesajı" aksiyonunu kullan.'), 1200);
    }
  };

  const canInstallCams = () =>
    isActive()
    && (GameState.getFlag('ownsSpyCam')
      || (typeof InventorySystem !== 'undefined' && InventorySystem.hasItem('hidden_cam_kit')))
    && !GameState.getFlag('cuck_cams_installed');

  const canWatchHomeFeed = () =>
    isActive()
    && GameState.getFlag('cuck_cams_installed')
    && !GameState.getFlag(homeFeedFlag());

  const startInstallScene = () => {
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: null,
      narrator: 'Kutudaki kameraları açıyorsun. Salon, yatak odası koridoru, mutfak girişi. Her biri Wi-Fi ile telefonuna bağlanıyor.',
      dialogues: [
        { char: 'player', text: '"Artık her şeyi göreceğim. Görmek istediğim şey bu mu?"' },
      ],
      actions: [
        { id: 'cuck_install_confirm', label: 'Kurulumu bitir', icon: '✓' },
        { id: 'cuck_install_cancel', label: 'Biraz daha bekle', icon: '↩' },
      ],
    });
    return true;
  };

  const startHomeFeed = () => {
    if (!canWatchHomeFeed()) {
      UIRenderer.notify('Kayıt yok', 'Bugün ev kamerası kaydına zaten baktın veya kameralar kurulu değil.');
      return false;
    }
    const s = GameState.getFullState();
  const wifeHome = ['living', 'kitchen', 'bedroom', 'bathroom'].includes(GameState.get('wife.location'));
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: wifeHome ? 'assets/chars/sarah_neutral.jpg' : null,
      narrator: wifeHome
        ? 'Telefondan canlı yayını açıyorsun. Eşin evde — mutfak veya salonda hareket ediyor. Telefonuna bakıyor, gülümsüyor.'
        : 'Kayıtlar boş. Eş işte. Ama gece yarısı kısa bir klip var: kapıya biri gelmiş, tanımadığın bir erkek sesi.',
      dialogues: wifeHome
        ? [
          { char: 'wife', text: '(Ekranda mesaj yazıyor — ekran görünmüyor.)' },
          { char: 'player', text: '"Kime yazıyor?"' },
        ]
        : [
          { char: 'player', text: '"Richard... saat 23:40."' },
        ],
      actions: [
        { id: 'cuck_feed_watch', label: '👁 İzlemeye devam et', icon: '' },
        { id: 'cuck_feed_stop', label: 'Kapat (puan kazanmazsın)', icon: '' },
      ],
    });
    return true;
  };

  const finishHomeFeed = (watched) => {
    GameState.setFlag(homeFeedFlag(), true);
    TimeSystem.advance('browse');
    if (watched) {
      StatSystem.add('player', 'cuck', 4, { notify: true });
      StatSystem.add('wife', 'corruption', 2, { notify: false });
    }
    QuestSystem.syncCompleted();
    UIRenderer.renderLocation(LocationEngine.current(), { force: true });
  };

  const handleAction = (actionId) => {
    switch (actionId) {
      case 'cuck_install_cams':
        return startInstallScene();

      case 'cuck_install_confirm':
        GameState.setFlag('cuck_cams_installed', true);
        StatSystem.add('player', 'cuck', 3, { notify: true });
        QuestSystem.syncCompleted();
        UIRenderer.showScene({
          bg: 'study',
          bgImg: 'assets/bg/study.jpg',
          image: null,
          narrator: 'Kameralar çalışıyor. Telefonunda üç canlı akış — salon, koridor, mutfak girişi.',
          dialogues: [
            { char: 'player', text: '"Artık her şeyi göreceğim."' },
            { char: 'player', text: '(Görev 3 bitti. Sırada ofiste izleme — para biriktirmeyi unutma.)' },
          ],
          actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
        });
        return true;

      case 'cuck_install_cancel':
        UIRenderer.renderLocation(LocationEngine.current(), { force: true });
        return true;

      case 'cuck_watch_home_feed':
        return startHomeFeed();

      case 'cuck_feed_watch':
        finishHomeFeed(true);
        return true;

      case 'cuck_feed_stop':
        finishHomeFeed(false);
        return true;

      case 'cuck_research_pc':
        advanceResearch();
        return true;

      case 'cuck_start_epilogue':
        return startEpilogue();

      case 'cuck_epi_cam':
        if (typeof WifePovEngine !== 'undefined') {
          WifePovEngine.play('cam_live', {
            bg: 'living',
            bgImg: 'assets/bg/living.jpg',
            onReturn: () => {
              UIRenderer.showScene({
                bg: 'study',
                bgImg: 'assets/bg/study.jpg',
                image: 'assets/chars/boss_avatar.jpg',
                narrator: 'Gece 23:12 kaydı. Kapı zili. Tanıdık bir erkek sesi. Eşin gülüyor — sen yatak odasındasın, uyuyormuş gibi yapıyorsun.',
                dialogues: [
                  { char: 'wife', text: '"Sessiz ol, Richard."' },
                  { char: 'player', text: '(Ekranda izliyorsun. Az önce onun gözünden gördün.)' },
                ],
                actions: [{ id: 'cuck_epi_end', label: 'Kaydı kapat', icon: '↩' }],
              });
            },
          });
        } else {
          UIRenderer.showScene({
            bg: 'study',
            bgImg: 'assets/bg/study.jpg',
            image: 'assets/chars/boss_avatar.jpg',
            narrator: 'Gece 23:12 kaydı. Kapı zili. Tanıdık bir erkek sesi. Eşin gülüyor — sen yatak odasındasın, uyuyormuş gibi yapıyorsun.',
            dialogues: [
              { char: 'wife', text: '"Sessiz ol, Richard."' },
              { char: 'player', text: '(Ekranda izliyorsun. Hiçbir şey yapmıyorsun.)' },
            ],
            actions: [{ id: 'cuck_epi_end', label: 'Kaydı kapat', icon: '↩' }],
          });
        }
        return true;

      case 'cuck_epi_end':
        GameState.setFlag('cuck_epilogue_seen', true);
        StatSystem.add('player', 'cuck', 5, { notify: true });
        StatSystem.add('wife', 'corruption', 4, { notify: false });
        UIRenderer.notify('Bölüm 5', 'Boyun Eğen epilogu tamamlandı. Yeni hafta içerikleri yakında.');
        UIRenderer.renderLocation(LocationEngine.current(), { force: true });
        return true;

      default:
        return false;
    }
  };

  const advanceResearch = () => {
    if (!isActive() || GameState.getFlag('knowsAboutSpyCam')) {
      UIRenderer.notify('Bilgisayar', 'Sıradan iş dosyaları. İzleme konusunda araştırmana gerek yok.');
      return;
    }
    TimeSystem.advance('browse');
    GameState.setFlag('knowsAboutSpyCam', true);
    StatSystem.add('player', 'cuck', 4, { notify: true });
    QuestSystem.syncCompleted();
    UIRenderer.showScene({
      bg: 'study',
      bgImg: 'assets/bg/study.jpg',
      image: null,
      narrator: 'Forumlar, ürün incelemeleri, kurulum rehberleri. Hareket sensörlü mini kameralar, bulut kayıt.',
      dialogues: [{ char: 'player', text: '"AVM\'deki teknoloji mağazasında bunlardan alabilirim."' }],
      actions: [{ id: 'return_room', label: 'Devam et', icon: '↩' }],
    });
  };

  const getExtraActions = (locId) => {
    if (!isActive()) return [];
    const actions = [];

    if (locId === 'study') {
      if (canInstallCams()) {
        actions.push({
          id: 'cuck_install_cams',
          label: 'Kameraları kur',
          icon: '📷',
          timeCost: 'browse',
          isCuckQuest: true,
        });
      }
      if (canWatchHomeFeed()) {
        actions.push({
          id: 'cuck_watch_home_feed',
          label: 'Ev kamerası kaydı',
          icon: '📺',
          timeCost: 'browse',
          isCuckQuest: true,
        });
      }
    }

    if (locId === 'living' && canShowEpilogue()) {
      actions.push({
        id: 'cuck_start_epilogue',
        label: 'Epilog: Gece mesajı (Bölüm 5)',
        icon: '📱',
        timeCost: 'browse',
        isCuckQuest: true,
      });
    }

    return actions;
  };

  const getActiveHint = () => {
    const q = QuestSystem.getActiveQuest();
    if (!q || GameState.get('quests.activeRoute') !== 'cuck') return null;
    return QUEST_HINTS[q.id] || null;
  };

  const canShowEpilogue = () =>
    isActive()
    && GameState.getFlag('cuck_q5_done')
    && !GameState.getFlag('cuck_epilogue_seen')
    && ['living', 'study'].includes(LocationEngine.current());

  const startEpilogue = () => {
    if (!canShowEpilogue()) return false;
    UIRenderer.showScene({
      bg: 'living',
      bgImg: 'assets/bg/living.jpg',
      image: null,
      narrator: 'Akşam. Telefon titriyor — eşinden kısa bir mesaj: "Geç kalacağım, sen erken yat."',
      dialogues: [
        { char: 'player', text: '"Artık sormuyorum bile. Sadece bekliyorum."' },
        { char: 'player', text: '"Kameralar açık. Görmek istiyorum."' },
      ],
      actions: [{ id: 'cuck_epi_cam', label: 'Çalışma odasından kayıtlara bak', icon: '📺' }],
    });
    return true;
  };

  return {
    isActive,
    onQuestCompleted,
    handleAction,
    getExtraActions,
    getActiveHint,
    canInstallCams,
    canWatchHomeFeed,
    advanceResearch,
    canShowEpilogue,
    startEpilogue,
  };
})();
