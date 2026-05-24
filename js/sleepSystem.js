const SleepSystem = (() => {
  const WAKE_HOUR = 7;
  const WAKE_MINUTE = 0;
  const EXHAUSTION_THRESHOLD = 10;

  let _exhaustionHandled = false;
  let _exhaustionBlocking = false;

  EventBus.on('stateChanged', (d) => {
    if (d.path === 'energy' || d.path === 'reset') {
      setTimeout(() => checkExhaustion(), 0);
    }
  });

  const inferWakeRoom = () => {
    const cur = LocationEngine.current();
    const loc = LocationEngine.getData(cur);
    if (loc && (loc.parent === 'home' || cur === 'living' || cur === 'bedroom')) return cur;
    if (LocationEngine.getData('living')) return 'living';
    return 'bedroom';
  };

  const afterMorningWake = () => {
    GameState.setFlag('sleptOnCouch', false);
    if (typeof StoryProgression !== 'undefined' && StoryProgression.playMorningIfNeeded()) {
      return;
    }
    if (GameState.getFlag('day3_hub_done')
        && !GameState.getFlag('day4_teaser_done')
        && typeof Story !== 'undefined'
        && Story.SCENES?.day4_morning_note) {
      GameState.setFlag('day4_teaser_done', true);
      Story.play('day4_morning_note');
      return;
    }
    if (GameState.getFlag('day4_phone_done')
        && !GameState.getFlag('day5_teaser_done')
        && typeof Story !== 'undefined'
        && Story.SCENES?.day5_morning_note) {
      GameState.setFlag('day5_wake_pending', true);
      Story.play('day5_morning_note');
      return;
    }
    if (GameState.getFlag('evt_done_day5_evening')
        && !GameState.getFlag('day6_teaser_done')
        && typeof Story !== 'undefined'
        && Story.SCENES?.day6_morning_note) {
      GameState.setFlag('day6_wake_pending', true);
      Story.play('day6_morning_note');
      return;
    }
    if (GameState.getFlag('day6_arc_done')
        && !GameState.getFlag('day7_teaser_done')
        && typeof Story !== 'undefined'
        && Story.SCENES?.day7_morning_note) {
      GameState.setFlag('day7_wake_pending', true);
      Story.play('day7_morning_note');
      return;
    }
    UIRenderer.renderLocation(LocationEngine.current());
    UIRenderer.updateHUD();
  };

  /** Tam gece uykusu → ertesi sabah 07:00, doğru odada uyanış */
  const sleepUntilMorning = (wakeRoomId, opts = {}) => {
    const wakeId = wakeRoomId || inferWakeRoom();
    const hour = GameState.get('time.hour');
    const minute = GameState.get('time.minute') || 0;
    const isNightSleep = hour >= 18 || hour < 5;

    if (!isNightSleep) {
      const napMin = 120;
      GameState.addEnergy(-Math.max(1, Math.round(napMin * 0.1)));
      let total = hour * 60 + minute + napMin;
      if (total >= 1440) {
        total -= 1440;
        GameState.advanceDay();
      }
      const newHour = Math.floor(total / 60);
      GameState.set('time.hour', newHour);
      GameState.set('time.minute', total % 60);
      GameState.set('time.period', TimeSystem.getPeriod(newHour).name);
      GameState.set('wife.location', TimeSystem.getWifeLocation(newHour));
      GameState.addEnergy(35);
      LocationEngine.setPlayerLocation(wakeId);
      if (opts.notify) UIRenderer.notify(opts.notify.title, opts.notify.text);
      else UIRenderer.notify('Şekerleme', 'Bir süre dinlendin.');
      UIRenderer.renderLocation(LocationEngine.current());
      UIRenderer.updateHUD();
      checkExhaustion();
      return true;
    }

    if (hour >= 12) GameState.advanceDay();

    GameState.set('time.hour', WAKE_HOUR);
    GameState.set('time.minute', WAKE_MINUTE);
    GameState.set('time.period', 'morning');
    GameState.set('wife.location', TimeSystem.getWifeLocation(WAKE_HOUR));

    const cur = GameState.get('energy');
    GameState.set('energy', opts.fullRestore ? 100 : Math.min(100, cur + 85));

    LocationEngine.setPlayerLocation(wakeId);
    GameState.set('lastWakeRoom', wakeId);
    GameState.setFlag('sleptLastNight', true);
    if (wakeId === 'living') GameState.setFlag('sleptOnCouch', true);

    EventBus.emit('timeAdvanced', {
      hour: WAKE_HOUR,
      minute: WAKE_MINUTE,
      period: 'morning',
      action: 'sleep',
      morningWake: true,
      wakeRoom: wakeId
    });

    if (opts.notify) {
      UIRenderer.notify(opts.notify.title, opts.notify.text);
    }

    if (opts.scene) {
      UIRenderer.showScene(opts.scene);
      return true;
    }

    afterMorningWake();
    return true;
  };

  const isExhaustionBlocking = () =>
    _exhaustionBlocking && GameState.get('energy') <= EXHAUSTION_THRESHOLD;

  const checkExhaustion = () => {
    const energy = GameState.get('energy');

    if (energy > EXHAUSTION_THRESHOLD) {
      _exhaustionHandled = false;
      _exhaustionBlocking = false;
      return false;
    }

    if (!GameState.getFlag('nameChosen')) return false;

    if (_exhaustionHandled) {
      _exhaustionBlocking = true;
      return true;
    }

    _exhaustionHandled = true;
    _exhaustionBlocking = true;
    const wakeRoom = inferWakeRoom();

    UIRenderer.showScene({
      bg: wakeRoom,
      bgImg: LocationEngine.getData(wakeRoom)?.bgImg || '',
      image: null,
      narrator: 'Gözlerin kapanıyor. Dizlerin titriyor — ayakta kalacak gücün kalmadı. Sonra her şey kararıyor.',
      dialogues: [],
      actions: [{
        id: 'forced_sleep',
        label: 'Bilincini kaybediyorsun...',
        icon: '💤'
      }]
    });
    return true;
  };

  const handleForcedSleep = () => {
    _exhaustionHandled = false;
    _exhaustionBlocking = false;
    const wakeRoom = inferWakeRoom();
    sleepUntilMorning(wakeRoom, {
      fullRestore: true,
      notify: {
        title: 'Ertesi sabah',
        text: 'Tükenmiş halde uyumuşsun. Şafak vakti gözlerini açıyorsun.'
      }
    });
    return true;
  };

  return {
    sleepUntilMorning,
    afterMorningWake,
    checkExhaustion,
    handleForcedSleep,
    isExhaustionBlocking,
    inferWakeRoom,
    WAKE_HOUR,
    EXHAUSTION_THRESHOLD,
  };
})();
