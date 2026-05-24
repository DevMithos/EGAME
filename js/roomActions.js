const RoomActions = (() => {

  const loc = () => LocationEngine.getData(LocationEngine.current());
  const bg = () => loc()?.id || 'street';
  const bgImg = () => loc()?.bgImg || '';
  const wifeName = () => GameState.get('wife.name') || 'Elif';
  const hour = () => GameState.get('time.hour');

  /** Sabah / öğle / akşam / gece — diyalog buna göre değişir */
  const timeBand = () => {
    const h = hour();
    if (h >= 22 || h < 6) return 'night';
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  };

  const wifeFarewell = () => {
    const band = timeBand();
    const lines = {
      morning: '"Tamam. İşe geç kalıyorum — akşam konuşuruz."',
      afternoon: '"Toplantıya yetişmem lazım. Akşam görüşürüz, Can."',
      evening: '"Yorgunum. Duşa girip erken yatacağım — iyi geceler."',
      night: '"Gidiyorum. Yatıyorum — sen de uyu artık."',
    };
    return lines[band];
  };

  const buildTalkWifeDialogues = () => {
    const band = timeBand();
    const h = hour();

    if (GameState.getFlag('foundPhoneMessages') && !GameState.getFlag('talkedAboutMessages')) {
      return null;
    }

    if (GameState.getFlag('day3_morning_fought')) {
      if (band === 'morning') {
        return [
          { char: 'wife', text: '"Sabah yeterince konuştuk. Evans değil — müşteri toplantısı."' },
          { char: 'player', text: '"Saatler gece yarısına kadar sürüyor mu toplantılar?"' },
          { char: 'wife', text: '"Can, lütfen. Bugün ofiste olacağım."' },
        ];
      }
      if (band === 'evening' || band === 'night') {
        return [
          { char: 'wife', text: '"Sabahki gibi bir daha yapma."' },
          { char: 'player', text: '"Sadece nerede olduğunu bilmek istiyorum."' },
          { char: 'wife', text: '"İşteyim. Ya da yoldayım. Başka soru?"' },
        ];
      }
    }

    if (GameState.getFlag('day3_morning_accepted')) {
      return [
        { char: 'wife', text: '"Sabah söylediğin gibi... teşekkürler. Akşam geç olabilirim."' },
        { char: 'player', text: '(Onay verdin. Midende garip bir his.)' },
        { char: 'wife', text: '"Telefonuma bakma bu gece — iş mesajları."' },
      ];
    }

    if (GameState.getFlag('day3_morning_silent')) {
      return [
        { char: 'wife', text: '"Sabah hiç konuşmadın. Sinirli misin?"' },
        { char: 'player', text: '"Düşünüyorum. Sadece."' },
        { char: 'wife', text: '"Tamam. Ben de meşgulüm."' },
      ];
    }

    if (band === 'morning') {
      return [
        { char: 'wife', text: h < 8 ? '"Günaydın. Kahve hazır — acele et, işe geç kalacağım."' : '"Öğle arası mı? Ben ofisteyim sanıyordum."' },
        { char: 'player', text: '"Sadece hal hatır. İyi günler."' },
      ];
    }
    if (band === 'afternoon') {
      return [
        { char: 'wife', text: '"Öğleden sonra mola verdim. Bir şey mi oldu?"' },
        { char: 'player', text: '"Hayır. Seni aramak istedim."' },
        { char: 'wife', text: '(Telefona bakıyor.) "Kısa tut — toplantı var."' },
      ];
    }
    if (band === 'evening') {
      return [
        { char: 'wife', text: '"Akşam yemeği soğuyor. Geç mi kalacaksın?"' },
        { char: 'player', text: '"Evdeyim. Sen?"' },
        { char: 'wife', text: '"Yakında gelirim... belki."' },
      ];
    }
    return [
      { char: 'wife', text: '"Bu saatte mi? Uyumak üzereyim."' },
      { char: 'player', text: '"Önemli değil. Yarın konuşuruz."' },
    ];
  };

  const showWifeTalk = () => {
    const dialogues = buildTalkWifeDialogues();
    if (dialogues) {
      flavor(`${wifeName()} ile konuşuyorsun.`, dialogues, [
        { id: 'wife_talk_end', label: 'Konuşmayı bitir', icon: '↩' },
      ]);
      return;
    }
    UIRenderer.showScene({
      bg: bg(), bgImg: bgImg(),
      image: 'assets/chars/sarah_suspicious.jpg',
      narrator: null,
      dialogues: [
        { char: 'player', text: '"Telefonundaki o mesajları konuşmamız lazım."' },
        { char: 'wife', text: '"Sana söyledim — bir şey değil. İş grubu sohbeti."' },
        { char: 'player', text: '"Saat 23\'te mi?"' },
        { char: 'wife', text: '"Bırak artık, Can."' },
      ],
      actions: [
        { id: 'wife_msgs_push', label: '"Bırakmayacağım."', icon: '😡' },
        { id: 'wife_msgs_drop', label: 'Konuyu kapat.', icon: '😶' },
      ],
    });
  };

  const showWatchTvTogether = () => {
    const band = timeBand();
    let narrator = 'Kanepede yan yana oturuyorsunuz. Ekranda bir dizi — sen izlemiyorsun, onu izliyorsun.';
    let dialogues = [];

    if (band === 'morning') {
      narrator = 'Sabah erken — o uzaktan kumandayı aldı. İşe yetişmesi gerekiyor.';
      dialogues = [
        { char: 'wife', text: '"Sabah TV mi? Beş dakika — sonra işe koşuyorum."' },
        { char: 'player', text: '"Ne izliyorsun?"' },
        { char: 'wife', text: '"Bir şey değil. Eski bir dizi."' },
      ];
    } else if (GameState.getFlag('day3_morning_fought')) {
      dialogues = [
        { char: 'wife', text: '"Sabahki tartışmadan sonra sessizlik iyiydi."' },
        { char: 'player', text: '"Bu dizi... kocasını aldatıyor."' },
        { char: 'wife', text: '(Gülümsüyor.) "Kurgu, Can. Rahatla."' },
      ];
    } else if (GameState.getFlag('day3_morning_accepted')) {
      dialogues = [
        { char: 'wife', text: '"Programı o seçiyor. Konusunu takip edemiyorsun."' },
        { char: 'player', text: '(Sabah onay verdin. Şimdi ekranda yabancı bir adamın eli belinde.)' },
        { char: 'wife', text: '"Ne bakıyorsun?"' },
        { char: 'player', text: '"Hiç."' },
      ];
    } else if (band === 'evening' || band === 'night') {
      dialogues = [
        { char: 'wife', text: '"Programı o seçiyor. Konusunu takip edemiyorsun."' },
        { char: 'player', text: '"Ana karakter... kocasını kandırıyor."' },
        { char: 'wife', text: '(Bakışını kaçırıyor.) "Drama işte. Sen de mi kıskanıyorsun?"' },
        { char: 'player', text: '(Telefonu titreşiyor — ekranda «R» harfi.)' },
      ];
    } else {
      dialogues = [
        { char: 'wife', text: '"Öğle arasında mı TV? Sen de mi izin aldın?"' },
        { char: 'player', text: '"Birlikte oturalım dedim."' },
      ];
    }

    const actions = [{ id: 'return_room', label: 'Devam et', icon: '↩' }];
    if (band === 'evening' || band === 'night') {
      actions.unshift({ id: 'tv_ask_phone', label: '"Telefonun mu titredi?"', icon: '📱' });
    }

    UIRenderer.showScene({
      bg: bg(),
      bgImg: bgImg(),
      image: 'assets/chars/sarah_neutral.jpg',
      narrator,
      dialogues,
      actions,
    });
  };

  const flavor = (narrator, dialogues = [], actions = null) => {
    UIRenderer.showScene({
      bg: bg(),
      bgImg: bgImg(),
      image: null,
      narrator,
      dialogues,
      actions: actions || [{ id: 'return_room', label: 'Devam et', icon: '↩' }]
    });
  };

  const exitToStreet = () => {
    const stack = LocationEngine.getStack();
    if (stack.length <= 1) {
      LocationEngine.fastTravel('street');
      return;
    }
    while (LocationEngine.getStack().length > 1) LocationEngine.goBack();
  };

  const exitSubLocation = () => {
    if (LocationEngine.getStack().length > 2) LocationEngine.goBack();
    else exitToStreet();
  };

  const advance = (actionDef) => {
    if (actionDef?.timeCost) TimeSystem.advance(actionDef.timeCost);
  };

  const tryShopPurchase = (actionId, actionDef) => {
    const product = InventorySystem.findProduct(actionId);
    if (product && !EconomySystem.canAfford(product.price)) {
      UIRenderer.notify('Yetersiz para', `$${product.price} gerekiyor.`);
      return true;
    }
    advance(actionDef);
    const result = InventorySystem.purchase(actionId);
    const msg = InventorySystem.purchaseMessage(result);
    UIRenderer.notify(msg.title, msg.text);
    if (result.ok && actionId === 'buy_hidden_cam') {
      UIRenderer.notify('Görev 3', 'Kamerayı aldın. Eve dön → Çalışma odası → Kameraları kur.');
    }
    if (result.ok && actionId === 'buy_casual' && StatSystem.get('player', 'sissy') >= 35) {
      GameState.setFlag('sissy_q5_done', true);
      QuestSystem.completeById('sissy_q5_done');
    }
    UIRenderer.updateHUD();
    UIRenderer.renderLocation(LocationEngine.current());
    return true;
  };

  const handle = (actionId, actionDef) => {
    switch (actionId) {

      case 'return_room':
        UIRenderer.renderLocation(LocationEngine.current(), { force: true });
        return true;

      case 'exit_work':
      case 'ground_floor':
      case 'leave_gym':
      case 'leave_park':
      case 'leave_bar':
      case 'exit_shop':
      case 'exit_barber':
      case 'exit_market':
      case 'exit_tech':
      case 'exit_cafe':
        advance(actionDef);
        exitToStreet();
        UIRenderer.renderLocation(LocationEngine.current());
        return true;

      case 'back_desk':
        advance(actionDef);
        LocationEngine.navigate('office_desk');
        return true;

      case 'boss_floor':
        advance(actionDef);
        if (GameState.get('quests.activeRoute') === 'alpha'
            && StatSystem.get('player', 'alpha') >= 25
            && !GameState.getFlag('alpha_q5_done')) {
          GameState.setFlag('alpha_q5_done', true);
          QuestSystem.completeById('alpha_q5_done');
          flavor('Resepsiyonist seni durduruyor ama Evans kapıdan çıkıyor. Göz göze geliyorsunuz.',
            [
              { char: 'boss', text: '"Evans. Bir dakika."' },
              { char: 'player', text: '"Elif ile olanını biliyorum."' },
              { char: 'boss', text: '"...Sonra konuşuruz."' },
            ]);
        } else {
          flavor('Yönetici katı kapalı. Resepsiyonist Bay Evans\'ın toplantıda olduğunu söylüyor.');
        }
        return true;

      case 'sleep': {
        const room = LocationEngine.current();
        const onCouch = room === 'living';
        SleepSystem.sleepUntilMorning(room, {
          notify: {
            title: 'Ertesi sabah',
            text: onCouch
              ? 'Salon kanepesinde uyanıyorsun. Boynun tutulmuş.'
              : 'Güne yeni bir günde başlıyorsun.'
          }
        });
        return true;
      }

      case 'forced_sleep':
        SleepSystem.handleForcedSleep();
        return true;

      case 'work_task':
        if (!GameState.getFlag('day1Done')) {
          Story.play('office_day1');
          return true;
        }
        advance(actionDef);
        EconomySystem.earn(EconomySystem.WORK_PAY, 'Masada çalışma');
        flavor('Masanda bir süre çalışıyorsun. E-postalar, raporlar, toplantı notları.',
          [
            { char: 'player', text: '"+$100. Aynı rutin."' },
            { char: 'colleague', text: '"Öğle arasında görüşürüz."' },
          ],
          [{ id: 'return_room', label: 'Devam et', icon: '↩' }]
        );
        return true;

      case 'talk_wife': {
        advance(actionDef);
        showWifeTalk();
        return true;
      }

      case 'wife_talk_end':
        flavor('Konuşma bitti.', [{ char: 'wife', text: wifeFarewell() }]);
        return true;

      case 'tv_ask_phone':
        GameState.addStat('player', 'cuck', 1);
        GameState.addStat('wife', 'secrecy', 2);
        flavor('Telefonu cebine atıyor — çok hızlı.',
          [
            { char: 'wife', text: '"İş grubu. Sen de mi kontrol edeceksin?"' },
            { char: 'player', text: '(Ekran kapalı. Ama «R» yi gördün.)' },
          ],
          [{ id: 'return_room', label: 'Devam et', icon: '↩' }]);
        return true;

      case 'wife_msgs_push':
        GameState.setFlag('talkedAboutMessages', true);
        GameState.addStat('player', 'alpha', 2);
        GameState.addStat('wife', 'secrecy', 5);
        flavor('Konuşma soğuyor. Telefonuna geri dönüyor.',
          [{ char: 'wife', text: wifeFarewell() }]);
        return true;

      case 'wife_msgs_drop':
        GameState.setFlag('talkedAboutMessages', true);
        GameState.addStat('player', 'cuck', 2);
        flavor('Yine bırakıyorsun.', [], [{ id: 'return_room', label: 'Devam et', icon: '↩' }]);
        return true;

      case 'sex_wife':
      case 'intimacy_menu':
        if (typeof IntimacyEngine !== 'undefined') {
          return IntimacyEngine.openMenu(actionDef);
        }
        advance(actionDef);
        GameState.addStat('wife', 'love', 3);
        flavor('Bu gece yakınlık uzak hissediliyor — zihni başka yerde gibi.',
          [{ char: 'player', text: '"...İyi misin?"' }, { char: 'wife', text: '"İyiyim."' }]);
        return true;

      case 'confront_msgs':
        return handle('talk_wife', actionDef);

      case 'computer':
      case 'files':
        advance(actionDef);
        if (actionId === 'computer'
            && GameState.get('quests.activeRoute') === 'cuck'
            && !GameState.getFlag('knowsAboutSpyCam')) {
          CuckQuestEngine.advanceResearch();
          return true;
        }
        if (actionId === 'computer'
            && GameState.get('quests.activeRoute') === 'alpha'
            && !GameState.getFlag('researchedEvans')) {
          AlphaQuestEngine.advanceEvansResearch();
          return true;
        }
        if (actionId === 'computer'
            && GameState.get('quests.activeRoute') === 'alpha'
            && GameState.getFlag('researchedEvans')
            && !GameState.getFlag('alphaPIResearched')) {
          AlphaQuestEngine.advancePIResearch();
          return true;
        }
        if (GameState.getFlag('researchedEvans')) {
          flavor('Richard Evans hakkındaki notların hâlâ ekranda açık.',
            [{ char: 'player', text: `"Yatırım Başkan Yardımcısı. 18 ayda üç sekreter. ${GameState.get('wife.name')} 8 aydır orada."` }]);
        } else {
          flavor('Çoğunlukla iş dosyaları ve eski vergi belgeleri. İlginç bir şey yok.');
        }
        return true;

      case 'phone_check':
        advance(actionDef);
        if (!GameState.getFlag('day1Done')) {
          flavor('İş e-postaları ve bir haber uygulaması. Henüz şüpheli bir şey yok.');
        } else if (!GameState.getFlag('foundPhoneMessages')) {
          GameState.setFlag('foundPhoneMessages', true);
          StatSystem.add('wife', 'corruption', 4, { notify: true });
          StatSystem.add('player', 'cuck', 2, { notify: false });
          UIRenderer.showScene({
            bg: bg(), bgImg: bgImg(),
            image: 'assets/chars/sarah_suspicious.jpg',
            narrator: 'Oturma odasında unuttuğu telefon titriyor. Ekran açık — silinmiş sohbet izleri.',
            dialogues: [
              { char: 'player', text: '"Richard... gece yarısı mesajları."' },
              { char: 'player', text: '(Sol panel → Telefon ile Evans sohbetini oku.)' },
            ],
            actions: [
              { id: 'phone_open_now', label: '📱 Telefonu aç', icon: '📱' },
              { id: 'return_room', label: 'Sonra bak', icon: '↩' },
            ],
          });
        } else {
          flavor('Telefonunda Evans ile eşinin sohbet kopyası duruyor. Sol panel → Telefon.',
            [{ char: 'player', text: '"Her gece biraz daha net."' }]);
        }
        return true;

      case 'phone_open_now':
        if (typeof PhoneSystem !== 'undefined') PhoneSystem.show('messages');
        else UIRenderer.renderLocation(LocationEngine.current(), { force: true });
        return true;

      case 'wardrobe':
        if (typeof SissyQuestEngine !== 'undefined' && SissyQuestEngine.handleRoomFlavor('wardrobe')) {
          return true;
        }
        advance(actionDef);
        RoomActions._flavorFor(actionId);
        return true;

      case 'mirror':
        if (typeof SissyQuestEngine !== 'undefined' && SissyQuestEngine.handleRoomFlavor('mirror')) {
          return true;
        }
        advance(actionDef);
        RoomActions._flavorFor(actionId);
        return true;

      case 'pc':
      case 'window':
      case 'tv':
      case 'read':
      case 'relax':
      case 'cook':
      case 'eat':
      case 'coffee':
      case 'fridge':
      case 'shower':
      case 'shower_gym':
      case 'search_bath':
      case 'search_living':
      case 'search_garage':
      case 'car':
      case 'journal':
      case 'lift':
      case 'run':
      case 'browse_shop':
      case 'sit_park':
      case 'jog':
      case 'sit_cafe':
      case 'look_around':
      case 'coffee_mall':
        advance(actionDef);
        if (EconomySystem.pay(8, 'AVM kahvesi')) {
          TimeSystem.advance('eat');
          flavor('Acı kahve. Bir süre dinleniyorsun.');
        }
        return true;

      case 'lunch_work':
      case 'eat_cafeteria':
      case 'coffee_cafe':
      case 'eat':
      case 'watch_tv_together':
        advance(actionDef);
        showWatchTvTogether();
        return true;

      case 'spy_bath':
      case 'meet_someone':
      case 'talk_bartender':
      case 'talk_colleague':
      case 'call_sarah':
        advance(actionDef);
        RoomActions._flavorFor(actionId);
        return true;

      case 'buy_suit':
      case 'buy_casual':
      case 'buy_groceries':
      case 'haircut':
      case 'buy_phone':
      case 'buy_smartphone':
      case 'buy_mini_camera':
      case 'buy_hidden_cam':
      case 'buy_voice_recorder':
      case 'buy_power_bank':
        return tryShopPurchase(actionId, actionDef);

      case 'drink':
      case 'drink_lounge':
        advance(actionDef);
        if (GameState.get('money') >= 20) {
          GameState.addMoney(-20);
          flavor('İçki boğazından aşağı inerken yanıyor. Odayı gerçekten görmeden izliyorsun.');
        } else {
          UIRenderer.notify('Yetersiz para', '$20 gerekiyor.');
          UIRenderer.renderLocation(LocationEngine.current());
        }
        return true;

      default:
        return false;
    }
  };

  const _flavorFor = (actionId) => {
    const messages = {
      wardrobe: 'Dolaba göz atıyorsun. Çoğunlukla onun kıyafetleri — her yerde hafif bir parfüm kokusu.',
      pc: 'Masaüstün proje dosyalarıyla dolu.',
      window: 'Sokak sessiz. Arabası yok — işte.',
      mirror: 'Yorgun görünüyorsun. Göz altlarında halkalar var.',
      tv: 'Televizyonda hiçbir şey dikkatini çekmiyor.',
      read: 'Aynı paragrafı üç kez okuyorsun, içine sindiremeden.',
      relax: 'Sessizlikte oturuyorsun. Düşüncelerin odadan daha yüksek sesle konuşuyor.',
      cook: 'Basit bir şeyler yapıyorsun. Yalnız yiyorsun.',
      eat: 'Yemek fena değil. Eksik olan arkadaşlık.',
      coffee: 'Acı kahve. Kafeine ihtiyacın var.',
      fridge: 'Artıklar ve şarap. Lavaboda iki bardak — sadece biri senindi.',
      shower: 'Sıcak su. Birkaç dakikalığına hiçbir şey yok.',
      shower_gym: 'Spor salonunda duş alıyorsun, biraz daha insan hissediyorsun.',
      search_bath: 'İlaç dolabı, havlular. Saklanan bir şey yok.',
      search_living: 'Kanepe minderleri, dergiler. Hiç gitmediğin bir restorandan fiş.',
      search_garage: 'Aletler, eski kutular. Arabasında tanıdık olmayan bir erkek parfümü kokusu var.',
      car: 'Yolcu koltuğu ayarlanmış — sen bıraktığın gibi değil.',
      journal: 'Birkaç satır yazıyorsun, sonra üstünü çiziyorsun.',
      lift: 'Ağır bir setle kendini zorluyorsun. Öfke son tekrımları besliyor.',
      run: 'Koşu bandında yirmi dakika. Bacakların yanıyor; zihnin durmuyor.',
      browse_shop: 'Vitrinleri inceliyorsun. Beğendiğin ürünü satın almak için menüden seç.',
      sit_park: 'İnsanların geçişini izliyorsun. Normal hayatlar. Normal evlilikler.',
      jog: 'Akciğerlerin acıyana kadar koşuyorsun.',
      sit_cafe: 'Kahve eşliğinde insanları izliyorsun.',
      look_around: 'Bar yarı dolu. Köşelerde çiftler. Yalnız iş adamları.',
      lunch_work: 'Masanda yemek yiyorsun. Bir meslektaş başını sallıyor ama durmuyor.',
      eat_cafeteria: 'Kantin yemeği. Yakındaki bir masada biri fazla yüksek sesle gülüyor.',
      coffee_cafe: 'Makineden kahve. Karton gibi tadıyor.',
      spy_bath: 'Duş sesini duyuyorsun. Burada durmaman gerekirdi.',
      meet_someone: 'Bir yabancı sana içki ısmarlıyor. Muhabbet hiçbir yere gitmiyor.',
      talk_bartender: 'Barmen soruyor: "Zor bir hafta mı?" Başını sallıyorsun.',
      talk_colleague: '"Cuma\'ya büyük proje var," diyor Mesut. "İyi misin sen?"',
      call_sarah: 'Dört kez çalıyor. Beşincide açıyor.',
    };
    const extra = actionId === 'call_sarah'
      ? [{ char: 'wife', text: '"Selam... Meşgulüm. Sonra arayabilir miyim?"' }]
      : [];
    flavor(messages[actionId] || 'Biraz zaman geçiyor.', extra);
  };

  return { handle, _flavorFor };
})();
