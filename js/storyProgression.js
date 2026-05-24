/**
 * Hikâye yönetimi — Behind the Time / To the Fullest tarzı:
 * net bölüm adımları, zorunlu devam noktası, kayıtta doğru sahneye dönüş.
 */
const StoryProgression = (() => {
  const DAY2_WAKE = () => {
    const onCouch = GameState.getFlag('sleptOnCouch')
      || GameState.get('lastWakeRoom') === 'living';
    return onCouch ? 'day2_wake_living' : 'day2_wake';
  };

  const DAY3_WAKE = () => {
    const route = GameState.get('quests.activeRoute');
    const map = { cuck: 'day3_wake_cuck', alpha: 'day3_wake_alpha', sissy: 'day3_wake_sissy' };
    return map[route] || 'day3_wake_generic';
  };

  const setResume = (sceneId) => {
    if (sceneId) GameState.set('storyResumeSceneId', sceneId);
  };

  const clearResume = () => {
    GameState.set('storyResumeSceneId', null);
  };

  const getResumeSceneId = () => GameState.get('storyResumeSceneId');

  /** Tamamlanmış adımlar için eski resume temizliği */
  const sanitizeResume = () => {
    const r = getResumeSceneId();
    if (!r) return;
    const stale = [
      [() => GameState.getFlag('day5_teaser_done'), ['day5_morning_note']],
      [() => GameState.getFlag('day4_phone_done'), ['day4_phone', 'day4_phone_push', 'day4_phone_ok', 'day4_evening_after']],
      [() => GameState.getFlag('ntr_boss_door_done'), ['day5_evening_home', 'day5_eve_push', 'day5_eve_silent', 'day5_eve_study']],
      [() => GameState.getFlag('day6_teaser_done'), ['day6_morning_note']],
      [() => GameState.getFlag('evt_done_day6_rooftop'), ['day6_rooftop_alpha', 'day6_rooftop_cuck', 'day6_rooftop_sissy']],
      [() => GameState.getFlag('day6_arc_done'), ['day6_closing']],
      [() => GameState.getFlag('day7_teaser_done'), ['day7_morning_note']],
      [() => GameState.getFlag('evt_done_day7_debt'), ['day7_debt_ultimatum', 'day7_debt_fight', 'day7_debt_hide']],
      [() => GameState.getFlag('day3_hub_done'), [
        'day3_wake_cuck', 'day3_wake_alpha', 'day3_wake_sissy', 'day3_wake_generic',
        'day3_hub', 'day3_push_schedule', 'day3_accept_schedule', 'day3_silent_schedule', 'day3_closing',
      ]],
    ];
    for (const [done, scenes] of stale) {
      if (done() && scenes.includes(r)) {
        clearResume();
        return;
      }
    }
  };

  /** Eski kayıtlar için bir kez bayraklardan çıkarım */
  const inferLegacyResume = () => {
    if (GameState.getFlag('storyLegacyResumeDone')) return null;
    GameState.setFlag('storyLegacyResumeDone', true);

    if (!GameState.getFlag('nameChosen')) return 'intro_name_select';
    if (!GameState.getFlag('day1Done')) return 'day1_wake';
    if (!GameState.getFlag('evt_done_day2_morning')) return DAY2_WAKE();
    if (!GameState.getFlag('day2KitchenReached')) return 'day2_bathroom';
    if (!GameState.getFlag('day2KitchenChoice')) return 'day2_kitchen';
    if (!GameState.getFlag('routeChosen')) return 'day2_route_choice';
    if (GameState.getFlag('post_route_morning_done') && !GameState.getFlag('day3_hub_done')) {
      return 'day3_hub';
    }
    if (GameState.getFlag('day4_phone_done') && !GameState.getFlag('day5_teaser_done')) {
      return 'day5_morning_note';
    }
    if (GameState.getFlag('evt_done_day5_evening') && !GameState.getFlag('day6_teaser_done')) {
      return 'day6_morning_note';
    }
    if (GameState.getFlag('evt_done_day6_rooftop') && !GameState.getFlag('day6_arc_done')) {
      return 'day6_closing';
    }
    if (GameState.getFlag('day6_arc_done') && !GameState.getFlag('day7_teaser_done')) {
      return 'day7_morning_note';
    }
    if (GameState.getFlag('day7_teaser_done') && !GameState.getFlag('evt_done_day7_debt')) {
      return 'day7_debt_ultimatum';
    }
    if (GameState.getFlag('day4_teaser_done') && !GameState.getFlag('day4_phone_done')) {
      const h = GameState.get('time.hour');
      if (h >= 17 && h < 22) return 'day4_phone';
    }
    return null;
  };

  const getResumeScene = () => {
    sanitizeResume();
    const saved = getResumeSceneId();
    if (saved && typeof Story !== 'undefined' && Story.SCENES[saved]) {
      return saved;
    }
    return inferLegacyResume();
  };

  const onSceneStart = (sceneId) => {
    setResume(sceneId);
  };

  const onSceneComplete = (sceneId) => {
    const noResume = [
      'day3_end_story', 'beat_day1_home', 'beat_tuesday_night_end',
      'route_handoff_cuck', 'route_handoff_alpha', 'route_handoff_sissy',
    ];
    if (noResume.includes(sceneId) || sceneId.startsWith('day3_closing')) {
      clearResume();
    }
  };

  /** Serbest gezintide oynanması gereken zorunlu sahne */
  const getPendingBeat = () => {
    if (!GameState.getFlag('nameChosen')) return null;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume) {
      if (resume === 'beat_day1_home' && GameState.getFlag('beat_day1_night')) {
        clearResume();
      } else if (GameState.getFlag('day3_hub_done') && resume.startsWith('day3_')) {
        clearResume();
      } else {
        return resume;
      }
    }

    if (GameState.getFlag('day1Done')
        && !GameState.getFlag('beat_day1_night')
        && LocationEngine.current() === 'living'
        && !GameState.get('storyResumeSceneId')) {
      return 'beat_day1_home';
    }

    if (GameState.getFlag('routeChosen')
        && !GameState.getFlag('beat_route_handoff_done')) {
      const r = GameState.get('quests.activeRoute');
      if (r) return `route_handoff_${r}`;
    }

    if (GameState.getFlag('routeChosen')
        && GameState.getFlag('beat_route_handoff_done')
        && !GameState.getFlag('beat_tuesday_night_done')
        && !GameState.getFlag('post_route_morning_done')) {
      return 'beat_tuesday_night';
    }

    if (GameState.getFlag('day5_wake_pending') && !GameState.getFlag('day5_teaser_done')) {
      return 'day5_morning_note';
    }
    if (GameState.getFlag('day6_wake_pending') && !GameState.getFlag('day6_teaser_done')) {
      return 'day6_morning_note';
    }
    if (GameState.getFlag('evt_done_day6_rooftop') && !GameState.getFlag('day6_arc_done')) {
      return 'day6_closing';
    }
    if (GameState.getFlag('day7_wake_pending') && !GameState.getFlag('day7_teaser_done')) {
      return 'day7_morning_note';
    }
    if (GameState.getFlag('evt_done_day5_office') && !GameState.getFlag('evt_done_day5_evening')) {
      const h = GameState.get('time.hour');
      if (h >= 19 && h < 23 && ['living', 'kitchen', 'bedroom'].includes(LocationEngine.current())) {
        return 'day5_evening_home';
      }
    }
    if (GameState.getFlag('day4_teaser_done') && !GameState.getFlag('day4_phone_done')) {
      const h = GameState.get('time.hour');
      if (h >= 17 && h < 22) return 'day4_phone';
    }

    return null;
  };

  /** HUD ve görev rehberi için tek cümlelik hedef */
  const getObjectiveText = () => {
    const pending = getPendingBeat();
    if (pending) {
      const labels = {
        beat_day1_home: 'Hikâye: Salona gir — gece sahnesini bitir',
        beat_tuesday_night: 'Hikâye: Salı akşamı planını onayla',
        route_handoff_cuck: 'Hikâye: Cuckold yolu — sonraki adımlar',
        route_handoff_alpha: 'Hikâye: Alfa yolu — sonraki adımlar',
        route_handoff_sissy: 'Hikâye: Sissy yolu — sonraki adımlar',
        day2_wake: 'Hikâye: 2. gün sabahı',
        day2_wake_living: 'Hikâye: Kanepede uyanış',
        day2_bathroom: 'Hikâye: Duş al',
        day2_kitchen: 'Hikâye: Mutfak yüzleşmesi',
        day2_route_choice: 'Hikâye: Rota seç (Alfa / Cuckold / Sissy cuck)',
        day3_hub: 'Hikâye: Çarşamba mutfağı',
        day5_morning_note: 'Hikâye: Cuma sabahı — mutfak',
        day4_phone: 'Hikâye: Perşembe akşamı telefon',
        day6_morning_note: 'Hikâye: Cumartesi sabahı — randevu',
        day5_evening_home: 'Hikâye: Cuma akşamı — salon',
        day6_closing: 'Hikâye: Hafta kapanışı',
        day7_morning_note: 'Hikâye: Pazar — 2. hafta',
      };
      if (labels[pending]) return labels[pending];
      return 'Hikâye: Devam et butonuna bas';
    }

    if (!GameState.getFlag('day1Done')) {
      return 'Bölüm 1: Mutfağa git → ofis veya takip → akşam eve dön';
    }
    if (!GameState.getFlag('evt_done_day2_morning')) {
      return 'Evde uyu — 2. gün sabahı başlar';
    }
    if (!GameState.getFlag('routeChosen')) {
      return '2. gün: Mutfak → rota seç (Cuckold = ana hikâye)';
    }
    if (!GameState.getFlag('post_route_morning_done')) {
      return 'Görevleri yap → gece uyu (Çarşamba sabahı)';
    }
    if (GameState.get('time.day') >= 2 && !GameState.getFlag('foundPhoneMessages')) {
      return 'Salon → Telefona Bak — Evans mesajlarını aç (sol panel 📱)';
    }
    if (!GameState.getFlag('day3_hub_done')) {
      return 'Çarşamba sabahı mutfak sahnesini bitir';
    }
    if (!GameState.getFlag('day4_teaser_done')) {
      const qWed = typeof QuestSystem !== 'undefined' ? QuestSystem.getActiveQuest() : null;
      if (qWed?.id === 'cuck_q2') {
        return 'Görev 2: Ev → Çalışma odası → Bilgisayar (izleme planı)';
      }
      if (qWed?.id === 'cuck_q3') {
        if (!GameState.getFlag('knowsAboutSpyCam')) {
          return 'Görev 3: Önce Görev 2 — çalışma odasında bilgisayar';
        }
        const hasCam = GameState.getFlag('ownsSpyCam')
          || (typeof InventorySystem !== 'undefined' && InventorySystem.hasItem('hidden_cam_kit'));
        if (!hasCam) {
          const m = GameState.get('money') || 0;
          return `Görev 3: AVM → Teknoloji → Gizli Kamera ($189). Paran: $${m} — ofiste çalış.`;
        }
        if (!GameState.getFlag('cuck_cams_installed')) {
          return 'Görev 3: Ev → Çalışma odası → Kameraları kur';
        }
      }
      return 'Ana hikâye: Çarşamba gecesi uyu → Perşembe sabahı';
    }
    if (GameState.getFlag('day4_teaser_done') && !GameState.getFlag('day4_phone_done')) {
      const h = GameState.get('time.hour');
      if (h >= 17 && h < 22) {
        return 'Salon / mutfak / yatak — 17:00–22:00 arası telefon sahnesi tetiklenir';
      }
      return 'Akşam 17:00 sonra eve dön — telefon sahnesi';
    }
    if (GameState.getFlag('day4_morning_done') && !GameState.getFlag('day4_afternoon_done')) {
      const h = GameState.get('time.hour');
      if (h >= 11 && h < 15) {
        return 'Ofis → Kantin (11:00–15:00) — öğle dedikodu sahnesi';
      }
      return 'Perşembe öğle: Ofis → Kantin dedikodusunu dinle';
    }
    if (GameState.getFlag('day4_phone_done') && !GameState.getFlag('day5_teaser_done')) {
      return 'Perşembe gecesi uyu — Cuma sabahı sahnesi';
    }
    if (GameState.getFlag('day5_teaser_done') && !GameState.getFlag('evt_done_day5_office')) {
      if (!GameState.getFlag('day5_lunch_done')) {
        const h = GameState.get('time.hour');
        if (h >= 11 && h < 15) {
          return 'Ofis → Kantin (11:00–15:00) — Cuma öğle tanık sahnesi';
        }
      }
      return 'Cuma 09:00–17:00 ofiste masanda — Evans sahnesi';
    }
    if (GameState.getFlag('evt_done_day5_office') && !GameState.getFlag('evt_done_day5_evening')) {
      return 'Cuma 19:00–23:00 salonda — akşam yüzleşmesi';
    }
    if (GameState.getFlag('evt_done_day5_evening') && !GameState.getFlag('day6_teaser_done')) {
      return 'Cuma gecesi uyu — Cumartesi sabahı';
    }
    if (GameState.getFlag('day6_teaser_done') && !GameState.getFlag('evt_done_day6_rooftop')) {
      const h = GameState.get('time.hour');
      if (h >= 11 && h < 15) {
        return 'Ofis → Kantin (11:00–15:00) — çatı katı randevusu';
      }
      return 'Cumartesi öğle: Ofis → Kantin, saat 11:00–15:00';
    }
    if (GameState.getFlag('evt_done_day6_rooftop') && !GameState.getFlag('day6_arc_done')) {
      return 'Hikâye: Kantin sahnesi kapanışını bitir';
    }
    if (GameState.getFlag('day6_arc_done') && !GameState.getFlag('day7_teaser_done')) {
      return 'Cumartesi gecesi uyu — Pazar sabahı (2. hafta)';
    }
    if (GameState.getFlag('day7_teaser_done') && !GameState.getFlag('evt_done_day7_debt')) {
      return 'Çalışma odasına git — borç zarfı sahnesi';
    }

    const q = typeof QuestSystem !== 'undefined' ? QuestSystem.getActiveQuest() : null;
    if (q) {
      return `Görev ${q.num}: ${q.title}`;
    }

    if (GameState.getFlag('cuck_q5_done') && !GameState.getFlag('cuck_epilogue_seen')) {
      return 'Salon: Epilog — Gece mesajı';
    }
    if (GameState.getFlag('alpha_q5_done') && !GameState.getFlag('alpha_epilogue_seen')) {
      return 'Salon/çalışma odası: Alfa epilogu';
    }
    if (GameState.getFlag('sissy_q5_done') && !GameState.getFlag('sissy_epilogue_seen')) {
      return 'Salon: Sissy epilogu';
    }

    if (typeof IntimacyEngine !== 'undefined') {
      const hint = IntimacyEngine.getObjectiveHint();
      if (hint) return hint;
    }
    if (typeof NtrEngine !== 'undefined') {
      const ntrHint = NtrEngine.getObjectiveHint();
      if (ntrHint) return ntrHint;
    }

    return 'Serbest gün — görev rehberine bak';
  };

  const playPendingBeat = () => {
    const beat = getPendingBeat();
    if (!beat) return false;
    if (typeof Story !== 'undefined' && Story.SCENES[beat]) {
      Story.play(beat);
      return true;
    }
    const resume = getResumeScene();
    if (resume) {
      Story.play(resume);
      return true;
    }
    return false;
  };

  const getMorningScene = () => {
    if (!GameState.getFlag('nameChosen')) return null;

    if (GameState.getFlag('day1Done') && !GameState.getFlag('evt_done_day2_morning')) {
      return DAY2_WAKE();
    }

    if (GameState.getFlag('routeChosen')
        && GameState.getFlag('beat_tuesday_night_done')
        && !GameState.getFlag('post_route_morning_done')) {
      return DAY3_WAKE();
    }

    return null;
  };

  const playMorningIfNeeded = () => {
    const sceneId = getMorningScene();
    if (!sceneId) return false;
    if (sceneId.startsWith('day2_')) {
      GameState.setFlag('evt_done_day2_morning', true);
    }
    if (sceneId.startsWith('day3_')) {
      GameState.setFlag('post_route_morning_done', true);
    }
    Story.play(sceneId);
    return true;
  };

  const onEnteredFreeRoam = () => {
    clearResume();
    const beat = getPendingBeat();
    if (beat && beat.startsWith('beat_day1')) return;
    UIRenderer.updateHUD();
  };

  /** Üst şerit — hangi bölümde olduğun */
  const getChapterLabel = () => {
    if (!GameState.getFlag('nameChosen')) return 'Giriş';
    if (!GameState.getFlag('day1Done')) return 'Bölüm 1 — Pazartesi';
    if (!GameState.getFlag('evt_done_day2_morning')) return 'Bölüm 1 — Gece';
    if (!GameState.getFlag('routeChosen')) return 'Bölüm 2 — Salı';
    if (!GameState.getFlag('beat_tuesday_night_done')) return 'Bölüm 2 — Rota seçildi';
    if (!GameState.getFlag('post_route_morning_done')) return 'Bölüm 2 — Salı akşamı';
    if (!GameState.getFlag('day3_hub_done')) return 'Bölüm 3 — Çarşamba';
    if (!GameState.getFlag('day4_teaser_done')) return 'Bölüm 3 — Serbest gün';
    if (!GameState.getFlag('day4_phone_done')) return 'Bölüm 4 — Perşembe';
    if (!GameState.getFlag('day5_teaser_done')) return 'Bölüm 4 — Perşembe gecesi';
    if (!GameState.getFlag('evt_done_day5_office')) return 'Bölüm 5 — Cuma';
    if (!GameState.getFlag('evt_done_day5_evening')) return 'Bölüm 5 — Cuma akşamı';
    if (!GameState.getFlag('day6_teaser_done')) return 'Bölüm 5 — Cuma gecesi';
    if (!GameState.getFlag('evt_done_day6_rooftop')) return 'Bölüm 6 — Cumartesi';
    if (!GameState.getFlag('day6_arc_done')) return 'Bölüm 6 — Randevu sonrası';
    if (!GameState.getFlag('day7_teaser_done')) return 'Bölüm 7 — Pazar';
    if (!GameState.getFlag('evt_done_day7_debt')) return 'Bölüm 7 — Borç';
    return 'Bölüm 7 — 2. hafta';
  };

  const tryFridayEvening = () => {
    if (!GameState.getFlag('evt_done_day5_office')) return false;
    if (GameState.getFlag('evt_done_day5_evening')) return false;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume && resume !== 'day5_evening_home' && !resume.startsWith('day5_eve')) return false;
    const hour = GameState.get('time.hour');
    if (hour < 19 || hour >= 23) return false;
    if (!['living', 'kitchen', 'bedroom'].includes(LocationEngine.current())) return false;
    if (typeof Story !== 'undefined' && Story.SCENES?.day5_evening_home) {
      Story.play('day5_evening_home');
      return true;
    }
    return false;
  };

  const trySaturdayRooftop = () => {
    if (!GameState.getFlag('day6_teaser_done')) return false;
    if (GameState.getFlag('evt_done_day6_rooftop')) return false;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume && !resume.startsWith('day6_rooftop')) return false;
    const hour = GameState.get('time.hour');
    if (hour < 11 || hour >= 15) return false;
    if (LocationEngine.current() !== 'office_cafeteria') return false;
    const r = GameState.get('quests.activeRoute');
    const id = (r === 'alpha' || r === 'cuck' || r === 'sissy')
      ? `day6_rooftop_${r}`
      : 'day6_rooftop_cuck';
    if (typeof Story !== 'undefined' && Story.SCENES[id]) {
      Story.play(id);
      return true;
    }
    return false;
  };

  const tryAfternoonPhone = () => {
    if (!GameState.getFlag('day4_teaser_done')) return false;
    if (GameState.getFlag('day4_phone_done')) return false;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume && resume !== 'day4_phone' && !resume.startsWith('day4_phone')) return false;
    const hour = GameState.get('time.hour');
    if (hour < 17 || hour >= 22) return false;
    if (!['living', 'bedroom', 'kitchen'].includes(LocationEngine.current())) return false;
    Story.play('day4_phone');
    return true;
  };

  const tryThursdayOffice = () => {
    if (!GameState.getFlag('day4_morning_done')) return false;
    if (GameState.getFlag('day4_afternoon_done')) return false;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume && !resume.startsWith('day4_afternoon')) return false;
    const hour = GameState.get('time.hour');
    if (hour < 11 || hour >= 15) return false;
    if (LocationEngine.current() !== 'office_cafeteria') return false;
    if (typeof Story !== 'undefined' && Story.SCENES?.day4_afternoon_office) {
      Story.play('day4_afternoon_office');
      return true;
    }
    return false;
  };

  const tryFridayLunch = () => {
    if (!GameState.getFlag('day5_teaser_done')) return false;
    if (GameState.getFlag('day5_lunch_done')) return false;
    if (GameState.getFlag('evt_done_day5_office')) return false;
    sanitizeResume();
    const resume = getResumeSceneId();
    if (resume && !resume.startsWith('day5_lunch')) return false;
    const hour = GameState.get('time.hour');
    if (hour < 11 || hour >= 15) return false;
    if (LocationEngine.current() !== 'office_cafeteria') return false;
    if (typeof Story !== 'undefined' && Story.SCENES?.day5_lunch_witness) {
      Story.play('day5_lunch_witness');
      return true;
    }
    return false;
  };

  return {
    setResume,
    clearResume,
    getResumeScene,
    getPendingBeat,
    getObjectiveText,
    getChapterLabel,
    playPendingBeat,
    onSceneStart,
    onSceneComplete,
    playMorningIfNeeded,
    onEnteredFreeRoam,
    tryAfternoonPhone,
    tryThursdayOffice,
    tryFridayLunch,
    tryFridayEvening,
    trySaturdayRooftop,
    sanitizeResume,
    DAY3_WAKE,
  };
})();
