# Vowel Thief

A word game for make.fun's "Build a Word Game People Want to Play" bounty.

## The game

A thief stole every vowel in town. Each case is a word with its vowels
stolen — only the consonant skeleton is left — plus a clue. Restore the
vowels to solve the word before the thief escapes.

- **Read the clue**, then fill the blanks: click a blank and a vowel, or
  just type A E I O U on the keyboard. Backspace clears a blank.
- **Beat the thief**: 25/30/40 seconds per word by tier. Wrong words
  cost a life (3 lives). Ten cases per game — 3 easy, 4 medium, 3 hard —
  and harder words pay more. Solving in a row builds your combo
  multiplier up to ×3. Stuck? You have 2 hints per game; a hint reveals
  one vowel (or places one letter in an anagram) for free.
- **Watch for anagrams**: cases 3, 6 and 9 are scrambled — the thief
  jumbled the whole word. Click the letters in order to rebuild it, or
  just type the word. Each case is a stop on the chase (the word's
  category picks the location, from The Bakery to The Observatory).
- **Best score** is saved on your device, and the game plays little
  beeps (sound toggle on the start screen).
- **The twist**: you never see the word — only its skeleton and a clue.
  Every guess is deduction, not spelling.

## Play

Serve `game/` with any static server and open `game/index.html`
in desktop Chrome. No build step, no network request.

```
node serve.ts   # or: python3 -m http.server -d game
```

## Files

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` via the vendored library.
- `game/index.html` — the page: start screen, game screen, end screen.
- `game/styles.css` — detective-noir styling.
- `game/words.js` — the word list: 150 words, each with a clue, a
  difficulty tier (1-3) and a category. A game deals 3/4/3 across tiers.
- `game/state.js` — the game's constants (tiers, timers, points, combo),
  its live state, and the small helpers every other file uses.
- `game/sound.js` — WebAudio beeps, no files; silent when audio is
  unavailable, mutable from the start screen.
- `game/render.js` — everything the player sees: the screens, the word
  tiles, the HUD, the case dots, the timer and the feedback line.
- `game/anagram.js` — the second way to hunt: cases 3, 6 and 9 jumble the
  whole word, so the player rebuilds it letter by letter from the bank.
- `game/game.js` — game flow: dealing the cases, reading the player's
  input, checking words, and ending the hunt.
- `screenshots/` — 4 real renders: the start screen showing a word
  mid-solve, a round in progress, a correct answer, and the end screen.
- `vendor/makefun-game.ts` — the dossier library, copied unchanged
  from the competition kit.

## License

MIT. See `LICENSE`.
