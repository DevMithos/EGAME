// ── CALENDAR & SPECIAL EVENTS ────────────────────────────────────────────────
// Tracks special days (anniversary, birthday, holidays) that trigger unique
// events. Also handles relationship decay over time based on corruption.
// ─────────────────────────────────────────────────────────────────────────────

const CalendarSystem = (() => {

  // ── SPECIAL DAYS (by day number) ──────────────────────────────────────────
  const SPECIAL_DAYS = {
    7:  { id:'anniversary',  title:'Wedding Anniversary', icon:'💍',
          desc:'Today is your wedding anniversary.' },
    14: { id:'sarah_bday',   title:"Sarah's Birthday",    icon:'🎂',
          desc:"It's Sarah's birthday today." },
    21: { id:'evans_gala',   title:'Company Gala',        icon:'🥂',
          desc:'Meridian Capital hosts its annual gala tonight.' },
    30: { id:'month_mark',   title:'One Month',           icon:'📅',
          desc:'A month since you woke up to this new reality.' },
  };

  // ── SPECIAL DAY SCENES ────────────────────────────────────────────────────
  const SCENES = {
    anniversary: () => {
      const wn = GameState.get('wife.name');
      const lvl = GameState.getCorruptionLevel();
      if (lvl >= 3) {
        return {
          bg:'living', bgImg:'assets/bg/living.jpg',
          image:'assets/chars/sarah_suspicious.jpg',
          narrator:`Your wedding anniversary. You bought flowers. ${wn} comes home at 11 PM.`,
          dialogues:[
            { char:'player', text:'"...I made dinner. Hours ago."' },
            { char:'wife',   text:'"Oh. God. The anniversary. I completely forgot."' },
            { char:'player', text:'"You forgot."' },
            { char:'wife',   text:'"Work has been insane. I\'m sorry."' },
            { char:'player', text:'"(She smells like his cologne. On your anniversary.)"' },
          ],
          actions:[
            { label:'Say nothing. Eat alone.', icon:'🍽',
              onClick:()=>{ GameState.addStat('player','cuck',8); finishSpecial('anniversary'); } },
            { label:'"Who were you with?"', icon:'😤',
              onClick:()=>{ GameState.addStat('player','alpha',5); finishSpecial('anniversary'); } },
          ]
        };
      }
      return {
        bg:'living', bgImg:'assets/bg/living.jpg',
        image:'assets/chars/sarah_happy.jpg',
        narrator:`Your wedding anniversary. ${wn} actually remembered — there's a card on the table.`,
        dialogues:[
          { char:'wife',   text:'"Happy anniversary. Four years."' },
          { char:'player', text:'"Four years."' },
          { char:'wife',   text:'"...Things have been strange lately. I know. Let\'s have a nice night."' },
        ],
        actions:[
          { label:'Have a nice evening together.', icon:'❤',
            onClick:()=>{ GameState.addStat('wife','love',8); finishSpecial('anniversary'); } },
        ]
      };
    },

    sarah_bday: () => {
      const wn = GameState.get('wife.name');
      const lvl = GameState.getCorruptionLevel();
      return {
        bg:'living', bgImg:'assets/bg/living.jpg',
        image: lvl >= 3 ? 'assets/chars/sarah_seductive.jpg' : 'assets/chars/sarah_happy.jpg',
        narrator:`${wn}'s birthday. ${lvl >= 3 ? 'She got an expensive necklace. You didn\'t buy it.' : 'You planned a small celebration.'}`,
        dialogues: lvl >= 3 ? [
          { char:'player', text:'"That necklace is new."' },
          { char:'wife',   text:'"A gift. From the office."' },
          { char:'player', text:'"(That\'s a $3,000 necklace. From \'the office.\')"' },
        ] : [
          { char:'wife',   text:'"You remembered! That\'s sweet."' },
          { char:'player', text:'"Of course I did. Happy birthday."' },
        ],
        actions:[
          { label:'Continue', icon:'▶',
            onClick:()=>{
              if(lvl>=3){ GameState.addStat('player','cuck',6); GameState.addStat('wife','corruption',4); }
              else GameState.addStat('wife','love',6);
              finishSpecial('sarah_bday');
            } },
        ]
      };
    },

    evans_gala: () => {
      const wn = GameState.get('wife.name');
      return {
        bg:'bar', bgImg:'assets/bg/bar.jpg',
        image:'assets/chars/sarah_seductive.jpg',
        narrator:`The company gala. ${wn} is going — in a dress you've never seen. Are you invited? No.`,
        dialogues:[
          { char:'wife',   text:'"It\'s a work event. Spouses aren\'t really... it\'s complicated."' },
          { char:'player', text:'"So I stay home."' },
          { char:'wife',   text:'"I\'ll be back by midnight. Probably."' },
        ],
        actions:[
          { label:'Let her go alone.', icon:'🚪',
            onClick:()=>{ GameState.addStat('player','cuck',10); GameState.addStat('wife','corruption',8); finishSpecial('evans_gala'); } },
          { label:'"I\'m coming with you."', icon:'🤵',
            onClick:()=>{ GameState.addStat('player','alpha',8); finishSpecial('evans_gala'); } },
        ]
      };
    },

    month_mark: () => {
      const lvl = GameState.getCorruptionLevel();
      const labels = ['nothing has changed','something is shifting','she\'s slipping away','she\'s already gone','you barely recognize her','she belongs to someone else'];
      return {
        bg:'study', bgImg:'assets/bg/study.jpg', image:null,
        narrator:`One month. You sit alone and take stock. In thirty days, ${labels[Math.min(lvl,5)]}.`,
        dialogues:[
          { char:'player', text:'"(How did it come to this?)"' },
        ],
        actions:[
          { label:'Continue', icon:'▶', onClick:()=>finishSpecial('month_mark') },
        ]
      };
    },
  };

  // ── CHECK FOR SPECIAL DAY ──────────────────────────────────────────────────
  const checkSpecialDay = () => {
    const day = GameState.get('time.day');
    const special = SPECIAL_DAYS[day];
    if (!special) return false;
    if (GameState.getFlag(`special_done_${special.id}`)) return false;

    const hour = GameState.get('time.hour');
    // Trigger in evening
    if (hour >= 18 && LocationEngine.current() === 'living') {
      const sceneFn = SCENES[special.id];
      if (sceneFn) {
        UIRenderer.notify(special.icon + ' ' + special.title, special.desc);
        UIRenderer.showScene(sceneFn());
        return true;
      }
    }
    return false;
  };

  const finishSpecial = (id) => {
    GameState.setFlag(`special_done_${id}`, true);
    UIRenderer.renderLocation(LocationEngine.current());
  };

  // ── RELATIONSHIP DECAY (called on new day) ─────────────────────────────────
  const applyDailyDecay = () => {
    const lvl = GameState.getCorruptionLevel();
    // Higher corruption = love decays faster
    if (lvl >= 2) {
      const decay = lvl * 2;
      const love = GameState.get('wife.stats.love');
      GameState.set('wife.stats.love', Math.max(0, love - decay));
    }
  };

  // ── UPCOMING EVENTS LIST (for UI) ──────────────────────────────────────────
  const getUpcoming = () => {
    const day = GameState.get('time.day');
    return Object.entries(SPECIAL_DAYS)
      .filter(([d]) => parseInt(d) >= day)
      .map(([d, ev]) => ({ day: parseInt(d), daysAway: parseInt(d) - day, ...ev }))
      .sort((a,b) => a.day - b.day)
      .slice(0, 3);
  };

  // Register hooks
  EventBus.on('newDay', applyDailyDecay);

  return { checkSpecialDay, finishSpecial, getUpcoming, SPECIAL_DAYS };
})();

if(typeof window!=='undefined') window.CalendarSystem = CalendarSystem;
