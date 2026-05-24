const QuestGuide = (() => {

  const routeLabel = () => {
    const r = GameState.get('quests.activeRoute');
    return { alpha: 'Alfa', cuck: 'Boyun Eğen', sissy: 'Sissy' }[r] || null;
  };

  const EPISODES = [
    {
      id: 'ep0',
      title: 'Giriş — Önsöz',
      summary: 'Karakter oluşturma ve hikâyenin kurulumu.',
      locked: () => false,
      complete: () => GameState.getFlag('prologueDone'),
      active: () => GameState.getFlag('nameChosen') && !GameState.getFlag('prologueDone'),
      tasks: () => [
        { text: 'İsimlerini seç (Can / Elif)', done: () => GameState.getFlag('nameChosen') },
        { text: 'Önsöz sahnelerini oku', done: () => GameState.getFlag('prologueDone') },
      ],
      nextHint: () => GameState.getFlag('prologueDone')
        ? null
        : 'Önsöz bitince otomatik olarak <strong>1. Gün (Pazartesi)</strong> başlar.',
    },
    {
      id: 'ep1',
      title: 'Bölüm 1 — İlk Gün (Pazartesi)',
      summary: 'Şüphelenmeye başla; ofis, takip veya ev araması.',
      locked: () => !GameState.getFlag('prologueDone'),
      complete: () => GameState.getFlag('day1Done'),
      active: () => GameState.getFlag('prologueDone') && !GameState.getFlag('day1Done'),
      tasks: () => [
        { text: 'Mutfağa git, eşinle konuş', done: () => GameState.getFlag('day1KitchenDone') },
        { text: 'Ofise git veya arabayı takip et / evi ara', done: () =>
          GameState.getFlag('followedDay1') || GameState.getFlag('foundKeycard')
          || GameState.getFlag('officeDay1Done') },
        { text: 'Ofiste işe odaklan veya Evans araştır', done: () =>
          GameState.getFlag('researchedEvans') || GameState.getFlag('officeWorkDay1') },
        { text: 'Akşam: "Gün bitti. Eve git."', done: () => GameState.getFlag('day1Done') },
      ],
      nextHint: () => {
        if (GameState.getFlag('day1Done')) return null;
        if (!GameState.getFlag('day1KitchenDone')) {
          return '<strong>Sıradaki:</strong> Hikâye akışında mutfağa git. Sonra dışarı çıkıp ofis / takip / ev aramasından birini seç.';
        }
        return '<strong>Sıradaki:</strong> Ofise git (<em>Masan → Çalış</em> hikâye günü) veya hikâyede takip/ev araması yolunu bitir. En son <em>Gün bitti. Eve git.</em>';
      },
    },
    {
      id: 'ep2',
      title: 'Bölüm 2 — Yüzleşme (Salı)',
      summary: 'İkinci gün sabahı, mutfak yüzleşmesi ve rota seçimi.',
      locked: () => !GameState.getFlag('day1Done'),
      complete: () => GameState.getFlag('routeChosen'),
      active: () => GameState.getFlag('day1Done') && !GameState.getFlag('routeChosen'),
      tasks: () => [
        { text: '1. gün akşamı uyu (yatak veya kanape)', done: () =>
          GameState.getFlag('evt_done_day2_morning') || GameState.getFlag('sleptLastNight') },
        { text: '2. gün sabah sahnesini oyna', done: () => GameState.getFlag('evt_done_day2_morning') },
        { text: 'Duş al ve mutfağa git', done: () => GameState.getFlag('day2KitchenReached') },
        { text: 'Mutfakta seçim yap (dün geç gelme / anahtar kartı)', done: () =>
          GameState.getFlag('day2KitchenChoice') },
        { text: 'Rota seç (Alfa / Boyun Eğen / Sissy)', done: () => GameState.getFlag('routeChosen') },
      ],
      nextHint: () => {
        if (GameState.getFlag('routeChosen')) return null;
        if (!GameState.getFlag('day1Done')) {
          return 'Önce <strong>Bölüm 1</strong> bitmeli (akşam eve dön).';
        }
        if (!GameState.getFlag('evt_done_day2_morning')) {
          return '<strong>Sıradaki:</strong> Evde <em>Uyu</em> (yatak odası veya gece olayı sonrası kanape). Enerji biterse zorunlu uyku da ertesi sabaha geçirir.';
        }
        if (!GameState.getFlag('day2KitchenReached')) {
          return '<strong>Sıradaki:</strong> Hikâyede duş → mutfak adımlarını tamamla.';
        }
        if (!GameState.getFlag('day2KitchenChoice')) {
          return '<strong>Sıradaki:</strong> Mutfakta eşinle konuş — dün geç gelme, anahtar kartı veya normal davran.';
        }
        return '<strong>Sıradaki:</strong> Oturma odasında <em>rota seçimini</em> yap (Alfa / Cuckold / Sissy cuck).';
      },
    },
    {
      id: 'ep_story_arc',
      title: 'Hikâye perdesi — 3 aşama',
      summary: 'Şüphe → kanıt → NTR/POV. Mantık hatası olmaması için kanıtları sırayla topla.',
      locked: () => !GameState.getFlag('prologueDone'),
      complete: () => GameState.getFlag('ntr_netorase_done'),
      active: () => GameState.getFlag('day1Done'),
      tasks: () => [
        { text: 'Perde 1: Gün 1 şüphe (takip / kart / Evans)', done: () => (typeof StoryHelpers !== 'undefined' ? StoryHelpers.suspicionLevel() >= 2 : GameState.getFlag('day1Done')) },
        { text: 'Perde 2: Rota + telefon + kapı NTR', done: () => GameState.getFlag('routeChosen') && GameState.getFlag('foundPhoneMessages') },
        { text: 'Perde 3: Otel + netorase + geç dönüş', done: () => GameState.getFlag('ntr_netorase_done') },
      ],
      nextHint: () => {
        const s = typeof StoryHelpers !== 'undefined' ? StoryHelpers.suspicionLevel() : 0;
        if (s < 2) return '<strong>Perde 1:</strong> Gün 1 — arabayı takip et veya evde kart ara. Henüz kanıt yok, sadece şüphe.';
        if (!GameState.getFlag('routeChosen')) return '<strong>Perde 2:</strong> Gün 2 mutfak → rota seç (Cuckold = ana hikâye).';
        if (!GameState.getFlag('ntr_boss_door_done')) return '<strong>Perde 2:</strong> Gece 21:00+ ev — kapı NTR → eş POV (yozlaşmaya göre elle/oral).';
        if (!GameState.getFlag('ntr_netorase_done')) return '<strong>Perde 3:</strong> Otel → netorase sandalye. POV motoru otomatik devreye girer.';
        return 'Ana hikâye yayını tamamlandı. Epilog ve 2. hafta serbest.';
      },
    },
    {
      id: 'ep_ntr',
      title: 'NTR galerisi — 8 olay',
      summary: 'NTR Office / Netorare tarzı: kapı, telefon, ofis, kamera, bar, otel, netorase, geç dönüş.',
      locked: () => !GameState.getFlag('day1Done'),
      complete: () => GameState.getFlag('ntr_late_home_done'),
      active: () => GameState.getFlag('day1Done') && !GameState.getFlag('ntr_late_home_done'),
      tasks: () => {
        if (typeof NtrEngine === 'undefined') return [];
        return NtrEngine.EVENTS.map((e) => ({
          text: e.label,
          done: () => GameState.getFlag(e.flag),
        }));
      },
      nextHint: () => {
        if (typeof NtrEngine === 'undefined') return null;
        const p = NtrEngine.getProgress();
        if (p.done >= p.total) return 'Tüm NTR olayları tamamlandı.';
        const next = NtrEngine.getNextEvent();
        if (!next) return null;
        return `<strong>${p.done}/${p.total}</strong> — Sıradaki: ${next.label}. Cuck rotası + yozlaşma. Her olayda ⚠ uyarı çıkar.`;
      },
    },
    {
      id: 'ep_intimacy',
      title: 'Yakınlık sahneleri',
      summary: 'Eş ile aynı odada — yozlaşma arttıkça sırayla açılan aksiyon sahneleri.',
      locked: () => !GameState.getFlag('day1Done'),
      complete: () => GameState.getFlag('intimacy_anal_done'),
      active: () => GameState.getFlag('day1Done') && !GameState.getFlag('intimacy_anal_done'),
      tasks: () => {
        const rows = typeof IntimacyEngine !== 'undefined'
          ? IntimacyEngine.TIERS.map((t) => ({
            text: `${t.label} (yozlaşma ${t.minCorruption}+)`,
            done: () => GameState.getFlag(t.flag),
          }))
          : [];
        return rows;
      },
      nextHint: () => {
        if (typeof IntimacyEngine === 'undefined') return null;
        const p = IntimacyEngine.getProgressSummary();
        const next = IntimacyEngine.getNextLockedTier();
        const tier = typeof WifePovEngine !== 'undefined' ? WifePovEngine.getTierLabel() : '';
        if (!next) return `Yozlaşma ${p.corruption}%. Tüm yakınlık sahneleri açıldı. NTR olaylarında eş POV: ${tier}.`;
        const why = IntimacyEngine.canPlay(next)
          ? `<strong>Hazır:</strong> ${next.label} — eş yatak odası / salon / banyoda.`
          : `<strong>Sıradaki:</strong> ${next.label} — yozlaşma ${next.minCorruption}%+ ve önceki adım.`;
        return `Yozlaşma ${p.corruption}%. ${why} Kapı/NTR sahnelerinde aynı seviye POV (${tier}).`;
      },
    },
    {
      id: 'ep_phone',
      title: 'Telefon — mesajlar & sosyal',
      summary: 'Eşinin telefonunu bul, Evans sohbetini oku, Prestige ve Velvet paylaşımlarını takip et.',
      locked: () => !GameState.getFlag('day1Done'),
      complete: () => GameState.getFlag('phone_hacked_evans') && GameState.getCounter('velvet_views') >= 2,
      active: () => GameState.getFlag('day1Done'),
      tasks: () => [
        { text: 'Salon → Telefonu kontrol et (2. gün+)', done: () => GameState.getFlag('foundPhoneMessages') },
        { text: 'Evans ↔ eş sohbetini oku', done: () => GameState.getFlag('phone_hacked_evans') },
        { text: 'Prestige veya Velvet\'te 2+ içerik gör', done: () => GameState.getCounter('velvet_views') >= 2 },
      ],
      nextHint: () => {
        if (!GameState.getFlag('foundPhoneMessages')) {
          return '<strong>Sıradaki:</strong> 2. günden itibaren <em>oturma odası → Telefonu kontrol et</em>. Sol panel 📱 butonu da açar.';
        }
        if (!GameState.getFlag('phone_hacked_evans')) {
          return '<strong>Sıradaki:</strong> Telefon → Mesajlar → Richard Evans sohbetini aç. Okudukça yozlaşma artar.';
        }
        return '<strong>Sıradaki:</strong> Prestige (Instagram) ve Velvet (abonelik) sekmelerini kontrol et — gün ilerledikçe yeni paylaşımlar.';
      },
    },
    {
      id: 'ep3',
      title: 'Bölüm 3 — Gece Olayları',
      summary: 'Serbest gezinti sırasında tetiklenen opsiyonel sahneler.',
      locked: () => !GameState.getFlag('day1Done'),
      complete: () => GameState.getFlag('evt_done_wife_phone_catch')
        || GameState.getFlag('evt_done_sarah_late_home'),
      active: () => GameState.getFlag('day1Done')
        && !(GameState.getFlag('evt_done_wife_phone_catch')
          && GameState.getFlag('evt_done_sarah_late_home')),
      tasks: () => [
        { text: '21:00+ yatak odası: telefon olayı', done: () => GameState.getFlag('evt_done_wife_phone_catch') },
        { text: '20:00+ salonda: geç eve dönüş (2. gün+)', done: () => GameState.getFlag('evt_done_sarah_late_home') },
      ],
      nextHint: () => {
        if (!GameState.getFlag('day1Done')) return 'Bölüm 1 bittikten sonra gece olayları açılır.';
        const needPhone = !GameState.getFlag('evt_done_wife_phone_catch');
        const needLate = !GameState.getFlag('evt_done_sarah_late_home');
        if (needPhone && needLate) {
          return '<strong>İpuçları:</strong> Saat 21:00\'den sonra <em>yatak odasında</em> ol (eş de oradaysa telefon sahnesi). 2. günden itibaren saat 20:00+ <em>salonda</em> bekle (geç eve dönüş).';
        }
        if (needPhone) return '<strong>Sıradaki:</strong> Akşam 21:00+ ev — yatak odası, eş yanındayken.';
        if (needLate) return '<strong>Sıradaki:</strong> 2. gün akşam 20:00+ oturma odasında zaman geçir.';
        return 'Gece olaylarının en az birini gördün. Rota bölümüne devam edebilirsin.';
      },
    },
    {
      id: 'ep4',
      title: 'Bölüm 4 — Rota İlerleyişi',
      summary: 'Seçtiğin yola göre serbest oyun ve görevler.',
      locked: () => !GameState.getFlag('routeChosen'),
      complete: () => {
        const r = GameState.get('quests.activeRoute');
        if (!r) return false;
        return QuestSystem.getList(r).every((q) => QuestSystem.isComplete(q));
      },
      active: () => GameState.getFlag('routeChosen'),
      tasks: () => {
        const r = GameState.get('quests.activeRoute');
        if (!r) return [{ text: 'Rota seç (Bölüm 2)', done: () => false }];
        return QuestSystem.getList(r).map((q) => {
          const locked = q.unlock && !QuestSystem.isUnlocked(q);
          const st = QuestSystem.getStatus(q);
          return {
            text: `${q.num}. ${q.title}${locked ? ' 🔒' : st === 'active' ? ' ▶' : ''} — ${q.desc}`,
            done: () => QuestSystem.isComplete(q),
          };
        });
      },
      nextHint: () => {
        const r = GameState.get('quests.activeRoute');
        const active = QuestSystem.getActiveQuest();
        if (!r) return 'Önce Bölüm 2\'de rota seç.';
        if (active) {
          if (r === 'cuck' && active.id === 'cuck_q2') {
            return '<strong>2. görev:</strong> <em>Ev → Çalışma odası → Bilgisayar</em> — gizli kamera sitelerini araştır.';
          }
          if (r === 'cuck' && active.id === 'cuck_q3') {
            if (!GameState.getFlag('knowsAboutSpyCam')) {
              return '<strong>3. görev:</strong> Önce çalışma odasında <em>bilgisayar</em> ile araştırma yap.';
            }
            const hasCam = GameState.getFlag('ownsSpyCam')
              || (typeof InventorySystem !== 'undefined' && InventorySystem.hasItem('hidden_cam_kit'));
            if (!hasCam) {
              const m = GameState.get('money') || 0;
              return `<strong>3. görev:</strong> <em>AVM → Teknoloji Mağazası → Gizli Kamera Seti</em> ($189). Paran: $${m}. Yetersizse ofiste <em>masada çalış</em>.`;
            }
            return '<strong>3. görev:</strong> <em>Ev → Çalışma odası → Kameraları kur</em> — üstteki mavi görev butonu.';
          }
          if (r === 'cuck' && active.id === 'cuck_q4') {
            return '<strong>4. görev:</strong> Ofise git (09:00–17:00). Eş işteyken <em>Koridordan gizlice izle</em> → <strong>İzle ve sessiz kal</strong> (puan artar). Bakmazsan artmaz.';
          }
          if (r === 'cuck' && active.id === 'cuck_q5') {
            return `<strong>5. görev:</strong> Boyun Eğme ${QuestSystem.CUCK_THRESH_Q5}+. Aynı izleme sahnesinde derin versiyonu oyna.`;
          }
          return `<strong>Sıradaki:</strong> ${active.num}. ${active.title} — ${active.desc}`;
        }
        if (r === 'cuck' && GameState.getFlag('cuck_q5_done') && !GameState.getFlag('cuck_epilogue_seen')) {
          return '<strong>Bölüm 5:</strong> Eve dön → <em>Salon</em> → <strong>Epilog: Gece mesajı</strong>.';
        }
        return 'Bu rotanın tüm görevleri tamamlandı.';
      },
    },
    {
      id: 'ep3b',
      title: 'Bölüm 3 — Yeni Ritim (Çarşamba)',
      summary: 'Rota seçiminden sonraki ilk uyku → sabah sahnesi ve serbest gün.',
      locked: () => !GameState.getFlag('routeChosen'),
      complete: () => GameState.getFlag('day3_hub_done'),
      active: () => GameState.getFlag('routeChosen') && !GameState.getFlag('day3_hub_done'),
      tasks: () => [
        { text: 'Salı günü rota görevlerine başla', done: () => GameState.getFlag('routeChosen') },
        { text: 'Salı akşamı planını onayla', done: () => GameState.getFlag('beat_tuesday_night_done') },
        { text: 'Gece uyu (Çarşamba sabahı)', done: () => GameState.getFlag('post_route_morning_done') },
        { text: 'Mutfak hub sahnesini bitir', done: () => GameState.getFlag('day3_hub_done') },
      ],
      nextHint: () => {
        if (!GameState.getFlag('beat_tuesday_night_done')) {
          return '<strong>Sıradaki:</strong> Sol panel → <em>Hikâye devam</em> → Salı akşamı planı → uyu veya dolaş.';
        }
        if (!GameState.getFlag('post_route_morning_done')) {
          return '<strong>Sıradaki:</strong> Salı gece <em>uyu</em>. Çarşamba sabahı rota sahnesi açılır.';
        }
        if (!GameState.getFlag('day3_hub_done')) {
          return '<strong>Sıradaki:</strong> Sabah sahnesinde mutfak seçimini tamamla.';
        }
        return null;
      },
    },
    {
      id: 'ep_main45',
      title: 'Ana Hikâye — Perşembe & Cuma',
      summary: 'Çarşamba sonrası uyku zinciri, telefon yüzleşmesi ve ofis randevusu.',
      locked: () => !GameState.getFlag('day3_hub_done'),
      complete: () => GameState.getFlag('day6_arc_done'),
      active: () => GameState.getFlag('day3_hub_done') && !GameState.getFlag('day6_arc_done'),
      tasks: () => [
        { text: 'Çarşamba gecesi uyu → Perşembe sabahı', done: () => GameState.getFlag('day4_teaser_done') },
        { text: 'Perşembe sabah notu', done: () => GameState.getFlag('day4_morning_done') },
        { text: 'Perşembe öğle kantin dedikodusu (POV)', done: () => GameState.getFlag('day4_afternoon_done') },
        { text: 'Perşembe 17:00–22:00 evde telefon sahnesi', done: () => GameState.getFlag('day4_phone_done') },
        { text: 'Perşembe gecesi uyu → Cuma sabahı', done: () => GameState.getFlag('day5_teaser_done') },
        { text: 'Cuma öğle kantin tanık sahnesi (POV)', done: () => GameState.getFlag('day5_lunch_done') },
        { text: 'Cuma ofiste masanda Evans sahnesi', done: () => GameState.getFlag('evt_done_day5_office') },
        { text: 'Cuma 19:00+ salonda akşam sahnesi', done: () => GameState.getFlag('evt_done_day5_evening') },
        { text: 'Cuma gecesi uyu → Cumartesi sabahı', done: () => GameState.getFlag('day6_teaser_done') },
        { text: 'Cumartesi 11:00–15:00 kantin — rota sahnesi', done: () => GameState.getFlag('evt_done_day6_rooftop') },
        { text: 'Kapanış sahnesini bitir', done: () => GameState.getFlag('day6_arc_done') },
      ],
      nextHint: () => {
        if (!GameState.getFlag('day3_hub_done')) {
          return 'Önce <strong>Çarşamba mutfak</strong> sahnesini bitir.';
        }
        if (!GameState.getFlag('day4_teaser_done')) {
          return '<strong>Sıradaki:</strong> Çarşamba gecesi <em>uyu</em> → Perşembe sabahı notu.';
        }
        if (!GameState.getFlag('day4_morning_done')) {
          return '<strong>Sıradaki:</strong> Perşembe sabahı notu — uyanınca otomatik başlar.';
        }
        if (!GameState.getFlag('day4_afternoon_done')) {
          return '<strong>Sıradaki:</strong> Perşembe 11:00–15:00 <em>Ofis → Kantin</em> — öğle dedikodusu + POV.';
        }
        if (!GameState.getFlag('day4_phone_done')) {
          return '<strong>Sıradaki:</strong> Perşembe 17:00–22:00 arası <em>salon, mutfak veya yatak odasında</em> ol.';
        }
        if (!GameState.getFlag('day5_teaser_done')) {
          return '<strong>Sıradaki:</strong> Perşembe gecesi <em>uyu</em> → Cuma mutfak sahnesi.';
        }
        if (!GameState.getFlag('day5_lunch_done')) {
          return '<strong>Sıradaki:</strong> Cuma 11:00–15:00 <em>Ofis → Kantin</em> — öğle tanık sahnesi + POV.';
        }
        if (!GameState.getFlag('evt_done_day5_office')) {
          return '<strong>Sıradaki:</strong> Cuma 09:00–17:00 <em>Ofis → Masa</em>. Sahne otomatik başlar.';
        }
        if (!GameState.getFlag('evt_done_day5_evening')) {
          return '<strong>Sıradaki:</strong> Cuma 19:00–23:00 <em>salonda</em> ol — akşam sahnesi.';
        }
        if (!GameState.getFlag('day6_teaser_done')) {
          return '<strong>Sıradaki:</strong> Cuma gecesi <em>uyu</em> → Cumartesi sabahı.';
        }
        if (!GameState.getFlag('evt_done_day6_rooftop')) {
          return '<strong>Sıradaki:</strong> Cumartesi 11:00–15:00 <em>Ofis → Kantin</em>. Rota sahnesi (Alfa / Cuck / Sissy).';
        }
        if (!GameState.getFlag('day6_arc_done')) {
          return '<strong>Sıradaki:</strong> Kantin sahnesinde kapanışı bitir → haritaya dön.';
        }
        return null;
      },
    },
    {
      id: 'ep_week2',
      title: '2. Hafta — Pazar',
      summary: 'Ana hafta bittikten sonra borç baskısı ve rota epilogları.',
      locked: () => !GameState.getFlag('day6_arc_done'),
      complete: () => GameState.getFlag('evt_done_day7_debt'),
      active: () => GameState.getFlag('day6_arc_done') && !GameState.getFlag('evt_done_day7_debt'),
      tasks: () => [
        { text: 'Cumartesi gecesi uyu → Pazar sabahı', done: () => GameState.getFlag('day7_teaser_done') },
        { text: 'Çalışma odasında borç zarfı', done: () => GameState.getFlag('evt_done_day7_debt') },
        { text: 'Rota epilogu', done: () => {
          const r = GameState.get('quests.activeRoute');
          if (r === 'cuck') return GameState.getFlag('cuck_epilogue_seen');
          if (r === 'alpha') return GameState.getFlag('alpha_epilogue_seen');
          if (r === 'sissy') return GameState.getFlag('sissy_epilogue_seen');
          return false;
        }},
      ],
      nextHint: () => {
        if (!GameState.getFlag('day7_teaser_done')) {
          return '<strong>Sıradaki:</strong> Cumartesi gecesi <em>uyu</em> → Pazar sabahı.';
        }
        if (!GameState.getFlag('evt_done_day7_debt')) {
          return '<strong>Sıradaki:</strong> <em>Çalışma odası</em> — borç ultimatomu sahnesi.';
        }
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck' && !GameState.getFlag('cuck_epilogue_seen')) {
          return '<strong>Epilog:</strong> Salon → <em>Epilog: Gece mesajı</em>.';
        }
        if (r === 'alpha' && !GameState.getFlag('alpha_epilogue_seen')) {
          return '<strong>Epilog:</strong> Salon / çalışma odası → <em>Evans yüzleşmesi</em>.';
        }
        if (r === 'sissy' && !GameState.getFlag('sissy_epilogue_seen')) {
          return '<strong>Epilog:</strong> Salon → <em>Evans mesajı</em>.';
        }
        return '2. hafta serbest oyun — görev rehberindeki rota adımlarına devam et.';
      },
    },
    {
      id: 'ep5',
      title: 'Bölüm 5 — Epilog',
      summary: 'Rota görevleri bittikten sonra kısa kapanış sahnesi.',
      locked: () => !GameState.getFlag('routeChosen'),
      complete: () => {
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck') return GameState.getFlag('cuck_epilogue_seen');
        if (r === 'alpha') return GameState.getFlag('alpha_epilogue_seen');
        if (r === 'sissy') return GameState.getFlag('sissy_epilogue_seen');
        return false;
      },
      active: () => {
        const r = GameState.get('quests.activeRoute');
        if (!r) return false;
        const allDone = QuestSystem.getList(r).every((q) => QuestSystem.isComplete(q));
        if (!allDone) return false;
        if (r === 'cuck') return !GameState.getFlag('cuck_epilogue_seen');
        if (r === 'alpha') return !GameState.getFlag('alpha_epilogue_seen');
        if (r === 'sissy') return !GameState.getFlag('sissy_epilogue_seen');
        return false;
      },
      tasks: () => {
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck') {
          return [{ text: 'Salonda epilog sahnesini oyna', done: () => GameState.getFlag('cuck_epilogue_seen') }];
        }
        if (r === 'alpha') {
          return [{ text: 'Salon/çalışma odasında alfa epilogu', done: () => GameState.getFlag('alpha_epilogue_seen') }];
        }
        if (r === 'sissy') {
          return [{ text: 'Salonda sissy epilogu', done: () => GameState.getFlag('sissy_epilogue_seen') }];
        }
        return [];
      },
      nextHint: () => {
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck' && !GameState.getFlag('cuck_epilogue_seen')) {
          return '<strong>Epilog:</strong> 5. görev bittikten sonra <em>Salon</em>da <strong>Epilog: Gece mesajı</strong> butonuna bas.';
        }
        if (r === 'alpha' && !GameState.getFlag('alpha_epilogue_seen')) {
          return '<strong>Epilog:</strong> Yönetici katından sonra <em>Evans yüzleşmesi</em> epilogunu oyna.';
        }
        if (r === 'sissy' && !GameState.getFlag('sissy_epilogue_seen')) {
          return '<strong>Epilog:</strong> Salon → <em>Evans mesajı</em> epilogu.';
        }
        return null;
      },
    },
  ];

  const getEpisodeStatus = (ep) => {
    if (ep.locked()) return 'locked';
    if (ep.complete()) return 'complete';
    if (ep.active()) return 'active';
    if (!ep.locked()) return 'available';
    return 'locked';
  };

  const getCurrentEpisode = () => {
    for (const ep of EPISODES) {
      const st = getEpisodeStatus(ep);
      if (st === 'active') return ep;
    }
    for (const ep of EPISODES) {
      if (getEpisodeStatus(ep) === 'available') return ep;
    }
    const last = EPISODES[EPISODES.length - 1];
    return getEpisodeStatus(last) === 'complete' ? null : last;
  };

  const renderHtml = () => {
    const s = GameState.getFullState();
    const current = getCurrentEpisode();
    let html = `<div class="qg-header">
      <h3>📋 Görev Ağacı</h3>
      <p class="qg-sub">${s.time.dayName} · Gün ${s.time.day} · ${TimeSystem.formatTime()} · $${s.money}</p>
    </div>`;

    if (current) {
      html += `<div class="qg-current">
        <div class="qg-current-label">Şu an</div>
        <div class="qg-current-title">${current.title}</div>
        ${current.nextHint() ? `<div class="qg-hint-box">${current.nextHint()}</div>` : ''}
      </div>`;
    }

    html += '<div class="qg-episodes">';
    EPISODES.forEach((ep, idx) => {
      const status = getEpisodeStatus(ep);
      const tasks = ep.tasks();
      const doneCount = tasks.filter((t) => t.done()).length;
      html += `<div class="qg-ep qg-ep-${status}">
        <div class="qg-ep-head">
          <span class="qg-ep-badge">${status === 'complete' ? '✓' : status === 'locked' ? '🔒' : status === 'active' ? '▶' : '○'}</span>
          <span class="qg-ep-title">${ep.title}</span>
          <span class="qg-ep-progress">${doneCount}/${tasks.length}</span>
        </div>
        <p class="qg-ep-summary">${ep.summary}</p>`;

      if (status !== 'locked') {
        html += '<ul class="qg-task-list">';
        tasks.forEach((t) => {
          html += `<li class="${t.done() ? 'done' : ''}">${t.done() ? '✓' : '·'} ${t.text}</li>`;
        });
        html += '</ul>';
        if (status === 'complete' && EPISODES[idx + 1]) {
          const next = EPISODES[idx + 1];
          if (!next.locked() && next.nextHint()) {
            html += `<div class="qg-unlock">${next.nextHint()}</div>`;
          }
        }
      } else if (ep.nextHint && !ep.locked()) {
        html += `<div class="qg-locked-hint">${ep.nextHint()}</div>`;
      } else if (idx > 0) {
        const prev = EPISODES[idx - 1];
        if (!prev.complete()) {
          html += `<div class="qg-locked-hint">Önce <strong>${prev.title}</strong> tamamlanmalı.</div>`;
        }
      }

      html += '</div>';
    });
    html += '</div>';

    html += `<div class="qg-footer">
      <div class="wt-hint"><div class="wt-hint-title">Enerji</div>
      Zaman geçince enerji düşer. Yemek, duş ve uyku ile yükselir. %10 altında zorunlu uyku.</div>
      <div class="wt-hint"><div class="wt-hint-title">Eş programı</div>
      07:00 Mutfak · 08:00 İş · 18:00 Salon · 22:00 Yatak odası</div>
    </div>`;

    return html;
  };

  const renderSidebar = () => EPISODES.map((ep) => ({
    name: ep.title.replace(/^Bölüm \d+ — /, 'Böl.'),
    emoji: getEpisodeStatus(ep) === 'complete' ? '✅'
      : getEpisodeStatus(ep) === 'active' ? '🎯'
      : getEpisodeStatus(ep) === 'locked' ? '🔒' : '📌',
    html: renderEpisodeDetail(ep),
  }));

  const renderEpisodeDetail = (ep) => {
    const tasks = ep.tasks();
    return `<h3>${ep.title}</h3><p>${ep.summary}</p>
      <ul class="qg-task-list">${tasks.map((t) =>
        `<li class="${t.done() ? 'done' : ''}">${t.done() ? '✓' : '·'} ${t.text}</li>`
      ).join('')}</ul>
      ${ep.nextHint() ? `<div class="qg-hint-box">${ep.nextHint()}</div>` : ''}`;
  };

  return { EPISODES, getCurrentEpisode, renderHtml, renderSidebar, getEpisodeStatus };
})();
