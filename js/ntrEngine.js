/**
 * Cuckold / NTR olay motoru — Behind the Time / NTR Office / NTR Sim tarzı:
 * sıralı açılan sahneler, uyarı, kapı/kamera/telefon/ofis/bar/otel, eş POV.
 */
const NtrEngine = (() => {
  const IMG = {
    wife: 'assets/chars/sarah_suspicious.jpg',
    wifeHappy: 'assets/chars/sarah_happy.jpg',
    boss: 'assets/chars/boss_avatar.jpg',
  };

  const MIN_CUCK = 15;

  const isCuckRoute = () =>
    GameState.get('quests.activeRoute') === 'cuck'
    || StatSystem.get('player', 'cuck') >= MIN_CUCK;

  const corr = () => StatSystem.get('wife', 'corruption');
  const cuck = () => StatSystem.get('player', 'cuck');
  const wifeName = () => GameState.get('wife.name') || 'Elif';
  const hour = () => GameState.get('time.hour');

  const locBg = (fallback = 'bedroom') => {
    const loc = LocationEngine.getData(LocationEngine.current());
    return { bg: loc?.id || fallback, bgImg: loc?.bgImg || `assets/bg/${fallback}.jpg` };
  };

  /** Olay tanımları — sıra önemli (rehber / sonraki ipucu) */
  const EVENTS = [
    {
      id: 'door',
      flag: 'ntr_boss_door_done',
      label: 'Kapıdan dinle — patron + eş',
      actionLabel: '👂 Üst kattan sesler — kapıyı dinle',
      icon: '👂',
      locations: ['bedroom', 'living', 'study'],
      hour: (h) => h >= 21 || h < 3,
      needs: () => isCuckRoute() && corr() >= 20 && GameState.getFlag('day1Done'),
      warn: 'Evde gece: üst kattan sesler. Eş perspektifi (yozlaşmaya göre elle / oral / seks).',
    },
    {
      id: 'phone',
      flag: 'ntr_phone_ping_done',
      label: 'Telefon — Evans bildirimi',
      actionLabel: '📱 Eşin telefonuna bildirim düştü',
      icon: '📱',
      locations: ['bedroom', 'living'],
      hour: (h) => h >= 18 && h < 24,
      needs: () => isCuckRoute() && corr() >= 28
        && (GameState.getFlag('ntr_boss_door_done') || GameState.getFlag('foundPhoneMessages')),
      warn: 'Canlı konum + Evans mesajı. Aldatma ipuçları.',
    },
    {
      id: 'office_restroom',
      flag: 'ntr_office_restroom_done',
      label: 'Ofis — tuvalet fısıltıları',
      actionLabel: '🚻 Koridor sesleri (tuvalet)',
      icon: '🚻',
      locations: ['office_elevator', 'office_cafeteria'],
      hour: (h) => h >= 12 && h < 17,
      needs: () => isCuckRoute() && corr() >= 32 && GameState.getFlag('ntr_boss_door_done'),
      warn: 'Ofiste gizlice dinleme. Patron + sekreter (eş) sahnesi.',
    },
    {
      id: 'cam_live',
      flag: 'ntr_cam_live_done',
      label: 'Kamera — canlı Evans ziyareti',
      actionLabel: '📺 Canlı kamera: salon',
      icon: '📺',
      locations: ['study'],
      hour: () => true,
      needs: () => isCuckRoute() && corr() >= 42
        && GameState.getFlag('cuck_cams_installed')
        && GameState.getFlag('ntr_boss_door_done'),
      warn: 'Gizli kameradan canlı NTR. İzle veya kapat.',
    },
    {
      id: 'bar',
      flag: 'ntr_bar_rumor_done',
      label: 'Bar — tanık anlatıyor',
      actionLabel: '🍸 Barmen: «Eşinizi gördüm»',
      icon: '🍸',
      locations: ['bar_counter', 'bar_lounge'],
      hour: (h) => h >= 19 && h < 23,
      needs: () => isCuckRoute() && corr() >= 45 && GameState.getFlag('ntr_phone_ping_done'),
      warn: 'Bar dedikodusu + eş POV flashback (yozlaşmaya göre).',
    },
    {
      id: 'hotel',
      flag: 'ntr_hotel_peek_done',
      label: 'Otel — kapı aralığı',
      actionLabel: '🏨 Otel koridoru — 412 numara',
      icon: '🏨',
      locations: ['park_bench', 'park_path'],
      hour: (h) => h >= 20 && h < 23,
      needs: () => isCuckRoute() && corr() >= 52
        && (GameState.getFlag('sawHotelDay1') || GameState.getFlag('foundKeycard'))
        && GameState.getFlag('ntr_bar_rumor_done'),
      warn: 'Otel odasından sesler. Tam NTR + eş POV.',
    },
    {
      id: 'netorase',
      flag: 'ntr_netorase_done',
      label: 'Netorase — sandalyede izle',
      actionLabel: '🪑 Evans: «Bu gece izle, dokunma»',
      icon: '🪑',
      locations: ['living', 'bedroom'],
      hour: (h) => h >= 20 && h < 23,
      needs: () => isCuckRoute() && cuck() >= 30 && corr() >= 55
        && GameState.getFlag('ntr_hotel_peek_done')
        && (GameState.getFlag('ntr_cam_live_done') || GameState.getFlag('ntr_boss_door_done')),
      warn: 'Netorase (NTRS): Evans seni odaya alır; rızalı izleme, eş POV. Dokunamazsın.',
    },
    {
      id: 'late_home',
      flag: 'ntr_late_home_done',
      label: 'Geç dönüş — neredeyse yakalandın',
      actionLabel: '🚪 Eş geç geldi — Evans mesajı',
      icon: '🚪',
      locations: ['living'],
      hour: (h) => h >= 22 || h < 1,
      needs: () => isCuckRoute() && corr() >= 48 && GameState.getFlag('ntr_netorase_done'),
      warn: 'Salonda yüzleşme. Telefon titrerken sahne.',
    },
  ];

  const getEvent = (id) => EVENTS.find((e) => e.id === id);

  const canTrigger = (ev) => {
    if (GameState.getFlag(ev.flag)) return false;
    if (!ev.needs()) return false;
    if (!ev.locations.includes(LocationEngine.current())) return false;
    if (!ev.hour(hour())) return false;
    return true;
  };

  const getAvailableEvents = (locId) =>
    EVENTS.filter((ev) => ev.locations.includes(locId) && canTrigger(ev));

  const getNextEvent = () => EVENTS.find((ev) => !GameState.getFlag(ev.flag) && ev.needs());

  const showVn = (payload) => {
    UIRenderer.showScene({
      ...locBg(payload.bg || LocationEngine.current()),
      image: payload.image ?? null,
      narrator: payload.narrator ?? null,
      dialogues: payload.dialogues || [],
      actions: (payload.actions || []).map((a, i) => ({
        ...a,
        _idx: i,
        onClick: () => handleAction(a.id),
      })),
    });
  };

  const finishEvent = (eventId, opts = {}) => {
    const ev = getEvent(eventId);
    if (ev) GameState.setFlag(ev.flag, true);
    if (opts.extraFlags) opts.extraFlags.forEach((f) => GameState.setFlag(f, true));
    StatSystem.add('player', 'cuck', opts.cuck ?? 10, { notify: true });
    StatSystem.add('wife', 'corruption', opts.corruption ?? 8, { notify: false });
    if (opts.secrecy) StatSystem.add('wife', 'secrecy', opts.secrecy, { notify: false });
    if (opts.horniness) StatSystem.add('wife', 'horniness', opts.horniness, { notify: false });
    if (opts.alpha) StatSystem.add('player', 'alpha', opts.alpha, { notify: false });
    UIRenderer.notify('NTR', opts.msg || `${ev?.label || 'Sahne'} tamamlandı.`);
    const next = getNextEvent();
    if (next) {
      setTimeout(() => {
        UIRenderer.notify('Sıradaki NTR', next.label);
      }, 1100);
    }
    UIRenderer.renderLocation(LocationEngine.current(), { force: true });
  };

  const showWarning = (eventId) => {
    const ev = getEvent(eventId);
    if (!ev || !canTrigger(ev)) {
      UIRenderer.notify('Kilitli', 'Bu NTR sahnesi şu an açık değil.');
      return false;
    }
    showVn({
      image: IMG.wife,
      narrator: `⚠ NTR uyarısı — ${ev.warn}`,
      dialogues: [
        { char: 'player', text: '(Devam etmek istiyor musun?)' },
      ],
      actions: [
        { id: `ntr_go_${eventId}`, label: 'Sahneyi başlat', icon: '▶' },
        { id: 'ntr_menu_back', label: 'Vazgeç', icon: '↩' },
      ],
    });
    return true;
  };

  // ── SAHNE SCRIPTLERİ ─────────────────────────────────────────────────────

  const CHAINS = {
    door: {
      start: () => {
        GameState.set('wife.location', 'bedroom');
        showVn({
          narrator: 'Üst kattan ritmik ses. Deri gıcırtısı — kapı aralık. Henüz ne olduğunu bilmiyorsun.',
          dialogues: [
            { char: 'player', text: `"${wifeName()} yukarıda. Kim var?"` },
            { char: 'player', text: '(NTR oyunlarında koca merdivende kalır — önce duyar, sonra öğrenir.)' },
          ],
          actions: [{ id: 'ntr_door_2', label: 'Merdiveni tırman', icon: '👂' }],
        });
      },
      steps: {
        ntr_door_2: () => showVn({
          narrator: 'Sesler netleşiyor — TV değil. Boğuk nefes, yatak gıcırtısı.',
          dialogues: [
            { char: 'player', text: '"...porno izliyor herhalde. Öyle olsun istiyorum."' },
            { char: 'boss', text: '(Boğuk.) "...evet... durma..."' },
            { char: 'wife', text: '(Boğuk.) "Mm— Richard..."' },
          ],
          actions: [{ id: 'ntr_door_3', label: 'Kapıya yaklaş', icon: '😨' }],
        }),
        ntr_door_3: () => showVn({
          image: IMG.wife,
          narrator: 'Kapı aralığı: Evans ve eşin. Ne yaptıklarını tam göremiyorsun — ama tahmin edebiliyorsun.',
          dialogues: [
            { char: 'player', text: `(Yozlaşma ${Math.round(corr())}% — eşinin gözünden görmek için bir anlık geçiş.)` },
            { char: 'player', text: '(Kalbin çarpıyor. İzlemek mi, geri çekilmek mi?)' },
          ],
          actions: [
            { id: 'ntr_door_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '👁' },
            { id: 'ntr_door_leave', label: 'Geri çekil — duymak yetti', icon: '↩' },
          ],
        }),
        ntr_door_enter_pov: () => {
          if (typeof WifePovEngine === 'undefined') {
            CHAINS.door.steps.ntr_door_mc_after();
            return;
          }
          WifePovEngine.play('home_door', {
            bg: 'bedroom',
            onReturn: () => CHAINS.door.steps.ntr_door_mc_after(),
          });
        },
        ntr_door_mc_after: () => showVn({
          image: IMG.wife,
          narrator: '— Koca perspektifi — POV bitti. Hâlâ kapıdasın. İçeriden sesler devam ediyor.',
          dialogues: [
            { char: 'player', text: '(Az önce onun gözünden gördün. Şimdi yine sensin — donmuş, nefessiz.)' },
            { char: 'wife', text: '(İçeriden.) "...Richard... yavaş..."' },
            { char: 'boss', text: '"Duymaz. Zaten duysa ne — izler."' },
          ],
          actions: [
            { id: 'ntr_door_end', label: 'Orada kal — dinlemeye devam', icon: '💔' },
            { id: 'ntr_door_end_soft', label: 'Sessizce in — uyku numarası', icon: '🌙' },
          ],
        }),
        ntr_door_leave: () => showVn({
          narrator: 'Geri çekildin. Görmeden bile yeter — zihnin görüyor.',
          dialogues: [
            { char: 'player', text: '"Yukiko\'nun kocası da böyle mi kapıda kaldı?"' },
          ],
          actions: [{ id: 'ntr_door_end_soft', label: 'Geceyi bitir', icon: '🌙' }],
        }),
        ntr_door_end: () => finishEvent('door', {
          watched: true, cuck: 14, corruption: 6, horniness: 6, secrecy: 8,
          extraFlags: ['foundPhoneMessages', 'ntr_watched_full'],
          msg: 'Kapı sahnesi — eş POV + tam dinleme.',
        }),
        ntr_door_end_soft: () => finishEvent('door', {
          cuck: 8, corruption: 4, msg: 'Sesleri duydun, uzaklaştın.',
        }),
      },
    },

    phone: {
      start: () => showVn({
        image: IMG.wife,
        narrator: 'Eşinin telefonu titriyor — ekran açık kalmış. NTR Office\'teki gibi: Evans\'ın adı.',
        dialogues: [
          { char: 'boss', text: '(Mesaj) «Bu gece geç kal. R»' },
          { char: 'boss', text: '(Önceki) «Yarın öğle yine gel ❤ — otel değil, ofis.»' },
          { char: 'player', text: '"Canlı konum: Meridian Plaza otel yakını... Hareket ediyor."' },
        ],
        actions: [
          { id: 'ntr_phone_read', label: 'Mesajları oku', icon: '📖' },
          { id: 'ntr_phone_ignore', label: 'Kilitle ve yapma', icon: '🔒' },
        ],
      }),
      steps: {
        ntr_phone_read: () => showVn({
          dialogues: [
            { char: 'wife', text: '(Silinmiş sohbet) «Can uyuyor mu?» — «Her zaman uyur.»' },
            { char: 'wife', text: '(Silinmiş) «Borç için... ne kadar daha?» — «Ne kadar istersen.»' },
            { char: 'player', text: '(Mide bulantısı. GPS hâlâ hareket ediyor. Yukiko\'nun mektubu gibi.)' },
          ],
          actions: [{ id: 'ntr_phone_end', label: 'Telefonu bırak', icon: '↩' }],
        }),
        ntr_phone_ignore: () => showVn({
          narrator: 'Telefonu kapattın. Bildirim zihninde yanıyor.',
          actions: [{ id: 'ntr_phone_end_soft', label: 'Tamam', icon: '↩' }],
        }),
        ntr_phone_end: () => finishEvent('phone', {
          cuck: 10, corruption: 7, secrecy: 5,
          extraFlags: ['foundPhoneMessages'],
          msg: 'Telefon ipuçları kaydedildi.',
        }),
        ntr_phone_end_soft: () => finishEvent('phone', {
          cuck: 4, corruption: 3, msg: 'Telefonu görmezden geldin.',
        }),
      },
    },

    office_restroom: {
      start: () => showVn({
        image: null,
        narrator: 'Öğleden sonra koridor boş. Tuvalet kapısı kilitli — içeriden fısıltı.',
        dialogues: [
          { char: 'player', text: '"Toplantı vardı... kim kaldı?"' },
          { char: 'wife', text: '(Boğuk.) "Richard, biri duyar—"' },
          { char: 'boss', text: '"Duymazlar. Diz çök."' },
        ],
        actions: [
          { id: 'ntr_office_peek', label: 'Alt boşluktan bak', icon: '👁' },
          { id: 'ntr_office_walk', label: 'Uzaklaş', icon: '↩' },
        ],
      }),
      steps: {
        ntr_office_peek: () => showVn({
          image: IMG.boss,
          narrator: 'Fayans üzerinde tanıdık ayakkabılar. Evans\'ın kemeri.',
          dialogues: [
            { char: 'player', text: '(Ofisteki ilk NTR. Nefesini tutuyorsun.)' },
          ],
          actions: [{ id: 'ntr_office_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '▶' }],
        }),
        ntr_office_enter_pov: () => {
          if (typeof WifePovEngine !== 'undefined') {
            WifePovEngine.play('office_restroom', {
              bg: 'office',
              onReturn: () => CHAINS.office_restroom.steps.ntr_office_mc_after(),
            });
          } else {
            CHAINS.office_restroom.steps.ntr_office_mc_after();
          }
        },
        ntr_office_mc_after: () => showVn({
          narrator: '— Koca perspektifi — Kabin kapısı kapanıyor. Koridorda yalnızsın.',
          dialogues: [
            { char: 'player', text: '(Az önce onun gözünden gördün. Şimdi sadece yankı var.)' },
          ],
          actions: [{ id: 'ntr_office_end', label: 'Uzaklaş', icon: '✓' }],
        }),
        ntr_office_walk: () => finishEvent('office_restroom', {
          cuck: 5, corruption: 4, msg: 'Sesleri duydun, bakmadın.',
        }),
        ntr_office_end: () => finishEvent('office_restroom', {
          cuck: 12, corruption: 10, horniness: 5,
          msg: 'Ofis tuvalet sahnesi.',
        }),
      },
    },

    cam_live: {
      start: () => showVn({
        image: IMG.boss,
        narrator: 'Telefonda canlı yayın: salon. Evans içeri girdi. Eşin kapıyı açtı.',
        dialogues: [
          { char: 'wife', text: '"Can ofiste... gel hızlı."' },
          { char: 'player', text: '(Kameradasın. İzlemek mi, kapatmak mı?)' },
        ],
        actions: [
          { id: 'ntr_cam_watch', label: 'İzlemeye devam', icon: '👁' },
          { id: 'ntr_cam_off', label: 'Uygulamayı kapat', icon: '✕' },
        ],
      }),
      steps: {
        ntr_cam_watch: () => showVn({
          image: IMG.wife,
          narrator: 'Kanepe. Kravat çözülüyor. Kayıt simgesi yanıp sönüyor.',
          dialogues: [
            { char: 'player', text: '(Telefondan izliyorsun — bir an eşinin gözüne geçebilirsin.)' },
          ],
          actions: [{ id: 'ntr_cam_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '▶' }],
        }),
        ntr_cam_enter_pov: () => {
          if (typeof WifePovEngine !== 'undefined') {
            WifePovEngine.play('cam_live', {
              bg: 'living',
              onReturn: () => CHAINS.cam_live.steps.ntr_cam_mc_after(),
            });
          } else {
            CHAINS.cam_live.steps.ntr_cam_mc_after();
          }
        },
        ntr_cam_mc_after: () => showVn({
          narrator: '— Koca perspektifi — Ekranda hareket devam ediyor. Sen tanık değilsin, izleyicisin.',
          dialogues: [
            { char: 'player', text: '(POV bitti. Kayıt hâlâ açık. Kapatmak elimde — ama kapatmıyorsun.)' },
          ],
          actions: [{ id: 'ntr_cam_end', label: 'Kaydı durdur', icon: '⏹' }],
        }),
        ntr_cam_off: () => finishEvent('cam_live', {
          cuck: 3, corruption: 2, msg: 'Kamerayı kapattın — zihnin kapattı değil.',
        }),
        ntr_cam_end: () => finishEvent('cam_live', {
          cuck: 15, corruption: 11, horniness: 8,
          extraFlags: ['knowsAboutSpyCam'],
          msg: 'Canlı kamera NTR kaydı.',
        }),
      },
    },

    bar: {
      start: () => showVn({
        image: null,
        narrator: 'Barmen eğiliyor. Tanıdık bir isim söylüyor.',
        dialogues: [
          { char: 'colleague', text: '"Eşinizi dün Anchor\'da Evans\'la gördüm. Köşe loca."' },
          { char: 'player', text: '"...Ne saatinde?"' },
          { char: 'colleague', text: '"Gece yarısına yakın. Sarhoş değildi — gülüyordu."' },
        ],
        actions: [
          { id: 'ntr_bar_ask', label: '"Daha ne gördün?"', icon: '🍸' },
          { id: 'ntr_bar_leave', label: 'İçkini al ve çık', icon: '🚪' },
        ],
      }),
      steps: {
        ntr_bar_ask: () => showVn({
          image: IMG.wifeHappy,
          narrator: 'Flashback — loş ışık, Evans\'ın eli belinde. Zihnin sahneyi tamamlıyor.',
          dialogues: [
            { char: 'wife', text: '(Anı) "Burada olmamalıyız..." — "O zaman gitme."' },
            { char: 'player', text: `(Yozlaşma ${Math.round(corr())}% — eşinin gözünden görebilirsin.)` },
          ],
          actions: [
            { id: 'ntr_bar_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '👁' },
            { id: 'ntr_bar_end', label: 'Flashback\'te kal — iç', icon: '🥃' },
          ],
        }),
        ntr_bar_enter_pov: () => {
          if (typeof WifePovEngine !== 'undefined') {
            WifePovEngine.play('bar', {
              bg: 'bar',
              bgImg: 'assets/bg/bar.jpg',
              onReturn: () => CHAINS.bar.steps.ntr_bar_mc_after(),
            });
          } else {
            CHAINS.bar.steps.ntr_bar_mc_after();
          }
        },
        ntr_bar_mc_after: () => showVn({
          image: IMG.wifeHappy,
          narrator: '— Koca perspektifi — Barda hâlâ oturuyorsun. Barmen uzakta.',
          dialogues: [
            { char: 'player', text: '(Onun gözünden gördün. İçki acı — ama devam ediyorsun.)' },
            { char: 'colleague', text: '"Başka bir şey?"' },
          ],
          actions: [{ id: 'ntr_bar_end', label: 'Barda kal, iç', icon: '🥃' }],
        }),
        ntr_bar_leave: () => finishEvent('bar', { cuck: 6, corruption: 5, msg: 'Dedikodu kulağında.' }),
        ntr_bar_end: () => finishEvent('bar', {
          cuck: 13, corruption: 10, horniness: 6,
          msg: 'Bar dedikodusu + eş POV flashback.',
        }),
      },
    },

    hotel: {
      start: () => showVn({
        image: null,
        narrator: 'Otel 412. Kapı aralık — tanıdık inleme. Oda servisi tepsisi koridorda.',
        dialogues: [
          { char: 'player', text: '"Otel kartı doğruydu. İçeridesinler."' },
        ],
        actions: [{ id: 'ntr_hotel_listen', label: 'Dinle', icon: '👂' }],
      }),
      steps: {
        ntr_hotel_listen: () => showVn({
          image: IMG.wife,
          narrator: 'Camdan yansıma: Evans arkadan. Eşin aynaya bakıyor.',
          dialogues: [
            { char: 'wife', text: '"Can asla öğrenmeyecek."' },
            { char: 'boss', text: '"Öğrenirse de geç olur."' },
          ],
          actions: [
            { id: 'ntr_hotel_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '▶' },
            { id: 'ntr_hotel_run', label: 'Kaç — bakma', icon: '🏃' },
          ],
        }),
        ntr_hotel_enter_pov: () => {
          if (typeof WifePovEngine !== 'undefined') {
            WifePovEngine.play('hotel', {
              bg: 'living',
              onReturn: () => CHAINS.hotel.steps.ntr_hotel_mc_after(),
            });
          } else {
            CHAINS.hotel.steps.ntr_hotel_mc_after();
          }
        },
        ntr_hotel_mc_after: () => showVn({
          narrator: '— Koca perspektifi — Koridordasın. Oda servisi tepsisi titriyor.',
          dialogues: [
            { char: 'player', text: '(Onun gözünden gördün. Şimdi yine sensin — dizlerin titriyor.)' },
          ],
          actions: [{ id: 'ntr_hotel_end', label: 'Asansöre koş', icon: '💔' }],
        }),
        ntr_hotel_run: () => finishEvent('hotel', { cuck: 7, corruption: 6, msg: 'Duydun, bakmadan kaçtın.' }),
        ntr_hotel_end: () => finishEvent('hotel', {
          cuck: 16, corruption: 14, horniness: 10, secrecy: 6,
          msg: 'Otel NTR — tam sahne.',
        }),
      },
    },

    netorase: {
      start: () => {
        GameState.set('wife.location', 'bedroom');
        showVn({
          image: IMG.boss,
          narrator: 'Telefon titriyor — Evans. Swapping Onsen\'deki gibi: rızalı paylaşım, ama tek taraflı.',
          dialogues: [
            { char: 'boss', text: '(Sesli mesaj) «Bu gece evdeyim. Yatak odasına gel. Sandalyeye otur. Konuşma. Dokunma.»' },
            { char: 'player', text: '"Netorase... eşimi ona vermem değil. İzlememe izin vermesi."' },
            { char: 'player', text: '(Gitmek zorundasın. Borç, korku — ya da arzu.)' },
          ],
          actions: [
            { id: 'ntr_nrs_enter', label: 'Yatak odasına git', icon: '🪑' },
            { id: 'ntr_nrs_refuse', label: 'Mesajı sil — gitme', icon: '✕' },
          ],
        });
      },
      steps: {
        ntr_nrs_refuse: () => finishEvent('netorase', {
          cuck: 4, corruption: 3, msg: 'Daveti reddettin — Evans yarın hatırlatır.',
        }),
        ntr_nrs_enter: () => showVn({
          bg: 'bedroom',
          image: IMG.wife,
          narrator: 'Kapı açık. Evans yatakta. Eşin bornozunda — gözleri sende.',
          dialogues: [
            { char: 'boss', text: '"Sandalye. Otur. İzle."' },
            { char: 'wife', text: `"Can... sen mi istedin bunu?"` },
            { char: 'player', text: '"Evans istedi. Ben... kabul ettim."' },
          ],
          actions: [{ id: 'ntr_nrs_chair', label: 'Sandalyeye otur', icon: '🪑' }],
        }),
        ntr_nrs_chair: () => showVn({
          image: IMG.wife,
          narrator: 'Sandalyedesin. Evans yatakta. Eşin bornozunda — gözleri sende.',
          dialogues: [
            { char: 'boss', text: '"Sandalye. Otur. İzle."' },
            { char: 'wife', text: `"${wifeName()}... sen mi istedin bunu?"` },
            { char: 'player', text: '"Evans istedi. Ben... kabul ettim."' },
          ],
          actions: [{ id: 'ntr_nrs_enter_pov', label: `${wifeName()} perspektifine geç`, icon: '👁' }],
        }),
        ntr_nrs_enter_pov: () => {
          if (typeof WifePovEngine !== 'undefined') {
            WifePovEngine.play('netorase', {
              bg: 'bedroom',
              onReturn: () => CHAINS.netorase.steps.ntr_nrs_mc_after(),
            });
          } else {
            CHAINS.netorase.steps.ntr_nrs_mc_after();
          }
        },
        ntr_nrs_mc_after: () => showVn({
          image: IMG.wife,
          narrator: '— Koca perspektifi — POV bitti. Yatak gıcırdıyor. Elini kıpırdatamazsın.',
          dialogues: [
            { char: 'wife', text: '(İçeriden.) "Richard— ah! Can izliyor..."' },
            { char: 'boss', text: '"Borcun taksiti bu. Her ay bir gece."' },
            { char: 'player', text: '(Netorase: rızalı acı. İzlemek seçtin.)' },
          ],
          actions: [
            { id: 'ntr_nrs_watch', label: 'Gözlerini kaçırmadan izle', icon: '👁' },
            { id: 'ntr_nrs_look_away', label: 'Duvara bak', icon: '😶' },
          ],
        }),
        ntr_nrs_look_away: () => showVn({
          narrator: 'Duvara bakıyorsun. Sesler yine de geliyor.',
          dialogues: [
            { char: 'boss', text: '"Bak dedim. Koca izlemeli."' },
            { char: 'wife', text: '"Can... bak."' },
          ],
          actions: [{ id: 'ntr_nrs_watch', label: 'Tekrar izle', icon: '👁' }],
        }),
        ntr_nrs_watch: () => showVn({
          image: IMG.wifeHappy,
          narrator: 'Sahne sona eriyor. Evans gülümsüyor — kazanmış gibi.',
          dialogues: [
            { char: 'boss', text: '"Güzel gece. Sandalyeyi unutma — bir dahaki sefere yine oradasın."' },
            { char: 'player', text: '(Ayağa kalkıyorsun. Eşin seninle göz teması kurmuyor.)' },
          ],
          actions: [{ id: 'ntr_nrs_end', label: 'Odayı terk et', icon: '💔' }],
        }),
        ntr_nrs_climax: () => CHAINS.netorase.steps.ntr_nrs_watch(),
        ntr_nrs_end: () => finishEvent('netorase', {
          cuck: 18, corruption: 12, horniness: 8, secrecy: 5,
          extraFlags: ['ntr_watched_full', 'knowsNetorase'],
          msg: 'Netorase — rızalı izleme tamamlandı.',
        }),
      },
    },

    late_home: {
      start: () => showVn({
        image: IMG.wife,
        narrator: 'Saat 23:40. Eşin içeri giriyor — saç dağılmış, yaka ters. Netorase gecesinden sonra.',
        dialogues: [
          { char: 'wife', text: '"Uyuyor muydun?"' },
          { char: 'player', text: '(Telefonunda yeni mesaj: R — «Güzel gece ❤ Sandalye mükemmeldi»)' },
          { char: 'wife', text: '(Gözlerini kaçırıyor.) "Duş alacağım."' },
        ],
        actions: [
          { id: 'ntr_late_confront', label: '"Evans\'la mıydın?"', icon: '😤' },
          { id: 'ntr_late_silent', label: 'Sessiz kal — kabul et', icon: '😶' },
        ],
      }),
      steps: {
        ntr_late_confront: () => showVn({
          dialogues: [
            { char: 'wife', text: '"İş dedim. İnanmıyorsan boşan."' },
            { char: 'wife', text: '"Zaten... dün gece izledin. Ne fark eder?"' },
            { char: 'player', text: '(Telefon hâlâ titriyor. Kazandın mı kaybettin mi?)' },
          ],
          actions: [{ id: 'ntr_late_end', label: 'Üst kata çık', icon: '↩' }],
        }),
        ntr_late_silent: () => showVn({
          narrator: 'Başını sallıyorsun. O banyoya — mesajı silmeden. Klasik NTR sonu.',
          dialogues: [
            { char: 'player', text: '"Artık sormuyorum. Sadece bekliyorum — belki bir sandalye."' },
          ],
          actions: [{ id: 'ntr_late_end_cuck', label: 'Kanepede kal', icon: '💤' }],
        }),
        ntr_late_end: () => finishEvent('late_home', {
          cuck: 8, corruption: 6, alpha: 3, msg: 'Yüzleşme — gergin gece.',
        }),
        ntr_late_end_cuck: () => finishEvent('late_home', {
          cuck: 14, corruption: 8, msg: 'Sessiz kabul — klasik NTR.',
        }),
      },
    },
  };

  const startChain = (eventId) => {
    const chain = CHAINS[eventId];
    if (!chain?.start) return false;
    chain.start();
    return true;
  };

  const handleAction = (actionId) => {
    if (actionId === 'ntr_menu_back') {
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      return true;
    }

    if (actionId.startsWith('ntr_start_')) {
      return showWarning(actionId.slice(10));
    }

    if (actionId.startsWith('ntr_go_')) {
      const eventId = actionId.slice(7);
      return startChain(eventId);
    }

    // Legacy door action
    if (actionId === 'ntr_listen_door') return showWarning('door');

    // Step routing
    for (const ev of EVENTS) {
      const chain = CHAINS[ev.id];
      if (chain?.steps?.[actionId]) {
        chain.steps[actionId]();
        return true;
      }
    }

    // finishEvent called from steps directly for some - handled in steps

    return false;
  };

  const getExtraActions = (locId) => {
    if (!isCuckRoute()) return [];
    return getAvailableEvents(locId).map((ev, i) => ({
      id: `ntr_start_${ev.id}`,
      label: ev.actionLabel,
      icon: ev.icon,
      timeCost: 'browse',
      isNtr: true,
      isCuckQuest: true,
      _idx: i,
    }));
  };

  const getProgress = () => {
    const done = EVENTS.filter((e) => GameState.getFlag(e.flag)).length;
    return { done, total: EVENTS.length, corruption: Math.round(corr()) };
  };

  const getObjectiveHint = () => {
    if (!isCuckRoute()) return null;
    const next = EVENTS.find((e) => !GameState.getFlag(e.flag));
    if (!next) return null;
    if (!next.needs()) {
      return `NTR: ${next.label} — yozlaşma/koşul bekleniyor`;
    }
    const avail = getAvailableEvents(LocationEngine.current());
    if (avail.length) {
      return `NTR hazır: ${avail[0].actionLabel.replace(/^[^\s]+\s/, '')}`;
    }
    const locHint = next.locations.slice(0, 2).join(' / ');
    const h = hour();
    if (!next.hour(h)) {
      return `NTR: ${next.label} — saat/konum bekle (${locHint})`;
    }
    return `NTR: ${locHint} → ${next.label}`;
  };

  const tryAutoHint = () => {
    const avail = getAvailableEvents(LocationEngine.current());
    if (avail.length && !GameState.getFlag(`ntr_hint_${avail[0].id}`)) {
      GameState.setFlag(`ntr_hint_${avail[0].id}`, true);
      UIRenderer.notify('NTR uyarısı', avail[0].warn);
    }
  };

  return {
    EVENTS,
    handleAction,
    getExtraActions,
    getObjectiveHint,
    getProgress,
    getNextEvent,
    canTrigger,
    showWarning,
    startChain,
    tryAutoHint,
    MIN_CUCK,
    MIN_CORRUPTION: 28,
    isCuckRoute,
    // legacy
    canOfferDoorScene: () => canTrigger(getEvent('door')),
    startDoorChain: () => showWarning('door'),
  };
})();
