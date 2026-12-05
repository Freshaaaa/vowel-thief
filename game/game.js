// Vowel Thief — game logic. One game is 10 cases. Each case shows a word with
// every vowel stolen (consonants only) plus a clue; the player restores the
// vowels before the escape timer runs out. Wrong words cost a life.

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
  filled: [],       // vowel typed into each blank, or null
  blankPos: [],     // indices in the word that are blanks
  selected: 0,      // which blank is selected
  timeLeft: TIER_TIME[1],
  timeLimit: TIER_TIME[1],
  timer: null,
  locked: false,    // true while feedback shows, input ignored
  attempts: 0,      // checkWord calls (for accuracy)
  solved: 0         // words solved
};

function $(id) { return document.getElementById(id); }

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function isVowel(ch) { return VOWELS.indexOf(ch) !== -1; }

// ---------- screens ----------

function showScreen(name) {
  $('screen-start').classList.toggle('hidden', name !== 'start');
  $('screen-game').classList.toggle('hidden', name !== 'game');
  $('screen-end').classList.toggle('hidden', name !== 'end');
}

// ---------- game flow ----------

function startGame() {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.bestMult = 1;
  state.lives = START_LIVES;
  state.hints = START_HINTS;
  state.hintsUsed = 0;
  state.caseIndex = 0;
  state.attempts = 0;
  state.solved = 0;
  // Deal 3 easy, 4 medium, 3 hard: shuffle within each tier, take the deal.
  state.words = [];
  for (var t = 1; t <= 3; t++) {
    var pool = shuffle(WORDS.filter(function (x) { return x.t === t; }));
    state.words = state.words.concat(pool.slice(0, TIER_DEAL[t - 1]));
  }
  state.results = state.words.map(function () { return 'pending'; });
  showScreen('game');
  nextWord();
}

function nextWord() {
  if (state.caseIndex >= state.words.length) { endGame(true); return; }
  var entry = state.words[state.caseIndex];
  state.word = entry.w;
  state.tier = entry.t || 1;
  state.blankPos = [];
  for (var i = 0; i < state.word.length; i++) {
    if (isVowel(state.word[i])) state.blankPos.push(i);
  }
  state.filled = state.blankPos.map(function () { return null; });
  state.selected = 0;
  state.timeLimit = TIER_TIME[state.tier];
  state.timeLeft = state.timeLimit;
  state.locked = false;
  state.results[state.caseIndex] = 'current';
  $('clue-text').textContent = entry.c;
  // Case file: category, length and how many vowels were stolen.
  $('case-file').textContent = (entry.k || 'WORD') + ' · ' + state.word.length +
    ' LETTERS · ' + state.blankPos.length + ' VOWELS STOLEN · TIER ' + state.tier;
  setMessage('', '');
  buildTiles();
  updateHUD();
  startTimer();
}

function buildTiles() {
  var row = $('word-row');
  row.innerHTML = '';
  var blankIdx = 0;
  for (var i = 0; i < state.word.length; i++) {
    var tile = document.createElement('div');
    tile.className = 'tile';
    if (isVowel(state.word[i])) {
      tile.classList.add('blank');
      tile.dataset.blank = String(blankIdx);
      tile.textContent = '';
      (function (b) {
        tile.addEventListener('click', function () { onTileClick(b); });
      })(blankIdx);
      blankIdx++;
    } else {
      tile.textContent = state.word[i];
    }
    row.appendChild(tile);
  }
  paintSelection();
}

function paintSelection() {
  var tiles = document.querySelectorAll('#word-row .tile.blank');
  tiles.forEach(function (tile, i) {
    tile.classList.toggle('selected', i === state.selected && !state.locked);
    tile.classList.toggle('filled', state.filled[i] !== null);
    // A blank that becomes empty again (cleared, or cleared after a wrong
    // answer) must show empty: leaving the old letter on it lies to the
    // player. Feedback colours are also cleared here; the retry starts clean.
    tile.classList.remove('wrong');
    tile.classList.remove('correct');
    tile.textContent = state.filled[i] !== null ? state.filled[i] : '';
  });
}

