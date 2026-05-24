/**
 * Hikâye tutarlılığı — kanıt bayrakları, şüphe seviyesi, koşullu diyalog.
 * NTR eğrisi: şüphe (g1) → kanıt (g2) → POV (g3+) → netorase (g5+)
 */
const StoryHelpers = (() => {
  const w = () => GameState.get('wife.name') || 'Elif';
  const p = () => GameState.get('player.name') || 'Can';

  const has = (flag) => GameState.getFlag(flag);

  /** 0=yok, 1=hafif, 2=otel/kart, 3=Evans adı geçti */
  const suspicionLevel = () => {
    let s = 0;
    if (has('followedDay1') || has('day1TailSuspicion')) s = Math.max(s, 1);
    if (has('sawHotelDay1') || has('foundKeycard')) s = Math.max(s, 2);
    if (has('researchedEvans') || has('knowsEvansApartment') || has('foundPhoneMessages')) s = Math.max(s, 3);
    if (has('lateHomeConfronted') || has('keycardRevealed')) s = Math.max(s, 3);
    return s;
  };

  const beatDay1Narrator = () => {
    const s = suspicionLevel();
    if (s >= 2) {
      return 'Kapıyı çeviriyorsun. Oturma odası loş. Üst katta duş sesi — ya da sadece borular. Bugün gördüklerin zihninde dönüyor.';
    }
    if (s === 1) {
      return 'Kapıyı çeviriyorsun. Arabasının gittiği yön ofis değildi — emin değilsin ama midende garip bir his var.';
    }
    return 'Kapıyı çeviriyorsun. Oturma odası loş. Normal bir akşam gibi görünüyor — ama bir şeyler farklı hissettiriyor.';
  };

  const beatDay1Dialogues = () => {
    const lines = [];
    const s = suspicionLevel();
    if (has('foundKeycard')) {
      lines.push({ char: 'player', text: `"Otel anahtar kartı cebimde. ${w()} henüz fark etmedi — ya da etti de sustu."` });
    }
    if (has('sawHotelDay1')) {
      lines.push({ char: 'player', text: '"Meridian otoparkı. Gri takım elbise. Henüz yüzünü görmedim — ama o değildi."' });
    } else if (has('day1TailSuspicion')) {
      lines.push({ char: 'player', text: '"Ofisten geçti, başka yöne gitti. Kanıt değil — ama yalan da değil."' });
    }
    if (has('researchedEvans')) {
      lines.push({ char: 'player', text: '"Richard Evans. Üç eski sekreter. Sekiz aydır orada. Tesadüfler birikiyor."' });
    }
    if (s === 0) {
      lines.push({ char: 'player', text: '"Belki paranoyakım. Belki de sadece yorgunum."' });
    } else if (s < 3) {
      lines.push({ char: 'player', text: '"Kesin bir şey bilmiyorum. Ama sormadan uyuyamam."' });
    } else {
      lines.push({ char: 'player', text: '"Evans. Otel. Geç saatler. Borç. Hepsi aynı haftada — tesadüf değil."' });
    }
    lines.push({ char: 'player', text: '(Bu gece bir şey söylemem lazım. Ya da hiç söylememem lazım. Henüz bilmiyorum.)' });
    return lines;
  };

  const day2WakeNarrator = () => {
    if (has('sleptOnCouch')) {
      return 'Salı. Kanepede uyandın — bel ağrın var. Dün gece telefon yüzleşmesi kulaklarında.';
    }
    if (has('evt_done_wife_phone_catch')) {
      return 'Salı. Kötü uyudun. Yatak odasında telefon sahnesi hâlâ zihninde.';
    }
  return 'Salı. Kötü uyudun. Gözlerini her kapattığında dünkü şüphelerini görüyorsun.';
  };

  const day2WakeDialogues = () => {
    const s = suspicionLevel();
    const lines = [{ char: 'player', text: '"Cevaplara ihtiyacım var. Gerçek olanlara."' }];
    if (s >= 2) {
      lines.push({ char: 'player', text: '"Otel, kart, geç saat — bunlar rüya değil."' });
    } else if (s === 1) {
      lines.push({ char: 'player', text: '"Henüz kanıt yok. Ama içimde bir ses «bak» diyor."' });
    }
    return lines;
  };

  const day2BathroomDialogues = () => {
    const s = suspicionLevel();
    if (s >= 2) {
      return [
        { char: 'player', text: '"Gerçekten aldatıyor mu? Yoksa paranoyak mı oluyorum?"' },
        { char: 'player', text: '"Hayır. Anahtar kartı. Otel izi. Kolonya. Bu paranoya değil — henüz kanıt da değil."' },
      ];
    }
    if (s === 1) {
      return [
        { char: 'player', text: '"Belki sadece iş stresi. Belki ben borç yüzünden her şeyi abartıyorum."' },
        { char: 'player', text: '"Ama dün arabasının gittiği yön... ofis değildi."' },
      ];
    }
    return [
      { char: 'player', text: '"Belki sadece iş stresi. Belki paranoyakım."' },
      { char: 'player', text: '"Ama telefon, geç saatler, borç mektupları — hepsi aynı anda."' },
    ];
  };

  const day2KitchenOpen = () => {
    if (has('keycardRevealed')) {
      return { image: 'assets/chars/sarah_suspicious.jpg', extra: [{ char: 'wife', text: '"Dün gece konuşmadık. Bugün de konuşmayalım."' }] };
    }
    return { image: 'assets/chars/sarah_neutral.jpg', extra: [] };
  };

  /** play() öncesi sahne zenginleştirme */
  const enrich = (scene) => {
    if (!scene?.id) return scene;
    const out = { ...scene };

    switch (scene.id) {
      case 'beat_day1_home':
        out.narrator = beatDay1Narrator();
        out.dialogues = beatDay1Dialogues();
        break;
      case 'day2_wake':
        out.narrator = day2WakeNarrator();
        out.dialogues = day2WakeDialogues();
        break;
      case 'day2_wake_living':
        out.narrator = day2WakeNarrator();
        out.dialogues = [
          { char: 'player', text: '"Kanepede yat dedi. Yattım."' },
          ...day2WakeDialogues().slice(1),
        ];
        break;
      case 'day2_bathroom':
        out.dialogues = day2BathroomDialogues();
        break;
      case 'day2_kitchen': {
        const k = day2KitchenOpen();
        out.image = k.image;
        if (k.extra.length) out.dialogues = [...(scene.dialogues || []), ...k.extra];
        break;
      }
      case 'day3_closing': {
        const r = GameState.get('quests.activeRoute');
        const line2 = r === 'cuck'
          ? '"Cuckold rotası: telefon → kapı POV → kamera → otel → netorase sandalye."'
          : r === 'alpha'
            ? '"Alfa rotası: para biriktir, PI tut, Evans\'a yüzleş."'
            : r === 'sissy'
              ? '"Sissy cuck: kadınlaşırken yine izle — Evans her ikisini de fark eder."'
              : '"Rota seçmeden ilerleme."';
        out.dialogues = [
          { char: 'player', text: '"Perde 1 bitti: şüphe. Perde 2: kanıt topla — telefon, otel, ofis."' },
          { char: 'player', text: line2 },
        ];
        break;
      }
      case 'day4_evening_after': {
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck') {
          out.dialogues = [
            ...(scene.dialogues || []),
            { char: 'player', text: '(Gece hayal POV — bar flashback. Yozlaşma 22+.)' },
          ];
        }
        break;
      }
      case 'day4_afternoon_office':
      case 'day5_lunch_witness': {
        const c = StatSystem.get('wife', 'corruption');
        out.dialogues = [
          ...(scene.dialogues || []),
          { char: 'player', text: `(Yozlaşma ${Math.round(c)}% — POV seçeneği tier'ı belirler.)` },
        ];
        break;
      }
    }
    return out;
  };

  return {
    suspicionLevel,
    enrich,
    w,
    p,
  };
})();

if (typeof window !== 'undefined') window.StoryHelpers = StoryHelpers;
