# Contributing to DeckCraft

Thank you for helping raise the aesthetic bar for AI-generated and developer-authored presentations!

## Adding a New Design System Theme

1. Add your theme object to `src/themes.js`.
2. Verify that body text contrast against `bg` is **at least 7:1** (`contrastRatio(bg, text) >= 7`).
3. Avoid generic purple-indigo gradient clichés — every theme should reflect a real typographic or editorial tradition.
4. Run the full test suite and regenerate demos:

```bash
npm test
npm run build:demos
npm run lint:demos
```

## Adding Anti-Slop Linter Rules

1. Add the rule in `src/linter.js` with a clear `severity`, `rule` ID, `penalty`, and actionable `message`.
2. Add unit tests in `test/linter.test.js` covering both passing and failing decks.
3. Keep DeckCraft **zero runtime dependencies**.