function onTileClick(blankIdx) {
  if (state.locked) return;
  // Clicking a filled blank clears it; clicking an empty one selects it.
  if (state.filled[blankIdx] !== null) {
    state.filled[blankIdx] = null;
    paintSelection();
  } else {
    state.selected = blankIdx;
    paintSelection();
  }
}

// ---------- input ----------

function fillVowel(v) {
  if (state.locked) return;
  // Fill the selected blank, or the first empty one if the selected is taken.
  var target = state.selected;
  if (state.filled[target] !== null) {
    target = state.filled.indexOf(null);
    if (target === -1) return;
  }
  state.filled[target] = v;
  // Move the selection to the next empty blank.
  var next = state.filled.indexOf(null);
  state.selected = next === -1 ? target : next;
  paintSelection();
  if (state.filled.indexOf(null) === -1) {
    setTimeout(checkWord, 250);
  }
}

function clearBlank() {
  if (state.locked) return;
  var target = state.selected;
  if (state.filled[target] === null) {
    // Find the last filled blank and clear that instead.
    for (var i = state.filled.length - 1; i >= 0; i--) {
      if (state.filled[i] !== null) { target = i; break; }
    }
  }
  if (state.filled[target] !== null) {
    state.filled[target] = null;
    state.selected = target;
    paintSelection();
  }
}

// ---------- hint ----------

function useHint() {
  if (state.locked) return;
  if (state.hints <= 0) return;
  var empty = [];
  for (var i = 0; i < state.filled.length; i++) {
    if (state.filled[i] === null) empty.push(i);
  }
  if (empty.length === 0) return;
  var pick = empty[Math.floor(Math.random() * empty.length)];
  state.filled[pick] = state.word[state.blankPos[pick]];
  state.hints--;
  state.hintsUsed++;
  state.selected = pick;
  paintSelection();
  updateHUD();
  setMessage('Hint: one vowel revealed — ' + state.hints + ' left.', '');
  if (state.filled.indexOf(null) === -1) {
    setTimeout(checkWord, 250);
  }
}

// ---------- checking ----------

function checkWord() {
  if (state.locked) return;
  if (state.filled.indexOf(null) !== -1) return;
  state.attempts++;
  var wrong = [];
  for (var i = 0; i < state.blankPos.length; i++) {
    if (state.filled[i] !== state.word[state.blankPos[i]]) wrong.push(i);
  }
  if (wrong.length === 0) onCorrect();
  else onWrong(wrong);
}

function onCorrect() {
  state.locked = true;
  stopTimer();
  var mult = comboMult(state.streak);
  var points = (TIER_BASE[state.tier] + Math.round(state.timeLeft) * 5) * mult;
  state.score += points;
  state.streak++;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  var newMult = comboMult(state.streak);
  if (newMult > state.bestMult) state.bestMult = newMult;
  state.solved++;
  state.results[state.caseIndex] = 'solved';
  document.querySelectorAll('#word-row .tile.blank').forEach(function (t) {
    t.classList.remove('selected');
    t.classList.add('correct');
  });
  setMessage('Correct! +' + points + ' points' + (mult > 1 ? ' (combo ×' + mult + ')' : '') +
    ' — the word is ' + state.word + '.', 'good');
  updateHUD();
  setTimeout(function () {
    state.caseIndex++;
    nextWord();
  }, 1200);
}

function onWrong(wrong) {
  state.locked = true;
  stopTimer();
  state.lives--;
  state.streak = 0;
  var tiles = document.querySelectorAll('#word-row .tile.blank');
  wrong.forEach(function (i) { tiles[i].classList.add('wrong'); });
  setMessage('Wrong vowels! You lose a life — fix the red letters.', 'bad');
  updateHUD();
  setTimeout(function () {
    if (state.lives <= 0) { endGame(false); return; }
    wrong.forEach(function (i) { state.filled[i] = null; });
    state.selected = wrong[0];
    state.locked = false;
    state.timeLeft = state.timeLimit;
    setMessage('', '');
    paintSelection();
    startTimer();
  }, 900);
}

