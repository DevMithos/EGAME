const GameState = (() => {
  const META_KEY = 'ntr_meta';

  const clone = (obj) => (
    typeof structuredClone === 'function'
      ? structuredClone(obj)
      : JSON.parse(JSON.stringify(obj))
  );

  /** Tüm bayraklar burada tanımlı — yeni bayrak setFlag ile de eklenebilir */
  const DEFAULT_FLAGS = {
    nameChosen: false,
    routeChosen: false,
    day1TailSuspicion: false,
    foundPhoneMessages: false,
    phone_hacked_evans: false,
    talkedAboutMessages: false,
    wifeKnowsSuspicion: false,
    metBoss: false,
    day1Done: false,
    prologueDone: false,
    day1KitchenDone: false,
    officeDay1Done: false,
    officeWorkDay1: false,
    day2KitchenReached: false,
    day2KitchenChoice: false,
    alphaPIResearched: false,
    sissyWardrobeSeen: false,
    sissyFirstStep: false,
    followedDay1: false,
    sawHotelDay1: false,
    foundKeycard: false,
    researchedEvans: false,
    knowsEvansApartment: false,
    keycardRevealed: false,
    knowsAboutSpyCam: false,
    ownsSpyCam: false,
    cuck_cams_installed: false,
    cuck_q5_unlocked: false,
    cuck_q5_done: false,
    cuck_epilogue_seen: false,
    alpha_q5_done: false,
    alpha_pi_hired: false,
    hasPIReport: false,
    alpha_epilogue_seen: false,
    sissy_q5_done: false,
    sissy_epilogue_seen: false,
    economy_day1_bonus: false,
    sleptOnCouch: false,
    sleptLastNight: false,
    lateHomeConfronted: false,
    lateHomeAccepted: false,
    evt_done_wife_phone_catch: false,
    evt_done_sarah_late_home: false,
    evt_done_day2_morning: false,
    post_route_morning_done: false,
    day3_hub_done: false,
    day3_morning_fought: false,
    day3_morning_accepted: false,
    day3_morning_silent: false,
    evt_done_office_rumor: false,
    evt_done_debt_letter: false,
    evt_done_evening_text: false,
    storyLegacyResumeDone: false,
    beat_day1_night: false,
    beat_route_handoff_done: false,
    beat_tuesday_night_done: false,
    day4_teaser_done: false,
    day4_phone_done: false,
    day4_evening_note: false,
    day4_morning_done: false,
    day4_afternoon_done: false,
    day5_lunch_done: false,
    day4_afternoon_done: false,
    day5_lunch_done: false,
    day5_teaser_done: false,
    day5_wake_pending: false,
    evt_done_day5_office: false,
    evt_done_day5_evening: false,
    day6_teaser_done: false,
    day6_wake_pending: false,
    evt_done_day6_rooftop: false,
    day6_arc_done: false,
    week2_started: false,
    day7_teaser_done: false,
    day7_wake_pending: false,
    evt_done_day7_debt: false,
    day7_debt_fought: false,
    intimacy_tease_done: false,
    intimacy_hj_done: false,
    intimacy_bj_done: false,
    intimacy_sex_done: false,
    intimacy_anal_done: false,
    ntr_boss_door_done: false,
    ntr_watched_full: false,
    ntr_phone_ping_done: false,
    ntr_office_restroom_done: false,
    ntr_cam_live_done: false,
    ntr_bar_rumor_done: false,
    ntr_hotel_peek_done: false,
    ntr_netorase_done: false,
    ntr_late_home_done: false,
  };

  const DEFAULT_STATE = {
    time: { hour: 8, minute: 0, day: 1, dayName: 'Pazartesi', period: 'morning' },
    location: { world: 'street', room: null },
    player: {
      name: 'Can',
      stats: { strength: 0, intelligence: 0, respect: 0, alpha: 0, cuck: 0, sissy: 0 }
    },
    wife: {
      name: 'Elif',
      location: 'bedroom',
      mood: 'neutral',
      job: 'Sekreter',
      stats: { love: 50, corruption: 0, horniness: 0, secrecy: 0 }
    },
    money: 0,
    energy: 100,
    debt: 500000,
    voyeur_watch_count: 0,
    counters: { officeEncounters: 0 },
    lastWakeRoom: null,
    storyResumeSceneId: null,
    quests: { activeRoute: null, active: [], completed: [], failed: [], currentId: null },
    flags: clone(DEFAULT_FLAGS),
    inventory: [],
    settings: { version: '0.1', lang: 'tr' }
  };

  const state = clone(DEFAULT_STATE);

  const DAY_NAMES = I18N.DAYS;

  const deepMergeDefaults = (target, defaults) => {
    for (const key of Object.keys(defaults)) {
      const dv = defaults[key];
      const tv = target[key];
      if (dv !== null && typeof dv === 'object' && !Array.isArray(dv)) {
        if (tv === null || typeof tv !== 'object' || Array.isArray(tv)) {
          target[key] = clone(dv);
        } else if (key === 'flags') {
          target.flags = mergeFlags(tv);
        } else {
          deepMergeDefaults(tv, dv);
        }
      } else if (tv === undefined) {
        target[key] = clone(dv);
      }
    }
  };

  /** Kayıttaki bayrakları koru, eksik anahtarları varsayılandan ekle */
  const mergeFlags = (savedFlags = {}) => {
    const merged = clone(DEFAULT_FLAGS);
    if (savedFlags && typeof savedFlags === 'object') {
      for (const [key, value] of Object.entries(savedFlags)) {
        merged[key] = value;
      }
    }
    return merged;
  };

  const ensureStateShape = () => {
    if (!state.flags || typeof state.flags !== 'object') state.flags = clone(DEFAULT_FLAGS);
    else state.flags = mergeFlags(state.flags);

    if (state.voyeur_watch_count === undefined) state.voyeur_watch_count = 0;
    if (!state.counters || typeof state.counters !== 'object') {
      state.counters = { officeEncounters: 0 };
    } else if (state.counters.officeEncounters === undefined) {
      state.counters.officeEncounters = 0;
    }
    if (!state.quests || typeof state.quests !== 'object') {
      state.quests = clone(DEFAULT_STATE.quests);
    } else {
      if (!Array.isArray(state.quests.completed)) state.quests.completed = [];
      if (!Array.isArray(state.quests.active)) state.quests.active = [];
      if (!Array.isArray(state.quests.failed)) state.quests.failed = [];
      if (state.quests.currentId === undefined) state.quests.currentId = null;
    }
    if (!Array.isArray(state.inventory)) state.inventory = [];
    if (state.storyResumeSceneId === undefined) state.storyResumeSceneId = null;
    if (!state.player?.stats) state.player = clone(DEFAULT_STATE.player);
    if (!state.wife?.stats) state.wife = clone(DEFAULT_STATE.wife);
  };

  const getMeta = () => {
    try {
      const raw = localStorage.getItem(META_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  };

  const setMeta = (meta) => {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(meta));
      return true;
    } catch (e) {
      return false;
    }
  };

  const isAgeVerified = () => !!getMeta().ageVerified;

  const setAgeVerified = () => {
    const meta = getMeta();
    meta.ageVerified = true;
    setMeta(meta);
  };

  const hasSave = (slot = 0) => !!localStorage.getItem(`ntr_save_${slot}`);

  const resetToDefaults = () => {
    const fresh = clone(DEFAULT_STATE);
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    ensureStateShape();
    EventBus.emit('stateChanged', { path: 'reset' });
  };

  const applyLoadedState = (loaded) => {
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, clone(loaded));
    deepMergeDefaults(state, DEFAULT_STATE);
    ensureStateShape();
  };

  const get = (path) => path.split('.').reduce((o, k) => o?.[k], state);
  const set = (path, value) => {
    const keys = path.split('.');
    const last = keys.pop();
    keys.reduce((o, k) => o[k], state)[last] = value;
    EventBus.emit('stateChanged', { path, value });
  };

  const setFlag = (name, value = true) => {
    if (!state.flags || typeof state.flags !== 'object') state.flags = {};
    state.flags[name] = value;
    EventBus.emit('flagChanged', { flag: name, value });
  };

  const getFlag = (name) => {
    if (!state.flags) return false;
    return !!state.flags[name];
  };

  const addMoney = (n) => {
    state.money = Math.max(0, state.money + n);
    EventBus.emit('stateChanged', { path: 'money' });
  };

  const addEnergy = (n) => {
    state.energy = Math.max(0, Math.min(100, state.energy + n));
    EventBus.emit('stateChanged', { path: 'energy' });
    if (typeof SleepSystem !== 'undefined') SleepSystem.checkExhaustion();
  };

  /** Telefon / NTR seviye eşiği (0–5) — eş yozlaşmasına göre */
  const getCorruptionLevel = () => {
    const c = state.wife?.stats?.corruption || 0;
    if (c >= 70) return 5;
    if (c >= 52) return 4;
    if (c >= 38) return 3;
    if (c >= 22) return 2;
    if (c >= 10) return 1;
    return 0;
  };

  const getCounter = (name) => state.counters?.[name] || 0;

  const addCounter = (name, amount = 1) => {
    if (!state.counters) state.counters = {};
    state.counters[name] = (state.counters[name] || 0) + amount;
    EventBus.emit('counterChanged', { name, value: state.counters[name] });
  };

  const addStat = (cat, name, n = 1) => {
    const cap = (v) => Math.max(0, Math.min(100, Math.round(v)));
    if (cat === 'player') {
      state.player.stats[name] = cap((state.player.stats[name] || 0) + n);
    } else if (cat === 'wife') {
      state.wife.stats[name] = cap((state.wife.stats[name] || 0) + n);
    }
    EventBus.emit('statChanged', { cat, name });
    if (typeof QuestSystem !== 'undefined') {
      const val = cat === 'player' ? state.player.stats[name] : state.wife.stats[name];
      QuestSystem.onStatChange(cat, name, val);
    }
  };

  const advanceDay = () => {
    const idx = (state.time.day - 1) % 7;
    state.time.dayName = DAY_NAMES[(idx + 1) % 7];
    state.time.day++;
    EventBus.emit('newDay', { day: state.time.day, dayName: state.time.dayName });
  };

  const getFullState = () => state;

  const save = (slot = 0) => {
    try {
      ensureStateShape();
      localStorage.setItem(`ntr_save_${slot}`, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  };

  const load = (slot = 0) => {
    try {
      const s = localStorage.getItem(`ntr_save_${slot}`);
      if (!s) return false;
      applyLoadedState(JSON.parse(s));
      EventBus.emit('gameLoaded');
      return true;
    } catch (e) {
      return false;
    }
  };

  const importSaveJson = (jsonString, slot = 0) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') return false;
      localStorage.setItem(`ntr_save_${slot}`, JSON.stringify(parsed));
      return load(slot);
    } catch (e) {
      return false;
    }
  };

  const downloadSave = (slot = 0) => {
    try {
      ensureStateShape();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ntr_save_${slot}.json`;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  ensureStateShape();

  return {
    get, set, setFlag, getFlag, addMoney, addEnergy, addStat, advanceDay,
    getFullState, save, load, hasSave, resetToDefaults, importSaveJson, downloadSave,
    isAgeVerified, setAgeVerified, ensureStateShape, DEFAULT_FLAGS,
    getCorruptionLevel, getCounter, addCounter,
  };
})();
