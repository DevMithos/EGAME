const Story = (() => {

  // ── ALL SCENES ──────────────────────────────────────────────────────────────
  const SCENES = {

    // ── WARNING / NAME SELECT ─────────────────────────────────────────────────
    intro_warning: {
      id: 'intro_warning', type: 'fullscreen',
      html: `<div class="title-screen-card intro-warning-card">
        <div class="intro-badge intro-badge-warn" aria-hidden="true">18+</div>
        <h2 class="intro-card-title">İçerik Uyarısı</h2>
        <p class="intro-card-lead">Bu oyun yalnızca <strong>yetişkinler</strong> içindir.</p>
        <div class="intro-warning-box">
          <p>18 yaşından küçükseniz lütfen şimdi ayrılın.</p>
          <p class="intro-warning-detail">Netorare (NTR), netorase (NTRS), aldatma ve olgun cinsel içerik barındırır. Bazı sahneler eş perspektifinden anlatılır.</p>
        </div>
        <div class="intro-actions">
          <button type="button" class="title-btn title-btn-primary title-btn-block" onclick="Story.afterAgeVerified()">
            <span class="title-btn-icon">✓</span><span>18 yaşındayım — Gir</span>
          </button>
          <button type="button" class="title-btn title-btn-ghost title-btn-block" onclick="location.href='https://www.google.com'">
            18 yaşından küçüğüm — Ayrıl
          </button>
        </div>
      </div>`
    },

    intro_name_select: {
      id: 'intro_name_select', type: 'fullscreen',
      html: `<div class="title-screen-card intro-names-card">
        <p class="title-eyebrow">Karakter oluşturma</p>
        <h2 class="intro-card-title">Başlamadan Önce</h2>
        <p class="intro-card-lead">Hikâyede kullanılacak isimleri seçin.</p>
        <div class="name-select-form">
          <div class="name-field">
            <label for="input-player-name">Adın</label>
            <input type="text" id="input-player-name" value="Can" maxlength="16" autocomplete="off" placeholder="Can">
          </div>
          <div class="name-field">
            <label for="input-wife-name">Eşinin adı</label>
            <input type="text" id="input-wife-name" value="Elif" maxlength="16" autocomplete="off" placeholder="Elif">
          </div>
        </div>
        <button type="button" class="title-btn title-btn-primary title-btn-block" onclick="Story.confirmNames()">
          <span class="title-btn-icon">▶</span><span>Hikâyeye devam et</span>
        </button>
      </div>`
    },

    // ── PROLOGUE ──────────────────────────────────────────────────────────────
    prologue_1: {
      id: 'prologue_1', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Orta ölçekli bir teknoloji şirketinde proje yöneticisisin. Otuzlu yaşların ortasındasın. İyi maaş, istikrarlı bir hayat.',
      dialogues: [],
      actions: [{ id: 'goto_prologue_2', label: 'Devam et', icon: '▶' }]
    },
    prologue_2: {
      id: 'prologue_2', bg: 'home', bgImg: 'assets/bg/home_exterior.jpg', image: null,
      narrator: 'Banliyöde güzel bir evin var. Çoğu insanın imreneceği bir hayat.',
      dialogues: [],
      actions: [{ id: 'goto_prologue_3', label: 'Devam et', icon: '▶' }]
    },
    prologue_3: {
      id: 'prologue_3', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg',
      image: 'assets/chars/sarah_happy.jpg',
      narrator: 'Bir de eşin var — dört yıldır evlisiniz. Zeki, güzel, hırslı. Şehrin öbür ucundaki bir finans şirketi olan Meridian Capital\'de sekreterlik yapıyor.',
      dialogues: [],
      actions: [{ id: 'goto_prologue_4', label: 'Devam et', icon: '▶' }]
    },
    prologue_4: {
      id: 'prologue_4', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Her şey iyiydi. Belki fazla rahattı. Dikkat etmeyi bıraktın.',
      dialogues: [],
      actions: [{ id: 'goto_prologue_5', label: 'Devam et', icon: '▶' }]
    },
    prologue_5: {
      id: 'prologue_5', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Üç hafta önce telefonu garip saatlerde çalmaya başladı. Eve daha geç gelmeye başladı.',
      dialogues: [
        { char: 'player', text: '"Meridian\'daki patronu Evans... adını fazla duymaya başladım."' },
        { char: 'player', text: '(Borç mektupları da aynı hafta geldi. Yarım milyon. Şirket yatırım hatası — senin imzan.)' },
      ],
      actions: [{ id: 'goto_prologue_6', label: 'Devam et', icon: '▶' }]
    },
    prologue_6: {
      id: 'prologue_6', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Bu sabah farklı hissediyor. Sanki bir şey kaymış.',
      dialogues: [
        { char: 'player', text: '"Bazı adamlar borç için para ister. Bazıları... başka bir bedel."' },
        { char: 'player', text: '"Bugün o çizgiyi geçer miyim — yoksa zaten geçilmiş mi?"' },
      ],
      actions: [{ id: 'goto_day1_wake', label: 'Başla — 1. Gün', icon: '▶' }]
    },

    // ── DAY 1 ─────────────────────────────────────────────────────────────────
    day1_wake: {
      id: 'day1_wake', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Pazartesi. Sabah 7:00. Alarm sessizliği paramparça ediyor. Yatağın onun tarafı boş — çoktan kalkmış.',
      dialogues: [{ char: 'player', text: '"...Bir hafta daha."' }],
      onEnter: () => {
        GameState.setFlag('prologueDone', true);
        LocationEngine.setPlayerLocation('bedroom');
      },
      actions: [{ id: 'goto_day1_kitchen', label: 'Mutfağa git', icon: '🍳' }]
    },
    day1_kitchen: {
      id: 'day1_kitchen', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_neutral.jpg',
      narrator: 'Tezgâhın başında iş kıyafetleriyle duruyor. İyi görünüyor. Kahve hazır.',
      onEnter: () => GameState.setFlag('day1KitchenDone', true),
      dialogues: [
        { char: 'wife',   text: '"Günaydın. Kahve hazır."' },
        { char: 'player', text: '"Teşekkürler. Çoktan giyinmişsin?"' },
        { char: 'wife',   text: '"Erken toplantı var. Bay Evans üç aylık raporları saat dokuza kadar istiyor."' },
      ],
      actions: [
        { id: 'goto_day1_ask_boss',    label: '"Bu Evans nasıl biri?"', icon: '💬' },
        { id: 'goto_day1_kiss_her',    label: 'Hoşça kal öpücüğü ver',           icon: '💋' },
        { id: 'goto_day1_say_nothing', label: 'Sadece kahveni iç',     icon: '☕' },
      ]
    },
    day1_ask_boss: {
      id: 'day1_ask_boss', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_happy.jpg',
      narrator: null,
      dialogues: [
        { char: 'player', text: '"Evans\'tan birkaç kez bahsettin. Nasıl biri?"' },
        { char: 'wife',   text: '"Profesyonel. Çok başarılı. Tüm yatırım bölümünü o yönetiyor."' },
        { char: 'player', text: '"O işin içinde olduğunda hep geç kalıyorsun."' },
        { char: 'wife',   text: '"İş böyle işte."' },
      ],
      onEnter: () => GameState.addStat('player', 'alpha', 1),
      actions: [
        { id: 'goto_day1_push_boss',   label: '"Bundan fazlası gibi geliyor."', icon: '😤' },
        { id: 'goto_day1_drop_topic',  label: '"Haklısın. İyi günler."', icon: '😐' },
      ]
    },
    day1_push_boss: {
      id: 'day1_push_boss', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_suspicious.jpg', narrator: null,
      dialogues: [
        { char: 'player', text: '"Son zamanlarda farklısın. Ve başkasının kolonyası gibi kokuyorsun."' },
        { char: 'wife',   text: '"Saçmalık. Bir ofiste çalışıyorum."' },
        { char: 'player', text: '"Sadece fark ettiğimi söylüyorum."' },
        { char: 'wife',   text: '"Geç kalacağım. Bu akşam konuşuruz."' },
      ],
      onEnter: () => { GameState.addStat('player','alpha',2); GameState.addStat('wife','secrecy',5); },
      actions: [{ id: 'goto_day1_work_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day1_kiss_her: {
      id: 'day1_kiss_her', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_neutral.jpg',
      narrator: 'Yaklaşıyorsun. Dudakları yerine yanağını çeviriyor.',
      dialogues: [{ char: 'wife', text: '"Az önce ruj sürdüm. Kusura bakma."' }],
      onEnter: () => GameState.addStat('player','cuck',1),
      actions: [{ id: 'goto_day1_work_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day1_say_nothing: {
      id: 'day1_say_nothing', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Kahveni sessizce içiyorsun. Gitmeden önce telefonuna iki kez bakıyor.',
      dialogues: [{ char: 'wife', text: '"Bu akşam geç geleceğim. Bekleme."' }],
      onEnter: () => { GameState.addStat('player','cuck',2); GameState.addStat('wife','secrecy',3); },
      actions: [{ id: 'goto_day1_work_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day1_drop_topic: {
      id: 'day1_drop_topic', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: null,
      dialogues: [
        { char: 'player', text: '"Haklısın. İyi günler."' },
        { char: 'wife',   text: '"Sana da."' },
      ],
      actions: [{ id: 'goto_day1_work_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day1_work_choice: {
      id: 'day1_work_choice', bg: 'home', bgImg: 'assets/bg/home_exterior.jpg', image: null,
      narrator: 'Arabası garajdan çıkıyor. Ev çok sessiz.',
      dialogues: [{ char: 'player', text: '"Bir şeyler ters. Hissediyorum."' }],
      actions: [
        { id: 'goto_office_day1',  label: 'Ofise git',        icon: '🏢' },
        { id: 'goto_follow_sarah', label: 'Arabasını takip et',            icon: '🚗' },
        { id: 'goto_check_home',   label: 'Önce evi ara',    icon: '🔍' },
      ]
    },
    follow_sarah: {
      id: 'follow_sarah', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Güvenli bir mesafeden takip ediyorsun. Meridian Capital binasının yanından geçiyor... ve gitmeye devam ediyor.',
      dialogues: [{ char: 'player', text: '"Ofisinin yanından geçti."' }],
      onEnter: () => { GameState.addStat('player','alpha',3); GameState.setFlag('followedDay1',true); },
      actions: [
        { id: 'goto_follow_sarah_2',  label: 'Takip etmeye devam et', icon: '🚗' },
        { id: 'goto_office_day1',     label: 'Geri dön',      icon: '↩' },
      ]
    },
    follow_sarah_2: {
      id: 'follow_sarah_2', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Meridian Capital\'i geçiyor — ofis binası değil. The Meridian Hotel\'in otopark rampasına dönüyor. Uzakta gri takım elbiseli bir siluet kapıyı onun için tutuyor. Yüzünü göremiyorsun.',
      dialogues: [
        { char: 'player', text: `"${GameState.get('wife.name')} oraya girdi. Kim o adam?"` },
        { char: 'player', text: '(Kanıt değil bu — henüz. Ama midende bir şey düğümleniyor.)' },
      ],
      onEnter: () => {
        GameState.setFlag('day1TailSuspicion', true);
        GameState.addStat('player', 'alpha', 2);
        GameState.addStat('wife', 'secrecy', 3);
      },
      actions: [
        { id: 'goto_confront_hotel', label: 'Peşlerinden gir',      icon: '😡' },
        { id: 'goto_watch_hotel',    label: 'Bekle ve izle',        icon: '👁' },
        { id: 'goto_leave_hotel',    label: 'Ayrıl. Sindir bunu.',  icon: '↩' },
      ]
    },
    confront_hotel: {
      id: 'confront_hotel', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'İçeri giriyorsun. Lobi kalabalık. Asansör kapısı kapanırken siluet — belki Evans, belki değil.',
      dialogues: [
        { char: 'player', text: '"Onları kaybettim. Resepsiyon «gizlilik» diyor."' },
      ],
      onEnter: () => {
        GameState.setFlag('sawHotelDay1', true);
        GameState.addStat('player', 'alpha', 3);
      },
      actions: [{ id: 'goto_office_day1', label: 'İşe git.', icon: '🏢' }]
    },
    watch_hotel: {
      id: 'watch_hotel', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: '45 dakika bekliyorsun. Birlikte çıkıyorlar — mesafeli ama tanıdık. Onun söylediği bir şeye gülüyor. Adamın yüzü net: Richard Evans\'a benziyor.',
      dialogues: [
        { char: 'player', text: '"Mutlu görünüyor... Evans mı? Emin değilim ama otel kartı artık tesadüf değil."' },
      ],
      onEnter: () => {
        GameState.setFlag('sawHotelDay1', true);
        GameState.addStat('player', 'cuck', 4);
        GameState.addStat('wife', 'corruption', 3);
        GameState.addStat('wife', 'secrecy', 4);
      },
      actions: [{ id: 'goto_office_day1', label: 'Sessizce işe sür.', icon: '🏢' }]
    },
    leave_hotel: {
      id: 'leave_hotel', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Uzaklaşıyorsun. Direksiyondaki ellerin titriyor.',
      dialogues: [],
      actions: [{ id: 'goto_office_day1', label: 'Ofise git', icon: '🏢' }]
    },
    check_home: {
      id: 'check_home', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Çalışma odasından başlıyorsun. Dizüstü bilgisayarı şifre korumalı.',
      dialogues: [{ char: 'player', text: '"Şifreyi değiştirmiş."' }],
      actions: [
        { id: 'goto_check_bedroom_drawer', label: 'Yatak odasını kontrol et', icon: '🛏' },
        { id: 'goto_office_day1',          label: 'İşe git',        icon: '🏢' },
      ]
    },
    check_bedroom_drawer: {
      id: 'check_bedroom_drawer', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Komodininin altında bir derginin altında — bir otel anahtar kartı. The Meridian Hotel.',
      dialogues: [{ char: 'player', text: '"...Ne zaman oteldeydi?"' }],
      onEnter: () => { GameState.setFlag('foundKeycard',true); GameState.addStat('player','alpha',3); },
      actions: [{ id: 'goto_office_day1', label: 'Anahtar kartı cebine atıyorsun. İşe gidiyorsun.', icon: '🏢' }]
    },
    office_day1: {
      id: 'office_day1', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      onEnter: () => {
        GameState.setFlag('officeDay1Done', true);
        LocationEngine.setPlayerLocation('office_desk');
      },
      narrator: 'Ofise varıyorsun. Aklın başka yerde.',
      dialogues: [
        { char: 'colleague', text: '"Günaydın. Uyumamış gibisin."' },
        { char: 'player',    text: '"İyiyim. Sadece yorgunum."' },
      ],
      actions: [
        { id: 'goto_work_task',       label: 'İşe odaklan',           icon: '💼' },
        { id: 'goto_research_evans',  label: 'Evans\'ı internetten araştır',   icon: '🔍' },
      ]
    },
    research_evans: {
      id: 'research_evans', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Richard Evans. Meridian Capital\'de Yatırımlardan Sorumlu Başkan Yardımcısı. 52 yaşında. İki kez boşanmış. 18 ayda üç eski sekreter belirtilen bir sebep olmadan şirketten ayrılmış.',
      dialogues: [{ char: 'player', text: '"Sekiz aydır orada."' }],
      onEnter: () => { GameState.setFlag('researchedEvans',true); GameState.addStat('player','intelligence',2); },
      actions: [{ id: 'goto_end_day1', label: 'Gün bitti. Eve git.', icon: '🏠' }]
    },
    work_task: {
      id: 'work_task', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Odaklanmaya çalışıyorsun. İş bitiyor. Ama aklın sürekli başka yere kayıyor.',
      dialogues: [],
      onEnter: () => {
        TimeSystem.advance('work');
        GameState.addMoney(200);
        GameState.setFlag('officeWorkDay1', true);
      },
      actions: [{ id: 'goto_end_day1', label: 'Gün bitti. Eve git.', icon: '🏠' }]
    },
    end_day1: {
      id: 'end_day1', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Saat 18:00. Eve sürüyorsun. Bugün ne gösterdiyse — bu gece yüzleşeceksin.',
      dialogues: [],
      onEnter: () => {
        GameState.setFlag('day1Done', true);
        GameState.set('time.hour', 20);
        GameState.set('time.minute', 0);
        GameState.set('time.period', 'evening');
        GameState.set('wife.location', TimeSystem.getWifeLocation(20));
        EconomySystem.grantDay1Bonus();
      },
      actions: [{ id: 'goto_beat_day1_home', label: 'Eve Git', icon: '🏠' }]
    },

    beat_day1_home: {
      id: 'beat_day1_home', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Kapıyı çeviriyorsun. Oturma odası loş; mutfaktan buzdolabı motorunun uğultusu geliyor. Üst katta duş sesi — ya da sadece borular.',
      dialogues: [
        { char: 'player', text: '"Bugün gördüklerim rüya değil. Otel kartı, takip, Evans... Hepsi gerçek."' },
        { char: 'player', text: '"Bu gece bir şey söylemem lazım. Ya da hiç söylememem lazım. Henüz bilmiyorum."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('living'),
      actions: [
        { id: 'beat_day1_finish', label: 'Evi gez veya yatak odasında uyu', icon: '🏠' },
      ],
    },

    // ── DAY 2 ─────────────────────────────────────────────────────────────────
    day2_wake: {
      id: 'day2_wake', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Salı. Kötü uyudun. Gözlerini her kapattığında o otel otoparkını görüyorsun.',
      dialogues: [{ char: 'player', text: '"Cevaplara ihtiyacım var. Gerçek olanlara."' }],
      actions: [{ id: 'goto_day2_bathroom', label: 'Kalk ve duş al', icon: '🚿' }]
    },
    day2_wake_living: {
      id: 'day2_wake_living', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Salı sabahı. Kanepede uyandın — bel ağrın var, üst kattan hiç ses gelmedi. Dün gece telefon kavgası hâlâ kulaklarında.',
      dialogues: [
        { char: 'player', text: '"Kanepede yat dedi. Yattım."' },
        { char: 'player', text: '"Cevaplara ihtiyacım var. Gerçek olanlara."' },
      ],
      actions: [{ id: 'goto_day2_bathroom', label: 'Kalk ve duş al', icon: '🚿' }]
    },
    day2_bathroom: {
      id: 'day2_bathroom', bg: 'bathroom', bgImg: 'assets/bg/bathroom.jpg', image: null,
      onEnter: () => {
        TimeSystem.advance('shower');
        LocationEngine.setPlayerLocation('bathroom');
      },
      narrator: 'Sıcak suyun altında uzun süre duruyorsun.',
      dialogues: [
        { char: 'player', text: '"Gerçekten aldatıyor mu? Yoksa paranoyak mı oluyorum?"' },
        { char: 'player', text: '"Hayır. Anahtar kartı. Otel. Kolonya. Bu paranoya değil."' },
      ],
      actions: [{ id: 'goto_day2_kitchen', label: 'Mutfağa git', icon: '🍳' }]
    },
    day2_kitchen: {
      id: 'day2_kitchen', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_neutral.jpg',
      onEnter: () => {
        GameState.setFlag('day2KitchenReached', true);
        LocationEngine.setPlayerLocation('kitchen');
      },
      narrator: 'Çoktan giyinmiş. İçeri girdiğinde başını kaldırmıyor.',
      dialogues: [
        { char: 'wife',   text: '"Günaydın."' },
        { char: 'player', text: '"Günaydın. İyi uyudun mu?"' },
        { char: 'wife',   text: '"İyiydi."' },
      ],
      actions: [
        { id: 'goto_day2_ask_yesterday', label: '"Dün geç geldin."',             icon: '🕐' },
        { id: 'goto_day2_act_normal',    label: 'Kahveni doldur. Hiçbir şey söyleme.',             icon: '☕' },
        { id: 'goto_day2_show_keycard',  label: 'Otel anahtar kartını tezgâha koy.',      icon: '🗝' },
      ]
    },
    day2_ask_yesterday: {
      id: 'day2_ask_yesterday', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_suspicious.jpg', narrator: null,
      dialogues: [
        { char: 'player', text: '"Saat 9:30\'da geldin. İçki dedin. Tam olarak nerede?"' },
        { char: 'wife',   text: '"The Anchor. Söylemiştim."' },
        { char: 'player', text: '"Baktım. The Anchor hafta içi saat 9\'da kapanıyor."' },
        { char: 'wife',   text: '"..."' },
        { char: 'wife',   text: '"Sonra başka bir yere gittik. Adını hatırlamıyorum."' },
      ],
      onEnter: () => {
        GameState.setFlag('day2KitchenChoice', true);
        GameState.addStat('player', 'alpha', 2);
      },
      actions: [
        { id: 'goto_day2_push_anchor', label: '"Nerede olduğunu hatırlamıyor musun?"', icon: '😡' },
        { id: 'goto_day2_let_it_go',   label: '"Tamam."',                               icon: '😶' },
      ]
    },
    day2_push_anchor: {
      id: 'day2_push_anchor', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_suspicious.jpg', narrator: null,
      dialogues: [
        { char: 'player', text: '"Dün gece neredeydin?"' },
        { char: 'wife',   text: '"Bir meslektaşın dairesinde. Bir grup vardık. Bir şey değildi."' },
        { char: 'player', text: '"Kimin dairesi?"' },
        { char: 'wife',   text: '"Richard\'ın. Patronum. Mutlu oldun mu?"' },
        { char: 'player', text: '"Patronunun dairesi."' },
        { char: 'wife',   text: '"İş meselesiydi. Deliriyorsun."' },
      ],
      onEnter: () => { GameState.addStat('player','alpha',4); GameState.addStat('wife','secrecy',10); GameState.setFlag('knowsEvansApartment',true); },
      actions: [{ id: 'goto_day2_route_choice', label: 'Gidiyor. Yalnız kalıyorsun.', icon: '▶' }]
    },
    day2_act_normal: {
      id: 'day2_act_normal', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Kahveni dolduruyorsun. Kendisininkini bitirip çantasını alıyor.',
      dialogues: [{ char: 'wife', text: '"Bu akşam zamanında eve geleceğim. Söz."' }],
      onEnter: () => {
        GameState.setFlag('day2KitchenChoice', true);
        GameState.addStat('player', 'cuck', 3);
      },
      actions: [{ id: 'goto_day2_route_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day2_let_it_go: {
      id: 'day2_let_it_go', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Yine geçiyorsun üstünden.',
      dialogues: [{ char: 'wife', text: '"İyi günler."' }],
      onEnter: () => {
        GameState.setFlag('day2KitchenChoice', true);
        GameState.addStat('player', 'cuck', 3);
      },
      actions: [{ id: 'goto_day2_route_choice', label: 'Gidiyor.', icon: '▶' }]
    },
    day2_show_keycard: {
      id: 'day2_show_keycard', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: 'The Meridian Hotel anahtar kartını aranıza, tezgâha koyuyorsun.',
      dialogues: [
        { char: 'wife',   text: '"...Onu nereden buldun?"' },
        { char: 'player', text: '"Komodinden."' },
        { char: 'wife',   text: '"İş etkinliğinden. Aylar önce."' },
        { char: 'player', text: '"Hangi etkinlik?"' },
        { char: 'wife',   text: '"Bunun için vaktim yok."' },
      ],
      onEnter: () => {
        GameState.setFlag('day2KitchenChoice', true);
        GameState.addStat('player', 'alpha', 5);
        GameState.addStat('wife', 'secrecy', 12);
        GameState.setFlag('keycardRevealed', true);
      },
      actions: [{ id: 'goto_day2_route_choice', label: 'Çantasını kapıp çıkıyor.', icon: '▶' }]
    },

    // ── ROUTE SELECTION ────────────────────────────────────────────────────────
    day2_route_choice: {
      id: 'day2_route_choice', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      onEnter: () => LocationEngine.setPlayerLocation('living'),
      narrator: 'Sessiz evde yalnız oturuyorsun. Kahve soğuyor. Tüm bunlarda kim olacağına karar vermen gerekiyor.',
      dialogues: [
        { char: 'player', text: '"Savaşabilirim — alfa gibi. Kontrolü geri alırım."' },
        { char: 'player', text: '"Ya da... içimdeki o sessiz ses: «Bil. İzle. Kabul et.»"' },
        { char: 'player', text: '(Netorare oyunlarında kocalar böyle başlar — borç, korku, sonra izlemek.)' },
      ],
      actions: [
        { id: 'goto_route_alpha_intro', label: '👑  Alfa — kontrolü geri al, gerçeği bul', icon: '' },
        { id: 'goto_route_cuck_intro',  label: '👁  Cuckold — ana hikâye (NTR / netorase)', icon: '' },
        { id: 'goto_route_sissy_intro', label: '🌸  Sissy cuck — kadınlaş, yine de izle', icon: '' },
      ]
    },

    // ── ALPHA ROUTE ────────────────────────────────────────────────────────────
    route_alpha_intro: {
      id: 'route_alpha_intro', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Alfa rotası. Pasif olmaktan bıktın. Tam olarak ne olduğunu öğrenecek ve kontrolü ele alacaksın.',
      dialogues: [{ char: 'player', text: '"Richard Evans. Bakalım ne bulabilirim."' }],
      onEnter: () => {
        GameState.set('quests.activeRoute', 'alpha');
        GameState.setFlag('routeChosen', true);
        StatSystem.add('player', 'alpha', 5, { notify: false });
        QuestSystem.syncCompleted();
      },
      actions: [
        { id: 'goto_alpha_research_evans', label: 'Evans\'ı araştır',           icon: '🔍' },
        { id: 'goto_alpha_hire_pi',        label: 'Özel dedektif tutmayı araştır',  icon: '🕵' },
      ]
    },
    alpha_research_evans: {
      id: 'alpha_research_evans', bg: 'study', bgImg: 'assets/bg/study.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Richard Evans. 52 yaşında. İki kez boşanmış. 18 ayda üç eski sekreter belirtilen bir sebep olmadan Meridian Capital\'den ayrılmış.',
      dialogues: [
        { char: 'player', text: '"Sekiz aydır orada."' },
        { char: 'player', text: '"O binanın içine girmem lazım."' },
      ],
      onEnter: () => { GameState.setFlag('researchedEvans',true); GameState.addStat('player','intelligence',3); },
      actions: [{ id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' }]
    },
    alpha_hire_pi: {
      id: 'alpha_hire_pi', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Bölgedeki özel dedektiflere bakıyorsun. İyi yorumları olan biri var — "gizli kurumsal ve aile içi davalar."',
      dialogues: [{ char: 'player', text: '"Bir haftalık gözetleme için 800 dolar. Karşılayabilirim."' }],
      onEnter: () => {
        GameState.setFlag('alphaPIResearched', true);
        GameState.addStat('player', 'alpha', 3);
      },
      actions: [{ id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' }]
    },

    route_handoff_alpha: {
      id: 'route_handoff_alpha', bg: 'study', bgImg: 'assets/bg/study.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Çalışma masanda üç madde yazıyorsun. Bu bir sandbox değil — sıradaki sahneler bunlara bağlı.',
      dialogues: [
        { char: 'player', text: '1) Ofiste çalış — her seferinde +$100.\n2) $800 biriktir (dedektif veya yüzleşme).\n3) Alfa 25+ olunca asansör → Yönetici katı.' },
        { char: 'player', text: '"Evans beni ezip geçmeden önce ben onu bitireceğim."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('study'),
      actions: [{ id: 'goto_beat_tuesday_night', label: 'Akşam planını kilitle', icon: '🌙' }],
    },

    // ── CUCK ROUTE ─────────────────────────────────────────────────────────────
    route_cuck_intro: {
      id: 'route_cuck_intro', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Soğuk kahvenle oturuyorsun. Öfke değil — daha sessiz, daha tehlikeli bir şey. Ana hikâye: netorare, netorase, cuckold.',
      dialogues: [
        { char: 'player', text: '"Yukiko hikâyesinde koca, karısını borç için verdi. Pişman oldu mu? Yoksa arzuladı mı?"' },
        { char: 'player', text: '"Ben de mi öyle olacağım — izleyen, konuşmayan, izin veren?"' },
        { char: 'player', text: '"Ya sadece olmasına izin verseydim? Her şeyi bilen ama dokunmayan bir hayalet."' },
      ],
      onEnter: () => {
        GameState.set('quests.activeRoute', 'cuck');
        GameState.setFlag('routeChosen', true);
        StatSystem.add('player', 'cuck', 8, { notify: false });
        StatSystem.add('wife', 'corruption', 4, { notify: false });
        QuestSystem.syncCompleted();
      },
      actions: [
        { id: 'goto_cuck_text_sarah',    label: 'Ona yaz: "İyi günler."', icon: '📱' },
        { id: 'goto_cuck_setup_spycam',  label: 'Ev izleme sistemlerini araştır.',    icon: '📷' },
      ]
    },
    cuck_text_sarah: {
      id: 'cuck_text_sarah', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Mesajı yazıyorsun. Kalp emojisiyle cevap veriyor. Altında «R» harfiyle biten silinmiş bir bildirim görüyorsun.',
      dialogues: [
        { char: 'wife', text: '"İyi günler ❤"' },
        { char: 'player', text: '"Başka birini düşünüyor. Ve ben... cevap verdim."' },
        { char: 'player', text: '"Netorase değil bu — henüz. Sadece sessiz onay."' },
      ],
      onEnter: () => {
        GameState.addStat('player','cuck',3);
        GameState.addStat('wife','corruption',3);
      },
      actions: [{ id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' }]
    },
    cuck_setup_spycam: {
      id: 'cuck_setup_spycam', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Forumlar, ürün incelemeleri, «NTR Sim» tarzı izleme rehberleri. Bir yorum dikkatini çekiyor:',
      dialogues: [
        { char: 'player', text: '"«Önce kamera. Sonra canlı yayın. En son — karşındaki sandalyede oturturlar seni.»"' },
        { char: 'player', text: '"Bu ya şimdiye kadar yaptığım en akıllıca şey, ya da en kötüsü."' },
      ],
      onEnter: () => {
        StatSystem.add('player', 'cuck', 5, { notify: false });
        StatSystem.add('wife', 'corruption', 3, { notify: false });
        GameState.setFlag('knowsAboutSpyCam', true);
        QuestSystem.syncCompleted();
      },
      actions: [{ id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' }]
    },

    route_handoff_cuck: {
      id: 'route_handoff_cuck', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Telefonunda kurulum videosu duraklatılmış. Adımlar net; her şeyi bilerek seçiyorsun — artık geri dönüş yok.',
      dialogues: [
        { char: 'player', text: '1) AVM → Teknoloji → Gizli Kamera Seti ($189).\n2) Eve dön → Çalışma odası → Kameraları kur.\n3) 09:00–17:00 ofis → Koridordan izle → Sessiz kal (+puan).' },
        { char: 'player', text: '"Boyun Eğme 30 olunca ikinci izleme açılır. Soru sormayı bıraktım."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('study'),
      actions: [{ id: 'goto_beat_tuesday_night', label: 'Bu akşamı planla', icon: '🌙' }],
    },

    // ── SISSY ROUTE ────────────────────────────────────────────────────────────
    route_sissy_intro: {
      id: 'route_sissy_intro', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Kendini yine yatak odasında buluyorsun. Gardırobunda onun kıyafetleri asılı. Evans yine masada — ama sen bu kez farklı bir rol arıyorsun.',
      dialogues: [
        { char: 'player', text: '"Kadınlaşmak... ve onu yine kaybetmek. Sissy cuckold — izleyen ama erkek olmayan."' },
        { char: 'player', text: '"Belki Evans bunu da fark eder. Belki o da bunu ister."' },
      ],
      onEnter: () => {
        GameState.set('quests.activeRoute', 'sissy');
        GameState.setFlag('routeChosen', true);
        StatSystem.add('player', 'sissy', 8, { notify: false });
        StatSystem.add('player', 'cuck', 2, { notify: false });
        QuestSystem.syncCompleted();
      },
      actions: [
        { id: 'goto_sissy_open_wardrobe', label: 'Gardırobunu aç.',            icon: '👗' },
        { id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' },
      ]
    },
    sissy_open_wardrobe: {
      id: 'sissy_open_wardrobe', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Elbiseleri. İç çamaşırları. Gerekenden uzun süre orada duruyorsun.',
      dialogues: [{ char: 'player', text: '"Ne yapıyorum ben?"' }],
      onEnter: () => {
        GameState.setFlag('sissyWardrobeSeen', true);
        GameState.addStat('player', 'sissy', 5);
      },
      actions: [
        { id: 'goto_sissy_try_something', label: '...Bir şey dene.',    icon: '👗' },
        { id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' },
      ]
    },
    sissy_try_something: {
      id: 'sissy_try_something', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Aynanın karşısında duruyorsun. Beklediğinden iyi oturuyor. Adını koyamadığın bir his duyuyorsun.',
      dialogues: [{ char: 'player', text: '"Ben buyum. Belki hep buydum."' }],
      onEnter: () => { GameState.addStat('player','sissy',10); GameState.setFlag('sissyFirstStep',true); },
      actions: [{ id: 'goto_route_handoff', label: 'Planı netleştir', icon: '📋' }]
    },

    route_handoff_sissy: {
      id: 'route_handoff_sissy', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Dolap kapalı. Ayna temiz. Önce ev, sonra dış dünya — ama sıra hâlâ sende.',
      dialogues: [
        { char: 'player', text: '1) Yatak odası gardırop / banyo ayna (görev 2–3).\n2) Sissy 15+ → görev 4.\n3) Sissy 35+ → AVM giyim mağazası → Günlük kıyafet.' },
        { char: 'player', text: '"Kimse görmeden. En azından öyle sanıyorum."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('bedroom'),
      actions: [{ id: 'goto_beat_tuesday_night', label: 'Bu akşamı planla', icon: '🌙' }],
    },

    beat_tuesday_night: {
      id: 'beat_tuesday_night', bg: 'living', bgImg: 'assets/bg/living.jpg',
      image: 'assets/chars/sarah_neutral.jpg',
      narrator: 'Salı akşamı. Eşin çantasını kapıda bırakıyor — bu gece yine geç kalacakmış gibi.',
      dialogues: [
        { char: 'wife', text: '"Yarın erken toplantım var. Sen de erken yat."' },
        { char: 'player', text: '(Bu gece dolaşabilir veya erken uyuyup Çarşamba sabahına geçebilirsin. İkisi de hikâyeyi ilerletir.)' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('living'),
      actions: [
        { id: 'beat_explore_tuesday', label: 'Biraz dolaş (görevler / gece olayı)', icon: '🗺' },
        { id: 'beat_goto_sleep', label: 'Erken uyu → Çarşamba sabahı', icon: '💤' },
      ],
    },

    // ── DAY 3 — Rota sonrası ilk sabah ──
    day3_wake_generic: {
      id: 'day3_wake_generic', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Yeni bir sabah. Dün verdiğin kararın ağırlığı hâlâ omuzlarında.',
      dialogues: [{ char: 'player', text: '"Artık geri dönüş yok."' }],
      onEnter: () => LocationEngine.setPlayerLocation('bedroom'),
      actions: [{ id: 'goto_day3_hub', label: 'Güne başla', icon: '▶' }],
    },
    day3_wake_cuck: {
      id: 'day3_wake_cuck', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Çarşamba sabahı. Telefonunda gece kayıtlarından bir bildirim — hareket algılandı. Eşin duş alıyor, seninle göz teması kurmuyor.',
      dialogues: [
        { char: 'player', text: '"İzlemeyi seçtim. Peki ya sonra?"' },
        { char: 'wife', text: '"Günaydın. Kahve hazır."' },
      ],
      onEnter: () => {
        LocationEngine.setPlayerLocation('bedroom');
        StatSystem.add('player', 'cuck', 2, { notify: false });
      },
      actions: [{ id: 'goto_day3_hub', label: 'Mutfağa in', icon: '🍳' }],
    },
    day3_wake_alpha: {
      id: 'day3_wake_alpha', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Çarşamba. Borç mektupları masada duruyor. Kontrolü geri almak için bugün harekete geçmelisin.',
      dialogues: [
        { char: 'player', text: '"Evans. Elif. Ve bu lanet borç."' },
        { char: 'player', text: '"Önce para, sonra yüzleşme."' },
      ],
      onEnter: () => {
        LocationEngine.setPlayerLocation('bedroom');
        StatSystem.add('player', 'alpha', 2, { notify: false });
      },
      actions: [{ id: 'goto_day3_hub', label: 'Planını gözden geçir', icon: '📋' }],
    },
    day3_wake_sissy: {
      id: 'day3_wake_sissy', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Çarşamba sabahı. Dolabın aynasında dün gece denediğin kıyafet hâlâ asılı. Kapı çalıyor — eşin içeri bakıyor.',
      dialogues: [
        { char: 'wife', text: '"...Can? İyi misin?"' },
        { char: 'player', text: '"İyiyim. Sadece... erken kalktım."' },
      ],
      onEnter: () => {
        LocationEngine.setPlayerLocation('bedroom');
        StatSystem.add('player', 'sissy', 2, { notify: false });
      },
      actions: [{ id: 'goto_day3_hub', label: 'Devam et', icon: '▶' }],
    },
    day3_hub: {
      id: 'day3_hub', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_neutral.jpg',
      narrator: 'Mutfakta sessiz bir kahve molası. Şehir uyanıyor; senin hayatın da farklı bir ritme giriyor.',
      dialogues: [
        { char: 'wife', text: '"Bu akşam yine geç olabilirim. Toplantı var."' },
        { char: 'player', text: '(Ne diyeceğine karar veriyorsun.)' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('kitchen'),
      actions: [
        { id: 'goto_day3_push_schedule', label: '"Kimle toplantı?"', icon: '😤' },
        { id: 'goto_day3_accept_schedule', label: '"Tamam. Ben de meşgul olurum."', icon: '😐' },
        { id: 'goto_day3_silent_schedule', label: 'Sessiz kal, kahveni iç.', icon: '😶' },
      ],
    },
    day3_push_schedule: {
      id: 'day3_push_schedule', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: null,
      dialogues: [
        { char: 'player', text: '"Evans\'la mı yine?"' },
        { char: 'wife', text: '"İş bu. Her seferinde aynı şeyi sorma."' },
      ],
      onEnter: () => {
        GameState.setFlag('day3_morning_fought', true);
        GameState.addStat('player', 'alpha', 3);
        GameState.addStat('wife', 'secrecy', 5);
      },
      actions: [{ id: 'goto_day3_closing', label: 'Eş işe gidiyor', icon: '▶' }],
    },
    day3_accept_schedule: {
      id: 'day3_accept_schedule', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Başını sallıyorsun. İçinde bir şey kapanıyor — ya da açılıyor. Onun için bu bir onay; senin için bir teslim.',
      dialogues: [
        { char: 'wife', text: '"Teşekkürler. Akşam görüşürüz — belki."' },
        { char: 'player', text: '"Belki."' },
      ],
      onEnter: () => {
        GameState.setFlag('day3_morning_accepted', true);
        GameState.addStat('player', 'cuck', 3);
        StatSystem.add('wife', 'corruption', 2, { notify: false });
      },
      actions: [{ id: 'goto_day3_closing', label: 'Gün başlıyor', icon: '▶' }],
    },
    day3_silent_schedule: {
      id: 'day3_silent_schedule', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Hiçbir şey söylemiyorsun. O da. Sadece kahve makinesinin sesi. Sessizlik bazen en yüksek ses.',
      dialogues: [{ char: 'player', text: '(Görev rehberindeki sıradaki adımı aklında tekrarlıyorsun.)' }],
      onEnter: () => {
        GameState.setFlag('day3_morning_silent', true);
        GameState.addStat('player', 'cuck', 1);
        GameState.addStat('player', 'intelligence', 1);
      },
      actions: [{ id: 'goto_day3_closing', label: 'Serbest güne geç', icon: '▶' }],
    },
    day3_closing: {
      id: 'day3_closing', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Çarşamba günü başladı. Borç hâlâ orada; eş şu an evde değil.',
      dialogues: [
        { char: 'player', text: '"Perde 1 bitti: şüphe. Perde 2: kanıt topla — telefon, otel, ofis."' },
      ],
      onEnter: () => {
        const r = GameState.get('quests.activeRoute');
        if (r === 'cuck') StatSystem.add('wife', 'corruption', 2, { notify: false });
      },
      actions: [{ id: 'day3_end_story', label: 'Haritayı aç — oyna', icon: '🗺' }],
    },

    day4_phone: {
      id: 'day4_phone', bg: 'living', bgImg: 'assets/bg/living.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: 'Akşamüstü. Telefonun titriyor — kayıtlı olmayan bir numara.',
      dialogues: [
        { char: 'wife', text: '"Can, bu akşam gerçekten geç kalacağım. Sen de erken yat."' },
        { char: 'player', text: '"Kimle kalıyorsun?"' },
        { char: 'wife', text: '"İş. Sadece iş. Lütfen başlama yine."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('living'),
      actions: [
        { id: 'goto_day4_phone_push', label: '😤 "Yalan söylüyorsun."', icon: '😤' },
        { id: 'goto_day4_phone_ok', label: '😐 "Tamam. İyi geceler."', icon: '😐' },
      ],
    },
    day4_phone_push: {
      id: 'day4_phone_push', bg: 'living', bgImg: 'assets/bg/living.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: null,
      dialogues: [
        { char: 'wife', text: '"İnanmıyorsan inanma. Yoruldum bu kavgadan."' },
        { char: 'player', text: '(Telefon kapanıyor. Koridor boş.)' },
      ],
      onEnter: () => {
        GameState.addStat('player', 'alpha', 3);
        GameState.addStat('wife', 'secrecy', 4);
      },
      actions: [{ id: 'goto_day4_evening_after', label: '↩ Telefonu kapat', icon: '↩' }],
    },
    day4_phone_ok: {
      id: 'day4_phone_ok', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Başını sallıyorsun. İçinde bir şey kırılıyor ama ses çıkarmıyorsun.',
      onEnter: () => GameState.addStat('player', 'cuck', 3),
      actions: [{ id: 'goto_day4_evening_after', label: '↩ Telefonu kapat', icon: '↩' }],
    },
    day4_evening_after: {
      id: 'day4_evening_after', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Salon sessiz. Dışarıda bir araba kapısı — senin değil. Saat ilerliyor; bu gece hâlâ uzun.',
      dialogues: [
        { char: 'player', text: '"Yarın ofiste bir şeyler öğreneceğim. Ya da öğrenmek istemeyeceğim."' },
        { char: 'player', text: '"Şimdilik: görev, para, uyku — sırayla."' },
      ],
      onEnter: () => GameState.setFlag('day4_evening_note', true),
      actions: [
        { id: 'day4_evening_pov', label: '👁 Geceyi eşinin gözünden hayal et', icon: '👁' },
        { id: 'day4_phone_end', label: 'Haritayı kullan', icon: '🗺' },
      ],
    },

    day4_afternoon_office: {
      id: 'day4_afternoon_office', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Perşembe öğleden sonra. Kantin sırasında Mesut fısıldıyor — sesi titriyor.',
      dialogues: [
        { char: 'colleague', text: '"Evans\'la «resmi» öğle yemeği dediler. Elif\'i gördüm — patron odasına girdi."' },
        { char: 'player', text: '"Kapı kilitli miydi?"' },
        { char: 'colleague', text: '"Evet. Sen bilirsin, Can."' },
        { char: 'player', text: '(NTR Office tarzı: önce dedikodu, sonra POV — yozlaşmaya göre derinleşir.)' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('office_cafeteria'),
      actions: [
        { id: 'day4_afternoon_pov', label: '👁 O anı eşinin gözünden düşün', icon: '👁' },
        { id: 'day4_afternoon_skip', label: 'Duymak istemiyorum — masana dön', icon: '↩' },
      ],
    },
    day4_afternoon_after: {
      id: 'day4_afternoon_after', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Masana döndün. Ekran açık — ama hiçbir şey yazmıyorsun.',
      dialogues: [
        { char: 'player', text: '"Akşam telefonu bekliyor. Önce işi bitir."' },
      ],
      actions: [{ id: 'day4_afternoon_end', label: 'Devam et', icon: '↩' }],
    },

    day4_morning_note: {
      id: 'day4_morning_note', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Perşembe sabahı. Güneş krem rengi perdeden süzülüyor. Borç hâlâ masada — ama artık bir planın var.',
      dialogues: [
        { char: 'player', text: '"Dün verdiğim sözleri tutacağım. Görev rehberi, para, gece olayları — hepsi bir arada."' },
        { char: 'player', text: '"Bu evlilik bir oyun değil. Ama ben de artık kuralları yazıyorum."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('bedroom'),
      actions: [{ id: 'day4_end_note', label: 'Güne başla', icon: '☀' }],
    },

    day5_morning_note: {
      id: 'day5_morning_note', bg: 'kitchen', bgImg: 'assets/bg/kitchen.jpg', image: null,
      narrator: 'Cuma sabahı. Mutfakta soğuk kahve — dün geceki telefon hâlâ kulaklarında.',
      dialogues: [
        { char: 'player', text: '"Bugün ofiste bir şey duyacağım. Ya da duymamak için kendimi kandıracağım."' },
        { char: 'player', text: '"Görev rehberi, borç, eş… Hepsi aynı masada. Önce net bir adım."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('kitchen'),
      actions: [{ id: 'day5_end_note', label: 'Haritayı aç', icon: '🗺' }],
    },

    day5_office_evans: {
      id: 'day5_office_evans', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Cuma öğleden sonra. Asansör açılıyor — Evans koridorda, sekreter masası boş.',
      dialogues: [
        { char: 'boss', text: '"Ah. Sen. Bir dakika."' },
        { char: 'player', text: '"Dün gece eşim telefonda yalan söyledi. Sizinle mi?"' },
        { char: 'boss', text: '"Burada konuşmayız. Cumartesi öğle — çatı katı kafeterya. Tek başına gel."' },
        { char: 'player', text: '(Cevap vermeden masana dönüyorsun. Mesut arkandan bakıyor.)' },
      ],
      onEnter: () => {
        GameState.setFlag('evt_done_day5_office', true);
        LocationEngine.setPlayerLocation('office_desk');
      },
      actions: [{ id: 'day5_office_end', label: 'Masana dön', icon: '↩' }],
    },

    day5_lunch_witness: {
      id: 'day5_lunch_witness', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: 'Cuma öğle. Kantinde tabaklar çınlıyor — Evans seni çağırmadan önce Mesut yanına oturuyor.',
      dialogues: [
        { char: 'colleague', text: '"Dün gece eşin geç kaldı dedin. Bugün öğle Evans\'la yine birlikteydiler."' },
        { char: 'player', text: '"Nerede?"' },
        { char: 'colleague', text: '"5. Cadde İtalyan — cam kenarı. El sallamadılar ama... yakındılar."' },
        { char: 'player', text: '(Yarın çatı katı randevusu var. Bugün kanıt topluyorsun.)' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('office_cafeteria'),
      actions: [
        { id: 'day5_lunch_pov', label: '👁 Öğle yemeğini eşinin gözünden gör', icon: '👁' },
        { id: 'day5_lunch_skip', label: 'Konuyu kapat', icon: '↩' },
      ],
    },
    day5_lunch_after: {
      id: 'day5_lunch_after', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Öğle arası bitti. Evans koridorda — göz göze gelmiyorsunuz.',
      dialogues: [{ char: 'player', text: '"Akşam evde yüzleşme var. Önce burada hayatta kal."' }],
      actions: [{ id: 'day5_lunch_end', label: 'Masana dön', icon: '↩' }],
    },

    day5_evening_home: {
      id: 'day5_evening_home', bg: 'living', bgImg: 'assets/bg/living.jpg',
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: 'Cuma akşamı, 21:30. Oturma odasında yalnızsın — çatı katı randevusu yarın öğlen.',
      dialogues: [
        { char: 'player', text: '"Evans tek başına gelmemi istedi. Elif\'i de mi çağırdı?"' },
        { char: 'narrator', text: 'Kapı açılıyor. Eşin içeri giriyor — yanakları kızarmış.' },
        { char: 'wife', text: '"Geciktim. Toplantı uzadı."' },
        { char: 'player', text: '"Evans ile mi?"' },
        { char: 'wife', text: '"...Evet. Ama senin için değil. İş."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('living'),
      actions: [
        { id: 'goto_day5_eve_push', label: '"Yalan söylüyorsun — yarın oradayım."', icon: '😤' },
        { id: 'goto_day5_eve_silent', label: 'Sessiz kal, telefonuna bak', icon: '👁' },
        { id: 'goto_day5_eve_study', label: 'Çalışma odasında plan yap', icon: '📋' },
      ],
    },
    day5_eve_push: {
      id: 'day5_eve_push', bg: 'living', bgImg: 'assets/bg/living.jpg',
      image: 'assets/chars/sarah_suspicious.jpg', narrator: null,
      dialogues: [
        { char: 'wife', text: '"Orada ne yapacaksın? İş toplantısı!"' },
        { char: 'player', text: '"Göreceğiz."' },
      ],
      onEnter: () => {
        GameState.addStat('player', 'alpha', 4);
        GameState.addStat('wife', 'secrecy', 3);
      },
      actions: [{ id: 'day5_evening_end', label: 'Geceyi bitir', icon: '🌙' }],
    },
    day5_eve_silent: {
      id: 'day5_eve_silent', bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
      narrator: 'Telefonunu masaya bırakıyor — ekran kilidi açık kalıyor. «R» harfiyle biten bir isim. Mesaj silinmiş.',
      dialogues: [{ char: 'player', text: '"Richard. Tabii."' }],
      onEnter: () => {
        GameState.addStat('player', 'cuck', 4);
        GameState.addStat('wife', 'corruption', 2);
        GameState.setFlag('foundPhoneMessages', true);
      },
      actions: [{ id: 'day5_evening_end', label: 'Kaydı aklında tut', icon: '📱' }],
    },
    day5_eve_study: {
      id: 'day5_eve_study', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Çatı katı planını çiziyorsun: giriş, kaçış merdiveni, Evans\'ın masası. Borç ve evlilik aynı sayfada.',
      dialogues: [{ char: 'player', text: '"Yarın öğlen tek şansım. Hazırlıksız gitmeyeceğim."' }],
      onEnter: () => {
        LocationEngine.setPlayerLocation('study');
        GameState.addStat('player', 'intelligence', 2);
        GameState.addStat('player', 'alpha', 1);
      },
      actions: [{ id: 'day5_evening_end', label: 'Uyumaya geç', icon: '💤' }],
    },

    day6_morning_note: {
      id: 'day6_morning_note', bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
      narrator: 'Cumartesi sabahı. Alarm 11:30\'da çalıyor — çatı katı randevusu için kendin kurmuşsun.',
      dialogues: [
        { char: 'player', text: '"Evans, Elif, belki başkaları. Ofis kantini — öğle 12:00 civarı."' },
        { char: 'player', text: '"Haritadan Ofis → Kantin. Saat 11:00–15:00 arası sahne tetiklenir."' },
      ],
      onEnter: () => LocationEngine.setPlayerLocation('bedroom'),
      actions: [{ id: 'day6_end_note', label: 'Hazırlan ve çık', icon: '☀' }],
    },

    day6_rooftop_alpha: {
      id: 'day6_rooftop_alpha', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/boss_avatar.jpg',
      narrator: 'Çatı katı kafeterya. Evans masanın başında; eşin yan sandalyede. Sen kapıda duruyorsun — herkes dönüyor.',
      dialogues: [
        { char: 'player', text: '"Toplantı bitti mi, Evans?"' },
        { char: 'boss', text: '"Sen davetli değildin. Ama gelmişken otur."' },
        { char: 'wife', text: '"Can, lütfen burada yapma."' },
        { char: 'player', text: '"Borç, iş, evlilik — hepsini masaya koyuyoruz. Şimdi."' },
        { char: 'boss', text: '"Cesur. Yarın sekreterliğe gel — konuşuruz."' },
      ],
      onEnter: () => {
        GameState.setFlag('evt_done_day6_rooftop', true);
        GameState.addStat('player', 'alpha', 6);
        GameState.addStat('wife', 'secrecy', 5);
        GameState.setFlag('metBoss', true);
        LocationEngine.setPlayerLocation('office_cafeteria');
      },
      actions: [{ id: 'goto_day6_closing', label: 'Kantinden ayrıl', icon: '↩' }],
    },
    day6_rooftop_cuck: {
      id: 'day6_rooftop_cuck', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/sarah_happy.jpg',
      narrator: 'Servis koridorundan cam bölmeye bakıyorsun. Evans eşinin elini tutuyor — kısa bir an. Gülüyorlar.',
      dialogues: [
        { char: 'wife', text: '"Endişelenme, Can asla buraya gelmez."' },
        { char: 'boss', text: '"Zavallı adam. Gelirse de geç kalır — ya da sandalyede oturur."' },
        { char: 'player', text: '(Nefesini tutuyorsun. Netorare Princess: izleyemezsin — ama duyuyorsun.)' },
        { char: 'wife', text: '"Richard... borç bitince..."' },
        { char: 'boss', text: '"Borç bitmez. Sen bitersin — ona göre."' },
      ],
      onEnter: () => {
        GameState.setFlag('evt_done_day6_rooftop', true);
        GameState.addStat('player', 'cuck', 8);
        GameState.addStat('wife', 'corruption', 6);
        GameState.addStat('wife', 'horniness', 3);
        LocationEngine.setPlayerLocation('office_cafeteria');
      },
      actions: [
        { id: 'goto_day6_rooftop_pov_bridge', label: '👁 Eş perspektifine geç (flashback)', icon: '👁' },
        { id: 'goto_day6_closing', label: 'Sessizce çekil', icon: '↩' },
      ],
    },
    day6_rooftop_pov_bridge: {
      id: 'day6_rooftop_pov_bridge', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Cam bölmeye bakarken bir anlık boşluk — onun gözünden.',
      dialogues: [{ char: 'player', text: '(Zaman duruyor gibi. Bir an onun bedenindesin.)' }],
      actions: [{ id: 'day6_pov_start', label: 'POV başlasın', icon: '▶' }],
    },
    day6_rooftop_cuck_after: {
      id: 'day6_rooftop_cuck_after', bg: 'office', bgImg: 'assets/bg/office.jpg',
      image: 'assets/chars/sarah_happy.jpg',
      narrator: '— Koca perspektifi — Flashback bitti. Hâlâ koridordasın.',
      dialogues: [
        { char: 'player', text: '(Az önce onun gözünden gördün. Şimdi yine sensin — nefessiz.)' },
      ],
      actions: [{ id: 'goto_day6_closing', label: 'Ofisten çık', icon: '🚪' }],
    },
    day6_rooftop_sissy: {
      id: 'day6_rooftop_sissy', bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
      narrator: 'Asansör açılıyor — üçlü kahkaha. Geri çekiliyorsun. Aynada kendi yansıman: yorgun, küçük görünüyorsun.',
      dialogues: [
        { char: 'player', text: '"Burada olmamalıyım. Ama burada kalmak da dayanılmaz."' },
        { char: 'player', text: '"Belki de sorun Evans değil. Belki ben hiç savaşmadım."' },
      ],
      onEnter: () => {
        GameState.setFlag('evt_done_day6_rooftop', true);
        GameState.addStat('player', 'sissy', 6);
        GameState.addStat('player', 'cuck', 2);
        LocationEngine.setPlayerLocation('office_cafeteria');
      },
      actions: [{ id: 'goto_day6_closing', label: 'Ofisten çık', icon: '🚪' }],
    },
    day6_closing: {
      id: 'day6_closing', bg: 'street', bgImg: 'assets/bg/street.jpg', image: null,
      narrator: 'Öğleden sonra sokağa çıkıyorsun. Şehir gürültülü; içindeki sessizlik daha yüksek.',
      dialogues: [
        { char: 'player', text: '"Bir hafta bitti sayılır. Borç, eş, Evans — hâlâ masada."' },
        { char: 'player', text: '"Görev rehberi, rota epilogu ve serbest günler. Hikâye durmuyor."' },
      ],
      actions: [{ id: 'day6_arc_end', label: 'Haritayı aç — oyna', icon: '🗺' }],
    },

    day7_morning_note: {
      id: 'day7_morning_note', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Pazar sabahı. Masada ikinci bir zarf — bu kez avukat mührü. Vade: 14 gün.',
      dialogues: [
        { char: 'player', text: '"Bir haftada evlilik, Evans, borç… Hepsi aynı anda patlıyor."' },
        { char: 'player', text: '"Rota görevlerini bitir. Alfa ise dedektif; cuck ise kameralar; sissy ise kendini bul."' },
      ],
      onEnter: () => {
        LocationEngine.setPlayerLocation('study');
        GameState.setFlag('week2_started', true);
      },
      actions: [{ id: 'day7_end_note', label: 'Güne başla', icon: '☀' }],
    },
    day7_debt_ultimatum: {
      id: 'day7_debt_ultimatum', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Zarfın içinde tek satır: «Ödeme planı imzalanmazsa tapu haczi başlar.» Altında Evans\'ın asistanının numarası.',
      dialogues: [
        { char: 'player', text: '"Evans borcu da mı tutuyor? Yukiko\'nun kocası gibi — para değil, bedel."' },
        { char: 'player', text: '"Netorase mi, netorare mi? İkisi de aynı masada."' },
      ],
      actions: [
        { id: 'goto_day7_debt_fight', label: 'Evans\'ı ara — yüzleş', icon: '📞' },
        { id: 'goto_day7_debt_hide', label: 'Zarfı çekmeceye at', icon: '📁' },
      ],
    },
    day7_debt_fight: {
      id: 'day7_debt_fight', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Telefonda kısa bir ses: «Bay Evans pazartesi görüşür. Getirin ne istediğini.»',
      dialogues: [{ char: 'player', text: '"Pazartesi. Son şans."' }],
      onEnter: () => GameState.setFlag('day7_debt_fought', true),
      actions: [{ id: 'day7_debt_end', label: 'Tamam', icon: '↩' }],
    },
    day7_debt_hide: {
      id: 'day7_debt_hide', bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
      narrator: 'Zarfı saklıyorsun. İçindeki korku da öyle — görünmez ama orada.',
      dialogues: [
        { char: 'player', text: '"Belki Evans bir teklif yapar. Para değil — izin. Sandalye."' },
        { char: 'player', text: '(Netorase: rızalı. Netorare: zorla. Hangisine daha yakınsın?)' },
        { char: 'player', text: '(Gece Evans geldiğini hissediyorsun — salon kapısı, fısıltılar.)' },
      ],
      onEnter: () => GameState.setFlag('day7_debt_fought', false),
      actions: [
        { id: 'day7_debt_pov', label: 'Gece ziyaretini eşinin gözünden hatırla', icon: '👁' },
        { id: 'day7_debt_end', label: 'Hatırlamak istemiyorum', icon: '↩' },
      ],
    },
  };

  // ── PLAY ─────────────────────────────────────────────────────────────────────
  const play = (sceneId) => {
    const scene = SCENES[sceneId];
    if (!scene) { console.warn('[Story] Unknown scene:', sceneId); return; }

    if (typeof StoryProgression !== 'undefined') {
      StoryProgression.onSceneStart(sceneId);
    }

    if (scene.onEnter) scene.onEnter();

    const enriched = typeof StoryHelpers !== 'undefined'
      ? StoryHelpers.enrich(scene)
      : scene;

    if (scene.type === 'fullscreen') {
      UIRenderer.showFullscreen(scene.html);
      return;
    }

    UIRenderer.showScene({
      bg: enriched.bg, bgImg: enriched.bgImg,
      image: enriched.image,
      narrator: enriched.narrator,
      dialogues: enriched.dialogues || [],
      actions: (enriched.actions || scene.actions || []).map(a => ({
        ...a,
        onClick: () => handleAction(a.id)
      }))
    });
  };

  // ── HANDLE ACTION ─────────────────────────────────────────────────────────
  const handleAction = (actionId) => {
    if (actionId === 'beat_day1_finish') {
      GameState.setFlag('beat_day1_night', true);
      if (typeof StoryProgression !== 'undefined') {
        StoryProgression.onSceneComplete('beat_day1_home');
        StoryProgression.clearResume();
      }
      LocationEngine.setPlayerLocation('living');
      UIRenderer.renderLocation('living', { force: true });
      UIRenderer.notify('Gece', 'Serbest gezinti. Yatak odasında «Uyu» ile 2. güne geçersin.');
      return true;
    }

    if (actionId === 'goto_route_handoff') {
      const r = GameState.get('quests.activeRoute');
      const id = r ? `route_handoff_${r}` : 'route_handoff_cuck';
      if (SCENES[id]) { play(id); return true; }
      return false;
    }

    if (actionId === 'beat_explore_tuesday') {
      GameState.setFlag('beat_tuesday_night_done', true);
      StoryProgression.clearResume();
      UIRenderer.exitStoryToLocation('home');
      UIRenderer.notify('Salı akşamı', 'Görev rehberi (📋) → rota görevleri. Gece uyu = Çarşamba bölümü.');
      return true;
    }

    if (actionId === 'beat_goto_sleep') {
      GameState.setFlag('beat_tuesday_night_done', true);
      StoryProgression.clearResume();
      LocationEngine.setPlayerLocation('bedroom');
      UIRenderer.showScene({
        bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg', image: null,
        narrator: 'Yatak odasındasın. Uyku butonuna bas — Çarşamba sabahı hikâyesi başlayacak.',
        dialogues: [{ char: 'player', text: '"Bugün yeter. Yarın devam ederim."' }],
        actions: [{ id: 'story_open_bedroom', label: 'Tamam', icon: '💤' }],
      });
      return true;
    }

    if (actionId === 'story_open_bedroom') {
      UIRenderer.renderLocation('bedroom', { force: true });
      UIRenderer.notify('Uyku', 'Yatak odasında «Uyu» aksiyonunu seç.');
      return true;
    }

    if (actionId.startsWith('goto_')) {
      const target = actionId.slice(5);
      if (target.startsWith('location:')) {
        const placeId = target.slice(9);
        if (placeId === 'home' && GameState.getFlag('day1Done') && !GameState.getFlag('beat_day1_night')) {
          return handleAction('beat_day1_finish');
        }
        const resumeId = typeof StoryProgression !== 'undefined'
          ? StoryProgression.getResumeSceneId()
          : null;
        if (resumeId === 'beat_day1_home' && !GameState.getFlag('beat_day1_night')) {
          GameState.setFlag('beat_day1_night', true);
          StoryProgression.onSceneComplete('beat_day1_home');
        }
        if (typeof StoryProgression !== 'undefined') {
          StoryProgression.clearResume();
          StoryProgression.onEnteredFreeRoam();
        }
        UIRenderer.exitStoryToLocation(placeId);
        return true;
      }
      if (target === 'beat_tuesday_night') {
        GameState.setFlag('beat_route_handoff_done', true);
      }
      if (SCENES[target]) {
        play(target);
        return true;
      }
      console.warn('[Story] Unknown goto target:', target);
      UIRenderer.notify('Hikâye', 'Bu seçenek henüz bağlanmadı. Görev rehberine bak veya «Hikâye devam» kullan.');
      return false;
    }
    if (actionId === 'day6_pov_start') {
      if (typeof WifePovEngine !== 'undefined') {
        WifePovEngine.play('rooftop', {
          bg: 'office',
          onReturn: () => play('day6_rooftop_cuck_after'),
        });
      } else {
        play('day6_rooftop_cuck_after');
      }
      return true;
    }

    if (actionId === 'day4_evening_pov') {
      if (typeof WifePovEngine !== 'undefined' && StatSystem.get('wife', 'corruption') >= 22) {
        WifePovEngine.play('bar', {
          bg: 'bar',
          bgImg: 'assets/bg/bar.jpg',
          onReturn: () => handleAction('day4_phone_end'),
        });
      } else {
        UIRenderer.notify('POV kilitli', 'Eş yozlaşması 22+ olunca hayal POV açılır.');
      }
      return true;
    }

    if (actionId === 'day4_afternoon_pov') {
      if (typeof WifePovEngine !== 'undefined' && StatSystem.get('wife', 'corruption') >= 22) {
        WifePovEngine.play('office_door', {
          bg: 'office',
          onReturn: () => play('day4_afternoon_after'),
        });
      } else {
        UIRenderer.notify('POV kilitli', 'Eş yozlaşması 22+ olunca ofis POV açılır.');
        play('day4_afternoon_after');
      }
      return true;
    }

    if (actionId === 'day4_afternoon_skip') {
      play('day4_afternoon_after');
      return true;
    }

    if (actionId === 'day4_afternoon_end') {
      GameState.setFlag('day4_afternoon_done', true);
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      return true;
    }

    if (actionId === 'day5_lunch_pov') {
      if (typeof WifePovEngine !== 'undefined' && StatSystem.get('wife', 'corruption') >= 22) {
        WifePovEngine.play('hotel', {
          bg: 'living',
          onReturn: () => play('day5_lunch_after'),
        });
      } else {
        UIRenderer.notify('POV kilitli', 'Eş yozlaşması 22+ olunca öğle POV açılır.');
        play('day5_lunch_after');
      }
      return true;
    }

    if (actionId === 'day5_lunch_skip') {
      play('day5_lunch_after');
      return true;
    }

    if (actionId === 'day5_lunch_end') {
      GameState.setFlag('day5_lunch_done', true);
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      return true;
    }

    if (actionId === 'day3_end_story') {
      GameState.setFlag('day3_hub_done', true);
      if (typeof StoryProgression !== 'undefined') {
        StoryProgression.onSceneComplete('day3_closing');
        StoryProgression.clearResume();
        StoryProgression.onEnteredFreeRoam();
      }
      UIRenderer.exitStoryToLocation('home');
      UIRenderer.notify('Bölüm 3', 'Serbest gün başladı. Görev rehberi ve rota hedeflerin aktif.');
      return true;
    }

    if (actionId === 'day5_office_end') {
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      UIRenderer.notify('Ofis', 'Akşam 19:00+ evde sahne. Sonra uyku → Cumartesi kantin.');
      return true;
    }

    if (actionId === 'day4_end_note') {
      GameState.setFlag('day4_morning_done', true);
      StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      UIRenderer.notify('Bölüm 4', 'Yeni gün. Borç zarfı, ofis dedikodusu ve akşam mesajı tetiklenebilir.');
      return true;
    }

    if (actionId === 'day4_phone_end') {
      GameState.setFlag('day4_phone_done', true);
      StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      UIRenderer.notify('Perşembe akşamı', 'Serbest gezinti. Gece uyu — Cuma sabahı devam eder.');
      return true;
    }

    if (actionId === 'day5_end_note') {
      GameState.setFlag('day5_teaser_done', true);
      GameState.setFlag('day5_wake_pending', false);
      StoryProgression.clearResume();
      UIRenderer.exitStoryToLocation('street');
      UIRenderer.notify('Bölüm 5', 'Cuma: Ofiste masa → akşam 19:00+ evde sahne.');
      return true;
    }

    if (actionId === 'day5_evening_end') {
      GameState.setFlag('evt_done_day5_evening', true);
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      UIRenderer.notify('Cuma gecesi', 'Uyku → Cumartesi sabahı. Yarın öğle kantin randevusu.');
      return true;
    }

    if (actionId === 'day6_end_note') {
      GameState.setFlag('day6_teaser_done', true);
      GameState.setFlag('day6_wake_pending', false);
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.exitStoryToLocation('street');
      UIRenderer.notify('Bölüm 6', '11:00–15:00 Ofis → Kantin. Rota sahnesi otomatik başlar.');
      return true;
    }

    if (actionId === 'day6_arc_end') {
      GameState.setFlag('day6_arc_done', true);
      if (typeof StoryProgression !== 'undefined') {
        StoryProgression.onSceneComplete('day6_closing');
        StoryProgression.clearResume();
        StoryProgression.onEnteredFreeRoam();
      }
      UIRenderer.exitStoryToLocation('street');
      UIRenderer.notify('Bölüm 6', 'Ana hafta tamamlandı. Pazar uykusu → 2. hafta. Rota epilogları aktif.');
      return true;
    }

    if (actionId === 'day7_end_note') {
      GameState.setFlag('day7_teaser_done', true);
      GameState.setFlag('day7_wake_pending', false);
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      UIRenderer.notify('2. Hafta', 'Çalışma odasında borç zarfı tetiklenebilir. Rota epiloguna bak.');
      return true;
    }

    if (actionId === 'day7_debt_pov') {
      const c = StatSystem.get('wife', 'corruption');
      if (typeof WifePovEngine !== 'undefined' && c >= 22) {
        WifePovEngine.play('debt_payment', {
          bg: 'living',
          bgImg: 'assets/bg/living.jpg',
          onReturn: () => {
            GameState.addStat('player', 'cuck', 3);
            handleAction('day7_debt_end');
          },
        });
      } else {
        UIRenderer.notify('POV kilitli', 'Eş yozlaşması 22+ olunca gece ziyareti POV açılır.');
      }
      return true;
    }

    if (actionId === 'day7_debt_end') {
      if (!GameState.getFlag('evt_done_day7_debt')) {
        if (GameState.getFlag('day7_debt_fought')) {
          GameState.addStat('player', 'alpha', 3);
        } else {
          GameState.addStat('player', 'cuck', 2);
        }
        GameState.setFlag('evt_done_day7_debt', true);
      }
      if (typeof StoryProgression !== 'undefined') StoryProgression.clearResume();
      UIRenderer.renderLocation(LocationEngine.current(), { force: true });
      return true;
    }
    if (SCENES[actionId]) {
      play(actionId);
      return true;
    }
    return false;
  };

  // ── CONFIRM NAMES ─────────────────────────────────────────────────────────
  const confirmNames = () => {
    const pInput = document.getElementById('input-player-name');
    const wInput = document.getElementById('input-wife-name');
    const pName  = (pInput && pInput.value.trim()) ? pInput.value.trim() : 'Can';
    const wName  = (wInput && wInput.value.trim()) ? wInput.value.trim() : 'Elif';

    GameState.set('player.name', pName);
    GameState.set('wife.name',   wName);
    GameState.setFlag('nameChosen', true);

    // Update displayed names in left panel
    UIRenderer.updateHUD();

    // Hide fullscreen
    const fl = document.getElementById('fullscreen-layer');
    if (fl) fl.style.display = 'none';

    // Small delay to ensure DOM is settled before showing first scene
    setTimeout(() => play('prologue_1'), 50);
  };

  const afterAgeVerified = () => {
    GameState.setAgeVerified();
    play('intro_name_select');
  };

  return { play, handleAction, confirmNames, afterAgeVerified, SCENES };
})();