function onTimeout() {
  state.locked = true;
  stopTimer();
  state.lives--;
  state.streak = 0;
  state.results[state.caseIndex] = 'failed';
  // Reveal the word so the player learns it.
  var tiles = document.querySelectorAll('#word-row .tile.blank');
  tiles.forEach(function (t, i) {
    t.textContent = state.word[state.blankPos[i]];
    t.classList.add('wrong');
  });
  setMessage("Time's up! The thief escaped with " + state.word + '.', 'bad');
  updateHUD();
  setTimeout(function () {
    if (state.lives <= 0) { endGame(false); return; }
    state.caseIndex++;
    nextWord();
  }, 1500);
}

// ---------- timer ----------

function startTimer() {
  stopTimer();
  paintTimer();
  state.timer = setInterval(function () {
    state.timeLeft -= 0.1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      paintTimer();
      onTimeout();
    } else {
      paintTimer();
    }
  }, 100);
}

function stopTimer() {
  if (state.timer !== null) { clearInterval(state.timer); state.timer = null; }
}

function paintTimer() {
  var fill = $('timer-fill');
  fill.style.width = (state.timeLeft / state.timeLimit * 100) + '%';
  fill.classList.toggle('low', state.timeLeft <= 8);
  $('timer-text').textContent = Math.ceil(state.timeLeft) + 's';
}

// ---------- HUD / end ----------

function paintDots() {
  var dots = $('case-dots');
  if (!dots) return;
  dots.innerHTML = '';
  state.results.forEach(function (r, i) {
    var d = document.createElement('span');
    d.className = 'case-dot ' + r;
    d.textContent = String(i + 1);
    dots.appendChild(d);
  });
}

function updateHUD() {
  $('hud-score').textContent = state.score;
  $('hud-combo').textContent = '×' + comboMult(state.streak);
  $('hud-lives').textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, START_LIVES - state.lives));
  $('hud-case').textContent = (Math.min(state.caseIndex + 1, CASES_PER_GAME)) + ' / ' + CASES_PER_GAME;
  var hintBtn = $('btn-hint');
  if (hintBtn) {
    hintBtn.textContent = 'HINT — reveal a vowel (' + state.hints + ' left)';
    hintBtn.disabled = state.hints <= 0 || state.locked;
  }
  paintDots();
}

function setMessage(text, kind) {
  var m = $('message');
  m.textContent = text;
  m.className = 'message' + (kind ? ' ' + kind : '');
}

function endGame(finished) {
  stopTimer();
  $('end-title').textContent = finished ? 'CASE CLOSED!' : 'THE THIEF ESCAPED!';
  $('end-subtitle').textContent = finished
    ? 'The thief is behind bars. Every vowel is home.'
    : 'He got away with the vowels this time. Try again, detective.';
  $('end-score').textContent = state.score;
  $('end-solved').textContent = state.solved + ' / ' + CASES_PER_GAME;
  $('end-combo').textContent = '×' + state.bestMult;
  $('end-hints').textContent = state.hintsUsed;
  $('end-accuracy').textContent = state.attempts === 0
    ? '—'
    : Math.round(state.solved / state.attempts * 100) + '%';
  showScreen('end');
}

// ---------- wiring ----------

$('btn-start').addEventListener('click', startGame);
$('btn-again').addEventListener('click', startGame);
$('btn-hint').addEventListener('click', useHint);

document.querySelectorAll('#vowel-tray .vowel-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { fillVowel(btn.dataset.vowel); });
});

document.addEventListener('keydown', function (e) {
  if ($('screen-game').classList.contains('hidden')) return;
  var key = e.key.toUpperCase();
  if (VOWELS.indexOf(key) !== -1) { fillVowel(key); e.preventDefault(); }
  else if (e.key === 'Backspace') { clearBlank(); e.preventDefault(); }
  else if (e.key === 'Enter') { checkWord(); e.preventDefault(); }
});
