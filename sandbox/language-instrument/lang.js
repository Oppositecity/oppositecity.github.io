/* ============================================================
   TUNING (sandbox, 2026-12-25)
   system:  53-EDO / cents tables. Selectable sets: maqam rast and
            bayati and dastgah shur (53-EDO steps with neutral 2nds and
            3rds), slendro (cents table, one approximation), 7-limit
            just intonation, and 53-EDO free (no snapping).
            Default: rast. The beep cipher keeps its own fixed just
            pentatonic (1 9/8 5/4 3/2 5/3 2 as 53-EDO steps 0 9 17 31 39 53).
   root Hz: 294 (the Root slider, unchanged)
   step:    53-EDO step = 22.64 c; pitch is carried in cents throughout
   why:     a language/voice piece. The owner's guideline names maqam
            and dastgah tunings for voice; speech intonation lives in
            neutral intervals, not in a piano's semitones.
   This deliberately departs from 12-TET at the owner's ask.
============================================================ */
/* ============================================================
   LANGUAGE INSTRUMENT
   Three simultaneous readings of the same keystroke:
     SPEECH  — the letter as a vocal gesture (formants, articulation)
     TONE    — the letter as a pitch (mapping + tuning, in cents)
     COUPLE  — the letter bent by its neighbours (mutual FM)
   plus PULSE (typing rhythm) and SPACE (keyboard geography).
============================================================ */

/* ---------------- linguistic tables ---------------- */

const VOWELS = 'aeiouy';

const VOWEL_FORMANTS = {
  a:{f1:730,f2:1090}, e:{f1:530,f2:1840}, i:{f1:270,f2:2290},
  o:{f1:570,f2:840},  u:{f1:300,f2:870},  y:{f1:440,f2:1900}
};

const ARTIC = {
  plosive:   'ptkbdg',
  fricative: 'fvszh',
  affricate: 'cjx',
  nasal:     'mn',
  liquid:    'lr',
  glide:     'wq'
};

function articOf(ch){
  for (const k in ARTIC) if (ARTIC[k].includes(ch)) return k;
  return 'fricative';
}
const isVowel = ch => VOWELS.includes(ch);

// English letter frequency order, most common first
const FREQ_ORDER = 'etaoinshrdlcumwfgypbvkjxqz';

const ROWS = ['qwertyuiop','asdfghjkl','zxcvbnm'];

function keyPos(ch){
  for (let r=0; r<ROWS.length; r++){
    const c = ROWS[r].indexOf(ch);
    if (c >= 0) return { x:(c + r*0.4) / 10, y:r/2 };
  }
  return { x:0.5, y:0.5 };
}

// distance between two keys on the physical board, 0..1
function keyDistance(a,b){
  const p = keyPos(a), q = keyPos(b);
  return Math.min(1, Math.hypot(p.x-q.x, (p.y-q.y)*0.6) * 1.25);
}

/* ---------------- pitch mappings ---------------- */

const MAPPINGS = {
  phonetic: ch => {
    if (isVowel(ch)) return 7 + VOWELS.indexOf(ch) * 2;
    const order = ['plosive','affricate','fricative','nasal','liquid','glide'];
    const g = articOf(ch);
    return order.indexOf(g) * 3 + (ARTIC[g].indexOf(ch) + 1);
  },
  frequency: ch => {
    const i = FREQ_ORDER.indexOf(ch);
    return i < 0 ? 0 : [0,7,4,12,9,2,16,5,11,19,3,14,21,8,23,10,1,17,6,13,24,15,22,18,20,26][i];
  },
  split: ch => isVowel(ch) ? 12 + VOWELS.indexOf(ch)*2 : (ch.charCodeAt(0)-97) % 12,
  chromatic: ch => (ch.charCodeAt(0) - 97),
  qwerty: ch => { const p = keyPos(ch); return Math.round((1-p.y)*12 + p.x*12); },
  ascii: ch => (ch.charCodeAt(0) - 97) % 24
};

/* Pitch unit is CENTS (1200 to the octave), not semitones. Every set below
   is a table of cents above the root, one octave, repeated each octave.
   53-EDO step = 1200/53 = 22.64 c. The maqam/dastgah sets are written as
   53-EDO step numbers so their neutral intervals land on real steps.     */
const EDO53 = 1200 / 53;
const e53 = steps => steps.map(k => k * EDO53);
const ji  = ratios => ratios.map(r => 1200 * Math.log2(r));

const SCALES = {
  // maqam rast: neutral 3rd (step 15 ~ 11/9, 340 c) and neutral 7th (step 46 ~ 11/6, 1042 c)
  rast:    e53([0, 9, 15, 22, 31, 39, 46]),
  // maqam bayati: neutral 2nd (step 7, 158 c ~ 12/11)
  bayati:  e53([0, 7, 13, 22, 31, 35, 44]),
  // dastgah shur: koron 2nd (step 6, 136 c), narrower than bayati's
  shur:    e53([0, 6, 13, 22, 31, 35, 44]),
  // slendro, one approximation (ensembles vary): five near-equal ~240 c steps
  slendro: [0, 240, 480, 720, 960],
  // 7-limit just intonation, the guideline's twelve ratios
  limit7:  ji([1, 8/7, 7/6, 6/5, 5/4, 4/3, 7/5, 3/2, 8/5, 5/3, 7/4, 15/8]),
  // 53-EDO free: no set, every one of the 53 steps allowed
  edo53:   null
};

