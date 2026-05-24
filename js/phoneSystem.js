// ── PHONE SYSTEM v2 ──────────────────────────────────────────────────────────
// Full smartphone simulation:
//   Messages    — Sarah & Evans chats, player can reply, time-gated
//   Notifications — push alerts when new messages arrive
//   SocialMedia — Sarah's Instagram-like feed, corruption-gated
//   Gallery     — Discovered photos, unlocked with corruption
//   Research    — Browser/search tool
//   Bank        — Balance, debt, transactions
// ─────────────────────────────────────────────────────────────────────────────

const PhoneSystem = (() => {

  // ── STATE ──────────────────────────────────────────────────────────────────
  let _pendingNotifs = [];   // Queued push notifications
  let _readThreads   = {};   // Which threads player has read
  let _currentApp    = null;

  // ── SARAH'S CONVERSATIONS — time+level gated ──────────────────────────────
  // Each entry: { day, hour, minLevel, from, text, photo?, playerReplies? }

  const SARAH_EVANS_CHAT = [
    { day:1, hour:9,  minLevel:0, from:'evans', text:'Günaydın. Çeyreklik dosya 9\'da masamda olsun.' },
    { day:1, hour:9,  minLevel:0, from:'sarah', text:'Hazır. Gelen kutuna gönderdim.' },
    { day:1, hour:9,  minLevel:0, from:'evans', text:'Her zamanki gibi verimlisin.' },

    { day:2, hour:13, minLevel:0, from:'evans', text:'Öğle yemeği? 5. Cadde\'deki İtalyan.' },
    { day:2, hour:13, minLevel:0, from:'sarah', text:'Aslında evden getirdim.' },
    { day:2, hour:13, minLevel:0, from:'evans', text:'Getir. Ofisimde yeriz.' },
    { day:2, hour:13, minLevel:0, from:'sarah', text:'...tamam.' },

    { day:3, hour:18, minLevel:1, from:'evans', text:'Bugün inanılmaz görünüyordun. O bluz...' },
    { day:3, hour:18, minLevel:1, from:'sarah', text:'Yeter artık 😊' },
    { day:3, hour:18, minLevel:1, from:'evans', text:'Ciddiyim. Biliyorsun.' },
    { day:3, hour:19, minLevel:1, from:'sarah', text:'Gitmem lazım. Akşam yemeği.' },
    { day:3, hour:19, minLevel:1, from:'evans', text:'Onunla mı?' },
    { day:3, hour:19, minLevel:1, from:'sarah', text:'...evet.' },
    { day:3, hour:19, minLevel:1, from:'evans', text:'Beni düşün.', playerAlert:'Sarah bu mesaja 8 dakika sonra cevap verdi.' },

    { day:4, hour:21, minLevel:1, from:'evans', text:'Seni düşünmekten kendimi alamıyorum.' },
    { day:4, hour:21, minLevel:1, from:'sarah', text:'Richard... yapamayız.' },
    { day:4, hour:21, minLevel:1, from:'evans', text:'Yapamayız mı, yoksa istemiyor musun?' },
    { day:4, hour:22, minLevel:1, from:'sarah', text:'Zaten yeterince zor. Daha da zorlaştırma.' },
    { day:4, hour:22, minLevel:1, from:'evans', text:'Yarın geç kal. Konuşmamız lazım.' },
    { day:4, hour:22, minLevel:1, from:'sarah', text:'Bakarım.' },

    { day:5, hour:11, minLevel:2, from:'evans', text:'Dün gece kaldığın için mutluyum.' },
    { day:5, hour:11, minLevel:2, from:'sarah', text:'Ben de.' },
    { day:5, hour:11, minLevel:2, from:'evans', text:'Harikaydın.', photo:'blurred_1' },
    { day:5, hour:11, minLevel:2, from:'sarah', text:'Onu sil 😳' },
    { day:5, hour:11, minLevel:2, from:'evans', text:'Asla.' },

    { day:6, hour:19, minLevel:2, from:'evans', text:'Evde mi?' },
    { day:6, hour:19, minLevel:2, from:'sarah', text:'Evet. TV izliyor.' },
    { day:6, hour:19, minLevel:2, from:'evans', text:'Seni düşünüyorum.' },
    { day:6, hour:19, minLevel:2, from:'sarah', text:'Dur. Zaten yeterince suçluyum.' },
    { day:6, hour:19, minLevel:2, from:'evans', text:'Suçluluk hâlâ direndiğin anlamına gelir. Bırak gitsin.' },
    { day:6, hour:20, minLevel:2, from:'sarah', text:'İyi geceler Richard.' },
    { day:6, hour:20, minLevel:2, from:'evans', text:'İyi geceler. Yarın görüşürüz. Geç kalma 😈' },

    { day:8, hour:12, minLevel:3, from:'sarah', text:'Dün geceyi düşünüp duruyorum.' },
    { day:8, hour:12, minLevel:3, from:'evans', text:'Ve?' },
    { day:8, hour:12, minLevel:3, from:'sarah', text:'Ve daha fazlasını istiyorum.' },
    { day:8, hour:12, minLevel:3, from:'evans', text:'O zaman ofisime gel. Şimdi.', playerAlert:'Sarah masasını 90 dakika boş bıraktı.' },

    { day:9, hour:21, minLevel:3, from:'evans', text:'Nasıl bilmiyor?' },
    { day:9, hour:21, minLevel:3, from:'sarah', text:'Bana güveniyor. Hep güvendi.' },
    { day:9, hour:21, minLevel:3, from:'evans', text:'Güzel.' },
    { day:9, hour:21, minLevel:3, from:'sarah', text:'Öyle söyleme.' },
    { day:9, hour:21, minLevel:3, from:'evans', text:'Ne istersem onu söylerim. Artık benimsin.' },
    { day:9, hour:22, minLevel:3, from:'sarah', text:'...evet.' },

    { day:12, hour:8, minLevel:4, from:'evans', text:'Bugün takım elbise giyme. Casual Friday.' },
    { day:12, hour:9, minLevel:4, from:'sarah', text:'Salı.' },
    { day:12, hour:9, minLevel:4, from:'evans', text:'Benim ofisimde gün ne dersem odur.', photo:'blurred_2' },
    { day:12, hour:9, minLevel:4, from:'sarah', text:'😏' },

    { day:13, hour:7, minLevel:5, from:'evans', text:'Seni düşünüyordum.' },
    { day:13, hour:7, minLevel:5, from:'sarah', text:'Ne zamandan beri?' },
    { day:13, hour:7, minLevel:5, from:'evans', text:'Dün gece buradan çıktığından beri.' },
    { day:13, hour:8, minLevel:5, from:'sarah', text:'Asansördeyim.' },
    { day:13, hour:8, minLevel:5, from:'evans', text:'Biliyorum. Kamera kaydını izliyorum.' },
    { day:13, hour:8, minLevel:5, from:'sarah', text:'Richard.' },
    { day:13, hour:8, minLevel:5, from:'evans', text:'Direkt yukarı gel. Masanda durma.', playerAlert:'Sarah katını atlayıp 11. kata gitti.' },

    { day:15, hour:22, minLevel:5, from:'sarah', text:'Bu gece bana bir şey sordu.' },
    { day:15, hour:22, minLevel:5, from:'evans', text:'Ne dedi?' },
    { day:15, hour:22, minLevel:5, from:'sarah', text:'Yalan söylemedim. Tam olarak değil.' },
    { day:15, hour:22, minLevel:5, from:'evans', text:'Bundan iyisin.' },
    { day:15, hour:22, minLevel:5, from:'sarah', text:'Bu iyi bir şey mi?' },
    { day:15, hour:23, minLevel:5, from:'evans', text:'Bizim için mi? Evet.', playerAlert:'Mesaj 23:04\'te gönderildi. Evdeydi.' },
  ];

  // ── SARAH → PLAYER messages (she texts him too) ──────────────────────────

  const CLAIRE_CHAT = [
    { day:10, hour:14, from:'other', text:'Bay [name] — biri sonunda yazdı. Yüz yüze görüşebilir misiniz? Telefonda değil.' },
    { day:11, hour:9,  from:'player_sent', text:'Evet. Ne zaman, nerede?' },
    { day:11, hour:11, from:'other', text:'Perşembe. 5. Cadde Meridian Kafe. 13:00. Yalnız gelin.' },
    { day:13, hour:19, from:'other', text:'Umarım görüşme faydalı oldu.' },
    { day:13, hour:19, from:'player_sent', text:'Düşündüğünden fazla.' },
    { day:13, hour:19, from:'other', text:'Ona dikkat edin. Erkekleri kazandığını hissettirmekte çok iyidir.' },
  ];

  const SARAH_PLAYER_CHAT = [
    { day:1,  hour:19, from:'sarah', text:'20 dakikaya evdeyim. Bir şey ister misin?' },
    { day:1,  hour:19, playerReplies:[
        { label:'Hayır, teşekkürler.', text:'Hayır, teşekkürler.', reward:{} },
        { label:'"Nereden geliyorsun?"', text:'Nereden geliyorsun?', reward:{alpha:1} },
      ]
    },
    { day:2,  hour:20, from:'sarah', text:'Geç kalacağım. Bekleme ❤' },
    { day:2,  hour:20, playerReplies:[
        { label:'Tamam', text:'Tamam.', reward:{cuck:2} },
        { label:'"Ne kadar geç?"', text:'Ne kadar geç? Saat sekiz oldu.', reward:{alpha:2} },
      ]
    },
    { day:3,  hour:12, from:'sarah', text:'Öğle toplantısı. 14:00\'te dönerim. Kuru temizlemeyi alır mısın?' },
    { day:3,  hour:12, playerReplies:[
        { label:'"Olur."', text:'Olur.', reward:{} },
        { label:'"Kiminle toplantı?"', text:'Kiminle toplantı?', reward:{alpha:1} },
      ]
    },
    { day:4,  hour:21, from:'sarah', text:'Kendra ile bir şeyler içeceğim. Geç olabilirim.' },
    { day:4,  hour:21, playerReplies:[
        { label:'"Dikkatli ol."', text:'Dikkatli ol.', reward:{cuck:3} },
        { label:'"Kendra kim?"', text:'Kendra kim? Hiç bahsetmedin.', reward:{alpha:3} },
      ]
    },
    { day:7,  hour:23, from:'sarah', text:'Bekleme. 😘' },
    { day:7,  hour:23, playerReplies:[
        { label:'...', text:'...', reward:{cuck:4} },
        { label:'"Beni ara."', text:'Beni hemen ara.', reward:{alpha:4} },
      ]
    },
  ];

  // ── MIKE (Mesut) mesajları ────────────────────────────────────────────────
  const MIKE_CHAT = [
    { day:2, hour:14, from:'mike', text:'Selam, iyi misin? Bugün bir tuhaf görünüyordun.' },
    { day:2, hour:14, playerReplies:[
        { label:'"İyiyim."', text:'İyiyim. Sadece yorgunum.', reward:{} },
        { label:'"Pek değil."', text:'Pek değil. Elif\'le bir şeyler oluyor.', reward:{intelligence:1} },
      ]
    },
    { day:5, hour:15, from:'mike', text:'Eşini Evans\'la 5. Cadde\'deki İtalyan\'da gördüm. Biliyordun sanırım.' },
    { day:5, hour:15, playerReplies:[
        { label:'"İş yemeği."', text:'Evet, iş yemeği.', reward:{cuck:2} },
        { label:'"Ne zaman?"', text:'Ne zaman? Nasıl görünüyorlardı?', reward:{alpha:2, intelligence:1} },
      ]
    },
    { day:8, hour:16, from:'mike', text:'Evans Elif\'i kıdemli sekreter yaptı. Maaş artışı varmış. HR konuşuyor.' },
    { day:8, hour:16, playerReplies:[
        { label:'"Onun için iyi."', text:'Onun için iyi sanırım.', reward:{cuck:3} },
        { label:'"Ne zamandır?"', text:'Mesut, dürüst ol. Ne zamandır sürüyor?', reward:{alpha:3} },
      ]
    },
    { day:10, hour:12, from:'mike', text:'Bunu söylemek istemezdim ama... hak ediyorsun. Evans\'ın ofisi, bu sabah 8\'den önce. Jaluziler inikti.' },
    { day:10, hour:12, from:'mike', text:'Üzgünüm dostum.' },
    { day:10, hour:12, playerReplies:[
        { label:'"Biliyorum."', text:'Biliyorum. Bir süredir biliyorum.', reward:{alpha:2} },
        { label:'"Teşekkürler."', text:'Söylediğin için teşekkürler.', reward:{intelligence:2} },
      ]
    },
    { day:12, hour:16, from:'mike', text:'Evans seni Cuma içkiye çağırmış. Telefonda duydum.' },
    { day:12, hour:16, from:'mike', text:'Dikkatli ol. Hiçbir şeyi sebepsiz yapmaz.' },
    { day:12, hour:16, playerReplies:[
        { label:'"Ne yaptığımı biliyorum."', text:'Ne yaptığımı biliyorum.', reward:{alpha:2} },
        { label:'"Sen ne yapardın?"', text:'Benim yerimde sen ne yapardın?', reward:{intelligence:1} },
      ]
    },
    { day:14, hour:18, from:'mike', text:'Bugün yeni bir kolyeyle geldi.' },
    { day:14, hour:18, from:'mike', text:'Yarı ofis fark etti. Kimse bir şey demedi.' },
    { day:14, hour:18, playerReplies:[
        { label:'"Hallediyorum."', text:'Hallediyorum.', reward:{alpha:1} },
        { label:'"..."', text:'...', reward:{cuck:2} },
      ]
    },
  ];

  // ── SOCIAL MEDIA APP — "Prestige" (Instagram-like) ────────────────────────
  const SARAH_POSTS = [
    { day:1, minLevel:0, photo:null, emoji:'😊', caption:'Güzel bir Pazartesi! Önce kahve, sonra gerisi. ☕', likes:24, time:'08:32' },
    { day:2, minLevel:0, photo:null, emoji:'💼', caption:'Geç öğle yemeği. Meridian\'ın manzarası efsane. #İşHayatı', likes:31, time:'13:45' },
    { day:4, minLevel:1, photo:null, emoji:'🥂', caption:'Ekip yemeği harikaydı. Bu şirkete minnettarım 💕', likes:47, time:'21:15', tagged:'@MeridianCapital' },
    { day:5, minLevel:1, photo:'sarah_happy', caption:'Güzel şeyler oluyor 😌✨', likes:62, time:'18:02' },
    { day:7, minLevel:2, photo:null, emoji:'🌸', caption:'Birinin seni gördüğünü hissettirdiği anlar.', likes:89, time:'22:40', comment:'Yorum: "Kim bu?? 😍"' },
    { day:9, minLevel:2, photo:'sarah_suspicious', caption:'Sebepsiz yere süslendim 💋', likes:114, time:'19:30' },
    { day:11, minLevel:3, photo:null, emoji:'🔥', caption:'Bazı haftalar seni değiştirir. Bu da öyleydi.', likes:143, time:'23:12' },
  ];

  /** Velvet — OnlyFans benzeri abonelik içerikleri (placeholder görseller) */
  const VELVET_POSTS = [
    { day:6, minLevel:2, tier:'free', photo:null, emoji:'🌙', title:'Gece modu', caption:'Uyumadan önce küçük bir sürpriz... yakında 💋', price:0 },
    { day:8, minLevel:2, tier:'paid', photo:'sarah_happy', title:'Ofis sonrası', caption:'Kapı kilitli. Sadece aboneler.', price:9, lockedText:'Yozlaşma 22+ ve abonelik gerekli' },
    { day:10, minLevel:3, tier:'paid', photo:'sarah_suspicious', title:'Evans\'ın favorisi', caption:'«Bunu kimseye gösterme» dedi. Ben gösteriyorum.', price:15 },
    { day:12, minLevel:4, tier:'vip', photo:'sarah_happy', title:'VIP — canlı kayıt', caption:'Ofis masası. 14 dakika. [Video yakında]', price:29, lockedText:'Yozlaşma 52+ gerekli' },
  ];

  // ── GALLERY — unlockable photos player has "found" ────────────────────────
  const GALLERY_ITEMS = [
    { id:'hotel_keycard', label:'Meridian otel kartı', type:'item',  unlocked:()=>GameState.getFlag('foundKeycard'),    img:null, desc:'Oda 1147. Tarih: 3 hafta önce.' },
    { id:'pi_photo_1',    label:'Özel dedektif — Çarşamba',type:'photo', unlocked:()=>GameState.getFlag('hasPIReport'),     img:'sarah_neutral',    desc:'11:43. Meridian otel lobisi. Birlikte.' },
    { id:'pi_photo_2',    label:'Özel dedektif — Perşembe', type:'photo', unlocked:()=>GameState.getFlag('hasPIReport'),     img:'sarah_suspicious', desc:'19:18. Onun apartman binası.' },
    { id:'phone_screen_1',label:'Ekran görüntüsü — Evans sohbeti',type:'photo',unlocked:()=>GameState.getCounter('officeEncounters')>=3, img:'sarah_happy', desc:'Telefonundan kaydedildi.' },
  ];

  // ── BUILD MODAL ───────────────────────────────────────────────────────────
  const buildModal = () => {
    if (document.getElementById('phone-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'phone-modal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:300;align-items:center;justify-content:center;';
    modal.innerHTML = `
      <div id="phone-device">
        <div id="phone-status-bar">
          <span>📶 LTE</span>
          <span id="phone-time-display">08:00</span>
          <span>🔋 84%</span>
        </div>
        <div id="phone-top-bar">
          <span id="phone-screen-title">Mesajlar</span>
          <button id="phone-close-btn">✕</button>
        </div>
        <div id="phone-body"></div>
        <div id="phone-nav">
          <button class="pnav-btn active" data-app="messages"><span class="pnav-ico">💬</span><span class="pnav-lbl">Mesaj</span></button>
          <button class="pnav-btn" data-app="social"><span class="pnav-ico">📸</span><span class="pnav-lbl">Prestige</span></button>
          <button class="pnav-btn" data-app="velvet"><span class="pnav-ico">🔞</span><span class="pnav-lbl">Velvet</span></button>
          <button class="pnav-btn" data-app="gallery"><span class="pnav-ico">🗂</span><span class="pnav-lbl">Kanıt</span></button>
          <button class="pnav-btn" data-app="research"><span class="pnav-ico">🔍</span><span class="pnav-lbl">Ara</span></button>
          <button class="pnav-btn" data-app="bank"><span class="pnav-ico">💰</span><span class="pnav-lbl">Banka</span></button>
        </div>
      </div>
    `;
    modal.addEventListener('click', e => { if(e.target===modal) hide(); });
    document.getElementById('phone-close-btn', modal)?.addEventListener('click', hide);
    document.body.appendChild(modal);
    document.getElementById('phone-close-btn')?.addEventListener('click', hide);
    modal.querySelectorAll('.pnav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchApp(btn.dataset.app));
    });
  };

  // ── SHOW / HIDE ────────────────────────────────────────────────────────────
  const show = (app='messages') => {
    let modal = document.getElementById('phone-modal');
    if (!modal) { buildModal(); modal = document.getElementById('phone-modal'); }
    const t = document.getElementById('phone-time-display');
    if (t) t.textContent = TimeSystem.formatTime();
    modal.style.display = 'flex';
    switchApp(app);
    checkNotifications();
    // Delegate clicks in phone body
    const body = document.getElementById('phone-body');
    if (body && !body._delegated) {
      body._delegated = true;
      body.addEventListener('click', e => {
        const btn = e.target.closest('button, [data-action], [data-key]');
        if (!btn) return;
        const action = btn.dataset.action;
        const key = btn.dataset.key;
        if (action === 'back-to-messages') switchApp('messages');
        else if (action === 'back-to-gallery') switchApp('gallery');
        else if (key) sendReply(key, parseInt(btn.dataset.day), parseInt(btn.dataset.idx), btn);
        else if (btn.id === 'pay-debt-btn') payDebt();
      });
    }
  };

  const hide = () => {
    const m = document.getElementById('phone-modal');
    if (m) m.style.display = 'none';
  };

  const switchApp = (app) => {
    _currentApp = app;
    document.querySelectorAll('.pnav-btn').forEach(b => b.classList.toggle('active', b.dataset.app===app));
    const title = { messages:'Mesajlar', social:'Prestige', velvet:'Velvet', gallery:'Kanıt', research:'Araştır', bank:'Banka' };
    const titleEl = document.getElementById('phone-screen-title');
    if (titleEl) titleEl.textContent = title[app] || app;
    const body = document.getElementById('phone-body');
    if (!body) return;
    switch(app) {
      case 'messages': renderMessages(body); break;
      case 'social':   renderSocial(body);   break;
      case 'velvet':   renderVelvet(body);   break;
      case 'gallery':  renderGallery(body);  break;
      case 'research': renderResearch(body); break;
      case 'bank':     renderBank(body);     break;
    }
  };

  // ── HELPER: Get available messages ────────────────────────────────────────
  const getAvailableMessages = (thread) => {
    const day   = GameState.get('time.day');
    const hour  = GameState.get('time.hour');
    const level = GameState.getCorruptionLevel();
    return thread.filter(m =>
      m.day < day || (m.day === day && (m.hour||0) <= hour)
    ).filter(m => (m.minLevel||0) <= level);
  };

  // ── MESSAGES APP ──────────────────────────────────────────────────────────
  const renderMessages = (body) => {
    const found  = GameState.getFlag('foundPhoneMessages');
    const level  = GameState.getCorruptionLevel();
    const day    = GameState.get('time.day');
    const wName  = GameState.get('wife.name');

    const threads = [
      { key:'sarah_player', contact:`${wName} (Eş)`, avatar:'sarah_avatar',
        unread:!_readThreads.sarah_player,
        preview: (() => {
          const msgs = getAvailableMessages(SARAH_PLAYER_CHAT).filter(m=>m.from);
          return msgs.length ? msgs[msgs.length-1].text.substring(0,35)+'...' : 'Henüz mesaj yok';
        })(), locked: false },
      { key:'evans', contact:'Richard Evans', avatar:'boss_avatar',
        unread:!_readThreads.evans && found,
        preview: found
          ? (() => {
              const msgs = getAvailableMessages(SARAH_EVANS_CHAT);
              return msgs.length ? `"${msgs[msgs.length-1].text.substring(0,32)}..."` : 'Mesaj yok';
            })()
          : '🔒 Kilitli — telefonu bul',
        locked: !found },
      { key:'claire', contact:'Claire Novak', avatar:'colleague_avatar',
        unread: GameState.getFlag('clairePlotUnlocked') && !_readThreads.claire,
        preview: GameState.getFlag('clairePlotUnlocked')
          ? '"Yüz yüze görüşebilir misiniz?"'
          : '🔒 Sadece alfa rotası',
        locked: !GameState.getFlag('clairePlotUnlocked') },
    { key:'mike', contact:'Mike (İş)', avatar:'colleague_avatar',
        unread:!_readThreads.mike,
        preview: (() => {
          const msgs = getAvailableMessages(MIKE_CHAT).filter(m=>m.from);
          return msgs.length ? msgs[msgs.length-1].text.substring(0,35)+'...' : 'Henüz mesaj yok';
        })(), locked: false },
    ];

    body.innerHTML = '';
    threads.forEach(t => {
      const div = document.createElement('div');
      div.className = 'msg-thread-item' + (t.locked?' locked':'') + (t.unread?' unread':'');
      div.innerHTML = `
        <div class="msg-av">
          <img src="assets/chars/${t.avatar}.jpg" onerror="this.parentElement.textContent='👤'" alt="">
          ${t.unread ? '<div class="msg-unread-dot"></div>' : ''}
        </div>
        <div class="msg-info">
          <div class="msg-name">${t.contact}</div>
          <div class="msg-preview ${t.locked?'locked-preview':''}">${t.preview}</div>
        </div>
      `;
      if (!t.locked) {
        div.addEventListener('click', () => { _readThreads[t.key]=true; openThread(body, t.key); });
      }
      body.appendChild(div);
    });
  };

  const openThread = (body, key) => {
    const wName  = GameState.get('wife.name');
    let thread, contactName, contactAvatar;

    if (key==='evans' && !GameState.getFlag('phone_hacked_evans')) {
      GameState.setFlag('phone_hacked_evans', true);
      GameState.addStat('wife', 'corruption', 5);
      GameState.addStat('player', 'cuck', 3);
      if (typeof UIRenderer !== 'undefined') {
        UIRenderer.notify('Telefon', 'Evans ↔ eş sohbetini okudun. Yozlaşma arttı.');
      }
    }

    if (key==='sarah_player') {
      thread      = getAvailableMessages(SARAH_PLAYER_CHAT);
      contactName = wName; contactAvatar = 'sarah_avatar';
    } else if (key==='evans') {
      thread      = getAvailableMessages(SARAH_EVANS_CHAT);
      contactName = `${wName} ↔ Richard Evans`; contactAvatar = 'boss_avatar';
    } else if (key==='mike') {
      thread      = getAvailableMessages(MIKE_CHAT);
      contactName = 'Mike'; contactAvatar = 'colleague_avatar';
    }

    body.innerHTML = `
      <div class="thread-header">
        <button class="thread-back" data-action="back-to-messages">◀</button>
        <img class="thread-av-img" src="assets/chars/${contactAvatar}.jpg" onerror="this.style.display='none'" alt="">
        <span class="thread-name">${contactName}</span>
        <span class="thread-status">${key==='evans'?'📵 Kopyalandı':'Çevrimiçi'}</span>
      </div>
      <div class="thread-msgs" id="thread-msgs-inner"></div>
      ${key!=='evans' ? '<div class="thread-reply-area" id="thread-reply-area"></div>' : ''}
    `;

    const inner = document.getElementById('thread-msgs-inner');
    thread.forEach(m => {
      if (m.playerReplies) {
        // Show player reply choices or already-sent reply
        const sent = GameState.getFlag(`replied_${key}_day${m.day}`);
        if (!sent) {
          const replyDiv = document.createElement('div');
          replyDiv.className = 'reply-choices';
          replyDiv.innerHTML = `<div class="reply-prompt">Cevabını seç:</div>` +
            m.playerReplies.map((r,i) => `
              <button class="reply-choice-btn" data-key="${key}" data-day="${m.day}" data-idx="${i}">
                ${r.label}
              </button>
            `).join('');
          inner.appendChild(replyDiv);
        }
        return;
      }
      if (!m.from) return;

      const isPlayer = (m.from==='player'||m.from==='player_sent');
      const div = document.createElement('div');
      div.className = 'chat-msg ' + (isPlayer?'msg-right':'msg-left');

      let content = `<div class="chat-bubble-inner ${isPlayer?'bubble-player':'bubble-other'}">${m.text}</div>`;
      if (m.photo) {
        const level = GameState.getCorruptionLevel();
        const isBlurred = m.photo.startsWith('blurred') && level < 4;
        if (isBlurred) {
          content += `<div class="photo-bubble locked-photo">🔒 Görsel kilitli<br><small>Yozlaşma seviye 4</small></div>`;
        } else {
          const imgName = m.photo.replace('blurred_','sarah_');
          content += `<div class="photo-bubble"><img src="assets/chars/${imgName}.jpg" style="max-width:140px;border-radius:8px" alt=""></div>`;
        }
      }
      if (m.playerAlert) {
        content += `<div class="chat-alert">⚠ ${m.playerAlert}</div>`;
      }
      div.innerHTML = content + `<div class="chat-time">${m.time||''}</div>`;
      inner.appendChild(div);
    });

    setTimeout(() => { if(inner) inner.scrollTop = inner.scrollHeight; }, 60);
  };

  const sendReply = (key, day, replyIdx, btn) => {
    const threads = { sarah_player:SARAH_PLAYER_CHAT, mike:MIKE_CHAT };
    const thread  = threads[key];
    const msg     = thread.find(m => m.day===day && m.playerReplies);
    if (!msg) return;
    const reply = msg.playerReplies[replyIdx];
    if (!reply) return;

    GameState.setFlag(`replied_${key}_day${day}`, true);
    if (reply.reward) PhoneSystem._applyReward(reply.reward);

    // Show sent bubble
    const container = btn.parentElement;
    container.innerHTML = `<div class="chat-msg msg-right"><div class="chat-bubble-inner bubble-player">${reply.text}</div><div class="chat-time">sent</div></div>`;
    UIRenderer.notify('Gönderildi', reply.label);
  };

  // ── SOCIAL MEDIA — "Prestige" ─────────────────────────────────────────────
  const renderSocial = (body) => {
    const day   = GameState.get('time.day');
    const level = GameState.getCorruptionLevel();
    const wName = GameState.get('wife.name');
    const posts = SARAH_POSTS.filter(p => p.day <= day && p.minLevel <= level);

    body.innerHTML = `
      <div class="social-header">
        <span class="social-logo">✦ Prestige</span>
        <span class="social-handle">@${wName.toLowerCase().replace(' ','')}</span>
      </div>
    `;

    if (posts.length === 0) {
      body.innerHTML += `<div class="phone-empty">Henüz paylaşım yok.</div>`;
      return;
    }

    [...posts].reverse().forEach(p => {
      const imgSrc = p.photo ? `assets/chars/${p.photo}.jpg` : null;
      const div = document.createElement('div');
      div.className = 'social-post';
      div.innerHTML = `
        <div class="post-header">
          <img src="assets/chars/sarah_avatar.jpg" class="post-avatar" alt="">
          <div>
            <div class="post-name">${wName}</div>
            <div class="post-time">Day ${p.day}, ${p.time}</div>
          </div>
        </div>
        ${imgSrc ? `<img src="${imgSrc}" class="post-image" alt="">` : `<div class="post-emoji-card">${p.emoji||'📷'}</div>`}
        <div class="post-caption">${p.caption}</div>
        ${p.tagged ? `<div class="post-tagged">Tagged: ${p.tagged}</div>` : ''}
        <div class="post-actions">
          <span>❤ ${p.likes}</span>
          <span>💬 ${Math.floor(p.likes/4)} comments</span>
        </div>
        ${p.comment ? `<div class="post-comment">${p.comment}</div>` : ''}
      `;
      body.appendChild(div);
    });
  };

  const renderVelvet = (body) => {
    const day   = GameState.get('time.day');
    const level = GameState.getCorruptionLevel();
    const corr  = GameState.get('wife.stats.corruption') || 0;
    const wName = GameState.get('wife.name');
    const posts = VELVET_POSTS.filter(p => p.day <= day && p.minLevel <= level);

    body.innerHTML = `
      <div class="velvet-header">
        <span class="velvet-logo">Velvet</span>
        <span class="velvet-tag">@${wName.toLowerCase().replace(/\s/g,'')}_vip</span>
      </div>
      <div class="velvet-sub">Abonelik içerikleri — Evans\'ın önerdiği platform</div>
    `;

    if (!GameState.getFlag('foundPhoneMessages')) {
      body.innerHTML += `<div class="phone-empty">🔒<br><br>Önce eşinin telefon mesajlarını bul.</div>`;
      return;
    }

    if (posts.length === 0) {
      body.innerHTML += `<div class="phone-empty">Henüz içerik yok. Gün ilerledikçe paylaşımlar açılır.</div>`;
      return;
    }

    posts.reverse().forEach(p => {
      const locked = (p.tier === 'vip' && corr < 52) || (p.tier === 'paid' && corr < 22);
      const div = document.createElement('div');
      div.className = 'velvet-post' + (locked ? ' locked' : '');
      const imgBlock = p.photo && !locked
        ? `<img src="assets/chars/${p.photo}.jpg" class="velvet-img" alt="">`
        : `<div class="velvet-emoji">${p.emoji || '🔒'}</div>`;
      div.innerHTML = `
        <div class="velvet-post-title">${p.title} ${p.price ? `· $${p.price}` : '· Ücretsiz'}</div>
        ${imgBlock}
        <div class="velvet-caption">${locked ? (p.lockedText || 'Kilitli') : p.caption}</div>
        ${!locked ? `<button class="phone-sm-btn velvet-view-btn">Görüntüle</button>` : ''}
      `;
      if (!locked) {
        div.querySelector('.velvet-view-btn')?.addEventListener('click', () => {
          GameState.addCounter('velvet_views', 1);
          StatSystem?.add('wife', 'corruption', 2, { notify: false });
          StatSystem?.add('player', 'cuck', 1, { notify: false });
          UIRenderer.notify('Velvet', p.title);
        });
      }
      body.appendChild(div);
    });
  };

  // ── GALLERY ───────────────────────────────────────────────────────────────
  const renderGallery = (body) => {
    const items = GALLERY_ITEMS.filter(i => i.unlocked());
    body.innerHTML = '';

    if (items.length === 0) {
      body.innerHTML = `<div class="phone-empty">📂<br><br>No evidence collected yet.<br><small>Investigate to find clues.</small></div>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'gallery-grid';
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'gallery-item';
      if (item.img) {
        div.innerHTML = `<img src="assets/chars/${item.img}.jpg" alt="" style="width:100%;height:100%;object-fit:cover;">`;
      } else {
        div.innerHTML = `<div style="font-size:28px;display:flex;align-items:center;justify-content:center;height:100%">🗝</div>`;
      }
      div.addEventListener('click', () => {
        body.innerHTML = `
          <div class="conv-header">
            <button class="conv-back" data-action="back-to-gallery">◀ Kanıt</button>
            <span>${item.label}</span>
          </div>
          ${item.img ? `<img src="assets/chars/${item.img}.jpg" style="width:100%;max-height:260px;object-fit:contain;background:#000;">` : '<div style="height:120px;display:flex;align-items:center;justify-content:center;font-size:48px">🗝</div>'}
          <div style="padding:14px;font-size:12px;color:#c4aab8;line-height:1.7">${item.desc}</div>
          ${item.type==='photo' ? `<div style="padding:0 14px;font-size:10px;color:#665060">Kanıt dosyasına eklendi. Yüzleşmede kullanılabilir.</div>` : ''}
        `;
      });
      grid.appendChild(div);
    });
    body.appendChild(grid);
  };

  // ── RESEARCH ──────────────────────────────────────────────────────────────
  const renderResearch = (body) => {
    const items = [
      { label:'Richard Evans — LinkedIn profili',   done:GameState.getFlag('researchedEvans'),
        action:()=>{ GameState.setFlag('researchedEvans',true); GameState.addStat('player','intelligence',2); } },
      { label:'Meridian Capital — çalışan listesi',   done:GameState.getFlag('researchedMeridian'),
        action:()=>{ GameState.setFlag('researchedMeridian',true); GameState.addStat('player','intelligence',1); } },
      { label:'Özel dedektif — yerel firmalar', done:GameState.getFlag('researchedPI'),
        action:()=>{ GameState.setFlag('researchedPI',true); GameState.addStat('player','alpha',1); } },
      { label:'Boşanma avukatı danışmanlığı',        done:GameState.getFlag('researchedLawyer'),
        action:()=>{ GameState.setFlag('researchedLawyer',true); GameState.addStat('player','alpha',3); } },
      { label:'Kilitli telefona erişim',         done:GameState.getFlag('researchedPhoneHack'),
        action:()=>{ GameState.setFlag('researchedPhoneHack',true); UIRenderer.notify('İpucu','Telefonu açık bırakmasını bekle.'); } },
      { label:'Gizli kamera yasaları — eyaletin',    done:GameState.getFlag('researchedCamLaw'),
        action:()=>{ GameState.setFlag('researchedCamLaw',true); GameState.addStat('player','intelligence',1); } },
    ];

    body.innerHTML = `<div style="padding:14px">
      <div class="search-bar">🔍 <input placeholder="Ara..." style="background:none;border:none;color:#ddd;outline:none;flex:1;font-size:13px" readonly></div>
    </div>`;

    items.forEach((item,i) => {
      const div = document.createElement('div');
      div.className = 'research-item' + (item.done?' done':'');
      div.innerHTML = `<span>${item.done?'✓ ':''} ${item.label}</span>
        ${!item.done ? `<button class="phone-sm-btn" id="rsb${i}">Ara</button>` : '<span style="color:#4a7a4a;font-size:11px">Bulundu</span>'}`;
      body.querySelector('div').appendChild(div);
      if (!item.done) {
        div.querySelector(`#rsb${i}`)?.addEventListener('click', ()=>{
          item.action();
          UIRenderer.notify('Araştırma',`"${item.label}" — kaydedildi.`);
          renderResearch(body);
        });
      }
    });
  };

  // ── BANK ──────────────────────────────────────────────────────────────────
  const renderBank = (body) => {
    const s = GameState.getFullState();
    body.innerHTML = `
      <div class="bank-card">
        <div class="bank-card-label">VADESİZ HESAP</div>
        <div class="bank-balance">$${s.money.toLocaleString()}</div>
        <div class="bank-debt-line">Kredi bakiyesi: <span style="color:#c8426a">$${s.debt.toLocaleString()}</span></div>
      </div>
      <div style="padding:0 14px">
        <div class="bank-section-title">SON İŞLEMLER</div>
        <div class="bank-tx"><span>Maaş yatırımı</span><span style="color:#6ecf8a">+$200</span></div>
        <div class="bank-tx"><span>Meridian kredi taksiti</span><span style="color:#c8426a">-$50</span></div>
        <div class="bank-tx"><span>Market</span><span style="color:#c8426a">-$40</span></div>
        <div class="bank-tx"><span>Kahve (x3)</span><span style="color:#c8426a">-$12</span></div>
        <div class="bank-section-title" style="margin-top:14px">İŞLEMLER</div>
        <button class="phone-action-btn" id="pay-debt-btn">Kredi öde — en az $500</button>
        <div style="margin-top:8px;font-size:10px;color:#665060;text-align:center">
          Borç ödemek yeni konumlar ve seçenekler açar.
        </div>
      </div>
    `;
  };

  const payDebt = () => {
    const s = GameState.getFullState();
    if (s.money < 500) { UIRenderer.notify('Yetersiz para','En az $500 gerekiyor.'); return; }
    GameState.addMoney(-500);
    GameState.set('debt', Math.max(0, s.debt - 500));
    UIRenderer.updateHUD();
    UIRenderer.notify('Payment sent','$500 paid toward loan.');
    switchApp('bank');
  };

  // ── PUSH NOTIFICATIONS ────────────────────────────────────────────────────
  const checkNotifications = () => {
    const day   = GameState.get('time.day');
    const hour  = GameState.get('time.hour');
    const level = GameState.getCorruptionLevel();
    const wName = GameState.get('wife.name');

    // Check for new Sarah→Player messages
    const sp = SARAH_PLAYER_CHAT.filter(m =>
      m.from && m.day===day && m.hour===hour && !GameState.getFlag(`notif_sp_${m.day}_${m.hour}`)
    );
    sp.forEach(m => {
      GameState.setFlag(`notif_sp_${m.day}_${m.hour}`, true);
      pushNotification(`${wName}`, m.text.substring(0,40)+'...');
    });

    // Check for new Mike messages
    const mk = MIKE_CHAT.filter(m =>
      m.from && m.day===day && m.hour===hour && !GameState.getFlag(`notif_mk_${m.day}_${m.hour}`)
    );
    mk.forEach(m => {
      GameState.setFlag(`notif_mk_${m.day}_${m.hour}`, true);
      pushNotification('Mike', m.text.substring(0,40)+'...');
    });
  };

  const pushNotification = (sender, preview) => {
    const notif = document.createElement('div');
    notif.className = 'phone-push-notif';
    notif.innerHTML = `
      <div class="push-icon">📱</div>
      <div class="push-content">
        <div class="push-sender">${sender}</div>
        <div class="push-preview">${preview}</div>
      </div>
    `;
    notif.addEventListener('click', () => { show('messages'); notif.remove(); });
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 5000);
  };

  // Register time event listener
  EventBus.on('timeAdvanced', checkNotifications);

  // ── REWARD HELPER ─────────────────────────────────────────────────────────
  const _applyReward = (r) => {
    if (r.cuck)         GameState.addStat('player','cuck',r.cuck);
    if (r.alpha)        GameState.addStat('player','alpha',r.alpha);
    if (r.intelligence) GameState.addStat('player','intelligence',r.intelligence);
    if (r.corruption)   GameState.addStat('wife','corruption',r.corruption);
  };

  return {
    show, hide, switchApp, renderMessages, renderSocial, renderVelvet,
    renderGallery, renderResearch, renderBank,
    openThread, sendReply, payDebt, checkNotifications,
    pushNotification, buildModal, _applyReward
  };
})();

if(typeof window!=='undefined') window.PhoneSystem = PhoneSystem;
