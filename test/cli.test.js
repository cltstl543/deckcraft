import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { installSkill } from '../src/installer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.resolve(__dirname, '..', 'bin', 'deckcraft.js');

function runCli(args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
  });
}

test('CLI themes --json lists all 12 design systems', () => {
  const out = runCli(['themes', '--json']);
  const parsed = JSON.parse(out);
  assert.equal(parsed.length, 12);
  assert.equal(parsed[0].id, 'keynote-noir');
});

test('CLI init -> build -> lint end-to-end flow', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'deckcraft-test-'));
  const mdFile = path.join(tmpDir, 'demo.md');
  const htmlFile = path.join(tmpDir, 'demo.html');

  runCli(['init', mdFile, '-t', 'swiss-editorial']);
  assert.ok(fs.existsSync(mdFile));

  const buildJson = JSON.parse(
    runCli(['build', mdFile, '-t', 'swiss-editorial', '-o', htmlFile, '--json'])
  );
  assert.equal(buildJson.theme, 'swiss-editorial');
  assert.ok(buildJson.craftScore >= 95);
  assert.ok(fs.existsSync(htmlFile));

  const lintJson = JSON.parse(
    runCli(['lint', htmlFile, '--min-score', '95', '--json'])
  );
  assert.ok(lintJson.score >= 95);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('installSkill copies SKILL.md and references into isolated target dir', () => {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'deckcraft-skill-'));
  const res = installSkill('claude', { homeDir: tmpHome });
  assert.equal(res.length, 1);
  assert.ok(fs.existsSync(path.join(res[0].dir, 'SKILL.md')));
  assert.ok(
    fs.existsSync(path.join(res[0].dir, 'references', 'anti-slop-rules.md'))
  );
  fs.rmSync(tmpHome, { recursive: true, force: true });
});
