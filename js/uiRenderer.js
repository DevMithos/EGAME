const UIRenderer = (() => {
  let els = {};

  const CHAR_COLORS = {
    player:'dlg-player', wife:'dlg-wife',
    boss:'dlg-boss', colleague:'dlg-colleague', other:'dlg-other'
  };

  const splitLabelIcon = (label, fallbackIcon = '▶') => {
    const raw = String(label || '').trim();
    const m = raw.match(/^(\S{1,4})\s+(.+)$/u);
    if (m && /[\p{Emoji}\u2600-\u27BF]/u.test(m[1])) {
      return { icon: m[1], text: m[2] };
    }
    return { icon: fallbackIcon, text: raw };
  };

  const inferChoiceClass = (actionId, actionDef = {}) => {
    const id = actionId || '';
    const label = actionDef.label || '';
    if (actionDef.isBack || id === 'return_room' || id === 'go_back' || id.includes('cancel')) {
      return 'choice-back';
    }
    if (actionDef.isWife || id.includes('wife') || id.includes('sarah')) return 'choice-wife';
    if (actionDef.isVoyeur || actionDef.isCuckQuest || actionDef.isAlphaQuest || actionDef.isSissyQuest) {
      return 'choice-quest';
    }
    if (id.includes('confront') || id.includes('push') || id.includes('demand') || id.includes('angry')) {
      return 'choice-danger';
    }
    if (id.includes('route') || id.startsWith('goto_route')) return 'choice-route';
    return 'choice-main';
  };

  const inferActionCardClass = (actionDef, actionId) => {
    if (actionDef?.isBack || actionId === 'go_back') return 'back-card';
    if (actionDef?.isIntimacy) return 'wife-card intimacy-card';
    if (actionDef?.isNtr) return 'wife-card ntr-card';
    if (actionDef?.isWife) return 'wife-card';
    if (actionDef?.isVoyeur || actionDef?.isCuckQuest || actionDef?.isAlphaQuest || actionDef?.isSissyQuest) {
      return 'quest-card';
    }
    return '';
  };

  const buildChoiceCard = (actionDef, onClick) => {
    const id = actionDef.id || '';
    const parts = splitLabelIcon(actionDef.label, actionDef.icon || '▶');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-card ${inferChoiceClass(id, actionDef)}`;
    btn.style.animationDelay = `${Math.min(actionDef._idx || 0, 8) * 0.05}s`;
    const hint = actionDef.timeCost
      ? `+${TimeSystem.getCost(actionDef.timeCost)} dk`
      : '';
    btn.innerHTML = `
      <span class="choice-card-icon">${parts.icon}</span>
      <span class="choice-card-body">
        <span class="choice-card-label">${parts.text}</span>
        ${hint ? `<span class="choice-card-hint">${hint}</span>` : ''}
      </span>
    `;
    btn.addEventListener('click', onClick);
    return btn;
  };

  const buildActionCard = (actionDef, onClick) => {
    const id = actionDef.id || '';
    const parts = splitLabelIcon(actionDef.label, actionDef.icon || '•');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `action-card ${inferActionCardClass(actionDef, id)}`;
    card.style.animationDelay = `${Math.min(actionDef._idx || 0, 10) * 0.04}s`;
    const meta = actionDef.timeCost
      ? `Süre: +${TimeSystem.getCost(actionDef.timeCost)} dakika`
      : (actionDef.isWife ? 'Eşinle ilgili' : '');
    card.innerHTML = `
      <span class="action-card-icon">${parts.icon}</span>
      <span class="action-card-body">
        <span class="action-card-label">${parts.text}</span>
        ${meta ? `<span class="action-card-meta">${meta}</span>` : ''}
      </span>
      <span class="action-card-arrow">›</span>
    `;
    card.addEventListener('click', onClick);
    return card;
  };

  const init = () => {
    els = {
      bgLayer:      document.getElementById('bg-layer'),
      cardSection:  document.getElementById('card-section'),
      cardTitle:    document.getElementById('card-title'),
      cardSubtitle: document.getElementById('card-subtitle'),
      cardGrid:     document.getElementById('card-grid'),
      sceneSection: document.getElementById('scene-section'),
      roomSection:  document.getElementById('room-section'),
      roomActions:  document.getElementById('room-actions'),
      scenePhoto:   document.getElementById('scene-photo'),
      photoWrap:    document.getElementById('vn-photo-wrap'),
      dialogScroll: document.getElementById('dialog-scroll'),
      dialogArea:   document.getElementById('dialog-area'),
      actionRow:    document.getElementById('action-row'),
      vnSceneLabel: document.getElementById('vn-scene-label'),
      roomPanelTitle: document.getElementById('room-panel-title'),
      centerPanel:  document.getElementById('center-panel'),
      fullscreen:   document.getElementById('fullscreen-layer'),
      hudDay:       document.getElementById('hud-day'),
      hudTime:      document.getElementById('hud-time'),
      hudMoney:     document.getElementById('hud-money'),
      hudEnergy:    document.getElementById('hud-energy'),
      hudCorrupt:   document.getElementById('hud-corrupt'),
      hudCuck:      document.getElementById('hud-cuck'),
      hudSlut:      document.getElementById('hud-slut'),
      hudQuest:     document.getElementById('hud-quest'),
      hudObjective: document.getElementById('hud-objective'),
      btnStory:     document.getElementById('btn-story-continue'),
      hudRoute:     document.getElementById('hud-route'),
      hudDebt:      document.getElementById('hud-debt'),
      ftGrid:       document.getElementById('ft-grid'),
      wifeBadge:    document.getElementById('wife-location-badge'),
      notifBox:     document.getElementById('notification-box'),
      notifTitle:   document.getElementById('notif-title'),
      notifText:    document.getElementById('notif-text'),
      mainMenu:     document.getElementById('main-menu-layer'),
      menuContinue: document.getElementById('menu-continue'),
    };

    EventBus.on('timeAdvanced',    updateHUD);
    EventBus.on('stateChanged',    updateHUD);
    EventBus.on('flagChanged',     () => {
      if (typeof QuestSystem !== 'undefined') QuestSystem.syncCompleted();
      updateHUD();
    });
    EventBus.on('locationChanged', d => renderLocation(d.id));
    EventBus.on('eventTriggered',  d => { if(d.scene) showScene(d.scene); });
    EventBus.on('gameLoaded',      () => {
      LocationEngine.restoreFromState(GameState.get('location'));
      if (typeof StoryProgression !== 'undefined') StoryProgression.sanitizeResume();
      updateHUD();
    });

    buildFastTravel();
    updateHUD();
  };

  const updateChapterRibbon = () => {
    const el = document.getElementById('chapter-ribbon');
    if (!el || typeof StoryProgression === 'undefined') return;
    const label = StoryProgression.getChapterLabel();
    const objective = StoryProgression.getObjectiveText();
    if (!label && !objective) {
      el.innerHTML = '';
      return;
    }
    el.innerHTML = `<strong>${label}</strong>${objective}`;
  };

  // ── HUD ──────────────────────────────────────────────────────────────────
  const updateHUD = () => {
    const s = GameState.getFullState();
    if(els.hudDay)    els.hudDay.textContent    = s.time.dayName;
    if(els.hudTime)   els.hudTime.textContent   = TimeSystem.formatTime();
    if(els.hudMoney)  els.hudMoney.textContent  = '$'+s.money.toLocaleString();
    if(els.hudEnergy) els.hudEnergy.textContent = Math.round(s.energy)+'%';
    if(els.hudCorrupt)els.hudCorrupt.textContent= Math.round(s.wife.stats.corruption)+'%';
    if(els.hudCuck)   els.hudCuck.textContent   = Math.round(s.player.stats.cuck||0);
    if(els.hudSlut) {
      const tier = typeof StatSystem !== 'undefined' ? StatSystem.getSlutTier() : { label: '—' };
      els.hudSlut.textContent = Math.round(s.wife.stats.corruption) + '%';
      els.hudSlut.title = tier.label;
    }
    if(els.hudQuest && typeof QuestSystem !== 'undefined') {
      const q = QuestSystem.getActiveQuest();
      els.hudQuest.textContent = q ? `Görev ${q.num}: ${q.title}` : 'Görev yok';
    }
    if (els.hudObjective && typeof StoryProgression !== 'undefined') {
      els.hudObjective.textContent = StoryProgression.getObjectiveText();
    }
    updateChapterRibbon();
    if (els.btnStory && typeof StoryProgression !== 'undefined') {
      const pending = StoryProgression.getPendingBeat() || StoryProgression.getResumeScene();
      els.btnStory.style.display = pending ? 'flex' : 'none';
    }
    if(els.hudDebt)   els.hudDebt.textContent   = '$'+s.debt.toLocaleString();
    if(els.hudRoute){
      const labels=I18N.ROUTES;
      const colors={alpha:'route-alpha',cuck:'route-cuck',sissy:'route-sissy'};
      const r=s.quests.activeRoute;
      els.hudRoute.textContent=r?labels[r]:'—';
      els.hudRoute.className='r-route '+(r?colors[r]:'route-none');
    }
    const ps=s.player.stats, ws=s.wife.stats;
    const si=id=>document.getElementById(id);
    if(si('si-strength'))  si('si-strength').textContent  = ps.strength||0;
    if(si('si-intel'))     si('si-intel').textContent     = ps.intelligence||0;
    if(si('si-alpha'))     si('si-alpha').textContent     = ps.alpha||0;
    if(si('si-cuck'))      si('si-cuck').textContent      = ps.cuck||0;
    if(si('si-sissy'))     si('si-sissy').textContent     = ps.sissy||0;
    if(si('si-love'))      si('si-love').textContent      = ws.love||0;
    if(si('si-corruption'))si('si-corruption').textContent= ws.corruption||0;
    if(si('si-horniness')) si('si-horniness').textContent = ws.horniness||0;
    if(si('si-secrecy'))   si('si-secrecy').textContent   = ws.secrecy||0;
    const lb=document.getElementById('rel-bar-wife');
    if(lb) lb.style.width=Math.min(100,ws.love||0)+'%';
    if(els.wifeBadge){
      const wl=LocationEngine.getData(s.wife.location);
      els.wifeBadge.textContent=wl?`${s.wife.name}: ${wl.label}`:'';
    }
  };

  // ── FAST TRAVEL ──────────────────────────────────────────────────────────
  const buildFastTravel = () => {
    if(!els.ftGrid) return;
    els.ftGrid.innerHTML='';
    LocationEngine.FAST_TRAVEL.forEach(id=>{
      const loc=LocationEngine.getData(id);
      if(!loc) return;
      const div=document.createElement('div');
      div.className='ft-card';
      div.innerHTML=`
        <div class="ft-circle" id="ft-${id}">
          <span class="ft-icon">${loc.ftIcon||loc.icon}</span>
        </div>
        <div class="ft-name">${loc.ftLabel||loc.label}</div>
      `;
      div.querySelector('.ft-circle').addEventListener('click',()=>LocationEngine.fastTravel(id));
      els.ftGrid.appendChild(div);
    });
  };

  // ── BACKGROUND ───────────────────────────────────────────────────────────
  const renderBg = (loc) => {
    if(!els.bgLayer||!loc) return;
    if(loc.bg) { els.bgLayer.style.backgroundImage=loc.bg; els.bgLayer.style.backgroundSize='cover'; }
    if(loc.bgImg){
      const img=new Image();
      img.onload=()=>{ els.bgLayer.style.backgroundImage=`url(${loc.bgImg})`; els.bgLayer.style.backgroundSize='cover'; els.bgLayer.style.backgroundPosition='center'; };
      img.src=loc.bgImg;
    }
  };

  const setBg = (bgId, bgImg) => {
    if(!els.bgLayer) return;
    const loc=LocationEngine.getData(bgId);
    if(loc){ renderBg(loc); return; }
    if(bgImg){
      const img=new Image();
      img.onload=()=>{ els.bgLayer.style.backgroundImage=`url(${bgImg})`; els.bgLayer.style.backgroundSize='cover'; els.bgLayer.style.backgroundPosition='center'; };
      img.src=bgImg;
    }
  };

  const hideAll = () => {
    if(els.fullscreen)   els.fullscreen.style.display='none';
    if(els.mainMenu)     els.mainMenu.style.display='none';
    if(els.cardSection)  els.cardSection.style.display='none';
    if(els.sceneSection) els.sceneSection.style.display='none';
    if(els.roomSection)  els.roomSection.style.display='none';
  };

  const showMainMenu = () => {
    hideAll();
    if (els.menuContinue) {
      els.menuContinue.style.display = GameState.hasSave(0) ? 'block' : 'none';
    }
    if (els.mainMenu) els.mainMenu.style.display = 'flex';
    updateHUD();
  };

  const hideMainMenu = () => {
    if (els.mainMenu) els.mainMenu.style.display = 'none';
  };

  const updateFtActive = () => {
    document.querySelectorAll('.ft-circle').forEach(e=>e.classList.remove('active'));
    const stk=LocationEngine.getStack();
    if(stk[1]){ const e=document.getElementById('ft-'+stk[1]); if(e) e.classList.add('active'); }
  };

  // ── LOCATION RENDER ───────────────────────────────────────────────────────
  const renderLocation = (locId, opts = {}) => {
    if (!opts.force && typeof SleepSystem !== 'undefined' && SleepSystem.checkExhaustion()) return;
    const loc=LocationEngine.getData(locId);
    if(!loc) return;
    renderBg(loc);
    updateFtActive();
    if(els.centerPanel) els.centerPanel.scrollTop=0;
    hideAll();
    const wifeHere=(locId===GameState.get('wife.location'));
    if(loc.cards){ showCards(loc); }
    else {
      const ev = EventEngine.check();
      if (!ev) {
        if (typeof StoryProgression !== 'undefined' && StoryProgression.tryThursdayOffice()) {
          return;
        }
        if (typeof StoryProgression !== 'undefined' && StoryProgression.tryFridayLunch()) {
          return;
        }
        if (typeof StoryProgression !== 'undefined' && StoryProgression.tryAfternoonPhone()) {
          return;
        }
        if (typeof StoryProgression !== 'undefined' && StoryProgression.tryFridayEvening()) {
          return;
        }
        if (typeof StoryProgression !== 'undefined' && StoryProgression.trySaturdayRooftop()) {
          return;
        }
        showRoomActions(loc, wifeHere);
      }
    }
    updateHUD();
    updateChapterRibbon();
    if (typeof NtrEngine !== 'undefined') NtrEngine.tryAutoHint();
  };

  // ── CARD GRID ─────────────────────────────────────────────────────────────
  const showCards = (loc) => {
    if(!els.cardSection) return;
    els.cardSection.style.display='flex';
    if(els.cardTitle) els.cardTitle.textContent=loc.cardTitle||I18N.ui.whereTo;
    if(els.cardSubtitle) {
      const crumb = LocationEngine.getBreadcrumb();
      els.cardSubtitle.textContent = crumb
        ? `${loc.label} — ${crumb}`
        : loc.label;
    }
    const ids = loc.cards || [];
    const n = ids.length;
    if (els.cardGrid) {
      let gridClass = 'card-grid';
      if (n <= 3) gridClass += ' card-grid--large';
      else if (n <= 5) gridClass += ' card-grid--medium';
      if (loc.id === 'street') gridClass += ' card-grid--street';
      if (loc.id === 'home' || loc.id === 'work') gridClass += ' card-grid--building';
      if (loc.id === 'home') gridClass += ' card-grid--home';
      els.cardGrid.className = gridClass;
    }
    els.cardGrid.innerHTML='';
    ids.forEach(childId=>{
      const child=LocationEngine.getData(childId);
      if(!child) return;
      const wifeAt=(childId===GameState.get('wife.location'));
      const card=document.createElement('div');
      card.className='loc-card'+(wifeAt?' wife-here':'');
      card.innerHTML=`
        <div class="card-bg" style="${child.bgImg?`background-image:url(${child.bgImg})`:`background:${child.bg}`}">
          <span class="card-icon-badge">${child.icon}</span>
          <span class="card-main-icon">${child.icon}</span>
        </div>
        <div class="card-footer">
          <span>${child.label}</span>
          ${wifeAt?'<span class="wife-pill">Eş burada</span>':''}
        </div>
      `;
      card.addEventListener('click',()=>LocationEngine.navigate(childId));
      els.cardGrid.appendChild(card);
    });
    if(LocationEngine.getStack().length>1){
      const back=document.createElement('div');
      back.className='loc-card back-card';
      back.innerHTML=`
        <div class="card-bg" style="background:var(--cream-note)">
          <span class="card-icon-badge">↩</span>
          <span class="card-main-icon">↩</span>
        </div>
        <div class="card-footer"><span>${I18N.ui.back}</span></div>`;
      back.addEventListener('click',()=>LocationEngine.goBack());
      els.cardGrid.appendChild(back);
    }
  };

  // ── ROOM ACTIONS (free-roam) ──────────────────────────────────────────────
  const showRoomActions = (loc, wifeHere) => {
    const s=GameState.getFullState();
    if(!els.roomSection) return;
    els.roomSection.style.display='block';
    if(els.roomPanelTitle) els.roomPanelTitle.textContent=loc.label||'';
    els.roomActions.innerHTML='';
    let actions=[...(loc.actions||[])];
    if (typeof VoyeurEngine !== 'undefined') {
      VoyeurEngine.getExtraActions(loc.id).forEach((a) => actions.unshift(a));
    }
    if (typeof CuckQuestEngine !== 'undefined') {
      CuckQuestEngine.getExtraActions(loc.id).forEach((a) => actions.unshift(a));
    }
    if (typeof AlphaQuestEngine !== 'undefined') {
      AlphaQuestEngine.getExtraActions(loc.id).forEach((a) => actions.unshift(a));
    }
    if (typeof SissyQuestEngine !== 'undefined') {
      SissyQuestEngine.getExtraActions(loc.id).forEach((a) => actions.unshift(a));
    }
    if (wifeHere && typeof IntimacyEngine !== 'undefined') {
      IntimacyEngine.getWifeActions(loc.id).forEach((a) => {
        if (!actions.some((x) => x.id === a.id)) actions.unshift(a);
      });
    }
    if (typeof NtrEngine !== 'undefined') {
      NtrEngine.getExtraActions(loc.id).forEach((a) => {
        if (!actions.some((x) => x.id === a.id)) actions.unshift(a);
      });
    }
    if(wifeHere&&loc.wifeActions){
      loc.wifeActions.forEach(wa=>{
        if(!wa.flag||GameState.getFlag(wa.flag)) actions.push({...wa,isWife:true});
      });
    }
    actions.push({id:'go_back',label:'↩ Geri',icon:'↩',timeCost:'travel',isBack:true});
    actions.forEach((a, idx)=>{
      a._idx = idx;
      const card = buildActionCard(a, () => handleRoomAction(a));
      els.roomActions.appendChild(card);
    });
    if(wifeHere) notify(`${s.wife.name} burada`,`${s.wife.name} şu an ${loc.label} odasında.`);
  };

  // ── STORY SCENE ───────────────────────────────────────────────────────────
  const showScene = (scene) => {
    if(!scene) return;
    hideAll();
    if(!els.sceneSection){ console.error('scene-section missing'); return; }
    els.sceneSection.style.display='flex';
    els.sceneSection.classList.toggle('pov-mode', !!scene.povMode);
    updateChapterRibbon();

    setBg(scene.bg, scene.bgImg);

    const locData = LocationEngine.getData(scene.bg);
    if (els.vnSceneLabel) {
      els.vnSceneLabel.textContent = locData?.label || (typeof StoryProgression !== 'undefined'
        ? StoryProgression.getChapterLabel()
        : '');
    }

    if (els.photoWrap && els.scenePhoto) {
      let videoEl = els.photoWrap.querySelector('video.vn-photo-video');
      const hideVideo = () => {
        if (videoEl) {
          videoEl.pause();
          videoEl.removeAttribute('src');
          videoEl.hidden = true;
        }
      };
      if (scene.video) {
        if (!videoEl) {
          videoEl = document.createElement('video');
          videoEl.className = 'vn-photo vn-photo-video';
          videoEl.playsInline = true;
          videoEl.loop = true;
          videoEl.muted = true;
          videoEl.autoplay = true;
          videoEl.onerror = () => {
            hideVideo();
            if (scene.image) {
              els.scenePhoto.src = scene.image;
              els.scenePhoto.hidden = false;
              els.photoWrap.hidden = false;
            } else {
              els.photoWrap.hidden = true;
            }
          };
          els.photoWrap.appendChild(videoEl);
        }
        els.scenePhoto.hidden = true;
        els.scenePhoto.src = '';
        videoEl.hidden = false;
        videoEl.src = scene.video;
        videoEl.play().catch(() => {});
        els.photoWrap.hidden = false;
      } else if (scene.image) {
        hideVideo();
        els.scenePhoto.hidden = false;
        els.scenePhoto.src = scene.image;
        els.photoWrap.hidden = false;
      } else {
        hideVideo();
        els.scenePhoto.src = '';
        els.scenePhoto.hidden = false;
        els.photoWrap.hidden = true;
      }
    }

    els.dialogArea.innerHTML = '';
    els.actionRow.innerHTML = '';

    if (scene.narrator) addNarrator(scene.narrator);
    if (scene.povMode) {
      const banner = document.createElement('div');
      banner.className = 'pov-banner';
      banner.textContent = scene.povTier && typeof WifePovEngine !== 'undefined'
        ? `Eş perspektifi · ${WifePovEngine.getTierLabel(scene.povTier)}`
        : 'Eş perspektifi';
      els.dialogArea?.prepend(banner);
    }

    const dialogues = scene.dialogues || [];
    dialogues.forEach((d, i) => addDialog(d, i === dialogues.length - 1));

    (scene.actions || []).forEach((a, idx) => {
      a._idx = idx;
      const isBack = a.id === 'return_room' || a.id === 'go_back';
      const card = buildChoiceCard(
        { ...a, isBack, icon: a.icon },
        () => {
          if (typeof a.onClick === 'function') {
            a.onClick();
            return;
          }
          if (typeof Story !== 'undefined' && Story.handleAction(a.id)) return;
          if (ActionRouter.resolve(a.id, a)) return;
          handleRoomAction(a);
        }
      );
      els.actionRow.appendChild(card);
    });

    setTimeout(() => {
      if (els.dialogScroll) {
        els.dialogScroll.scrollTop = els.dialogScroll.scrollHeight;
      }
      if (els.centerPanel) els.centerPanel.scrollTop = 0;
    }, 80);
  };

  // ── ADD NARRATOR ──────────────────────────────────────────────────────────
  const addNarrator = (text) => {
    if(!els.dialogArea) return;
    const div=document.createElement('div');
    div.className='dlg-narrator';
    div.textContent=text;
    els.dialogArea.appendChild(div);
  };

  // ── ADD DIALOG BOX ────────────────────────────────────────────────────────
  const addDialog = (d, isActive = false) => {
    if (!els.dialogArea) return;
    if (d.char === 'narrator') {
      addNarrator(d.text);
      return;
    }
    const s = GameState.getFullState();
    const chars = LocationEngine.CHARACTERS;
    const charData = chars[d.char] || {};
    const name = d.char === 'wife' ? s.wife.name
      : d.char === 'player' ? s.player.name
        : charData.name || d.char;
    const colorCls = CHAR_COLORS[d.char] || 'dlg-other';
    const imgSrc = charData.img || '';
    const fallbackEmoji = d.char === 'wife' ? '👩' : d.char === 'player' ? '👤' : '💬';

    const box = document.createElement('div');
    box.className = `dlg-box ${colorCls}${isActive ? ' dlg-active' : ''}`;
    const avInner = imgSrc
      ? `<img src="${imgSrc}" alt="${name}" onerror="this.outerHTML='<span class=\\'dlg-av-emoji\\'>${fallbackEmoji}</span>'">`
      : `<span class="dlg-av-emoji">${fallbackEmoji}</span>`;
    box.innerHTML = `
      <div class="dlg-av">${avInner}</div>
      <div class="dlg-content">
        <div class="dlg-name">${name}</div>
        <div class="dlg-text">${d.text}</div>
      </div>
    `;
    els.dialogArea.appendChild(box);
  };

  // ── FULLSCREEN ────────────────────────────────────────────────────────────
  const showFullscreen = (html) => {
    hideAll();
    if(els.fullscreen){ els.fullscreen.style.display='flex'; els.fullscreen.innerHTML=html||''; }
  };

  // ── NOTIFY ────────────────────────────────────────────────────────────────
  const notify = (title, text) => {
    if(!els.notifBox) return;
    if(els.notifTitle) els.notifTitle.textContent='📢 '+title;
    if(els.notifText)  els.notifText.textContent=text;
    els.notifBox.style.display='block';
    clearTimeout(UIRenderer._nt);
    UIRenderer._nt=setTimeout(()=>{ if(els.notifBox) els.notifBox.style.display='none'; },4000);
  };

  // ── ACTION HANDLER ────────────────────────────────────────────────────────
  const handleRoomAction = (a) => {
    if (a.id === 'go_back') { LocationEngine.goBack(); return; }
    if (ActionRouter.resolve(a.id, a)) return;
    if (a.timeCost) TimeSystem.advance(a.timeCost);
    renderLocation(LocationEngine.current());
    notify(I18N.ui.nothingHappens, I18N.ui.notAvailable);
  };

  /** Hikâye butonundan konuma çık (sahneyi kapat, eve/işe git) */
  const exitStoryToLocation = (placeId) => {
    if (!LocationEngine.travelFromStory(placeId)) {
      notify(I18N.ui.error, 'Bu konuma gidilemiyor.');
      return false;
    }
    renderLocation(LocationEngine.current(), { force: true });
    notify('Konum', placeId === 'home' ? 'Eve vardın. Oturma odasındasın.' : 'Yolculuk tamamlandı.');
    return true;
  };

  return {
    init, updateHUD, renderLocation, renderBg, showScene, showFullscreen,
    showMainMenu, hideMainMenu, addDialog, addNarrator, notify, exitStoryToLocation
  };
})();
