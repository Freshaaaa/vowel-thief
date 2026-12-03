// Vowel Thief — game logic. One game is 10 cases. Each case shows a word with
// every vowel stolen (consonants only) plus a clue; the player restores the
// vowels before the escape timer runs out. Wrong words cost a life.

var VOWELS = ['A', 'E', 'I', 'O', 'U'];
var CASES_PER_GAME = 10;
var TIME_PER_WORD = 30; // seconds
var START_LIVES = 3;

var state = {
  score: 0,
  streak: 0,
  bestStreak: 0,
  lives: START_LIVES,
  caseIndex: 0,
  words: [],        // the 10 cases for this game
  word: '',         // current word
  filled: [],       // vowel typed into each blank, or null
  blankPos: [],     // indices in the word that are blanks
  selected: 0,      // which blank is selected
  timeLeft: TIME_PER_WORD,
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
  state.lives = START_LIVES;
  state.caseIndex = 0;
  state.attempts = 0;
  state.solved = 0;
  state.words = shuffle(WORDS).slice(0, CASES_PER_GAME);
  showScreen('game');
  nextWord();
}

function nextWord() {
  if (state.caseIndex >= state.words.length) { endGame(true); return; }
  var entry = state.words[state.caseIndex];
  state.word = entry.w;
  state.blankPos = [];
  for (var i = 0; i < state.word.length; i++) {
    if (isVowel(state.word[i])) state.blankPos.push(i);
  }
  state.filled = state.blankPos.map(function () { return null; });
  state.selected = 0;
  state.timeLeft = TIME_PER_WORD;
  state.locked = false;
  $('clue-text').textContent = entry.c;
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
    if (state.filled[i] !== null) tile.textContent = state.filled[i];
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
  var points = 100 + Math.round(state.timeLeft) * 5 + state.streak * 10;
  state.score += points;
  state.streak++;
  if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  state.solved++;
  document.querySelectorAll('#word-row .tile.blank').forEach(function (t) {
    t.classList.remove('selected');
    t.classList.add('correct');
  });
  setMessage('Correct! +' + points + ' points — the word is ' + state.word + '.', 'good');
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
    state.timeLeft = TIME_PER_WORD;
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
  fill.style.width = (state.timeLeft / TIME_PER_WORD * 100) + '%';
  fill.classList.toggle('low', state.timeLeft <= 8);
  $('timer-text').textContent = Math.ceil(state.timeLeft) + 's';
}

// ---------- HUD / end ----------

function updateHUD() {
  $('hud-score').textContent = state.score;
  $('hud-streak').textContent = '×' + state.streak;
  $('hud-lives').textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, START_LIVES - state.lives));
  $('hud-case').textContent = (Math.min(state.caseIndex + 1, CASES_PER_GAME)) + ' / ' + CASES_PER_GAME;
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
  $('end-streak').textContent = state.bestStreak;
  $('end-accuracy').textContent = state.attempts === 0
    ? '—'
    : Math.round(state.solved / state.attempts * 100) + '%';
  showScreen('end');
}

// ---------- wiring ----------

$('btn-start').addEventListener('click', startGame);
$('btn-again').addEventListener('click', startGame);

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
