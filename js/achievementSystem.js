// ── ACHIEVEMENT SYSTEM ───────────────────────────────────────────────────────
// Milestone tracking with unlock notifications. Adds replay value and
// gives players goals across all three routes.
// ─────────────────────────────────────────────────────────────────────────────

const AchievementSystem = (() => {

  const ACHIEVEMENTS = [
    // Story milestones
    { id:'first_day',     icon:'🌅', title:'Rude Awakening',     desc:'Complete Day 1.',
      check:()=>GameState.getFlag('day1Done') },
    { id:'route_chosen',  icon:'🗺', title:'The Path Taken',     desc:'Choose a route.',
      check:()=>GameState.get('quests.activeRoute')!==null },

    // Alpha achievements
    { id:'confront_evans',icon:'👊', title:'Man of the House',   desc:'Confront Evans directly.',
      check:()=>GameState.getFlag('researchedEvans') && GameState.get('player.stats.alpha')>=20 },
    { id:'hired_pi',      icon:'🕵', title:'The Truth Seeker',   desc:'Hire a private investigator.',
      check:()=>GameState.getFlag('hiredPI') },
    { id:'got_evidence',  icon:'📷', title:'Caught Red-Handed',  desc:'Obtain the P.I. report.',
      check:()=>GameState.getFlag('hasPIReport') },

    // Cuck achievements
    { id:'first_listen',  icon:'👂', title:'The First Time',     desc:'Listen at the office door.',
      check:()=>GameState.getCounter('officeEncounters')>=1 },
    { id:'cuck_10',       icon:'😔', title:'Creature of Habit',  desc:'10 office encounters.',
      check:()=>GameState.getCounter('officeEncounters')>=10 },
    { id:'installed_cam', icon:'📹', title:'Always Watching',    desc:'Install a spy camera.',
      check:()=>GameState.getFlag('spyCamInstalled') },

    // Corruption milestones
    { id:'corrupt_2',     icon:'💋', title:'The Slippery Slope', desc:'Sarah reaches corruption level 2.',
      check:()=>GameState.getCorruptionLevel()>=2 },
    { id:'corrupt_4',     icon:'🔥', title:'Point of No Return', desc:'Sarah reaches corruption level 4.',
      check:()=>GameState.getCorruptionLevel()>=4 },
    { id:'corrupt_6',     icon:'⛓', title:'Completely Lost',     desc:'Sarah reaches corruption level 6.',
      check:()=>GameState.getCorruptionLevel()>=6 },

    // Sissy achievements
    { id:'sissy_start',   icon:'🌸', title:'A New Self',         desc:'Take the first sissy step.',
      check:()=>GameState.getFlag('sissyFirstStep') },

    // Phone / investigation
    { id:'found_phone',   icon:'📱', title:'Digital Betrayal',   desc:"Access Sarah's messages.",
      check:()=>GameState.getFlag('foundPhoneMessages') },

    // Financial
    { id:'debt_half',     icon:'💰', title:'Halfway Free',       desc:'Pay debt down to $250,000.',
      check:()=>GameState.get('debt')<=250000 },
    { id:'debt_clear',    icon:'🏆', title:'Free Man',           desc:'Pay off the entire debt.',
      check:()=>GameState.get('debt')<=0 },
  ];

  let _unlocked = {};

  const check = () => {
    ACHIEVEMENTS.forEach(a => {
      if (_unlocked[a.id]) return;
      if (GameState.getFlag(`ach_${a.id}`)) { _unlocked[a.id]=true; return; }
      try {
        if (a.check()) {
          _unlocked[a.id] = true;
          GameState.setFlag(`ach_${a.id}`, true);
          notify(a);
        }
      } catch(e){}
    });
  };

  const notify = (a) => {
    const div = document.createElement('div');
    div.className = 'achievement-popup';
    div.innerHTML = `
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-text">
        <div class="ach-unlocked">ACHIEVEMENT UNLOCKED</div>
        <div class="ach-title">${a.title}</div>
        <div class="ach-desc">${a.desc}</div>
      </div>
    `;
    document.body.appendChild(div);
    setTimeout(()=>div.classList.add('show'), 50);
    setTimeout(()=>{ div.classList.remove('show'); setTimeout(()=>div.remove(),400); }, 4500);
  };

  const getProgress = () => {
    const total = ACHIEVEMENTS.length;
    const done = ACHIEVEMENTS.filter(a => _unlocked[a.id] || GameState.getFlag(`ach_${a.id}`)).length;
    return { done, total };
  };

  const showPanel = () => {
    let modal = document.getElementById('ach-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ach-modal';
      modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:250;align-items:center;justify-content:center;';
      document.body.appendChild(modal);
      modal.addEventListener('click', e=>{ if(e.target===modal) modal.style.display='none'; });
    }
    const prog = getProgress();
    modal.innerHTML = `
      <div class="ach-panel">
        <div class="ach-panel-header">
          <span>🏆 Achievements</span>
          <span class="ach-progress">${prog.done}/${prog.total}</span>
        </div>
        <div class="ach-list">
          ${ACHIEVEMENTS.map(a => {
            const got = _unlocked[a.id] || GameState.getFlag(`ach_${a.id}`);
            return `
              <div class="ach-row ${got?'got':'locked'}">
                <div class="ach-row-icon">${got?a.icon:'🔒'}</div>
                <div class="ach-row-body">
                  <div class="ach-row-title">${got?a.title:'???'}</div>
                  <div class="ach-row-desc">${got?a.desc:'Hidden achievement'}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <button class="ach-close" data-action="close-ach">Close</button>
      </div>
    `;
    modal.style.display = 'flex';
    modal.querySelector('[data-action="close-ach"]')
      ?.addEventListener('click', () => { modal.style.display='none'; });
  };

  // Check on state changes
  EventBus.on('statChanged', check);
  EventBus.on('flagChanged', check);
  EventBus.on('counterChanged', check);
  EventBus.on('stateChanged', check);

  return { check, showPanel, getProgress, ACHIEVEMENTS };
})();

if(typeof window!=='undefined') window.AchievementSystem = AchievementSystem;
