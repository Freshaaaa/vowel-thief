# Vowel Thief

A word game for make.fun's "Build a Word Game People Want to Play" bounty.

## The game

A thief stole every vowel in town. Each case is a word with its vowels
stolen — only the consonant skeleton is left — plus a clue. Restore the
vowels to solve the word before the thief escapes.

- **Read the clue**, then fill the blanks: click a blank and a vowel, or
  just type A E I O U on the keyboard. Backspace clears a blank.
- **Beat the thief**: 30 seconds per word. Wrong words cost a life
  (3 lives). Ten cases per game; streaks multiply your points.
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
- `game/words.js` — the word list: 69 words, each with a clue.
- `game/game.js` — game logic: cases, timer, lives, streaks, scoring.
- `screenshots/` — 4 real renders: start, a round in progress, a correct
  answer, and the end screen.
- `vendor/makefun-game.ts` — the dossier library, copied unchanged
  from the competition kit.

## License

MIT. See `LICENSE`.
