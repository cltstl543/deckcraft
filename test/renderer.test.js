import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDeck } from '../src/parser.js';
import { renderDeckHtml, escapeHtml } from '../src/renderer.js';
import { THEME_IDS, THEMES } from '../src/themes.js';
import { contrastRatio } from '../src/linter.js';

test('escapeHtml neutralizes HTML injection', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script>'),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
  );
});

test('all 12 themes meet WCAG AAA (>= 7:1) contrast on primary text', () => {
  assert.equal(THEME_IDS.length, 12);
  for (const id of THEME_IDS) {
    const t = THEMES[id];
    const ratio = contrastRatio(t.tokens.bg, t.tokens.text);
    assert.ok(
      ratio >= 7,
      `Theme "${id}" body contrast ratio ${ratio}:1 is below 7:1`
    );
  }
});

test('renderDeckHtml emits self-contained HTML with interactive runtime & print CSS', () => {
  const deck = parseDeck(`---
title: "Render Test"
---

# Title Slide

Subtitle text with **bold** and \`code\`.

---

## Table Slide

| Metric | Value |
| :--- | :--- |
| Speed | 18 ms |
`);

  for (const id of THEME_IDS) {
    const html = renderDeckHtml(deck, { theme: id });
    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.includes(`data-theme="${id}"`));
    assert.ok(html.includes('@media print'));
    assert.ok(html.includes('dc-theme-select'));
    assert.ok(html.includes('<strong>bold</strong>'));
    assert.ok(html.includes('<code>code</code>'));
    assert.ok(html.includes('<table class="dc-table">'));
  }
});
