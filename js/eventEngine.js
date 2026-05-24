const EventEngine = (() => {

  const EVENTS = [
    {
      id: 'wife_phone_catch', once: true,
      condition: () => {
        const hour = GameState.get('time.hour');
        return !GameState.getFlag('evt_done_wife_phone_catch')
          && LocationEngine.current() === 'bedroom'
          && GameState.get('wife.location') === 'bedroom'
          && hour >= 21;
      },
      onTrigger: () => {
        GameState.setFlag('evt_done_wife_phone_catch', true);
        GameState.setFlag('foundPhoneMessages', true);
        UIRenderer.showScene({
          bg: 'bedroom', bgImg: 'assets/bg/bedroom.jpg',
          image: 'assets/chars/sarah_suspicious.jpg',
          narrator: 'Eşin telefonunda. İçeri girdiğini duyunca telefonu yüzüstü çeviriyor.',
          dialogues: [{ char: 'wife', text: '"Ah... seni duymadım."' }],
          actions: [
            { id: 'phone_ask_who',  label: '"Kimdi o?"', icon: '🤔' },
            { id: 'phone_ignore',   label: 'Hiçbir şey söyleme.', icon: '😶' },
          ]
        });
      }
    },
    {
      id: 'day7_debt_ultimatum', once: true,
      condition: () => !GameState.getFlag('evt_done_day7_debt')
        && GameState.getFlag('day7_teaser_done')
        && LocationEngine.current() === 'study',
      onTrigger: () => {
        if (typeof Story !== 'undefined' && Story.SCENES?.day7_debt_ultimatum) {
          Story.play('day7_debt_ultimatum');
        }
      },
    },
    {
      id: 'debt_letter_study', once: true,
      condition: () => !GameState.getFlag('evt_done_debt_letter')
        && GameState.getFlag('routeChosen')
        && !GameState.getFlag('day7_teaser_done')
        && LocationEngine.current() === 'study'
        && GameState.get('debt') > 0,
      onTrigger: () => {
        GameState.setFlag('evt_done_debt_letter', true);
        UIRenderer.showScene({
          bg: 'study', bgImg: 'assets/bg/study.jpg', image: null,
          narrator: 'Masanın üzerinde kırmızı mühürlü bir zarf. Vadesi geçmiş kredi taksiti — $500.000 borcun hatırlatması.',
          dialogues: [
            { char: 'player', text: '"Bir hata yaparsam her şeyi kaybederim."' },
            { char: 'player', text: '"Evans\'ın oyununa gelmeyeceğim."' },
          ],
          actions: [
            { id: 'debt_focus_work', label: 'Bugün fazla çalış (+motivasyon)', icon: '💼' },
            { id: 'debt_ignore', label: 'Zarfı çekmeceye at', icon: '📁' },
          ],
        });
      },
    },
    {
      id: 'office_rumor', once: true,
      condition: () => !GameState.getFlag('evt_done_office_rumor')
        && GameState.getFlag('post_route_morning_done')
        && ['office_desk', 'office_cafeteria'].includes(LocationEngine.current())
        && GameState.get('time.hour') >= 9
        && GameState.get('time.hour') < 12,
      onTrigger: () => {
        GameState.setFlag('evt_done_office_rumor', true);
        UIRenderer.showScene({
          bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
          narrator: 'Kantinde fısıltılar. İsimler duyuluyor: Evans, sekreter, üst kat...',
          dialogues: [
            { char: 'colleague', text: '"Duymadın mı? Evans\'ın yeni sekreteri her geç saate kalıyormuş."' },
            { char: 'player', text: '(Miden bulanıyor.)' },
          ],
          actions: [
            { id: 'rumor_ask_name', label: '"Sekreterin adı ne?"', icon: '🤔' },
            { id: 'rumor_walk_away', label: 'Uzaklaş', icon: '↩' },
          ],
        });
      },
    },
    {
      id: 'day5_office_evans', once: true,
      condition: () => !GameState.getFlag('evt_done_day5_office')
        && GameState.getFlag('day5_teaser_done')
        && LocationEngine.current() === 'office_desk'
        && GameState.get('time.hour') >= 9
        && GameState.get('time.hour') < 17,
      onTrigger: () => {
        if (typeof Story !== 'undefined' && Story.SCENES?.day5_office_evans) {
          Story.play('day5_office_evans');
        }
      },
    },
    {
      id: 'day5_evening_home', once: true,
      condition: () => !GameState.getFlag('evt_done_day5_evening')
        && GameState.getFlag('evt_done_day5_office')
        && LocationEngine.current() === 'living'
        && GameState.get('time.hour') >= 19
        && GameState.get('time.hour') < 23,
      onTrigger: () => {
        if (typeof Story !== 'undefined' && Story.SCENES?.day5_evening_home) {
          Story.play('day5_evening_home');
        }
      },
    },
    {
      id: 'evening_mystery_text', once: true,
      condition: () => !GameState.getFlag('evt_done_evening_text')
        && GameState.getFlag('day3_hub_done')
        && !GameState.getFlag('evt_done_day5_evening')
        && LocationEngine.current() === 'living'
        && GameState.get('time.hour') >= 19
        && GameState.get('wife.location') !== 'living',
      onTrigger: () => {
        GameState.setFlag('evt_done_evening_text', true);
        UIRenderer.showScene({
          bg: 'living', bgImg: 'assets/bg/living.jpg', image: null,
          narrator: 'Telefonuna fotoğraf geliyor — bulanık, tanıdık bir otel lobisi. Altında tek satır: "Merak etme. ❤"',
          dialogues: [{ char: 'player', text: '(Numara gizli.)' }],
          actions: [
            { id: 'text_reply_angry', label: '"Kimsin?" diye yaz', icon: '😡' },
            { id: 'text_reply_silent', label: 'Okundu yapma, sakla', icon: '👁' },
            { id: 'text_delete', label: 'Mesajı sil', icon: '🗑' },
          ],
        });
      },
    },
    {
      id: 'sarah_late_home', once: true,
      condition: () => {
        const hour = GameState.get('time.hour');
        return !GameState.getFlag('evt_done_sarah_late_home')
          && LocationEngine.current() === 'living'
          && GameState.getFlag('day1Done')
          && hour >= 20
          && GameState.get('time.day') >= 2;
      },
      onTrigger: () => {
        GameState.setFlag('evt_done_sarah_late_home', true);
        UIRenderer.showScene({
          bg: 'living', bgImg: 'assets/bg/living.jpg',
          image: 'assets/chars/sarah_happy.jpg',
          narrator: 'Kapıyı duyuyorsun. Eşin saat 21\'de içeri giriyor — yanakları kızarmış, gülümsemesini bastırmaya çalışıyor.',
          dialogues: [
            { char: 'wife',   text: '"Geç kaldım, kusura bakma. İşten sonra ekip içkisi."' },
            { char: 'player', text: '"Hangi ekip?"' },
            { char: 'wife',   text: '"...Meridian ekibi. Müşteri işi."' },
          ],
          actions: [
            { id: 'late_push',   label: '"Barda kokmuyorsun."', icon: '😡' },
            { id: 'late_accept', label: '"Tamam. Yemek buzdolabında."', icon: '😐' },
          ]
        });
      }
    },
  ];

  const check = () => {
    for (const ev of EVENTS) {
      if (ev.condition()) {
        ev.onTrigger?.();
        return ev;
      }
    }
    return null;
  };

  /** Gece geç saat, uyumadan aynı akşam devam */
  const endEveningAtHome = (notifyTitle, notifyText) => {
    GameState.set('wife.location', 'bedroom');
    if (GameState.get('time.hour') < 22) {
      GameState.set('time.hour', 22);
      GameState.set('time.minute', 0);
      GameState.set('time.period', 'night');
    }
    UIRenderer.renderLocation(LocationEngine.current());
    UIRenderer.updateHUD();
    if (notifyTitle) UIRenderer.notify(notifyTitle, notifyText);
  };

  const handleAction = (actionId) => {
    switch (actionId) {
      case 'phone_ask_who':
        GameState.addStat('player','alpha',2);
        UIRenderer.showScene({
          bg:'bedroom', bgImg:'assets/bg/bedroom.jpg',
          image:'assets/chars/sarah_suspicious.jpg', narrator: null,
          dialogues:[
            { char:'player', text:'"Kime yazıyordun?"' },
            { char:'wife',   text:'"Sadece işten bir arkadaş. Tanımazsın onu."' },
            { char:'player', text:'"Telefonu görebilir miyim?"' },
            { char:'wife',   text:'"Bu özel."' },
          ],
          actions:[
            { id:'phone_demand',    label:'"Telefonu göster."',  icon:'😡' },
            { id:'phone_back_off',  label:'"Tamam. Boş ver."',   icon:'↩' },
          ]
        });
        return true;

      case 'phone_ignore':
        GameState.addStat('player','cuck',2);
        UIRenderer.showScene({
          bg:'bedroom', bgImg:'assets/bg/bedroom.jpg', image:null,
          narrator:'Hiçbir şey söylemiyorsun. Yatağa girip tavana bakıyorsun.',
          dialogues:[], actions:[{ id:'phone_ignore_sleep', label:'Uyumaya çalış.', icon:'💤' }]
        });
        return true;

      case 'phone_ignore_sleep':
        SleepSystem.sleepUntilMorning('bedroom', {
          notify: { title: 'Ertesi sabah', text: 'Huzursuz bir gece. Yatak odasında gözlerini açıyorsun.' }
        });
        return true;

      case 'phone_demand':
        GameState.addStat('player','alpha',3);
        GameState.addStat('wife','secrecy',8);
        UIRenderer.showScene({
          bg:'bedroom', bgImg:'assets/bg/bedroom.jpg',
          image:'assets/chars/sarah_suspicious.jpg', narrator:null,
          dialogues:[
            { char:'player', text:'"Telefonu göster."' },
            { char:'wife',   text:'"Biliyor musun? Hayır. Ben senin karın, malın değilim."' },
            { char:'wife',   text:'"Böyle davranacaksan kanepede yat."' },
          ],
          actions:[{ id:'phone_demand_couch', label:'Kanepeye geç ve uyu.', icon:'💤' }]
        });
        return true;

      case 'phone_demand_couch':
        GameState.setFlag('sleptOnCouch', true);
        LocationEngine.setPlayerLocation('living');
        SleepSystem.sleepUntilMorning('living', {
          notify: {
            title: 'Ertesi sabah',
            text: 'Salon kanepesinde uyanıyorsun. Boynun tutulmuş; üst kattan ses gelmiyor.'
          }
        });
        return true;

      case 'phone_back_off':
        GameState.addStat('player','cuck',3);
        UIRenderer.showScene({
          bg:'bedroom', bgImg:'assets/bg/bedroom.jpg', image:null,
          narrator:'Işığı kapatıyorsun. Sessizlik kelimelerden daha çok şey söylüyor.',
          dialogues:[], actions:[{ id:'phone_back_off_sleep', label:'Uyumaya çalış.', icon:'💤' }]
        });
        return true;

      case 'phone_back_off_sleep':
        SleepSystem.sleepUntilMorning('bedroom', {
          notify: { title: 'Ertesi sabah', text: 'Yatak odasında uyandın. Pek dinlenmiş sayılmazsın.' }
        });
        return true;

      case 'late_push':
        GameState.addStat('player','alpha',2);
        UIRenderer.showScene({
          bg:'living', bgImg:'assets/bg/living.jpg',
          image:'assets/chars/sarah_suspicious.jpg', narrator:null,
          dialogues:[
            { char:'player', text:'"Erkek parfümü kokuyor."' },
            { char:'wife',   text:'"Aman Tanrım — bar kalabalıktı—"' },
            { char:'player', text:'"Hangi bar?"' },
            { char:'wife',   text:'"Anchor. Beşinci Cadde\'de."' },
          ],
          actions:[{ id:'late_push_upstairs', label:'Üst kata çıkıyor.', icon:'▶' }]
        });
        return true;

      case 'late_push_upstairs':
        GameState.addStat('wife', 'secrecy', 4);
        GameState.setFlag('lateHomeConfronted', true);
        UIRenderer.showScene({
          bg:'living', bgImg:'assets/bg/living.jpg', image: null,
          narrator: 'Arkanı dönmeden üst kata çıkıyor. Yatak odası kapısı kapanıyor — son bir tıkırtı.',
          dialogues: [
            { char:'player', text:'"Anchor hafta içi dokuzda kapanıyor..."' },
            { char:'player', text:'"Düzgün bir şekilde bile inkâr etmedi."' },
          ],
          actions: [{ id:'late_push_night_end', label:'Salonda yalnız kalırsın.', icon:'🌙' }]
        });
        return true;

      case 'late_push_night_end':
        GameState.setFlag('sleptOnCouch', true);
        SleepSystem.sleepUntilMorning('living', {
          notify: {
            title: 'Ertesi sabah',
            text: 'Kanepede uyumuşsun. Boynun tutulmuş; üst kattan ses gelmiyor.'
          }
        });
        return true;

      case 'late_accept':
        GameState.addStat('player','cuck',3);
        UIRenderer.showScene({
          bg:'living', bgImg:'assets/bg/living.jpg', image:null,
          narrator:'Başını sallayıp televizyona dönüyorsun. Alnından öpüyor — dikkati dağınık.',
          dialogues:[], actions:[{ id:'late_accept_continue', label:'Akşam devam ediyor.', icon:'▶' }]
        });
        return true;

      case 'late_accept_continue':
        GameState.setFlag('lateHomeAccepted', true);
        UIRenderer.showScene({
          bg:'living', bgImg:'assets/bg/living.jpg', image: 'assets/chars/sarah_neutral.jpg',
          narrator: 'Kendine şarap dolduruyor, telefona bakıyor. Kime yazdığını sormuyorsun.',
          dialogues: [
            { char:'wife', text:'"Yatıyorum."' },
            { char:'player', text:'"İyi geceler."' },
          ],
          actions: [{ id:'late_accept_night_end', label:'Üst kata çıkıyor.', icon:'▶' }]
        });
        return true;

      case 'late_accept_night_end':
        endEveningAtHome('Gece', 'Üst katta duş sesi duyuyorsun. Koridorda parfüm kokusu sürüyor.');
        return true;

      case 'debt_focus_work':
        GameState.addStat('player', 'alpha', 2);
        GameState.addStat('player', 'intelligence', 1);
        UIRenderer.notify('Odak', 'Bugün ekstra çalışma isteği arttı. Ofiste +$100 aksiyonunu kullan.');
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'debt_ignore':
        GameState.addStat('player', 'cuck', 1);
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'rumor_ask_name':
        GameState.addStat('player', 'alpha', 2);
        UIRenderer.showScene({
          bg: 'office', bgImg: 'assets/bg/office.jpg', image: null,
          narrator: 'Mesut omzuna dokunuyor.',
          dialogues: [
            { char: 'colleague', text: `"${GameState.get('wife.name')}... Sanırım senin eşin değil mi?"` },
            { char: 'player', text: '"..."' },
          ],
          actions: [{ id: 'return_room', label: 'Masana dön', icon: '↩' }],
        });
        return true;

      case 'rumor_walk_away':
        GameState.addStat('player', 'cuck', 2);
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'text_reply_angry':
        GameState.addStat('player', 'alpha', 3);
        UIRenderer.notify('Cevap yok', 'Mesaj iletilmedi. Bir saat sonra silinmiş görünüyor.');
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'text_reply_silent':
        GameState.addStat('player', 'cuck', 4);
        GameState.addStat('wife', 'corruption', 2);
        UIRenderer.notify('Kaydedildi', 'Ekran görüntüsünü gizli klasöre taşıdın.');
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'text_delete':
        GameState.addStat('player', 'alpha', 1);
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'return_room':
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      default:
        return false;
    }
  };

  return { check, handleAction };
})();
