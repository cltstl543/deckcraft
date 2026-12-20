/**
 * DeckCraft — Universal Agent Skill Installer
 *
 * Installs skills/deckcraft into Claude Code, Cursor, Codex (.agents),
 * Antigravity, Gemini CLI, or the current project workspace.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOURCE_SKILL_DIR = path.resolve(__dirname, '..', 'skills', 'deckcraft');

export function resolveTargetDirs(target, options = {}) {
  const home = options.homeDir || os.homedir();
  const cwd = options.cwd || process.cwd();

  const map = {
    claude: path.join(home, '.claude', 'skills', 'deckcraft'),
    cursor: path.join(home, '.cursor', 'skills', 'deckcraft'),
    codex: path.join(home, '.agents', 'skills', 'deckcraft'),
    antigravity: path.join(home, '.gemini', 'antigravity', 'skills', 'deckcraft'),
    gemini: path.join(home, '.gemini', 'skills', 'deckcraft'),
    project: path.join(cwd, '.agents', 'skills', 'deckcraft'),
  };

  if (target === 'all') {
    return Object.entries(map)
      .filter(([k]) => k !== 'project')
      .map(([name, dir]) => ({ name, dir }));
  }

  if (!map[target]) {
    throw new Error(
      `Unknown target "${target}". Valid targets: ${Object.keys(map).join(', ')}, all`
    );
  }
  return [{ name: target, dir: map[target] }];
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function installSkill(target = 'project', options = {}) {
  if (!fs.existsSync(SOURCE_SKILL_DIR)) {
    throw new Error(`Skill source directory not found: ${SOURCE_SKILL_DIR}`);
  }
  const targets = resolveTargetDirs(target, options);
  const installed = [];
  for (const t of targets) {
    copyDirRecursive(SOURCE_SKILL_DIR, t.dir);
    installed.push(t);
  }
  return installed;
}
