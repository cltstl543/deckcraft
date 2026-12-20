<div align="center">

# DeckCraft

**Turn prompts or Markdown into keynote-grade interactive HTML decks — zero AI slop.**

12 curated design systems · Automated Anti-Slop Craft Linter · Offline single-file export · Universal Agent Skill

[![Live Gallery](https://img.shields.io/badge/Live_Demo-12_Interactive_Themes-38BDF8?style=for-the-badge)](https://cltstl543.github.io/deckcraft/)
[![CI](https://github.com/cltstl543/deckcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/cltstl543/deckcraft/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-34D399.svg)](#)
[![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

English | [简体中文](README_CN.md)

<br />

![DeckCraft Before vs After Comparison](docs/assets/hero-comparison.jpg)

</div>

---

## Why DeckCraft?

Ask any AI coding assistant to build a slide deck and you usually get the exact same **AI slop**: neon purple gradients, 150-word bullet walls, cliché emojis (`🚀✨💡`), unreadable contrast, and broken PDF prints.

**DeckCraft fixes this at the system level** — combining:
1. **12 Museum-Grade Design Systems** — Every palette is verified for **WCAG AAA contrast (≥ 7:1)** and works **100% offline** with zero CDN fonts or external JS bundles.
2. **Automated Anti-Slop Craft Linter (`0–100`)** — Quantitatively audits any HTML deck for purple-gradient clichés, buzzwords, emoji spam, word density, layout monotony, WCAG 2.1 contrast, and print-readiness. Coding agents run it in a self-healing loop until **Grade S (≥ 95/100)**.
3. **Zero-Dependency Interactive Compiler** — Compiles clean Markdown into a single portable `.html` file in **~18 ms** with keyboard navigation, live theme switching (`T`), slide overview grid (`G`), speaker notes (`S`), and clean landscape PDF export (`Ctrl/Cmd+P`).
4. **Universal Agent Skill** — One command drops the skill into **Claude Code, Cursor, Codex (`.agents`), Antigravity, and Gemini CLI**.

👉 **[Try all 12 themes live in your browser →](https://cltstl543.github.io/deckcraft/)**

---

## Quickstart (One Line — Zero Clone Needed)

### Option A: Claude Code Native Plugin (1 Command)

```bash
claude plugin install deckcraft --marketplace cltstl543/deckcraft
```

### Option B: Universal 1-Line Installer (Claude Code · Cursor · Codex · Antigravity · Gemini CLI)

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/cltstl543/deckcraft/main/install.sh | sh

# Windows PowerShell
irm https://raw.githubusercontent.com/cltstl543/deckcraft/main/install.ps1 | iex
```

Then ask your coding agent:
> *"Use the `deckcraft` skill to turn my architecture RFC into a 10-slide `swiss-editorial` deck and lint it until Craft Score >= 95."*

### Option C: Direct CLI & Live-Reload Preview Server

```bash
# Scaffold a starter Markdown presentation
node ~/.deckcraft/bin/deckcraft.js init pitch.md --theme keynote-noir

# Live-reload preview in your browser as you edit Markdown
node ~/.deckcraft/bin/deckcraft.js serve pitch.md --theme swiss-editorial

# Compile into a single offline interactive HTML file & audit Craft Score
node ~/.deckcraft/bin/deckcraft.js build pitch.md -t keynote-noir -o pitch.html
node ~/.deckcraft/bin/deckcraft.js lint pitch.html --min-score 95
```

---

## Before vs After: Real Linter Output

Run the linter against the included `examples/slop-before.html` vs a DeckCraft-compiled deck:

```text
$ node bin/deckcraft.js lint examples/slop-before.html

DeckCraft Anti-Slop Audit: examples/slop-before.html
  Craft Score : 10/100 (Grade F)
  Slides      : 1 | Avg words/slide: 150 | Contrast: 1.44:1 | Notes: 0%
  Issues (9):
    - [ERROR  ] no-purple-slop: Detected cliché purple/indigo AI-slop gradient styling. (-18)
    - [WARNING] no-buzzword-slop: Detected hollow AI buzzwords... (-16)
    - [WARNING] no-emoji-spam: Found 16 decorative cliché emojis across slides. (-10)
    - [ERROR  ] slide-word-density [Slide 1]: Slide 1 has ~150 words (wall of text). (-10)
    - [ERROR  ] wcag-contrast: Contrast ratio is 1.44:1 (WCAG AA requires >= 4.5:1). (-15)
```

```text
$ node bin/deckcraft.js lint docs/demos/keynote-noir.html --min-score 95

DeckCraft Anti-Slop Audit: docs/demos/keynote-noir.html
  Craft Score : 100/100 (Grade S)
  Slides      : 9 | Avg words/slide: 47 | Contrast: 18.34:1 | Notes: 100%
  Result      : Clean! Zero AI-slop defects detected.
```

---

## 12 Curated Design Systems

![DeckCraft 12 Design Systems Showcase](docs/assets/theme-mosaic.jpg)

| Theme ID | Mode | Aesthetic Character | Best For |
| :--- | :---: | :--- | :--- |
| `keynote-noir` | Dark | Obsidian stage, razor typography, radial spotlight | Product launches, flagship demos |
| `swiss-editorial` | Light | International Typographic Style, cream + vermilion | Design reviews, brand strategy |
| `linear-glass` | Dark | Precision dark UI, hairline grid, calm teal accent | Engineering roadmaps, dev tools |
| `mckinsey-exec` | Light | Boardroom consulting brief, serif action titles | Board meetings, enterprise QBRs |
| `paper-ink` | Light | Warm archival Japanese editorial print | Essays, narratives, creative pitches |
| `terminal-craft` | Dark | Matte phosphor monospace engineering aesthetic | Systems talks, CLIs, benchmarks |
| `bauhaus-studio` | Light | Geometric modernism, primary accent framing | Design systems, product vision |
| `nordic-calm` | Light | Scandinavian whitespace, muted sage & stone | All-hands, UX research |
| `academic-seminar` | Light | Clean conference defense, citation-ready footer | Research papers, thesis defenses |
| `cyber-telemetry` | Dark | High-contrast ops HUD, amber telemetry | Security audits, SRE postmortems |
| `brutalist-zine` | Light | Bold black frames, acid yellow punch | Seed pitches, hackathon demos |
| `warm-atelier` | Dark | Charcoal & terracotta studio warmth | Consumer launches, design portfolios |

> **Tip:** Press **`T`** inside any generated HTML deck to live-preview all 12 themes without recompiling!

---

## Expressive Markdown Syntax

DeckCraft keeps authoring effortless while giving you rich visual primitives:

````markdown
---
title: "Q4 Architecture Review"
author: "Engineering"
theme: "linear-glass"
---

<!-- layout: hero -->
<!-- kicker: ENGINEERING 2026 -->
# Delete Half Your Dependency Tree

<!-- note: Open by asking how many packages sit in node_modules. -->

---

## Impact in Numbers

:::metrics
11 ms | Cold Start | Down from 480 ms
0 | High CVEs | 12 consecutive months
3.8x | Faster CI | Zero registry misses
:::

---

## Benchmark Comparison

:::bars
Native Zero-Dep ESM | 11 | 100 | ms
Bundled CLI | 46 | 100 | ms
Legacy Runner | 89 | 100 | ms
:::

---

## Side-by-Side Split

### Before
- 14 YAML files
- 22-min feedback loop

|||

### After
- 1 declarative manifest
- 400 ms local dry-run
````

Also supports `:::timeline`, Markdown tables, syntax-highlighted fenced code blocks, and pull quotes (`> Quote\n> — Author`).

---

## Built-In Presentation Controls

Every exported single-file HTML deck works completely offline and includes:

| Shortcut | Action |
| :---: | :--- |
| `←` / `→` / `Space` | Previous / Next slide (touch swipe on mobile) |
| `G` | Toggle visual **Overview Grid** |
| `S` | Toggle **Speaker Notes** drawer |
| `T` | **Live Theme Switcher** across all 12 design systems |
| `F` | Toggle Fullscreen |
| `Ctrl / Cmd + P` | Clean landscape **1-slide-per-page PDF export** |

---

## Programmatic API

```js
import { parseDeck, renderDeckHtml, lintDeckHtml } from 'deckcraft';

const deck = parseDeck(markdownString);
const html = renderDeckHtml(deck, { theme: 'swiss-editorial' });
const audit = lintDeckHtml(html);

console.log(audit.score, audit.grade); // 100 'S'
```

---

## Running Tests

Zero external dependencies — powered by Node's native test runner:

```bash
npm test
npm run build:demos
npm run lint:demos
```

---

## More Zero-Dep Agent Tools by `cltstl543`

- **[TokenGuard](https://github.com/cltstl543/tokenguard)** — Stop burning AI coding tokens on invisible repo bloat (Context-Bloat X-Ray + 100% offline multi-agent spend auditor + 1-command `.claudeignore`/`.cursorignore` diet + native stdio MCP server).

---

## Contributing & License

Pull requests for new WCAG-verified design systems and anti-slop linter rules are warmly welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

Released under the [MIT License](LICENSE). If DeckCraft saved you from shipping another purple-gradient slide deck, consider giving it a **★ Star**!
