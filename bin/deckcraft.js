#!/usr/bin/env node
/**
 * DeckCraft CLI
 *
 * Usage:
 *   deckcraft build <input.md> [-t <theme>] [-o <output.html>]
 *   deckcraft init [output.md] [-t <theme>]
 *   deckcraft lint <deck.html> [--min-score <0-100>] [--json]
 *   deckcraft themes [--json]
 *   deckcraft install [--target claude|cursor|codex|antigravity|gemini|project|all]
 *   deckcraft showcase [--out <dir>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listThemes,
  THEME_IDS,
  parseDeck,
  renderDeckHtml,
  lintDeckHtml,
  installSkill,
  createLiveDeckServer,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_VERSION = '1.1.0';

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else if (arg.startsWith('-') && arg.length === 2) {
      const shortMap = { t: 'theme', o: 'out', p: 'port', h: 'help', v: 'version' };
      const key = shortMap[arg[1]] || arg[1];
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { command: positionals[0] || 'help', args: positionals.slice(1), flags };
}

function printHelp() {
  console.log(`
DeckCraft v${PKG_VERSION} — Keynote-grade interactive HTML decks, zero AI slop.

Usage:
  deckcraft build <input.md> [-t <theme>] [-o <output.html>]
  deckcraft serve <input.md> [-t <theme>] [-p <port>]
  deckcraft init [file.md] [-t <theme>]
  deckcraft lint <deck.html> [--min-score <n>] [--json]
  deckcraft themes [--json]
  deckcraft install [--target claude|cursor|codex|antigravity|gemini|project|all]
  deckcraft showcase [--out <dir>]

Options:
  -t, --theme <id>       Design system theme (${THEME_IDS.slice(0, 4).join(', ')}...)
  -o, --out <path>       Output file or directory path
  --min-score <0-100>    Exit with code 1 if Craft Score is below threshold
  --json                 Machine-readable JSON output (great for coding agents)
  -v, --version          Print version
  -h, --help             Show this help
`.trim());
}

const STARTER_DECK = (theme) => `---
title: "Your Next Big Idea"
author: "Built with DeckCraft"
theme: "${theme}"
---

<!-- layout: hero -->
<!-- kicker: KEYNOTE 2026 -->
# Ship Decks Worth Presenting

One Markdown file. Zero AI slop. Offline interactive HTML with keyboard navigation, speaker notes, and print-ready PDF export.

<!-- note: Open with confidence. Keep slide 1 under 25 words so the room listens to you instead of reading. -->

---

<!-- kicker: THE NUMBERS -->
## Traction That Speaks for Itself

:::metrics
4.2x | Faster Iteration | From outline to keynote in 90 seconds
98/100 | Avg Craft Score | Audited for contrast & visual rhythm
0 KB | External CDN Deps | Works 100% offline in one HTML file
:::

<!-- note: Pause on each metric for 3 seconds. Numbers carry authority without dense paragraphs. -->

---

<!-- kicker: COMPARISON -->
## Why Old Workflows Break Down

### Generic Slide Generators
- Purple-gradient clichés on every deck
- 140-word walls of text per slide
- Broken formatting when exported to PDF

|||

### Crafted With DeckCraft
- 12 intentional editorial & engineering themes
- Enforced <= 85 words per slide density
- One-file HTML with live theme switcher & clean PDF

<!-- note: Contrast the before and after clearly. -->

---

<!-- layout: closing -->
<!-- kicker: NEXT STEP -->
# Start Crafting Today

Run \`npx deckcraft init\` or install the Agent Skill in one command.
`;

function cmdThemes(flags) {
  const themes = listThemes();
  if (flags.json) {
    console.log(JSON.stringify(themes, null, 2));
    return 0;
  }
  console.log(`\nDeckCraft Design Systems (${themes.length} curated themes)\n`);
  for (const t of themes) {
    const badge = t.mode === 'dark' ? '[DARK ]' : '[LIGHT]';
    console.log(`  ${badge}  ${t.id.padEnd(18)} ${t.name} — ${t.tagline}`);
  }
  console.log('');
  return 0;
}

function cmdInit(args, flags) {
  const targetFile = args[0] || 'deck.md';
  const theme = flags.theme || 'keynote-noir';
  if (fs.existsSync(targetFile) && !flags.force) {
    console.error(`Error: "${targetFile}" already exists. Pass --force to overwrite.`);
    return 1;
  }
  fs.mkdirSync(path.dirname(path.resolve(targetFile)), { recursive: true });
  fs.writeFileSync(targetFile, STARTER_DECK(theme), 'utf8');
  console.log(`Created starter deck: ${targetFile} (theme: ${theme})`);
  console.log(`Build it with: deckcraft build ${targetFile}`);
  return 0;
}

function cmdBuild(args, flags) {
  const inputFile = args[0];
  if (!inputFile) {
    console.error('Error: Missing input Markdown file. Example: deckcraft build deck.md');
    return 1;
  }
  if (!fs.existsSync(inputFile)) {
    console.error(`Error: Input file not found: ${inputFile}`);
    return 1;
  }
  const md = fs.readFileSync(inputFile, 'utf8');
  const deck = parseDeck(md);
  const theme = flags.theme || deck.meta.theme || 'keynote-noir';
  const html = renderDeckHtml(deck, { theme });
  const outPath =
    flags.out ||
    path.join(
      path.dirname(inputFile),
      `${path.basename(inputFile, path.extname(inputFile))}.html`
    );

  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');

  const audit = lintDeckHtml(html);
  if (flags.json) {
    console.log(
      JSON.stringify(
        {
          input: inputFile,
          output: outPath,
          theme,
          slides: deck.slides.length,
          craftScore: audit.score,
          grade: audit.grade,
        },
        null,
        2
      )
    );
  } else {
    console.log(
      `Built ${outPath} (${deck.slides.length} slides · theme: ${theme} · Craft Score: ${audit.score}/100 [${audit.grade}])`
    );
  }
  return 0;
}

function cmdLint(args, flags) {
  const targetFile = args[0];
  if (!targetFile) {
    console.error('Error: Missing HTML file to lint. Example: deckcraft lint deck.html');
    return 1;
  }
  if (!fs.existsSync(targetFile)) {
    console.error(`Error: File not found: ${targetFile}`);
    return 1;
  }
  const html = fs.readFileSync(targetFile, 'utf8');
  const report = lintDeckHtml(html);
  const minScore = flags['min-score'] !== undefined ? Number(flags['min-score']) : null;

  if (flags.json) {
    console.log(JSON.stringify({ file: targetFile, ...report }, null, 2));
  } else {
    console.log(`\nDeckCraft Anti-Slop Audit: ${targetFile}`);
    console.log(`  Craft Score : ${report.score}/100 (Grade ${report.grade})`);
    console.log(
      `  Slides      : ${report.stats.slideCount} | Avg words/slide: ${report.stats.avgWordsPerSlide} | Contrast: ${
        report.stats.contrastRatio ? `${report.stats.contrastRatio}:1` : 'n/a'
      } | Notes: ${report.stats.notesCoverage}%`
    );
    if (report.issues.length === 0) {
      console.log('  Result      : Clean! Zero AI-slop defects detected.\n');
    } else {
      console.log(`  Issues (${report.issues.length}):`);
      for (const issue of report.issues) {
        const tag = issue.severity.toUpperCase().padEnd(7);
        const loc = issue.slide ? ` [Slide ${issue.slide}]` : '';
        console.log(`    - [${tag}] ${issue.rule}${loc}: ${issue.message} (-${issue.penalty})`);
      }
      console.log('');
    }
  }

  if (minScore !== null && !Number.isNaN(minScore) && report.score < minScore) {
    return 1;
  }
  return 0;
}

function cmdInstall(flags) {
  const target = flags.target || 'project';
  const results = installSkill(target);
  if (flags.json) {
    console.log(JSON.stringify({ installed: results }, null, 2));
  } else {
    console.log('\nInstalled DeckCraft Agent Skill:');
    for (const r of results) {
      console.log(`  ✓ ${r.name.padEnd(12)} -> ${r.dir}`);
    }
    console.log('');
  }
  return 0;
}

function cmdShowcase(flags) {
  const outDir = flags.out || path.resolve(process.cwd(), 'docs', 'demos');
  const sampleMd = path.resolve(__dirname, '..', 'examples', 'ai-pitch.md');
  if (!fs.existsSync(sampleMd)) {
    console.error(`Error: Sample deck not found: ${sampleMd}`);
    return 1;
  }
  const md = fs.readFileSync(sampleMd, 'utf8');
  const deck = parseDeck(md);
  fs.mkdirSync(outDir, { recursive: true });
  for (const id of THEME_IDS) {
    const html = renderDeckHtml(deck, { theme: id });
    fs.writeFileSync(path.join(outDir, `${id}.html`), html, 'utf8');
  }
  console.log(`Generated ${THEME_IDS.length} interactive theme demos in ${outDir}`);
  return 0;
}

function cmdServe(args, flags) {
  const inputFile = args[0];
  if (!inputFile) {
    console.error('Error: Missing input Markdown file. Example: deckcraft serve pitch.md');
    return 1;
  }
  const port = Number(flags.port || 4173);
  const server = createLiveDeckServer(inputFile, { theme: flags.theme });
  server.listen(port, '127.0.0.1', () => {
    console.log(`DeckCraft live preview running at http://127.0.0.1:${port}/`);
    console.log(`Watching ${path.resolve(inputFile)} for edits (Ctrl+C to stop)...`);
  });
  return 0;
}

function main() {
  const { command, args, flags } = parseArgs(process.argv.slice(2));
  if (flags.version || command === 'version') {
    console.log(PKG_VERSION);
    return 0;
  }
  if (flags.help || command === 'help') {
    printHelp();
    return 0;
  }

  try {
    switch (command) {
      case 'themes':
        return cmdThemes(flags);
      case 'init':
        return cmdInit(args, flags);
      case 'build':
        return cmdBuild(args, flags);
      case 'serve':
        return cmdServe(args, flags);
      case 'lint':
        return cmdLint(args, flags);
      case 'install':
        return cmdInstall(flags);
      case 'showcase':
        return cmdShowcase(flags);
      default:
        console.error(`Unknown command "${command}". Run "deckcraft --help" for usage.`);
        return 1;
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    return 1;
  }
}

process.exitCode = main();
