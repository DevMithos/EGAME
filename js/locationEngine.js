const LocationEngine = (() => {

  const LOCATIONS = {

    // ── WORLD MAP ────────────────────────────────────────
    street: {
      id:'street', label:'Şehir', type:'world',
      bg:'linear-gradient(135deg,#0d1117 0%,#161b22 100%)',
      bgImg:'assets/bg/street.jpg',
      icon:'🌆', cardTitle:'NEREYE?',
      cards:['home','work','gym','mall','park','bar']
    },

    // ── HOME ─────────────────────────────────────────────
    home: {
      id:'home', label:'Ev', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#1a1520 0%,#2d1b4e 100%)',
      bgImg:'assets/bg/home_exterior.jpg',
      icon:'🏠', ftIcon:'🏠', ftLabel:'Ev',
      cardTitle:'NEREYE?',
      cards:['bedroom','kitchen','bathroom','living','study','garage']
    },

    bedroom: {
      id:'bedroom', label:'Yatak Odası', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#1a0a2e 0%,#2d1040 100%)',
      bgImg:'assets/bg/bedroom.jpg', icon:'🛏',
      actions:[
        {id:'sleep',    label:'Uyu',            icon:'😴', timeCost:'sleep'},
        {id:'wardrobe', label:'Gardırop',       icon:'👔', timeCost:'browse'},
        {id:'pc',       label:'Bilgisayar',     icon:'💻', timeCost:'browse'},
        {id:'window',   label:'Dışarı Bak',     icon:'🪟', timeCost:'browse'},
        {id:'phone_check', label:'Telefona Bak', icon:'📱', timeCost:'browse'},
      ],
      wifeActions:[
        {id:'talk_wife',     label:'Eşinle konuş',  icon:'💬', timeCost:'talk',   flag:null},
        {id:'confront_msgs', label:'Mesajları sor', icon:'📲', timeCost:'talk',   flag:'foundPhoneMessages'},
      ]
    },

    kitchen: {
      id:'kitchen', label:'Mutfak', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#1a2010 0%,#2a3018 100%)',
      bgImg:'assets/bg/kitchen.jpg', icon:'🍳',
      actions:[
        {id:'cook',   label:'Yemek Pişir',      icon:'🍳', timeCost:'cook'},
        {id:'eat',    label:'Ye',               icon:'🍽', timeCost:'eat'},
        {id:'coffee', label:'Kahve Yap',        icon:'☕', timeCost:'eat'},
        {id:'fridge', label:'Buzdolabını Aç',   icon:'❄',  timeCost:'browse'},
      ],
      wifeActions:[
        {id:'talk_wife', label:'Eşinle konuş', icon:'💬', timeCost:'talk', flag:null},
      ]
    },

    bathroom: {
      id:'bathroom', label:'Banyo', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#101a20 0%,#182530 100%)',
      bgImg:'assets/bg/bathroom.jpg', icon:'🛁',
      actions:[
        {id:'shower', label:'Duş Al',         icon:'🚿', timeCost:'shower'},
        {id:'mirror', label:'Aynaya Bak',     icon:'🪞', timeCost:'browse'},
        {id:'search_bath', label:'Ara',       icon:'🔍', timeCost:'browse'},
      ],
      wifeActions:[
        {id:'spy_bath', label:'Onu gizlice izle', icon:'👁', timeCost:'browse', flag:null},
      ]
    },

    living: {
      id:'living', label:'Oturma Odası', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#1a1510 0%,#2a2018 100%)',
      bgImg:'assets/bg/living.jpg', icon:'🛋',
      actions:[
        {id:'sleep',  label:'Kanepede uyu', icon:'😴', timeCost:'sleep'},
        {id:'tv',     label:'TV İzle',    icon:'📺', timeCost:'browse'},
        {id:'read',   label:'Oku',        icon:'📖', timeCost:'browse'},
        {id:'relax',  label:'Dinlen',     icon:'😌', timeCost:'browse'},
        {id:'search_living', label:'Ara', icon:'🔍', timeCost:'browse'},
      ],
      wifeActions:[
        {id:'talk_wife',  label:'Eşinle konuş',           icon:'💬', timeCost:'talk',   flag:null},
        {id:'watch_tv_together', label:'Birlikte TV izle', icon:'🍿', timeCost:'browse', flag:null},
      ]
    },

    study: {
      id:'study', label:'Çalışma Odası', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#101018 0%,#181824 100%)',
      bgImg:'assets/bg/study.jpg', icon:'💻',
      actions:[
        {id:'computer',  label:'Bilgisayar Kullan', icon:'🖥', timeCost:'browse'},
        {id:'files',     label:'Dosyalara Bak',     icon:'📁', timeCost:'browse'},
        {id:'journal',   label:'Günlük Yaz',        icon:'📓', timeCost:'browse'},
      ],
      wifeActions:[]
    },

    garage: {
      id:'garage', label:'Garaj', type:'room', parent:'home',
      bg:'linear-gradient(135deg,#101010 0%,#1a1a1a 100%)',
      bgImg:'assets/bg/garage.jpg', icon:'🚗',
      actions:[
        {id:'car',    label:'Arabayı Kontrol Et', icon:'🔧', timeCost:'browse'},
        {id:'search_garage', label:'Ara',          icon:'🔍', timeCost:'browse'},
      ],
      wifeActions:[]
    },

    // ── WORKPLACE ────────────────────────────────────────
    work: {
      id:'work', label:'Ofis', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#0a1628 0%,#1a2840 100%)',
      bgImg:'assets/bg/office.jpg',
      icon:'🏢', ftIcon:'🏢', ftLabel:'Ofis',
      cardTitle:'NEREYE?',
      cards:['office_desk','office_elevator','office_cafeteria']
    },

    office_desk: {
      id:'office_desk', label:'Masan', type:'room', parent:'work',
      bg:'linear-gradient(135deg,#0a1628 0%,#1a2840 100%)',
      bgImg:'assets/bg/office.jpg', icon:'🖥',
      actions:[
        {id:'work_task',   label:'Masada Çalış (+$100)', icon:'💼', timeCost:'work'},
        {id:'lunch_work',  label:'Öğle Arası',         icon:'🍱', timeCost:'eat'},
        {id:'talk_colleague', label:'Meslektaşla Konuş', icon:'💬', timeCost:'talk'},
        {id:'exit_work',   label:'Ofisten Ayrıl',      icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    office_elevator: {
      id:'office_elevator', label:'Asansör', type:'room', parent:'work',
      bg:'linear-gradient(135deg,#0a1628 0%,#1a2840 100%)',
      bgImg:'assets/bg/office.jpg', icon:'🛗',
      actions:[
        {id:'boss_floor',  label:'Patron Katı',    icon:'⬆', timeCost:'travel'},
        {id:'ground_floor',label:'Binadan Çık',    icon:'⬇', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    office_cafeteria: {
      id:'office_cafeteria', label:'Kantin', type:'room', parent:'work',
      bg:'linear-gradient(135deg,#0a1628 0%,#1a2840 100%)',
      bgImg:'assets/bg/office.jpg', icon:'🍽',
      actions:[
        {id:'eat_cafeteria', label:'Ye',                 icon:'🍽', timeCost:'eat'},
        {id:'coffee_cafe',   label:'Kahve Al',           icon:'☕', timeCost:'eat'},
        {id:'talk_colleague',label:'Biriyle Konuş',      icon:'💬', timeCost:'talk'},
        {id:'back_desk',     label:'Masaya Dön',         icon:'↩', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    // ── GYM ──────────────────────────────────────────────
    gym: {
      id:'gym', label:'Spor Salonu', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#1a0a0a 0%,#2a1010 100%)',
      bgImg:'assets/bg/gym.jpg',
      icon:'🏋', ftIcon:'🏋', ftLabel:'Spor Salonu',
      cardTitle:'NEREYE?',
      cards:['gym_weights','gym_cardio','gym_locker']
    },

    gym_weights: {
      id:'gym_weights', label:'Ağırlık Salonu', type:'room', parent:'gym',
      bg:'linear-gradient(135deg,#1a0a0a 0%,#2a1010 100%)',
      bgImg:'assets/bg/gym.jpg', icon:'🏋',
      actions:[
        {id:'lift',      label:'Ağırlık Kaldır', icon:'💪', timeCost:'workout'},
        {id:'leave_gym', label:'Çık',            icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    gym_cardio: {
      id:'gym_cardio', label:'Kardiyo Alanı', type:'room', parent:'gym',
      bg:'linear-gradient(135deg,#1a0a0a 0%,#2a1010 100%)',
      bgImg:'assets/bg/gym.jpg', icon:'🏃',
      actions:[
        {id:'run',       label:'Koş',   icon:'🏃', timeCost:'workout'},
        {id:'leave_gym', label:'Çık',   icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    gym_locker: {
      id:'gym_locker', label:'Soyunma Odası', type:'room', parent:'gym',
      bg:'linear-gradient(135deg,#1a0a0a 0%,#2a1010 100%)',
      bgImg:'assets/bg/gym.jpg', icon:'🔒',
      actions:[
        {id:'shower_gym', label:'Duş',              icon:'🚿', timeCost:'shower'},
        {id:'leave_gym',  label:'Salonu Terk Et', icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    // ── MALL ─────────────────────────────────────────────
    mall: {
      id:'mall', label:'AVM', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#1a1200 0%,#2a2000 100%)',
      bgImg:'assets/bg/mall.jpg',
      icon:'🛍', ftIcon:'🛍', ftLabel:'AVM',
      cardTitle:'NEREYE?',
      cards:['clothes_shop','barber_shop','supermarket','tech_store','mall_cafe']
    },

    clothes_shop: {
      id:'clothes_shop', label:'Giyim Mağazası', type:'room', parent:'mall',
      bg:'linear-gradient(135deg,#1a1200 0%,#2a2000 100%)',
      bgImg:'assets/bg/clothes.jpg', icon:'👔',
      actions:[
        {id:'buy_suit',    label:'Takım Elbise Al ($150)', icon:'👔', timeCost:'browse'},
        {id:'buy_casual',  label:'Günlük Kıyafet Al ($60)', icon:'👕', timeCost:'browse'},
        {id:'browse_shop', label:'Gezin',                  icon:'👀', timeCost:'browse'},
        {id:'exit_shop',   label:'Çık',                    icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    barber_shop: {
      id:'barber_shop', label:'Berber', type:'room', parent:'mall',
      bg:'linear-gradient(135deg,#101520 0%,#182030 100%)',
      bgImg:'assets/bg/barber.jpg', icon:'✂',
      actions:[
        {id:'haircut',     label:'Berber Bakımı ($30)', icon:'✂', timeCost:'browse'},
        {id:'exit_barber', label:'Çık',              icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    supermarket: {
      id:'supermarket', label:'Süpermarket', type:'room', parent:'mall',
      bg:'linear-gradient(135deg,#101a10 0%,#182018 100%)',
      bgImg:'assets/bg/mall.jpg', icon:'🛒',
      actions:[
        {id:'buy_groceries', label:'Market Paketi ($40)', icon:'🛒', timeCost:'browse'},
        {id:'exit_market',   label:'Çık',                 icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    tech_store: {
      id:'tech_store', label:'Teknoloji Mağazası', type:'room', parent:'mall',
      bg:'linear-gradient(135deg,#0a1420 0%,#142030 100%)',
      bgImg:'assets/bg/mall.jpg', icon:'📱',
      actions:[
        {id:'buy_phone',          label:'Yedek Telefon ($199)',      icon:'📱', timeCost:'browse'},
        {id:'buy_smartphone',     label:'Akıllı Telefon ($449)',     icon:'📲', timeCost:'browse'},
        {id:'buy_mini_camera',    label:'Mini Kamera ($279)',        icon:'📷', timeCost:'browse'},
        {id:'buy_hidden_cam',     label:'Gizli Kamera Seti ($189)',  icon:'🎥', timeCost:'browse'},
        {id:'buy_voice_recorder', label:'Ses Kayıt Cihazı ($89)',   icon:'🎙', timeCost:'browse'},
        {id:'buy_power_bank',     label:'Taşınabilir Şarj ($45)',    icon:'🔋', timeCost:'browse'},
        {id:'exit_tech',          label:'Çık',                       icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    mall_cafe: {
      id:'mall_cafe', label:'Kafe', type:'room', parent:'mall',
      bg:'linear-gradient(135deg,#1a1200 0%,#2a2000 100%)',
      bgImg:'assets/bg/mall.jpg', icon:'☕',
      actions:[
        {id:'coffee_mall', label:'Kahve İç ($8)', icon:'☕', timeCost:'eat'},
        {id:'sit_cafe',    label:'Otur ve Gözlemle', icon:'👀', timeCost:'browse'},
        {id:'exit_cafe',   label:'Çık',              icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    // ── PARK ─────────────────────────────────────────────
    park: {
      id:'park', label:'Park', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#0a1a0a 0%,#102010 100%)',
      bgImg:'assets/bg/park.jpg',
      icon:'🌿', ftIcon:'🌿', ftLabel:'Park',
      cardTitle:'NEREYE?',
      cards:['park_bench','park_path']
    },

    park_bench: {
      id:'park_bench', label:'Park Bankı', type:'room', parent:'park',
      bg:'linear-gradient(135deg,#0a1a0a 0%,#102010 100%)',
      bgImg:'assets/bg/park.jpg', icon:'🌿',
      actions:[
        {id:'sit_park',   label:'Otur ve Düşün', icon:'🤔', timeCost:'browse'},
        {id:'call_sarah', label:'Eşini Ara',     icon:'📞', timeCost:'talk'},
        {id:'leave_park', label:'Çık',           icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    park_path: {
      id:'park_path', label:'Yürüyüş Yolu', type:'room', parent:'park',
      bg:'linear-gradient(135deg,#0a1a0a 0%,#102010 100%)',
      bgImg:'assets/bg/park.jpg', icon:'🚶',
      actions:[
        {id:'jog',        label:'Koşuya Çık', icon:'🏃', timeCost:'workout'},
        {id:'leave_park', label:'Çık',         icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    // ── BAR ──────────────────────────────────────────────
    bar: {
      id:'bar', label:'Bar', type:'building', parent:'street',
      bg:'linear-gradient(135deg,#1a0a18 0%,#2a0a28 100%)',
      bgImg:'assets/bg/bar.jpg',
      icon:'🍸', ftIcon:'🍸', ftLabel:'Bar',
      cardTitle:'NEREYE?',
      cards:['bar_counter','bar_lounge']
    },

    bar_counter: {
      id:'bar_counter', label:'Bar Tezgâhi', type:'room', parent:'bar',
      bg:'linear-gradient(135deg,#1a0a18 0%,#2a0a28 100%)',
      bgImg:'assets/bg/bar.jpg', icon:'🍸',
      actions:[
        {id:'drink',        label:'İçki Sipariş Et ($20)', icon:'🥃', timeCost:'browse'},
        {id:'talk_bartender',label:'Barmenle Konuş',       icon:'💬', timeCost:'talk'},
        {id:'look_around',  label:'Etrafa Bak',            icon:'👀', timeCost:'browse'},
        {id:'leave_bar',    label:'Çık',                   icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },

    bar_lounge: {
      id:'bar_lounge', label:'Loca', type:'room', parent:'bar',
      bg:'linear-gradient(135deg,#1a0a18 0%,#2a0a28 100%)',
      bgImg:'assets/bg/bar.jpg', icon:'🛋',
      actions:[
        {id:'drink_lounge', label:'İçki Sipariş Et ($20)', icon:'🥃', timeCost:'browse'},
        {id:'meet_someone', label:'Biriyle Tanış',        icon:'👥', timeCost:'talk'},
        {id:'leave_bar',    label:'Çık',                  icon:'🚪', timeCost:'travel'},
      ],
      wifeActions:[]
    },
  };

  const FAST_TRAVEL = ['home','work','gym','mall','park','bar'];

  // Character image map (oyuncu adı GameState'ten gelir; varsayılan: Can)
  const CHARACTERS = {
    player:    {name:'',           img:'assets/chars/john_avatar.jpg',      color:'dlg-player'},
    wife:      {name:'',           img:'assets/chars/sarah_avatar.jpg',     color:'dlg-wife'},
    boss:      {name:'Bay Evans',  img:'assets/chars/boss_avatar.jpg',      color:'dlg-boss'},
    colleague: {name:'Mesut',      img:'assets/chars/colleague_avatar.jpg', color:'dlg-colleague'},
    narrator:  {name:'',           img:null,                                 color:'dlg-narrator'},
  };

  let stack = ['street'];
  const current  = () => stack[stack.length-1];
  const getData  = (id) => LOCATIONS[id]||null;
  const getStack = () => [...stack];

  const canFreeRoam = () => GameState.getFlag('day1Done');

  const navigate = (id) => {
    if(!GameState.getFlag('nameChosen')) return false;
    if(!canFreeRoam()) {
      UIRenderer.notify(I18N.ui.storyInProgress, I18N.ui.finishChapter);
      return false;
    }
    if(!LOCATIONS[id]) return false;
    stack.push(id);
    const loc = LOCATIONS[id];
    GameState.set('location.room', id);
    if(loc.type==='building'||loc.type==='world') GameState.set('location.world',id);
    EventBus.emit('locationChanged',{id,data:loc,stack:[...stack]});
    return true;
  };

  const goBack = () => {
    if(stack.length<=1) return false;
    stack.pop();
    const id=current(), loc=LOCATIONS[id];
    GameState.set('location.room',id);
    EventBus.emit('locationChanged',{id,data:loc,stack:[...stack]});
    return true;
  };

  const fastTravel = (id) => {
    if(!GameState.getFlag('nameChosen')) return false;
    if(!canFreeRoam()) {
      UIRenderer.notify(I18N.ui.storyInProgress, I18N.ui.finishChapter);
      return false;
    }
    const target=LOCATIONS[id];
    if(!target) return false;
    stack=['street',id];
    GameState.set('location.world',id);
    GameState.set('location.room',id);
    TimeSystem.advance('travel');
    EventBus.emit('locationChanged',{id,data:target,stack:[...stack]});
    return true;
  };

  /** Hikâye sahnesinden serbest gezintiye geçiş (Eve Git vb.) */
  const STORY_DEST = {
    home: 'living',
    work: 'office_desk',
    mall: 'mall',
    gym: 'gym',
    park: 'park',
    bar: 'bar',
  };

  const travelFromStory = (placeId) => {
    if (!GameState.getFlag('nameChosen')) return false;

    const destId = STORY_DEST[placeId] || placeId;
    const loc = LOCATIONS[destId];
    if (!loc) return false;

    setPlayerLocation(destId);
    return true;
  };

  const getBreadcrumb = () => stack.map(id=>LOCATIONS[id]?.label||id).join(' › ');

  const resetStack = () => {
    stack = ['street'];
    GameState.set('location.world', 'street');
    GameState.set('location.room', null);
  };

  const restoreFromState = (loc) => {
    if (!loc) {
      resetStack();
      return;
    }
    const world = loc.world || 'street';
    const room = loc.room;
    stack = ['street'];
    if (world && world !== 'street') stack.push(world);
    if (room && room !== world) stack.push(room);
    const top = stack[stack.length - 1];
    if (!LOCATIONS[top]) {
      resetStack();
      return;
    }
    GameState.set('location.world', world);
    GameState.set('location.room', room || (stack.length > 1 ? top : null));
  };

  /** Oyuncuyu belirli oda/binada konumlandır (uyanış / zorunlu uyku) */
  const setPlayerLocation = (roomId) => {
    const loc = LOCATIONS[roomId];
    if (!loc) return false;

    if (loc.type === 'world') {
      stack = [roomId];
      GameState.set('location.world', roomId);
      GameState.set('location.room', null);
    } else if (loc.type === 'building') {
      stack = ['street', roomId];
      GameState.set('location.world', roomId);
      GameState.set('location.room', roomId);
    } else if (loc.type === 'room') {
      const parent = loc.parent;
      const parentLoc = LOCATIONS[parent];
      if (parentLoc && parentLoc.parent === 'street') {
        stack = ['street', parent, roomId];
        GameState.set('location.world', parent);
        GameState.set('location.room', roomId);
      } else if (parentLoc) {
        stack = ['street', parentLoc.parent || 'street', parent, roomId];
        GameState.set('location.world', parent);
        GameState.set('location.room', roomId);
      } else {
        stack = ['street', roomId];
        GameState.set('location.world', 'street');
        GameState.set('location.room', roomId);
      }
    }

    EventBus.emit('locationChanged', { id: roomId, data: loc, stack: [...stack] });
    return true;
  };

  return {
    current, getData, getStack, navigate, goBack, fastTravel, travelFromStory, getBreadcrumb,
    resetStack, restoreFromState, setPlayerLocation,
    FAST_TRAVEL, LOCATIONS, CHARACTERS
  };
})();
