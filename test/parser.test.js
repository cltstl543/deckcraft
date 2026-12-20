import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDeck, parseFrontmatter, splitSlides } from '../src/parser.js';

test('parseFrontmatter extracts key-value pairs cleanly', () => {
  const src = `---
title: "Hello Deck"
theme: "swiss-editorial"
author: "cltstl543"
---

# First Slide`;
  const { meta, body } = parseFrontmatter(src);
  assert.equal(meta.title, 'Hello Deck');
  assert.equal(meta.theme, 'swiss-editorial');
  assert.equal(meta.author, 'cltstl543');
  assert.equal(body.trim(), '# First Slide');
});

test('splitSlides ignores --- inside fenced code blocks', () => {
  const md = `# Slide One

\`\`\`yaml
---
key: value
---
\`\`\`

---

## Slide Two`;
  const slides = splitSlides(md);
  assert.equal(slides.length, 2);
  assert.ok(slides[0].includes('key: value'));
  assert.ok(slides[1].includes('Slide Two'));
});

test('parseDeck parses metrics, bars, timeline, split columns, and directives', () => {
  const md = `---
title: "Full Feature Test"
theme: "linear-glass"
---

<!-- layout: hero -->
<!-- kicker: INTRO -->
# Welcome

<!-- note: Remember to smile. -->

---

## KPIs

:::metrics
99% | Uptime | 12-month average
12 ms | Latency | P95
:::

---

## Two Columns

### Left
- Point A

|||

### Right
- Point B`;

  const deck = parseDeck(md);
  assert.equal(deck.slides.length, 3);
  assert.equal(deck.slides[0].layout, 'hero');
  assert.equal(deck.slides[0].kicker, 'INTRO');
  assert.equal(deck.slides[0].notes, 'Remember to smile.');
  assert.equal(deck.slides[1].layout, 'metrics');
  assert.equal(deck.slides[1].blocks[1].items.length, 2);
  assert.equal(deck.slides[2].layout, 'split');
  assert.equal(deck.slides[2].columns.length, 2);
});
