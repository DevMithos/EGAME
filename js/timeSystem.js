const TimeSystem = (() => {
  const COSTS = {
    talk:30, sleep:480, cook:45, eat:20, workout:90,
    travel:20, sex:60, shower:20, work:480, browse:30, wait:60
  };
  const PERIODS = [
    {name:'night',     label:'Gece',              start:0,  end:5},
    {name:'morning',   label:'Sabah',             start:6,  end:11},
    {name:'afternoon', label:'Öğleden sonra',     start:12, end:17},
    {name:'evening',   label:'Akşam',             start:18, end:22},
    {name:'night',     label:'Gece',              start:23, end:23}
  ];

  const ENERGY_DRAIN_PER_MIN = 0.14;

  const ACTION_ENERGY_GAIN = {
    eat: 28,
    cook: 18,
    fridge: 12,
    eat_cafeteria: 26,
    coffee: 12,
    coffee_cafe: 12,
    coffee_mall: 12,
    buy_groceries: 10,
    shower: 24,
    shower_gym: 24,
  };

  const ACTION_ENERGY_EXTRA = {
    workout: -28,
    work: -38,
    talk: -6,
    sex: -18,
    lift: -22,
    run: -24,
    jog: -22,
  };

  const WIFE_SCHEDULE = [
    {hour:0,  room:'bedroom'},
    {hour:7,  room:'kitchen'},
    {hour:8,  room:'work'},
    {hour:18, room:'living'},
    {hour:19, room:'kitchen'},
    {hour:20, room:'living'},
    {hour:22, room:'bedroom'},
  ];

  const getPeriod = (hour) => PERIODS.find(p=>hour>=p.start&&hour<=p.end)||PERIODS[0];
  const getWifeLocation = (hour) => {
    let loc='bedroom';
    for(const s of WIFE_SCHEDULE){ if(hour>=s.hour) loc=s.room; }
    return loc;
  };

  const applyTimeDrain = (minutes) => {
    if (minutes <= 0) return;
    GameState.addEnergy(-Math.max(1, Math.round(minutes * ENERGY_DRAIN_PER_MIN)));
  };

  const applyActionEnergy = (action) => {
    if (ACTION_ENERGY_GAIN[action] !== undefined) {
      GameState.addEnergy(ACTION_ENERGY_GAIN[action]);
    }
    if (ACTION_ENERGY_EXTRA[action] !== undefined) {
      GameState.addEnergy(ACTION_ENERGY_EXTRA[action]);
    }
  };

  const advance = (action) => {
    if (action === 'sleep') {
      return SleepSystem.sleepUntilMorning(SleepSystem.inferWakeRoom());
    }

    const cost = COSTS[action] || 30;
    applyTimeDrain(cost);

    const t = GameState.get('time');
    let total = t.hour * 60 + t.minute + cost;
    if (total >= 1440) {
      total -= 1440;
      GameState.advanceDay();
    }

    const newHour = Math.floor(total / 60);
    const newMinute = total % 60;
    const period = getPeriod(newHour);
    const wifeLoc = getWifeLocation(newHour);

    GameState.set('time.hour', newHour);
    GameState.set('time.minute', newMinute);
    GameState.set('time.period', period.name);
    GameState.set('wife.location', wifeLoc);

    applyActionEnergy(action);

    EventBus.emit('timeAdvanced', {
      hour: newHour,
      minute: newMinute,
      period: period.name,
      action
    });

    SleepSystem.checkExhaustion();

    return { hour: newHour, minute: newMinute, period: period.name, wifeLoc };
  };

  const formatTime = () => {
    const h = String(GameState.get('time.hour')).padStart(2, '0');
    const m = String(GameState.get('time.minute')).padStart(2, '0');
    return `${h}:${m}`;
  };
  const getPeriodLabel = () => getPeriod(GameState.get('time.hour')).label;
  const isWifeAt = (room) => GameState.get('wife.location') === room;
  const getCost = (action) => COSTS[action] || 30;

  return {
    advance, formatTime, getPeriodLabel, isWifeAt, getCost,
    getWifeLocation, getPeriod, COSTS
  };
})();
