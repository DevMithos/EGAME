/**
 * Eş perspektifi ara sahneleri — NTR/VN standart yapı:
 * MC tetikler → kısa eş POV (yozlaşmaya göre tease / HJ / BJ / seks) → MC'ye dönüş.
 * Referans: Gatenkei (kadın POV flört), NTR Office (kapı + iç sahne), Yukiko (borç → teslim).
 */
const WifePovEngine = (() => {
  const IMG = {
    neutral: 'assets/chars/sarah_neutral.jpg',
    suspicious: 'assets/chars/sarah_suspicious.jpg',
    happy: 'assets/chars/sarah_happy.jpg',
  };

  /** Tier video — dosya yoksa uiRenderer görsele düşer */
  const VIDEO = {
    handjob: 'assets/video/handjob_1.mp4',
    blowjob: 'assets/video/blowjob_1.mp4',
    sex: 'assets/video/sex_1.mp4',
  };

  let _session = null;

  const wifeName = () => GameState.get('wife.name') || 'Elif';
  const playerName = () => GameState.get('player.name') || 'Can';
  const corr = () => StatSystem.get('wife', 'corruption');

  /** Yozlaşmaya göre sahne derinliği */
  const getTier = () => {
    const c = corr();
    if (c >= 50) return 'sex';
    if (c >= 36) return 'blowjob';
    if (c >= 22) return 'handjob';
    return 'tease';
  };

  const TIER_LABEL = {
    tease: 'Flört — sınır testi',
    handjob: 'Elle — ofis / ev',
    blowjob: 'Oral — diz çökme',
    sex: 'Tam teslim — yatak',
  };

  const TIER_REWARD = {
    tease: { corruption: 3, horniness: 3, cuck: 2 },
    handjob: { corruption: 5, horniness: 5, cuck: 4 },
    blowjob: { corruption: 7, horniness: 7, cuck: 6 },
    sex: { corruption: 9, horniness: 9, cuck: 8 },
  };

  /** Bağlama göre sayfa setleri — her tier 2–3 sayfa */
  const PAGES = {
    home_door: {
      tease: [
        {
          bg: 'bedroom', image: IMG.neutral,
          narrator: 'Richard seni yatak odasına çekti. Kapı aralık — aşağıdan ses gelir.',
          dialogues: [
            { char: 'boss', text: '"Kimse duymaz. Can TV izliyordur."' },
            { char: 'wife', text: '(Bluzunun düğmesini o çözüyor. Dur demek istiyorsun — dudakların kapalı.)' },
          ],
        },
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Dudakları boynunda. Aşağıda bir kapı gıcırdı — dondun.',
          dialogues: [
            { char: 'wife', text: '(«Can mı?» — Richard gülüyor, seni tekrar öpüyor.)' },
            { char: 'boss', text: '"Endişelenme. En fazla merak eder."' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Dizlerinin arasında. Richard\'ın pantolonu açık. Kapının ötesinde eşin — belki sen.',
          dialogues: [
            { char: 'wife', text: '(Elini kullanıyorsun. İlk kez değil — ama kapı aralıkken ilk.)' },
            { char: 'boss', text: '"Yavaş... evet. Kocan hiç böyle tutmuyor."' },
          ],
        },
        {
          bg: 'bedroom', image: IMG.happy,
          narrator: 'Ritim hızlanıyor. Aşağıdan merdiven gıcırtısı — durmuyorsun.',
          dialogues: [
            { char: 'wife', text: '(Utanç geçici. Yerine garip bir gurur geliyor.)' },
            { char: 'boss', text: '"İyi kız. Bitir beni — sonra yatağa."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Richard seni diz çöktürdü. Kapı aralık — koridorda gölge.',
          dialogues: [
            { char: 'boss', text: '"Ağzını kullan. Kocan duysa da geç."' },
            { char: 'wife', text: '(Ağzın dolu. Can aşağıda — bu düşünce seni ıslatıyor.)' },
          ],
        },
        {
          bg: 'bedroom', image: IMG.happy,
          narrator: 'Boğuk sesler. Yatak gıcırdıyor. Sen sadece onu düşünmüyorsun artık.',
          dialogues: [
            { char: 'boss', text: '"Derin... evet. Bak yukarı."' },
            { char: 'wife', text: '(Gözlerinde su — utanç mı, arzu mu, ayırt edemiyorsun.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'bedroom', image: IMG.happy,
          narrator: 'Yatakta. Richard üstünde. Kapı hâlâ aralık — izleyen olabilir.',
          dialogues: [
            { char: 'wife', text: `"${playerName()} bilmeyecek... ah— Richard!"` },
            { char: 'boss', text: '"Bilirse de geç. Borcun bedeli."' },
          ],
        },
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Her itişte eski hayatın parçası düşüyor. Sadece his kalıyor.',
          dialogues: [
            { char: 'wife', text: '(Kocanın adını bile söylemiyorsun. Sadece «daha» diyorsun.)' },
          ],
        },
      ],
    },

    office_door: {
      tease: [
        {
          bg: 'office', image: IMG.neutral,
          narrator: 'Patron odası. Panjurlar inik. Masanın kenarında duruyorsun.',
          dialogues: [
            { char: 'boss', text: '"Raporlar bitti mi? ...Gel buraya."' },
            { char: 'wife', text: '(Omzuna dokunuyor. Çekilmen gerektiğini biliyorsun — çekilmiyorsun.)' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'office', image: IMG.suspicious,
          narrator: 'Körüklü kapının ardında. Can koridorda olabilir — kapıyı kilitlemedin.',
          dialogues: [
            { char: 'boss', text: '"Kimse gelmez. Elini kullan."' },
            { char: 'wife', text: '(Masaya yaslanıyorsun. Dosyaların arasında — gülüyorsun.)' },
          ],
        },
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Nefes hızlanıyor. Dışarıdan ayak sesi — dondun, sonra devam.',
          dialogues: [
            { char: 'wife', text: '(«Can duyarsa» — heyecanlanıyorsun. Utanç değil bu.)' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'office', image: IMG.suspicious,
          narrator: 'Diz çöktün. Masanın altında. Ofis tuvaleti değil — ama aynı utanç.',
          dialogues: [
            { char: 'boss', text: '"God... Sarah— yani, Elif."' },
            { char: 'wife', text: '(Rujun smear oluyor. Umurunda değil.)' },
          ],
        },
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Kapı aralığından gölge. İzleniyor olabilirsin — bırakıyorsun.',
          dialogues: [
            { char: 'wife', text: '(Ağzın doluyken kocanı düşünüyorsun. Sonra düşünmeyi bırakıyorsun.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Masa temizlendi. Pantolon indi. İş saati — kimse gelmez sanıyorsun.',
          dialogues: [
            { char: 'boss', text: '"Söyle. Kime aitsin?"' },
            { char: 'wife', text: '"...Sana. Şimdi sana."' },
          ],
        },
      ],
    },

    office_restroom: {
      handjob: [
        {
          bg: 'office', image: IMG.suspicious,
          narrator: 'Soğuk fayans. Sıcak nefes. Kilitli kapı — dışarıda ayak sesleri.',
          dialogues: [
            { char: 'wife', text: '(Can koridorda olabilir diye düşünüyorsun — kalbin hızlanıyor.)' },
            { char: 'boss', text: '"Hızlı ol. Elini kullan."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'office', image: IMG.suspicious,
          narrator: 'Fayans üzerinde dizlerin. Evans\'ın kemeri.',
          dialogues: [
            { char: 'boss', text: '"Duymazlar. Ağzını aç."' },
            { char: 'wife', text: '(Utanç geçti. Sadece itaat kaldı.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Tuvalet kabini dar. Sıkışık — ama istediğin bu.',
          dialogues: [
            { char: 'wife', text: '(Duvara yaslandın. Dişlerini sıkıyorsun — ses çıkarmamaya çalışıyorsun.)' },
          ],
        },
      ],
      tease: [
        {
          bg: 'office', image: IMG.neutral,
          narrator: 'Ayna karşısında ruj. Evans arkanda — belinde elleri.',
          dialogues: [
            { char: 'wife', text: '"Biri duyabilir—"' },
            { char: 'boss', text: '"O zaman sessiz ol."' },
          ],
        },
      ],
    },

    hotel: {
      handjob: [
        {
          bg: 'living', image: IMG.suspicious,
          narrator: 'Otel 412. Yatağın kenarında. Evans oturuyor — sen ayaktasın.',
          dialogues: [
            { char: 'wife', text: '(Borç için buradasın. Elin bunu hatırlatıyor.)' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Başkasının çarşafı. Aynada kendine bakıyorsun — tanımıyorsun.',
          dialogues: [
            { char: 'boss', text: '"Yarın kocana gül. O hiçbir şey bilmeyecek."' },
            { char: 'wife', text: '"Biliyor olabilir... artık umurumda değil."' },
          ],
        },
      ],
      sex: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Camdan şehir ışıkları. Her itişte borç eriyor — sen eriyorsun.',
          dialogues: [
            { char: 'wife', text: `(Can'ı düşünmeyi bıraktın. Sadece «daha» diyorsun.)` },
          ],
        },
      ],
      tease: [
        {
          bg: 'living', image: IMG.neutral,
          narrator: 'Oda servisi gitti. İki kadeh. Üçüncü kişi yok — sadece ikiniz.',
          dialogues: [
            { char: 'wife', text: '"Burada olmamalıyız..."' },
            { char: 'boss', text: '"O zaman gitme."' },
          ],
        },
      ],
    },

    cam_live: {
      handjob: [
        {
          bg: 'living', image: IMG.suspicious,
          narrator: 'Salon. Kanepe. Kamera var mı diye sordun — «Hayır» dedi. Yalan.',
          dialogues: [
            { char: 'wife', text: '(Elini kullanıyorsun. Kayıt simgesi yanıp sönüyor — fark etmiyorsun.)' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Can ofiste. Sen buradasın. Kravat çözülüyor.',
          dialogues: [
            { char: 'boss', text: '"Kocan masasında. Sen burada. Başla."' },
            { char: 'wife', text: '(Kameraya bir an baktın — sonra bakmayı bıraktın.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Canlı yayın. İzleyici sayısı artıyor — kim olduklarını bilmiyorsun.',
          dialogues: [
            { char: 'wife', text: '(Belki Can izliyordur. Bu düşünce seni durdurmuyor.)' },
          ],
        },
      ],
      tease: [
        {
          bg: 'living', image: IMG.neutral,
          narrator: 'Evdesin. Kapıyı açtın. Richard içeri girdi — «Can ofiste» dedin.',
          dialogues: [
            { char: 'wife', text: '(Oturdun. Henüz bir şey olmadı — ama olacağını biliyorsun.)' },
          ],
        },
      ],
    },

    /** Bar — Anchor loca, barmen dedikodusu flashback */
    bar: {
      tease: [
        {
          bg: 'bar', bgImg: 'assets/bg/bar.jpg', image: IMG.neutral,
          narrator: 'Anchor Bar. Köşe loca. Evans karşında — eli masanın altında dizinde.',
          dialogues: [
            { char: 'wife', text: '"Burada olmamalıyız... Can evde."' },
            { char: 'boss', text: '"O uyuyordur. Bir kadeh — sonra konuşuruz."' },
          ],
        },
        {
          bg: 'bar', image: IMG.suspicious,
          narrator: 'Loş ışık. Barmen uzakta — umurunda değil.',
          dialogues: [
            { char: 'boss', text: '"Borç konuşması değil bu. Sen de biliyorsun."' },
            { char: 'wife', text: '(Gülüyorsun. Utanç değil — heyecan.)' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'bar', image: IMG.suspicious,
          narrator: 'Loca perdesi yarı inik. Evans\'ın pantolonu gevşek — elin altında.',
          dialogues: [
            { char: 'wife', text: '(Masanın altında. Birisi geçerse görür — durmuyorsun.)' },
            { char: 'boss', text: '"Yavaş. Barmen bakıyor olabilir."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'bar', image: IMG.happy,
          narrator: 'Tuvalet koridoru. «Out of order» tabelası — Evans\'ın numarası.',
          dialogues: [
            { char: 'boss', text: '"Diz çök. Hızlı ol."' },
            { char: 'wife', text: '(Aynada rujun — Can\'ı düşünüyorsun, sonra bırakıyorsun.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'bar', image: IMG.happy,
          narrator: 'Otel değil — ama aynı mantık. Evans\'ın arabası, arka koltuk, cam buğu.',
          dialogues: [
            { char: 'wife', text: '"Richard— biri görür—"' },
            { char: 'boss', text: '"Görürse de geç. Borcun taksiti."' },
          ],
        },
      ],
    },

    /** Borç taksiti — Evans gece eve gelir, MC çekmecede zarfı saklar */
    debt_payment: {
      tease: [
        {
          bg: 'living', image: IMG.neutral,
          narrator: 'Gece. Kapı zili. Can çalışma odasında — zarfı saklıyor. Sen kapıyı açıyorsun.',
          dialogues: [
            { char: 'boss', text: '"Zarf yetmez. Bedel konuşalım."' },
            { char: 'wife', text: '(Can duyabilir. Sessiz olmalısın.)' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'living', image: IMG.suspicious,
          narrator: 'Salon koltuğu. Evans oturdu — sen yanında. Üst kattan hareket yok, ama biliyorsun.',
          dialogues: [
            { char: 'wife', text: '(Elini kullanıyorsun. «Borç bitsin» — kendine yalan.)' },
            { char: 'boss', text: '"İyi. Her ay bir zarf — bir gece."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Halının üzerinde dizlerin. Evans\'ın eli saçlarında — yukarıdan kapı gıcırtısı.',
          dialogues: [
            { char: 'wife', text: '(Can mı? — durmuyorsun.)' },
            { char: 'boss', text: '"Duymaz. Zaten duysa — sandalye sırası gelir."' },
          ],
        },
      ],
      sex: [
        {
          bg: 'living', image: IMG.happy,
          narrator: 'Kanepe. Her gıcırtıda donuyorsun — sonra devam. Borç eriyor; sen de.',
          dialogues: [
            { char: 'wife', text: `"${playerName()} uyuyor sanıyor... ah—"` },
            { char: 'boss', text: '"Uyumuyor. Biliyor. Umurunda değil."' },
          ],
        },
      ],
    },

    /** Çatı katı kafeterya — Cumartesi randevu flashback */
    rooftop: {
      tease: [
        {
          bg: 'office', image: IMG.neutral,
          narrator: 'Çatı katı kafeterya. Cam duvar — şehir aşağıda. Evans karşında, sen ayaktasın.',
          dialogues: [
            { char: 'boss', text: '"Kocan aşağıda. Burada sadece sen ve ben."' },
            { char: 'wife', text: '(«Yarın Can gelecek» diye düşünüyorsun — heyecan mı korku mu?)' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'office', image: IMG.suspicious,
          narrator: 'Teras köşesi. Perde yarı inik. Evans\'ın eli belinde — masanın altında.',
          dialogues: [
            { char: 'wife', text: '(Can yarın burada olacak. Bugün sen buradasın.)' },
            { char: 'boss', text: '"Yarın izleyecek. Bugün sen öde."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Depo odası — kafeteryanın arkası. Diz çöktün.',
          dialogues: [
            { char: 'boss', text: '"Yarın sandalye değil — koridor. Ama bugün ağzın."' },
            { char: 'wife', text: '(Utanç geçti. Sadece ritim kaldı.)' },
          ],
        },
      ],
      sex: [
        {
          bg: 'office', image: IMG.happy,
          narrator: 'Çatı katı loca. Cam buğu. Yarın kocan burada olacak — bugün sen teslim oldun.',
          dialogues: [
            { char: 'wife', text: '"Richard— yarın Can— ah!"' },
            { char: 'boss', text: '"Duysun. Görsün. Bilsin."' },
          ],
        },
      ],
    },

    /** Netorase — koca sandalyede; eş bilinçli performans */
    netorase: {
      tease: [
        {
          bg: 'bedroom', image: IMG.neutral,
          narrator: 'Bornozun gevşek. Can sandalyede — gözleri sende. Richard henüz dokunmadı.',
          dialogues: [
            { char: 'wife', text: '(«Üzgünüm» demek istiyorsun. Dudakların «evet» diyor.)' },
            { char: 'boss', text: '"Ona bak. İzlemesine izin ver — bu gece kural."' },
          ],
        },
      ],
      handjob: [
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Richard\'ın elini tutuyorsun. Can izliyor — ilk kez bilerek.',
          dialogues: [
            { char: 'wife', text: '(Netorase: rızalı. Can\'ın gözlerinde korku var — heyecan da.)' },
            { char: 'boss', text: '"Yavaş. Kocan öğrensin — bedel böyle ödenir."' },
          ],
        },
      ],
      blowjob: [
        {
          bg: 'bedroom', image: IMG.happy,
          narrator: 'Diz çöktün. Can sandalyede — nefes alamıyor gibi.',
          dialogues: [
            { char: 'wife', text: '(Ağzın doluyken ona bakıyorsun. «İstediğin bu muydu?»)' },
            { char: 'boss', text: '"İyi koca. Bak ama dokunma."' },
          ],
        },
      ],
      sex: [
        {
          bg: 'bedroom', image: IMG.happy,
          narrator: 'Yatakta. Can karşıda. Her inlemede borç bir taksit eriyor — ruhun da.',
          dialogues: [
            { char: 'wife', text: '"Richard— ah! Can izliyor... biliyor..."' },
            { char: 'boss', text: '"Borcun taksiti bu. Her ay bir gece sandalye."' },
          ],
        },
        {
          bg: 'bedroom', image: IMG.suspicious,
          narrator: 'Zirve. Can\'ın yüzünde bir şey kırıldı — sen de kırıldın.',
          dialogues: [
            { char: 'wife', text: '(Pişmanlık yok. Sadece yorgunluk ve garip bir rahatlama.)' },
          ],
        },
      ],
    },
  };

  const pickPages = (contextId, tier) => {
    const ctx = PAGES[contextId] || PAGES.home_door;
    if (ctx[tier]) return ctx[tier];
    if (tier === 'sex' && ctx.blowjob) return ctx.blowjob;
    if (tier === 'blowjob' && ctx.handjob) return ctx.handjob;
    return ctx.tease || Object.values(ctx)[0];
  };

  const mediaForPage = (page, tier) => {
    const image = page.image || null;
    const video = page.video || (tier !== 'tease' ? VIDEO[tier] : null);
    return { image, video };
  };

  const showPage = () => {
    if (!_session) return;
    const { pages, index, opts, tier, contextId } = _session;
    const page = pages[index];
    const total = pages.length;
    const wName = wifeName();
    const isLast = index >= total - 1;
    const media = mediaForPage(page, tier);

    UIRenderer.showScene({
      bg: page.bg || opts.bg || 'bedroom',
      bgImg: page.bgImg || opts.bgImg,
      image: media.image || opts.image,
      video: media.video,
      povMode: true,
      povTier: tier,
      povContext: contextId,
      narrator: `— ${wName} · ${TIER_LABEL[tier]} (${index + 1}/${total}) —`,
      dialogues: [
        ...(page.narrator ? [{ char: 'narrator', text: page.narrator }] : []),
        ...(page.dialogues || []),
      ],
      actions: [{
        id: isLast ? 'wife_pov_return' : 'wife_pov_continue',
        label: isLast ? `« ${playerName()} perspektifine dön` : 'Devam et →',
        icon: isLast ? '↩' : '▶',
      }],
    });
  };

  /**
   * @param {string} contextId — home_door | office_door | office_restroom | hotel | cam_live
   * @param {object} opts — { bg, bgImg, onReturn: fn, bumpStats: true }
   */
  const play = (contextId, opts = {}) => {
    const tier = opts.forceTier || getTier();
    const pages = pickPages(contextId, tier);
    if (!pages?.length) {
      if (typeof opts.onReturn === 'function') opts.onReturn();
      return false;
    }
    _session = { contextId, opts, pages, index: 0, tier };
    showPage();
    return true;
  };

  const applyTierReward = () => {
    if (_session?.opts?.bumpStats === false) return;
    const r = TIER_REWARD[_session.tier] || TIER_REWARD.tease;
    if (r.corruption) StatSystem.add('wife', 'corruption', r.corruption, { notify: false });
    if (r.horniness) StatSystem.add('wife', 'horniness', r.horniness, { notify: false });
    if (r.cuck) StatSystem.add('player', 'cuck', r.cuck, { notify: false });
  };

  const endSession = () => {
    const cb = _session?.opts?.onReturn;
    const tier = _session?.tier;
    const ctx = _session?.contextId;
    applyTierReward();
    _session = null;
    if (typeof UIRenderer !== 'undefined') {
      UIRenderer.notify('Perspektif', `${wifeName()} — ${TIER_LABEL[tier] || tier} bitti.`);
    }
    if (typeof cb === 'function') cb({ tier, contextId: ctx });
  };

  const handleAction = (actionId) => {
    if (!_session) return false;
    if (actionId === 'wife_pov_continue') {
      _session.index += 1;
      showPage();
      return true;
    }
    if (actionId === 'wife_pov_return') {
      endSession();
      return true;
    }
    return false;
  };

  const isActive = () => !!_session;

  return {
    play,
    handleAction,
    isActive,
    getTier,
    getTierLabel: (t) => TIER_LABEL[t || getTier()],
    TIER_LABEL,
  };
})();

if (typeof window !== 'undefined') window.WifePovEngine = WifePovEngine;
