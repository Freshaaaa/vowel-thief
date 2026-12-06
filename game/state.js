// Vowel Thief — state: the game's constants, its live state, and the small
// helpers every other file uses. One game is 10 cases. Each case shows a
// word with every vowel stolen (consonants only) plus a clue; the player
// restores the vowels before the escape timer runs out.

var VOWELS = ['A', 'E', 'I', 'O', 'U'];
var CASES_PER_GAME = 10;
var START_LIVES = 3;
var START_HINTS = 2;
// A game deals 3 easy, 4 medium, 3 hard cases, in that order: the hunt gets
// harder as the thief runs. Harder words pay more and allow more time.
var TIER_DEAL = [3, 4, 3];
var TIER_TIME = { 1: 25, 2: 30, 3: 40 }; // seconds per word
var TIER_BASE = { 1: 100, 2: 150, 3: 200 }; // base points per word
// Combo multiplier from the streak: x1 at 0-2, x2 at 3-5, x3 at 6+.
function comboMult(streak) { return Math.min(3, 1 + Math.floor(streak / 3)); }
// Cases 3, 6 and 9 (one per tier) are anagrams: unscramble the stolen word
// instead of filling its vowels. The chase stays one game, two ways to hunt.
function caseMode(caseIndex) { return (caseIndex % 3 === 2) ? 'anagram' : 'vowels'; }
// Each case is a stop on the chase; the word's category picks the location.
var LOCATIONS = {
  ANIMAL: 'The Zoo', FOOD: 'The Bakery', FRUIT: 'The Market', PLACE: 'The Museum',
  JOB: 'The Office', NATURE: 'The Park', THING: 'The Workshop', SPORT: 'The Stadium',
  VEHICLE: 'The Garage', MUSIC: 'The Concert Hall', GEM: 'The Jeweller',
  SPACE: 'The Observatory', BODY: 'The Hospital'
};
function locationFor(category) { return LOCATIONS[category] || 'The Streets'; }

var state = {
  score: 0,
  streak: 0,
  bestStreak: 0,
  bestMult: 1,
  lives: START_LIVES,
  hints: START_HINTS,
  hintsUsed: 0,
  caseIndex: 0,
  words: [],        // the 10 cases for this game
  results: [],      // per case: 'pending' | 'current' | 'solved' | 'failed'
  word: '',         // current word
  tier: 1,          // current word's tier
  mode: 'vowels',   // 'vowels' (fill the blanks) or 'anagram' (unscramble)
  filled: [],       // vowel typed into each blank, or null
  blankPos: [],     // indices in the word that are blanks
  selected: 0,      // which blank is selected
  build: [],        // anagram: letters placed in the build row, or null
  bank: [],         // anagram: { ch, used } for each shuffled letter
  timeLeft: TIER_TIME[1],
  timeLimit: TIER_TIME[1],
  timer: null,
  locked: false,    // true while feedback shows, input ignored
  attempts: 0,      // checkWord calls (for accuracy)
  solved: 0,        // words solved
  soundOn: true,
  best: 0
};

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function isVowel(ch) { return VOWELS.indexOf(ch) !== -1; }

function loadBest() {
  try { state.best = parseInt(localStorage.getItem('vowel-thief-best') || '0', 10) || 0; }
  catch (e) { state.best = 0; }
}

function saveBest() {
  if (state.score > state.best) {
    state.best = state.score;
    try { localStorage.setItem('vowel-thief-best', String(state.best)); } catch (e) { /* ignore */ }
  }
}
