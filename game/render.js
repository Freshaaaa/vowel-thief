// Vowel Thief — render: everything the player sees. It paints the screens,
// the word tiles, the HUD, the case dots, the timer and the feedback line.
// It never decides game rules; it only shows the state.

function $(id) { return document.getElementById(id); }

function showScreen(name) {
  $('screen-start').classList.toggle('hidden', name !== 'start');
  $('screen-game').classList.toggle('hidden', name !== 'game');
  $('screen-end').classList.toggle('hidden', name !== 'end');
}

// ---------- vowel mode: the word as tiles, blanks for the stolen vowels ----------

function buildTiles() {
  // Show the vowel tiles and tray, hide the anagram area.
  $('word-row').classList.remove('hidden');
  $('vowel-tray').classList.remove('hidden');
  $('anagram-area').classList.add('hidden');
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

// ---------- HUD, dots, timer, feedback ----------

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

function paintTimer() {
  var fill = $('timer-fill');
  fill.style.width = (state.timeLeft / state.timeLimit * 100) + '%';
  fill.classList.toggle('low', state.timeLeft <= 8);
  $('timer-text').textContent = Math.ceil(state.timeLeft) + 's';
}