/* the mappings speak in whole units (they were semitone numbers). A unit
   is 100 c before snapping to a set, so the spread is the same and the set
   decides where it lands. Free 53-EDO has no set to snap to, so there one
   unit is a Pythagorean limma, 4 steps (90.6 c): a chain that never closes
   onto a 12-note octave.                                                */
function unitsToCents(u, scaleName){
  return SCALES[scaleName] ? u * 100 : u * 4 * EDO53;
}

function quantize(cents, scaleName){
  const s = SCALES[scaleName];
  if (!s) return Math.round(cents / EDO53) * EDO53;     // plain 53-EDO steps
  const oct = Math.floor(cents / 1200), deg = cents - oct * 1200;
  let best = s[0], gap = Infinity;
  for (const n of s.concat(1200)){ const d = Math.abs(n - deg); if (d < gap){ gap = d; best = n; } }
  return oct * 1200 + best;
}

/* the scale selector shows what it plays: its degrees in cents */
function scaleCentsText(scaleName){
  const s = SCALES[scaleName];
  if (!s) return '53 steps of ' + EDO53.toFixed(1) + ' c';
  return s.map(c => Math.round(c)).join(' ') + ' c';
}

/* ---------------- state ---------------- */

const LAYERS = {
  speech: { label:'Speech', on:true,  color:'var(--speech)' },
  tone:   { label:'Tone',   on:true,  color:'var(--tone)'   },
  couple: { label:'Couple', on:true,  color:'var(--couple)' },
  pulse:  { label:'Pulse',  on:false, color:'var(--pulse)'  },
  space:  { label:'Space',  on:true,  color:'var(--space)'  }
};

const P = {
  master:   { v:0.55, min:0,   max:1,   step:0.01, name:'Volume',        group:null   },
  speechLevel:{v:0.8, min:0,   max:1,   step:0.01, name:'Level',         group:'speech' },
  voicePitch:{v:150,  min:80,  max:300, step:1,    name:'Voice pitch',   group:'speech', unit:'Hz' },
  vowelLen: { v:0.30, min:0.08,max:0.9, step:0.01, name:'Vowel length',  group:'speech', unit:'s' },
  bite:     { v:0.55, min:0,   max:1,   step:0.01, name:'Consonant bite',group:'speech' },
  toneLevel:{ v:0.9,  min:0,   max:1,   step:0.01, name:'Level',         group:'tone' },
  spread:   { v:2.6,  min:0.5, max:5,   step:0.1,  name:'Register spread',group:'tone', unit:'oct' },
  grain:    { v:1,    min:1,   max:5,   step:1,    name:'Grains / letter',group:'tone' },
  spray:    { v:0.4,  min:0,   max:1,   step:0.01, name:'Grain spray',    group:'tone' },
  scatter:  { v:0.85, min:0,   max:1,   step:0.01, name:'Visual scatter', group:'tone' },
  root:     { v:294,  min:80,  max:660, step:1,    name:'Root',          group:'tone', unit:'Hz' },
  octave:   { v:0,    min:-2,  max:2,   step:1,    name:'Register',      group:'tone', unit:'oct' },
  air:      { v:0.22, min:0,   max:1,   step:0.01, name:'Air (top partial)', group:'tone' },
  sustain:  { v:1.1,  min:0.15,max:5,   step:0.05, name:'Sustain',       group:'tone', unit:'s' },
  depth:    { v:0.45, min:0,   max:1,   step:0.01, name:'Coupling depth',group:'couple' },
  reach:    { v:3,    min:1,   max:6,   step:1,    name:'Reach (letters)',group:'couple' },
  nearBias: { v:0.6,  min:-1,  max:1,   step:0.01, name:'Near/far bias', group:'couple' },
  mutual:   { v:0.7,  min:0,   max:1,   step:0.01, name:'Mutual return', group:'couple' },
  swing:    { v:0.6,  min:0,   max:1,   step:0.01, name:'Rhythm depth',  group:'pulse' },
  width:    { v:0.85, min:0,   max:1,   step:0.01, name:'Stereo width',  group:'space' }
};

const SEL = {
  mapping: { v:'phonetic', name:'Mapping', group:'tone', opts:{
    phonetic:'Phonetic clusters', frequency:'Letter frequency', split:'Vowel / consonant',
    chromatic:'Chromatic', qwerty:'Keyboard geography', ascii:'ASCII',
    cipher:'Beep cipher (decodable)' } },
  scale:   { v:'rast', name:'Tuning', group:'tone', opts:{
    rast:'Rast (maqam, 53-EDO)', bayati:'Bayati (maqam, 53-EDO)', shur:'Shur (dastgah, 53-EDO)',
    slendro:'Slendro (gamelan, approx.)', limit7:'7-limit just', edo53:'53-EDO free (no snapping)' } },
  timbre:  { v:'reed', name:'Timbre', group:'tone', opts:{
    reed:'Reed', glass:'Glass', pluck:'Pluck', choir:'Choir',
    wood:'Wood', hollow:'Hollow', code:'Code-aware' } }
};

/* ---------------- audio ---------------- */
