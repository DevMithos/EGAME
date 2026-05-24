function enterLoadedGame() {
  LocationEngine.restoreFromState(GameState.get('location'));
  UIRenderer.hideMainMenu();
  const resume = typeof StoryProgression !== 'undefined'
    ? StoryProgression.getResumeScene()
    : null;
  if (resume) {
    Story.play(resume);
    return;
  }
  if (typeof QuestSystem !== 'undefined') QuestSystem.syncCompleted();
  UIRenderer.renderLocation(LocationEngine.current());
}

function boot() {
  if (GameState.load(0)) {
    enterLoadedGame();
    return;
  }
  if (!GameState.isAgeVerified()) {
    Story.play('intro_warning');
    return;
  }
  UIRenderer.showMainMenu();
}

function startNewGame() {
  localStorage.removeItem('ntr_save_0');
  GameState.resetToDefaults();
  LocationEngine.resetStack();
  UIRenderer.hideMainMenu();
  Story.play('intro_name_select');
}

function continueGame() {
  if (!GameState.hasSave(0)) return;
  if (GameState.load(0)) enterLoadedGame();
}

function loadGameFromFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (!GameState.importSaveJson(reader.result, 0)) {
      UIRenderer.notify(I18N.ui.error, I18N.ui.loadFail);
      return;
    }
    enterLoadedGame();
    UIRenderer.notify('Yüklendi', I18N.ui.loadOk);
  };
  reader.onerror = () => UIRenderer.notify(I18N.ui.error, I18N.ui.readFail);
  reader.readAsText(file);
}

document.addEventListener('DOMContentLoaded', () => {

  UIRenderer.init();
  boot();

  document.getElementById('menu-new-game')?.addEventListener('click', startNewGame);
  document.getElementById('menu-continue')?.addEventListener('click', continueGame);
  document.getElementById('menu-load')?.addEventListener('click', () => {
    document.getElementById('save-file-input')?.click();
  });
  document.getElementById('save-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) loadGameFromFile(file);
    e.target.value = '';
  });

  // ── STATS TOGGLES ──────────────────────────────────────────────────────────
  document.getElementById('btn-stats')?.addEventListener('click', () => {
    const p = document.getElementById('stats-inline');
    if (p) p.style.display = p.style.display === 'none' ? 'flex' : 'none';
  });

  document.getElementById('btn-wife-stats')?.addEventListener('click', () => {
    const p = document.getElementById('wife-stats-inline');
    if (p) p.style.display = p.style.display === 'none' ? 'flex' : 'none';
  });

  // ── TIME SKIP ──────────────────────────────────────────────────────────────
  document.getElementById('btn-skip')?.addEventListener('click', () => {
    if (!GameState.getFlag('nameChosen')) return;
    TimeSystem.advance('wait');
    UIRenderer.renderLocation(LocationEngine.current());
    UIRenderer.notify(I18N.ui.timePassed, I18N.ui.minutes(60));
  });

  // ── SAVE ───────────────────────────────────────────────────────────────────
  document.getElementById('btn-save')?.addEventListener('click', () => {
    if (!GameState.getFlag('nameChosen')) return;
    if (GameState.save(0)) {
      GameState.downloadSave(0);
      UIRenderer.notify(I18N.ui.saved, I18N.ui.saveOk);
    } else {
      UIRenderer.notify(I18N.ui.error, I18N.ui.saveFail);
    }
  });

  // ── RESTART ────────────────────────────────────────────────────────────────
  document.getElementById('btn-restart')?.addEventListener('click', () => {
    if (confirm(I18N.ui.restartConfirm)) startNewGame();
  });

  // ── WALKTHROUGH ────────────────────────────────────────────────────────────
  document.getElementById('btn-story-continue')?.addEventListener('click', () => {
    if (!GameState.getFlag('nameChosen')) return;
    if (typeof StoryProgression !== 'undefined' && StoryProgression.playPendingBeat()) return;
    UIRenderer.notify('Hikâye', 'Şu an zorunlu sahne yok. Görev rehberine bak.');
  });

  document.getElementById('btn-walkthrough')?.addEventListener('click', () => {
    if (!GameState.getFlag('nameChosen')) return;
    openWalkthrough();
  });
  document.getElementById('wt-close')?.addEventListener('click', () => {
    document.getElementById('wt-modal').style.display = 'none';
  });
  document.getElementById('wt-modal')?.addEventListener('click', e => {
    if (e.target.id === 'wt-modal') e.target.style.display = 'none';
  });

  // ── INVENTORY ──────────────────────────────────────────────────────────────
  document.getElementById('btn-inventory')?.addEventListener('click', () => {
    if (!GameState.getFlag('nameChosen')) return;
    openInventory();
  });

  // ── PHONE ───────────────────────────────────────────────────────────────────
  if (typeof PhoneSystem !== 'undefined') {
    PhoneSystem.buildModal();
    document.getElementById('btn-phone')?.addEventListener('click', () => {
      if (!GameState.getFlag('nameChosen')) return;
      PhoneSystem.show('messages');
    });
    EventBus.on('flagChanged', ({ flag }) => {
      if (flag === 'foundPhoneMessages') {
        const b = document.getElementById('phone-badge');
        if (b) { b.style.display = 'inline'; b.textContent = '!'; }
      }
    });
  }

  document.getElementById('inv-close')?.addEventListener('click', () => {
    document.getElementById('inv-modal').style.display = 'none';
  });
  document.getElementById('inv-modal')?.addEventListener('click', e => {
    if (e.target.id === 'inv-modal') e.target.style.display = 'none';
  });

});

// ── GÖREV REHBERİ (quest tree) ─────────────────────────────────────────────
function openWalkthrough() {
  const modal   = document.getElementById('wt-modal');
  const list    = document.getElementById('wt-char-list');
  const content = document.getElementById('wt-content');
  if (!modal || !content) return;

  content.innerHTML = QuestGuide.renderHtml();

  if (list) {
    const tabs = QuestGuide.renderSidebar();
    list.innerHTML = '';
    tabs.forEach((tab, i) => {
      const item = document.createElement('div');
      item.className = 'wt-char-item' + (i === 0 ? ' active' : '');
      item.innerHTML = `<span>${tab.emoji}</span><span>${tab.name}</span>`;
      item.addEventListener('click', () => {
        document.querySelectorAll('.wt-char-item').forEach((x) => x.classList.remove('active'));
        item.classList.add('active');
        content.innerHTML = tab.html;
      });
      list.appendChild(item);
    });
  }

  modal.style.display = 'flex';
}

// ── INVENTORY ────────────────────────────────────────────────────────────────
function openInventory() {
  const modal  = document.getElementById('inv-modal');
  const grid   = document.getElementById('inv-grid');
  const detail = document.getElementById('inv-detail');
  const count  = document.getElementById('inv-count');
  const inv    = GameState.get('inventory') || [];
  if (!modal) return;

  if (count) count.textContent = inv.length + '/20';
  grid.innerHTML = '';

  for (let i = 0; i < 20; i++) {
    const item = inv[i];
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (item ? ' filled' : '');
    slot.textContent = item ? (item.icon || '📦') : '';
    slot.addEventListener('click', () => {
      if (item) detail.innerHTML = `<b>${item.name}</b><br><small>${item.desc || ''}</small>`;
      else detail.textContent = 'Boş slot.';
    });
    grid.appendChild(slot);
  }

  modal.style.display = 'flex';
}
