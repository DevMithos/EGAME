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
    // Day 1 — Professional
    { day:1, hour:9,  minLevel:0, from:'evans', text:'Good morning. Quarterly file by 9 as discussed.' },
    { day:1, hour:9,  minLevel:0, from:'sarah', text:'Already done. Sent to your inbox.' },
    { day:1, hour:9,  minLevel:0, from:'evans', text:'Efficient as always.' },

    // Day 2 — Warmer
    { day:2, hour:13, minLevel:0, from:'evans', text:'Lunch? The Italian place on 5th.' },
    { day:2, hour:13, minLevel:0, from:'sarah', text:'I brought lunch from home actually.' },
    { day:2, hour:13, minLevel:0, from:'evans', text:'Bring it. We can eat in my office.' },
    { day:2, hour:13, minLevel:0, from:'sarah', text:'...okay.' },

    // Day 3 — Flirtatious
    { day:3, hour:18, minLevel:1, from:'evans', text:'You looked incredible today. That blouse.' },
    { day:3, hour:18, minLevel:1, from:'sarah', text:'Stop it 😊' },
    { day:3, hour:18, minLevel:1, from:'evans', text:'I mean it. You know I do.' },
    { day:3, hour:19, minLevel:1, from:'sarah', text:'I have to go. Dinner.' },
    { day:3, hour:19, minLevel:1, from:'evans', text:'With him?' },
    { day:3, hour:19, minLevel:1, from:'sarah', text:'...yes.' },
    { day:3, hour:19, minLevel:1, from:'evans', text:'Think of me.', playerAlert:'Sarah took 8 minutes to reply to this.' },

    // Day 4 — First step
    { day:4, hour:21, minLevel:1, from:'evans', text:'I keep thinking about you.' },
    { day:4, hour:21, minLevel:1, from:'sarah', text:'Richard... we can\'t do this.' },
    { day:4, hour:21, minLevel:1, from:'evans', text:'Can\'t or won\'t?' },
    { day:4, hour:22, minLevel:1, from:'sarah', text:'Don\'t make this harder than it already is.' },
    { day:4, hour:22, minLevel:1, from:'evans', text:'Stay late tomorrow. We need to talk.' },
    { day:4, hour:22, minLevel:1, from:'sarah', text:'I\'ll see what I can do.' },

    // Day 5+ — Escalation
    { day:5, hour:11, minLevel:2, from:'evans', text:'I\'m glad you stayed last night.' },
    { day:5, hour:11, minLevel:2, from:'sarah', text:'Me too.' },
    { day:5, hour:11, minLevel:2, from:'evans', text:'You were amazing.', photo:'blurred_1' },
    { day:5, hour:11, minLevel:2, from:'sarah', text:'Delete that 😳' },
    { day:5, hour:11, minLevel:2, from:'evans', text:'Never.' },

    { day:6, hour:19, minLevel:2, from:'evans', text:'Is he home?' },
    { day:6, hour:19, minLevel:2, from:'sarah', text:'Yes. Watching TV.' },
    { day:6, hour:19, minLevel:2, from:'evans', text:'Thinking about you.' },
    { day:6, hour:19, minLevel:2, from:'sarah', text:'Stop. I feel guilty enough.' },
    { day:6, hour:19, minLevel:2, from:'evans', text:'Guilt means you\'re still fighting it. Let go.' },
    { day:6, hour:20, minLevel:2, from:'sarah', text:'Goodnight Richard.' },
    { day:6, hour:20, minLevel:2, from:'evans', text:'Goodnight. See you tomorrow. Don\'t be late 😈' },

    // Level 3+
    { day:8, hour:12, minLevel:3, from:'sarah', text:'I keep thinking about last night.' },
    { day:8, hour:12, minLevel:3, from:'evans', text:'And?' },
    { day:8, hour:12, minLevel:3, from:'sarah', text:'And I want more.' },
    { day:8, hour:12, minLevel:3, from:'evans', text:'Then come to my office. Now.', playerAlert:'Sarah left her desk for 90 minutes.' },

    { day:9, hour:21, minLevel:3, from:'evans', text:'How does he not know?' },
    { day:9, hour:21, minLevel:3, from:'sarah', text:'He trusts me. He\'s always trusted me.' },
    { day:9, hour:21, minLevel:3, from:'evans', text:'Good.' },
    { day:9, hour:21, minLevel:3, from:'sarah', text:'Don\'t say it like that.' },
    { day:9, hour:21, minLevel:3, from:'evans', text:'I\'ll say whatever I want. You\'re mine now.' },
    { day:9, hour:22, minLevel:3, from:'sarah', text:'...yes.' },

    // Level 4+
    { day:12, hour:8, minLevel:4, from:'evans', text:'Don\'t bother with the suit today. Casual Friday.' },
    { day:12, hour:9, minLevel:4, from:'sarah', text:'It\'s Tuesday.' },
    { day:12, hour:9, minLevel:4, from:'evans', text:'In my office it\'s whatever I say it is.' },
    { day:12, hour:9, minLevel:4, from:'sarah', text:'😏' },

    // Level 5+ - openly dominant
    { day:13, hour:7, minLevel:5, from:'evans', text:'I\'ve been thinking about you.' },
    { day:13, hour:7, minLevel:5, from:'sarah', text:'Since when?' },
    { day:13, hour:7, minLevel:5, from:'evans', text:'Since you walked out of here last night.' },
    { day:13, hour:8, minLevel:5, from:'sarah', text:'I\'m in the elevator.' },
    { day:13, hour:8, minLevel:5, from:'evans', text:'I know. I\'m watching the camera feed.' },
    { day:13, hour:8, minLevel:5, from:'sarah', text:'Richard.' },
    { day:13, hour:8, minLevel:5, from:'evans', text:'Come straight up. Don\'t stop at your desk.', playerAlert:'Sarah bypassed her floor and went directly to the 11th.' },

    { day:15, hour:22, minLevel:5, from:'sarah', text:'He asked me something tonight.' },
    { day:15, hour:22, minLevel:5, from:'evans', text:'And?' },
    { day:15, hour:22, minLevel:5, from:'sarah', text:'I didn\'t lie. Not exactly.' },
    { day:15, hour:22, minLevel:5, from:'evans', text:'You\'re getting better at this.' },
    { day:15, hour:22, minLevel:5, from:'sarah', text:'Is that a good thing?' },
    { day:15, hour:23, minLevel:5, from:'evans', text:'For us? Yes.', playerAlert:'Message sent at 11:04 PM. She was home.' },
    { day:12, hour:8, minLevel:4, from:'sarah', text:'It\'s Tuesday.' },
    { day:12, hour:8, minLevel:4, from:'evans', text:'In my office it\'s whatever I say it is.', photo:'blurred_2' },
    { day:12, hour:8, minLevel:4, from:'sarah', text:'😏' },
  ];

  // ── SARAH → PLAYER messages (she texts him too) ──────────────────────────

  const CLAIRE_CHAT = [
    { day:10, hour:14, from:'other', text:'Mr. [name] — I was wondering when someone would finally reach out. Are you able to meet? Not by phone. In person.' },
    { day:11, hour:9,  from:'player_sent', text:'Yes. When and where?' },
    { day:11, hour:11, from:'other', text:'Thursday. The Meridian Cafe on 5th. 1pm. Come alone.' },
    { day:13, hour:19, from:'other', text:'I hope the meeting was useful.' },
    { day:13, hour:19, from:'player_sent', text:'More than you know.' },
    { day:13, hour:19, from:'other', text:'Be careful with him. He is very good at making men feel like they have won.' },
  ];

  const SARAH_PLAYER_CHAT = [
    { day:1,  hour:19, from:'sarah', text:'Home in 20. Want anything?' },
    { day:1,  hour:19, playerReplies:[
        { label:'Nothing, thanks.', text:'Nothing, thanks.', reward:{} },
        { label:'"Where are you?"', text:'Where are you coming from?', reward:{alpha:1} },
      ]
    },
    { day:2,  hour:20, from:'sarah', text:'Working late. Don\'t wait up ❤' },
    { day:2,  hour:20, playerReplies:[
        { label:'Ok', text:'Okay.', reward:{cuck:2} },
        { label:'"How late exactly?"', text:'How late? It\'s already 8.', reward:{alpha:2} },
      ]
    },
    { day:3,  hour:12, from:'sarah', text:'Lunch meeting. Back at 2. Can you take in the dry cleaning?' },
    { day:3,  hour:12, playerReplies:[
        { label:'"Sure."', text:'Sure.', reward:{} },
        { label:'"Who\'s the meeting with?"', text:'Who\'s the meeting with?', reward:{alpha:1} },
      ]
    },
    { day:4,  hour:21, from:'sarah', text:'Going for drinks with Kendra. Late tonight maybe.' },
    { day:4,  hour:21, playerReplies:[
        { label:'"Be safe."', text:'Be safe.', reward:{cuck:3} },
        { label:'"Who\'s Kendra?"', text:'Who\'s Kendra exactly? You\'ve never mentioned her.', reward:{alpha:3} },
      ]
    },
    { day:7,  hour:23, from:'sarah', text:'Don\'t wait up. 😘' },
    { day:7,  hour:23, playerReplies:[
        { label:'...', text:'...', reward:{cuck:4} },
        { label:'"Call me."', text:'Call me right now.', reward:{alpha:4} },
      ]
    },
  ];

  // ── MIKE (COLLEAGUE) messages ─────────────────────────────────────────────
  const MIKE_CHAT = [
    { day:2, hour:14, from:'mike', text:'Hey, you doing okay? You seemed off today.' },
    { day:2, hour:14, playerReplies:[
        { label:'"I\'m fine."', text:'I\'m fine. Just tired.', reward:{} },
        { label:'"Not really."', text:'Not really. Something\'s going on with Sarah.', reward:{intelligence:1} },
      ]
    },
    { day:5, hour:15, from:'mike', text:'Saw your wife with Evans at the Italian place on 5th. Thought you knew.' },
    { day:5, hour:15, playerReplies:[
        { label:'"Work lunch."', text:'Yeah, it\'s a work thing.', reward:{cuck:2} },
        { label:'"When?"', text:'What time was this? What did they look like?', reward:{alpha:2, intelligence:1} },
      ]
    },
    { day:8, hour:16, from:'mike', text:'Evans promoted Sarah to senior secretary. Big pay bump apparently. HR is talking.' },
    { day:8, hour:16, playerReplies:[
        { label:'"Good for her."', text:'Good for her, I guess.', reward:{cuck:3} },
        { label:'"How long has this been going on?"', text:'Mike, be straight with me. How long?', reward:{alpha:3} },
      ]
    },
    { day:10, hour:12, from:'mike', text:'I don\'t want to be the one to say this but... you deserve to know. Evans\' office, this morning, before 8. I walked past. The blinds were drawn.' },
    { day:10, hour:12, from:'mike', text:'I\'m sorry man.' },
    { day:10, hour:12, playerReplies:[
        { label:'"I know."', text:'I know. I\'ve known for a while.', reward:{alpha:2} },
        { label:'"Thanks."', text:'Thanks for telling me.', reward:{intelligence:2} },
      ]
    },
    { day:12, hour:16, from:'mike', text:'Evans invited you to drinks Friday. I heard him on the phone.' },
    { day:12, hour:16, from:'mike', text:'Be careful. He does nothing without a reason.' },
    { day:12, hour:16, playerReplies:[
        { label:'"I know what I\'m doing."', text:'I know what I\'m doing.', reward:{alpha:2} },
        { label:'"What would you do?"', text:'What would you do in my position?', reward:{intelligence:1} },
      ]
    },
    { day:14, hour:18, from:'mike', text:'She came in today with a new necklace.' },
    { day:14, hour:18, from:'mike', text:'Half the office noticed. Nobody said anything.' },
    { day:14, hour:18, playerReplies:[
        { label:'"I\'m handling it."', text:'I\'m handling it.', reward:{alpha:1} },
        { label:'"..."', text:'...', reward:{cuck:2} },
      ]
    },
    { day:10, hour:12, playerReplies:[
        { label:'"I know."', text:'I know. I\'ve known for a while.', reward:{alpha:2} },
        { label:'"Thanks."', text:'Thanks for telling me.', reward:{intelligence:2} },
      ]
    },
  ];

  // ── SOCIAL MEDIA APP — "Prestige" (Instagram-like) ────────────────────────
  const SARAH_POSTS = [
    { day:1, minLevel:0, photo:null, emoji:'😊', caption:'Beautiful Monday morning! Coffee first, then everything else. ☕', likes:24, time:'08:32' },
    { day:2, minLevel:0, photo:null, emoji:'💼', caption:'Late lunch. Meridian has the best view in the city. #WorkLife', likes:31, time:'13:45' },
    { day:4, minLevel:1, photo:null, emoji:'🥂', caption:'Team dinner was amazing. So grateful for this company 💕', likes:47, time:'21:15', tagged:'@MeridianCapital' },
    { day:5, minLevel:1, photo:'sarah_happy', caption:'Good things are happening 😌✨', likes:62, time:'18:02' },
    { day:7, minLevel:2, photo:null, emoji:'🌸', caption:'When someone makes you feel seen.', likes:89, time:'22:40', comment:'Someone commented: "Who is he?? 😍"' },
    { day:9, minLevel:2, photo:'sarah_suspicious', caption:'Dressed up for no reason 💋', likes:114, time:'19:30' },
    { day:11, minLevel:3, photo:null, emoji:'🔥', caption:'Some weeks change you. This was one of them.', likes:143, time:'23:12' },
  ];

  // ── GALLERY — unlockable photos player has "found" ────────────────────────
  const GALLERY_ITEMS = [
    { id:'hotel_keycard', label:'Meridian Hotel keycard', type:'item',  unlocked:()=>GameState.getFlag('foundKeycard'),    img:null, desc:'Room 1147. Date: 3 weeks ago.' },
    { id:'pi_photo_1',    label:'P.I. Photo — Wednesday',type:'photo', unlocked:()=>GameState.getFlag('hasPIReport'),     img:'sarah_neutral',    desc:'11:43 AM. Meridian Hotel lobby. Together.' },
    { id:'pi_photo_2',    label:'P.I. Photo — Thursday', type:'photo', unlocked:()=>GameState.getFlag('hasPIReport'),     img:'sarah_suspicious', desc:'7:18 PM. His apartment building.' },
    { id:'phone_screen_1',label:'Screenshot — Evans chat',type:'photo',unlocked:()=>GameState.getCounter('officeEncounters')>=3, img:'sarah_happy', desc:'Saved from her phone.' },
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
          <span id="phone-screen-title">Messages</span>
          <button id="phone-close-btn">✕</button>
        </div>
        <div id="phone-body"></div>
        <div id="phone-nav">
          <button class="pnav-btn active" data-app="messages"><span class="pnav-ico">💬</span><span class="pnav-lbl">Messages</span></button>
          <button class="pnav-btn" data-app="social"><span class="pnav-ico">📸</span><span class="pnav-lbl">Prestige</span></button>
          <button class="pnav-btn" data-app="gallery"><span class="pnav-ico">🗂</span><span class="pnav-lbl">Evidence</span></button>
          <button class="pnav-btn" data-app="research"><span class="pnav-ico">🔍</span><span class="pnav-lbl">Search</span></button>
          <button class="pnav-btn" data-app="bank"><span class="pnav-ico">💰</span><span class="pnav-lbl">Bank</span></button>
        </div>
      </div>
    `;
    modal.addEventListener('click', e => { if(e.target===modal) hide(); });
    document.getElementById('phone-close-btn', modal)?.addEventListener('click', hide);
    document.body.appendChild(modal);
    document.getElementById('phone-close-btn')?.addEventListener('click', hide);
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
    const title = { messages:'Messages', social:'Prestige', gallery:'Evidence', research:'Search', bank:'Bank' };
    const titleEl = document.getElementById('phone-screen-title');
    if (titleEl) titleEl.textContent = title[app] || app;
    const body = document.getElementById('phone-body');
    if (!body) return;
    switch(app) {
      case 'messages': renderMessages(body); break;
      case 'social':   renderSocial(body);   break;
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
      { key:'sarah_player', contact:`${wName} (Wife)`, avatar:'sarah_avatar',
        unread:!_readThreads.sarah_player,
        preview: (() => {
          const msgs = getAvailableMessages(SARAH_PLAYER_CHAT).filter(m=>m.from);
          return msgs.length ? msgs[msgs.length-1].text.substring(0,35)+'...' : 'No messages yet';
        })(), locked: false },
      { key:'evans', contact:'Richard Evans', avatar:'boss_avatar',
        unread:!_readThreads.evans && found,
        preview: found
          ? (() => {
              const msgs = getAvailableMessages(SARAH_EVANS_CHAT);
              return msgs.length ? `"${msgs[msgs.length-1].text.substring(0,32)}..."` : 'No messages';
            })()
          : '🔒 Locked — find her phone',
        locked: !found },
      { key:'claire', contact:'Claire Novak', avatar:'colleague_avatar',
        unread: GameState.getFlag('clairePlotUnlocked') && !_readThreads.claire,
        preview: GameState.getFlag('clairePlotUnlocked')
          ? '"Are you able to meet? Not by phone. In person."'
          : '🔒 Alpha route only',
        locked: !GameState.getFlag('clairePlotUnlocked') },
    { key:'mike', contact:'Mike (Work)', avatar:'colleague_avatar',
        unread:!_readThreads.mike,
        preview: (() => {
          const msgs = getAvailableMessages(MIKE_CHAT).filter(m=>m.from);
          return msgs.length ? msgs[msgs.length-1].text.substring(0,35)+'...' : 'No messages yet';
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
    const pName  = GameState.get('player.name');
    let thread, contactName, contactAvatar;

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
        <span class="thread-status">${key==='evans'?'📵 Hacked':'Online'}</span>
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
          replyDiv.innerHTML = `<div class="reply-prompt">Choose your reply:</div>` +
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
          content += `<div class="photo-bubble locked-photo">🔒 Image locked<br><small>Reach corruption level 4</small></div>`;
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
    UIRenderer.notify('Replied', reply.label);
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
      body.innerHTML += `<div class="phone-empty">No posts yet. Sarah hasn't posted anything.</div>`;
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
            <button class="conv-back" data-action="back-to-gallery">◀ Gallery</button>
            <span>${item.label}</span>
          </div>
          ${item.img ? `<img src="assets/chars/${item.img}.jpg" style="width:100%;max-height:260px;object-fit:contain;background:#000;">` : '<div style="height:120px;display:flex;align-items:center;justify-content:center;font-size:48px">🗝</div>'}
          <div style="padding:14px;font-size:12px;color:#c4aab8;line-height:1.7">${item.desc}</div>
          ${item.type==='photo' ? `<div style="padding:0 14px;font-size:10px;color:#665060">Added to evidence file. Usable for confrontation.</div>` : ''}
        `;
      });
      grid.appendChild(div);
    });
    body.appendChild(grid);
  };

  // ── RESEARCH ──────────────────────────────────────────────────────────────
  const renderResearch = (body) => {
    const items = [
      { label:'Richard Evans — LinkedIn profile',   done:GameState.getFlag('researchedEvans'),
        action:()=>{ GameState.setFlag('researchedEvans',true); GameState.addStat('player','intelligence',2); } },
      { label:'Meridian Capital — employee list',   done:GameState.getFlag('researchedMeridian'),
        action:()=>{ GameState.setFlag('researchedMeridian',true); GameState.addStat('player','intelligence',1); } },
      { label:'Private investigator — local firms', done:GameState.getFlag('researchedPI'),
        action:()=>{ GameState.setFlag('researchedPI',true); GameState.addStat('player','alpha',1); } },
      { label:'Divorce lawyer consultation',        done:GameState.getFlag('researchedLawyer'),
        action:()=>{ GameState.setFlag('researchedLawyer',true); GameState.addStat('player','alpha',3); } },
      { label:'How to access locked phone',         done:GameState.getFlag('researchedPhoneHack'),
        action:()=>{ GameState.setFlag('researchedPhoneHack',true); UIRenderer.notify('Tip','Wait for her to leave the phone unlocked.'); } },
      { label:'Hidden camera laws — your state',    done:GameState.getFlag('researchedCamLaw'),
        action:()=>{ GameState.setFlag('researchedCamLaw',true); GameState.addStat('player','intelligence',1); } },
    ];

    body.innerHTML = `<div style="padding:14px">
      <div class="search-bar">🔍 <input placeholder="Search..." style="background:none;border:none;color:#ddd;outline:none;flex:1;font-size:13px" readonly></div>
    </div>`;

    items.forEach((item,i) => {
      const div = document.createElement('div');
      div.className = 'research-item' + (item.done?' done':'');
      div.innerHTML = `<span>${item.done?'✓ ':''} ${item.label}</span>
        ${!item.done ? `<button class="phone-sm-btn" id="rsb${i}">Search</button>` : '<span style="color:#4a7a4a;font-size:11px">Found</span>'}`;
      body.querySelector('div').appendChild(div);
      if (!item.done) {
        div.querySelector(`#rsb${i}`)?.addEventListener('click', ()=>{
          item.action();
          UIRenderer.notify('Research',`"${item.label}" — saved.`);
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
        <div class="bank-card-label">CHECKING ACCOUNT</div>
        <div class="bank-balance">$${s.money.toLocaleString()}</div>
        <div class="bank-debt-line">Loan balance: <span style="color:#c8426a">$${s.debt.toLocaleString()}</span></div>
      </div>
      <div style="padding:0 14px">
        <div class="bank-section-title">RECENT TRANSACTIONS</div>
        <div class="bank-tx"><span>Salary deposit</span><span style="color:#6ecf8a">+$200</span></div>
        <div class="bank-tx"><span>Meridian Loan repayment</span><span style="color:#c8426a">-$50</span></div>
        <div class="bank-tx"><span>Groceries</span><span style="color:#c8426a">-$40</span></div>
        <div class="bank-tx"><span>Coffee (x3)</span><span style="color:#c8426a">-$12</span></div>
        <div class="bank-section-title" style="margin-top:14px">ACTIONS</div>
        <button class="phone-action-btn" id="pay-debt-btn">Pay Loan — $500 minimum</button>
        <div style="margin-top:8px;font-size:10px;color:#665060;text-align:center">
          Paying off debt unlocks new locations and options.
        </div>
      </div>
    `;
  };

  const payDebt = () => {
    const s = GameState.getFullState();
    if (s.money < 500) { UIRenderer.notify('Insufficient','You need $500 minimum.'); return; }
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
    show, hide, switchApp, renderMessages, renderSocial,
    renderGallery, renderResearch, renderBank,
    openThread, sendReply, payDebt, checkNotifications,
    pushNotification, buildModal, _applyReward
  };
})();

if(typeof window!=='undefined') window.PhoneSystem = PhoneSystem;
