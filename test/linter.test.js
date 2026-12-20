import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintDeckHtml, contrastRatio, countWords } from '../src/linter.js';
import { parseDeck } from '../src/parser.js';
import { renderDeckHtml } from '../src/renderer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXAMPLES_DIR = path.resolve(__dirname, '..', 'examples');

test('contrastRatio computes standard WCAG 2.1 ratios accurately', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.ok(contrastRatio('#090B10', '#F5F7FA') > 16);
});

test('countWords handles both Latin words and CJK characters', () => {
  assert.equal(countWords('one two three four'), 4);
  assert.ok(countWords('这是一段中文演示文稿内容') >= 6);
});

test('linter heavily penalizes generic purple-gradient AI slop deck', () => {
  const slopHtml = fs.readFileSync(
    path.join(EXAMPLES_DIR, 'slop-before.html'),
    'utf8'
  );
  const report = lintDeckHtml(slopHtml);
  assert.ok(report.score < 45, `Expected slop score < 45, got ${report.score}`);
  const ruleIds = new Set(report.issues.map((i) => i.rule));
  assert.ok(ruleIds.has('no-purple-slop'));
  assert.ok(ruleIds.has('no-buzzword-slop'));
  assert.ok(ruleIds.has('no-emoji-spam'));
  assert.ok(ruleIds.has('slide-word-density'));
  assert.ok(ruleIds.has('wcag-contrast'));
});

test('linter awards Grade S (>= 95) to DeckCraft flagship pitch example', () => {
  const md = fs.readFileSync(path.join(EXAMPLES_DIR, 'ai-pitch.md'), 'utf8');
  const html = renderDeckHtml(parseDeck(md), { theme: 'keynote-noir' });
  const report = lintDeckHtml(html);
  assert.ok(
    report.score >= 95,
    `Expected flagship score >= 95, got ${report.score} (${JSON.stringify(report.issues)})`
  );
  assert.equal(report.grade, 'S');
});
