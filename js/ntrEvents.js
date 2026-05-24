// ── NTR EVENT SYSTEM ─────────────────────────────────────────────────────────
// Time-gated scenes: player goes to office during work hours,
// encounters evidence of Sarah & Evans relationship.
// Corruption level increases with each encounter.
// ─────────────────────────────────────────────────────────────────────────────

const NTREvents = (() => {

  // Is it work hours and Sarah is "outside" (at Meridian)?
  const isWorkHours = () => {
    const h = GameState.get('time.hour');
    return (h >= 9 && h <= 12) || (h >= 14 && h <= 17);
  };

  const isSarahAtWork = () => GameState.get('wife.location') === 'outside';

  // Scene text based on corruption level
  const LEVEL_DATA = [
    // Level 1 — First encounter: hearing sounds, confusion
    {
      doorText: '(You press your ear to the door. Voices. Low. His and... hers?)',
      innerMonologue: [
        '(Is that... is that Sarah\'s voice?)',
        '(No. Can\'t be. She said she had reports to finish.)',
        '(...But that laugh. You\'d know that laugh anywhere.)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_neutral.jpg',
        video: null,  // optional: assets/video/office_flirt_1.mp4
        narrator: null,
        dialogues: [
          { char: 'boss',   text: '"You\'ve been working so hard, Sarah. You deserve a little... appreciation."' },
          { char: 'wife',   text: '"Mr. Evans, I... I should get back to my desk."' },
          { char: 'boss',   text: '"Richard. Call me Richard. And there\'s no rush."' },
          { char: 'wife',   text: '"...Richard."' },
        ],
        endText: '(His hand rests on her shoulder. She doesn\'t pull away.)'
      }
    },
    // Level 1 repeat — still confused
    {
      doorText: '(Again. The same sounds. You\'ve been here before.)',
      innerMonologue: [
        '(It\'s probably nothing. A TV. A phone call.)',
        '(You\'re being paranoid. Sarah wouldn\'t—)',
        '(But your heart is doing something strange in your chest.)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_neutral.jpg',
        narrator: null,
        dialogues: [
          { char: 'boss', text: '"You\'ve been avoiding me."' },
          { char: 'wife', text: '"I\'ve been busy. Work."' },
          { char: 'boss', text: '"Work. Right."' },
        ],
        endText: '(He leans close. Close enough that you could hear his voice through the wood.)'
      }
    },
    // Level 2 — Handjob phase
    {
      doorText: '(You hear your wife\'s voice. Something in it is different. Softer.)',
      innerMonologue: [
        '(What is she saying? It\'s too quiet.)',
        '(You should knock. You should open the door.)',
        '(But your hand doesn\'t move.)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_suspicious.jpg',
        narrator: '(Inside the office. The blinds are down.)',
        dialogues: [
          { char: 'boss', text: '"You don\'t have to if you don\'t want to."' },
          { char: 'wife', text: '"..."' },
          { char: 'boss', text: '"Sarah."' },
          { char: 'wife', text: '"...I want to."' },
        ],
        endText: '(Her hand moves. His breathing changes. She doesn\'t look up.)'
      }
    },
    // Level 3 — Blowjob phase
    {
      doorText: '(There is no mistaking the sound now.)',
      innerMonologue: [
        '(You knew. You\'ve known for a while now.)',
        '(But knowing and hearing are different things entirely.)',
        '(Why are you still standing here?)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_suspicious.jpg',
        video: 'assets/video/blowjob_1.mp4',  // BLOWJOB scene video
        narrator: '(The lights in his office are off except one.)',
        dialogues: [
          { char: 'boss', text: '"God, Sarah..."' },
          { char: 'wife', text: '"Mmhm."' },
        ],
        endText: '(She is kneeling on the floor in front of his desk. Her lipstick is gone.)'
      }
    },
    // Level 4 — Sex phase
    {
      doorText: '(The rhythmic sounds reach you before you even get close to the door.)',
      innerMonologue: [
        '(You know exactly what those sounds mean.)',
        '(Your wife is on the other side of this door.)',
        '(And she is not thinking about you.)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_seductive.jpg',
        video: 'assets/video/sex_1.mp4',  // SEX scene video
        narrator: '(His desk is cleared. She is there, eyes half-closed.)',
        dialogues: [
          { char: 'boss', text: '"Say it."' },
          { char: 'wife', text: '"...Please."' },
          { char: 'boss', text: '"Say it properly."' },
          { char: 'wife', text: '"Please, Richard—"' },
        ],
        endText: '(She doesn\'t say your name. She hasn\'t said your name in this room once.)'
      }
    },
    // Level 5 — Deeper submission
    {
      doorText: '(You know the sounds. You know the routine. You\'ve been here twenty times.)',
      innerMonologue: [
        '(Part of you stops walking past this floor.)',
        '(Part of you is here every day now.)',
        '(You tell yourself it\'s because you need to understand.)',
        '(You stopped believing that weeks ago.)',
      ],
      sarahPerspective: {
        image: 'assets/chars/sarah_seductive.jpg',
        video: 'assets/video/sex_2.mp4',  // SUBMISSION scene video
        narrator: '(She is wearing something you\'ve never seen before.)',
        dialogues: [
          { char: 'boss', text: '"You wore it."' },
          { char: 'wife', text: '"You told me to."' },
          { char: 'boss', text: '"Good girl."' },
          { char: 'wife', text: '"..."' },
        ],
        endText: '(She smiles at those two words. A smile you used to think was just for you.)'
      }
    },
  ];

  // Get current level data, cycle through variants
  const getLevelData = () => {
    const encounters = GameState.getCounter('officeEncounters');
    const level = GameState.getCorruptionLevel();
    // Pick appropriate entry
    const idx = Math.min(level, LEVEL_DATA.length - 1);
    return LEVEL_DATA[idx];
  };

  // ── MAIN TRIGGER: Player listens at door ──────────────────────────────────
  const triggerListenDoor = () => {
    if (!isWorkHours() || !isSarahAtWork()) {
      UIRenderer.showScene({
        bg:'office', bgImg:'assets/bg/office.jpg', image:null,
        narrator: 'The executive floor is quiet. Nothing unusual today.',
        dialogues: [],
        actions:[{id:'go_back', label:'Back', icon:'↩', onClick:()=>LocationEngine.goBack()}]
      });
      return;
    }

    const data = getLevelData();
    const wName = GameState.get('wife.name');

    // Step 1: At the door
    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg', image:null,
      narrator: `You walk down the corridor toward Evans' office. The door is closed.`,
      dialogues: [
        { char:'player', text: data.doorText },
        ...data.innerMonologue.map(t => ({ char:'player', text: t }))
      ],
      actions:[
        { id:'ntr_peek_inside',    label:'Look through the gap', icon:'👁',  onClick:()=>showPerspectiveSwitch(data, wName) },
        { id:'ntr_walk_away',      label:'Walk away',            icon:'↩',  onClick:()=>walkAway() },
      ]
    });
  };

  // ── PERSPECTIVE SWITCH: See Sarah's side ─────────────────────────────────
  const showPerspectiveSwitch = (data, wName) => {
    const sp = data.sarahPerspective;
    const wifeName = wName || 'Sarah';

    // Increment counter and possibly increase corruption
    GameState.addCounter('officeEncounters');
    const newLevel = GameState.getCorruptionLevel();
    GameState.addStat('wife','corruption', 5);
    GameState.addStat('player','cuck', 3);

    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg',
      image: sp.video ? null : sp.image,
      video: sp.video || null,
      narrator: sp.narrator || `(The gap in the door is just wide enough. You can see inside.)`,
      dialogues: sp.dialogues.map(d => ({
        ...d,
        char: d.char === 'wife' ? 'wife' : d.char
      })),
      actions:[
        { id:'ntr_keep_watching', label:'Keep watching',         icon:'👁',  onClick:()=>keepWatching(data, wifeName) },
        { id:'ntr_walk_away',     label:'Walk away in silence',  icon:'↩',  onClick:()=>walkAway() },
      ]
    });

    // Notify if level increased
    if(newLevel > 0){
      const levelNames = ['','Flirting','Handjob','Blowjob','Sex','Submission','BDSM'];
      UIRenderer.notify(
        `${wifeName}'s Corruption`,
        `Level ${newLevel}: ${levelNames[newLevel] || 'Advanced'}`
      );
    }
  };

  const keepWatching = (data, wifeName) => {
    GameState.addStat('player','cuck', 5);
    const sp = data.sarahPerspective;

    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg',
      image: sp.image,
      narrator: sp.endText,
      dialogues: [],
      actions:[
        { id:'ntr_walk_away', label:'Leave. Say nothing.', icon:'↩', onClick:()=>walkAway() },
      ]
    });
  };

  const walkAway = () => {
    const wName = GameState.get('wife.name');
    GameState.addStat('player','cuck', 1);

    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg', image:null,
      narrator: `You walk back to the elevator. Your face gives nothing away. At least — you hope it doesn\'t.`,
      dialogues:[
        { char:'player', text: `"(${wName} will be home for dinner. Like always. Like nothing happened.)"` },
      ],
      actions:[
        { id:'go_back', label:'Go back to your desk', icon:'↩',
          onClick:()=>{ LocationEngine.navigate('office_desk'); } }
      ]
    });
  };

  // ── KNOCK DOOR variant ────────────────────────────────────────────────────
  const triggerKnockDoor = () => {
    if (!isWorkHours() || !isSarahAtWork()) {
      UIRenderer.showScene({
        bg:'office', bgImg:'assets/bg/office.jpg', image:null,
        narrator: 'No one answers. The floor is empty.',
        dialogues:[],
        actions:[{id:'go_back',label:'Back',icon:'↩',onClick:()=>LocationEngine.goBack()}]
      });
      return;
    }

    const wName = GameState.get('wife.name');
    GameState.addStat('player','alpha', 2);

    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg', image:null,
      narrator: 'You knock firmly. A long pause. Then the sound of movement.',
      dialogues:[
        { char:'boss', text: '"...One moment."' },
        { char:'player', text: `"(That pause. That was a pause that meant something.)"` },
      ],
      actions:[
        { id:'ntr_door_open',   label:'Push the door open',   icon:'🚪', onClick:()=>doorOpen(wName) },
        { id:'ntr_walk_away',   label:'Walk away',            icon:'↩',  onClick:()=>walkAway() },
      ]
    });
  };

  const doorOpen = (wName) => {
    const level = GameState.getCorruptionLevel();
    GameState.addStat('player','alpha', 3);
    GameState.addStat('wife','secrecy', 8);

    // What they see depends on corruption level
    const scenes = [
      // Level 0-1: Nothing obvious
      { narrator: `${wName} is standing near the window with documents. Evans is at his desk.`,
        dlg: [
          { char:'wife', text: `"${GameState.get('player.name')}! What are you doing here?"` },
          { char:'boss', text: '"Good to meet you. ${wName} talks about you."' },
          { char:'player', text: `"(She looks... flushed. But maybe the room is warm.)"` },
        ]},
      // Level 2+: More obvious
      { narrator: `${wName} spins around. Her blouse is buttoned wrong.`,
        dlg: [
          { char:'wife', text: `"I— we were just reviewing—"` },
          { char:'boss', text: '"Your timing is unfortunate."' },
          { char:'player', text: `"(Your hands are very still. You are very calm. You have no idea how.)"` },
        ]},
    ];

    const s = level <= 1 ? scenes[0] : scenes[1];
    UIRenderer.showScene({
      bg:'office', bgImg:'assets/bg/office.jpg',
      image: level >= 2 ? 'assets/chars/sarah_suspicious.jpg' : null,
      narrator: s.narrator,
      dialogues: s.dlg,
      actions:[{id:'go_back', label:'Leave the office.', icon:'↩', onClick:()=>walkAway()}]
    });
  };

  // ── EVENT ENGINE HOOK ─────────────────────────────────────────────────────
  const handleAction = (actionId) => {
    switch(actionId){
      case 'listen_door':    triggerListenDoor(); return true;
      case 'knock_door':     triggerKnockDoor();  return true;
      case 'ntr_peek_inside':
      case 'ntr_keep_watching':
      case 'ntr_walk_away':
      case 'ntr_door_open':
        return true; // handled via onClick callbacks above
      default:
        return false;
    }
  };

  return { handleAction, triggerListenDoor, triggerKnockDoor, isWorkHours, isSarahAtWork };
})();

if(typeof window!=='undefined') window.NTREvents = NTREvents;
