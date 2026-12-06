// Vowel Thief — anagram: the second way to hunt. In cases 3, 6 and 9 the
// thief jumbled the whole word, so the player rebuilds it letter by letter
// from the shuffled bank, or just types the word.

function buildAnagram() {
  // Show the anagram area, hide the vowel tiles and tray.
  $('word-row').classList.add('hidden');
  $('vowel-tray').classList.add('hidden');
  $('anagram-area').classList.remove('hidden');
  // Shuffle the word's letters; never leave them in the right order.
  var letters = shuffle(state.word.split(''));
  var guard = 0;
  while (letters.join('') === state.word && guard < 10) {
    letters = shuffle(state.word.split(''));
    guard++;
  }
  state.bank = letters.map(function (ch) { return { ch: ch, used: false }; });
  paintAnagram();
}

function paintAnagram() {
  var buildRow = $('build-row');
  buildRow.innerHTML = '';
  state.build.forEach(function (ch, i) {
    var slot = document.createElement('div');
    slot.className = 'tile build-slot' + (ch !== null ? ' filled' : '');
    slot.textContent = ch !== null ? ch : '';
    slot.dataset.slot = String(i);
    slot.addEventListener('click', function () { onBuildClick(i); });
    buildRow.appendChild(slot);
  });
  var bank = $('letter-bank');
  bank.innerHTML = '';
  state.bank.forEach(function (item, i) {
    var tile = document.createElement('div');
    tile.className = 'tile bank-tile' + (item.used ? ' used' : '');
    tile.textContent = item.ch;
    tile.dataset.bank = String(i);
    tile.addEventListener('click', function () { onBankClick(i); });
    bank.appendChild(tile);
  });
}

function onBankClick(bankIdx) {
  if (state.locked) return;
  var item = state.bank[bankIdx];
  if (!item || item.used) return;
  var slot = state.build.indexOf(null);
  if (slot === -1) return;
  item.used = true;
  state.build[slot] = item.ch;
  sfx('click');
  paintAnagram();
  if (state.build.indexOf(null) === -1) setTimeout(checkWord, 250);
}

function onBuildClick(slotIdx) {
  if (state.locked) return;
  var ch = state.build[slotIdx];
  if (ch === null) return;
  // Return the letter to the bank (the first used matching tile).
  for (var i = 0; i < state.bank.length; i++) {
    if (state.bank[i].used && state.bank[i].ch === ch) {
      state.bank[i].used = false;
      break;
    }
  }
  state.build[slotIdx] = null;
  sfx('click');
  paintAnagram();
}

// Typing a letter in anagram mode picks that letter from the bank, so the
// hunt is playable by keyboard alone: type the word to solve it.
function typeAnagramLetter(ch) {
  if (state.locked) return;
  for (var i = 0; i < state.bank.length; i++) {
    if (!state.bank[i].used && state.bank[i].ch === ch) {
      onBankClick(i);
      return;
    }
  }
}

function clearBuild() {
  if (state.locked || state.mode !== 'anagram') return;
  state.build = state.build.map(function () { return null; });
  state.bank.forEach(function (item) { item.used = false; });
  paintAnagram();
}
