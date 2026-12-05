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
  one vowel for free.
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
- `game/game.js` — game logic: tiered cases, per-tier timer and points,
  combo multiplier, 2 hints per game, lives, case progress dots, scoring.
- `screenshots/` — 4 real renders: start, a round in progress, a correct
  answer, and the end screen.
- `vendor/makefun-game.ts` — the dossier library, copied unchanged
  from the competition kit.

## License

MIT. See `LICENSE`.
