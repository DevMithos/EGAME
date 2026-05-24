/**
 * Ofis voyeur — Boyun Eğen görev 4 & 5. Puan yalnızca "izle ve sessiz kal" ile artar.
 */
const VoyeurEngine = (() => {
  const OFFICE_ROOMS = ['office_desk', 'office_elevator', 'office_cafeteria'];
  const WATCH_HOUR_START = 9;
  const WATCH_HOUR_END = 17;

  const dailyFlag = () => `voyeur_office_day_${GameState.get('time.day')}`;

  const canOfferOfficeWatch = () => {
    if (!GameState.getFlag('routeChosen') || !GameState.getFlag('day1Done')) return false;
    if (GameState.get('quests.activeRoute') !== 'cuck') return false;
    if (!GameState.getFlag('knowsAboutSpyCam')) return false;
    if (GameState.getFlag('cuck_q5_done')) return false;
    if (GameState.getFlag(dailyFlag())) return false;
    const hour = GameState.get('time.hour');
    if (hour < WATCH_HOUR_START || hour >= WATCH_HOUR_END) return false;
    if (!OFFICE_ROOMS.includes(LocationEngine.current())) return false;
    if (GameState.get('wife.location') !== 'work') return false;
    const count = GameState.get('voyeur_watch_count') || 0;
    const cuck = StatSystem.get('player', 'cuck');
    if (count >= 1 && cuck < QuestSystem.CUCK_THRESH_Q5) return false;
    return true;
  };

  const isDeepWatch = () => {
    const count = GameState.get('voyeur_watch_count') || 0;
    return count >= 1
      && StatSystem.get('player', 'cuck') >= QuestSystem.CUCK_THRESH_Q5
      && !GameState.getFlag('cuck_q5_done');
  };

  const startOfficeWatch = () => {
    if (!canOfferOfficeWatch()) {
      const cuck = StatSystem.get('player', 'cuck');
      const count = GameState.get('voyeur_watch_count') || 0;
      if (count >= 1 && cuck < QuestSystem.CUCK_THRESH_Q5) {
        UIRenderer.notify('Kilitli', `5. görev için Boyun Eğme ${QuestSystem.CUCK_THRESH_Q5} olmalı (şu an ${cuck}).`);
      } else {
        UIRenderer.notify('Şu an mümkün değil', 'Eşin ofiste değil, saat uygun değil veya bugün zaten denedin.');
      }
      return false;
    }

    const deep = isDeepWatch();
    const first = (GameState.get('voyeur_watch_count') || 0) === 0;

    UIRenderer.showScene({
      bg: 'office',
      bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: deep
        ? 'Yarı açık kapıdan içeri bakıyorsun. Bay Evans masanın kenarında duruyor. Elif gülüyor — patronunun eli belinde. Nefesini tutuyorsun.'
        : first
          ? 'İlk kez koridordan dinliyorsun. Patronun odasından kısık sesler. Tanıdık bir kahkaha — eşin.'
          : 'Koridorun sonundan ses geliyor. Patronun odasından. Eşinin adı geçiyor, ardından kısık bir gülüşme.',
      dialogues: deep
        ? [
          { char: 'wife', text: '"Richard, lütfen... biri duyabilir."' },
          { char: 'boss', text: '"Duymazlar. Senin kocan masasında."' },
          { char: 'player', text: '(Kalbin göğsünde çarpıyor. Hareket edemiyorsun.)' },
        ]
        : [
          { char: 'wife', text: '"...evet, bu akşam."' },
          { char: 'boss', text: '"İyi kız. Evans seni bekler."' },
          { char: 'player', text: '(Ne yapmalısın?)' },
        ],
      actions: [
        { id: 'voyeur_watch_silent', label: '👁 İzle ve sessiz kal (+Boyun Eğme)', icon: '' },
        { id: 'voyeur_look_away', label: '↩ Bakma, masana dön (puan yok)', icon: '' },
        { id: 'voyeur_confront', label: '😡 İçeri gir ve kes (+Alfa)', icon: '' },
      ],
    });
    return true;
  };

  const finishDay = () => {
    GameState.setFlag(dailyFlag(), true);
    TimeSystem.advance('browse');
    UIRenderer.renderLocation(LocationEngine.current(), { force: true });
  };

  const handleAction = (actionId) => {
    switch (actionId) {
      case 'office_voyeur_start':
        return startOfficeWatch();

      case 'voyeur_watch_silent': {
        const deep = isDeepWatch();
        const first = (GameState.get('voyeur_watch_count') || 0) === 0;

        const afterPov = () => {
          StatSystem.add('player', 'cuck', deep ? 8 : 6, { notify: true });
          StatSystem.add('wife', 'corruption', deep ? 6 : 4, { notify: true });
          StatSystem.add('wife', 'secrecy', 3, { notify: false });
          StatSystem.add('wife', 'horniness', deep ? 4 : 2, { notify: false });
          StatSystem.add('wife', 'love', -2, { notify: false });

          const count = (GameState.get('voyeur_watch_count') || 0) + 1;
          GameState.set('voyeur_watch_count', count);
          GameState.addCounter('officeEncounters', 1);
          QuestSystem.syncCompleted();

          if (deep) {
            GameState.setFlag('cuck_q5_done', true);
            QuestSystem.completeById('cuck_q5_done');
            UIRenderer.showScene({
              bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
              narrator: '— Koca perspektifi — POV bitti. Koridorda donmuş duruyorsun.',
              dialogues: [
                { char: 'player', text: '"Hiçbir şey söylemedim. İzledim. Kabul ettim."' },
                { char: 'player', text: '"Ben bunu istiyorum... değil mi?"' },
              ],
              actions: [{ id: 'voyeur_aftermath', label: 'Masana dön', icon: '↩' }],
            });
          } else if (first) {
            UIRenderer.showScene({
              bg: 'office', bgImg: 'assets/bg/office.jpg', image: 'assets/chars/sarah_suspicious.jpg',
              narrator: '— Koca perspektifi — İlk izleme. Yüzün ifadesiz — en azından öyle umuyorsun.',
              dialogues: [{ char: 'player', text: '(Onun gözünden gördün. Şimdi masana dönmelisin.)' }],
              actions: [{ id: 'voyeur_aftermath', label: 'Masana dön', icon: '↩' }],
            });
            UIRenderer.notify('Görev 4', 'İlk gizli izleme. Boyun Eğme 30 olunca 5. görev açılır.');
          } else {
            UIRenderer.showScene({
              bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
              narrator: '— Koca perspektifi — Yine duydun. Yine sustun.',
              dialogues: [{ char: 'player', text: '(POV bitti. Rutinleşiyor.)' }],
              actions: [{ id: 'voyeur_aftermath', label: 'Masana dön', icon: '↩' }],
            });
          }
        };

        if (typeof WifePovEngine !== 'undefined') {
          WifePovEngine.play('office_door', {
            bg: 'office',
            bgImg: 'assets/bg/office.jpg',
            onReturn: afterPov,
          });
        } else {
          afterPov();
        }
        return true;
      }

      case 'voyeur_look_away':
        UIRenderer.notify('Görmezden geldin', 'İzlemedin — Boyun Eğme puanı artmadı.');
        finishDay();
        return true;

      case 'voyeur_confront':
        StatSystem.add('player', 'alpha', 4, { notify: true });
        StatSystem.add('player', 'cuck', -2, { notify: true });
        StatSystem.add('wife', 'secrecy', 5, { notify: false });
        UIRenderer.showScene({
          bg: 'office', bgImg: 'assets/bg/office.jpg', image: 'assets/chars/sarah_suspicious.jpg',
          narrator: 'Kapıyı itiyorsun. İkisi aranıyor — en azından öyle görünüyorlar.',
          dialogues: [
            { char: 'wife', text: '"Ne yapıyorsun burada?!"' },
            { char: 'boss', text: '"Evans toplantıda. Sorun mu?"' },
          ],
          actions: [{ id: 'voyeur_aftermath', label: 'Geri çekil', icon: '↩' }],
        });
        finishDay();
        return true;

      case 'voyeur_aftermath':
        finishDay();
        return true;

      default:
        return false;
    }
  };

  const getExtraActions = (locId) => {
    if (!canOfferOfficeWatch()) return [];
    if (!OFFICE_ROOMS.includes(locId)) return [];

    const deep = isDeepWatch();
    return [{
      id: 'office_voyeur_start',
      label: deep ? '👁 Derin izleme (Görev 5)' : '👁 Koridordan gizlice izle (Görev 4)',
      icon: '👁',
      timeCost: 'browse',
      isVoyeur: true,
    }];
  };

  return { canOfferOfficeWatch, startOfficeWatch, handleAction, getExtraActions, isDeepWatch };
})();
