---
name: deckcraft
description: Create keynote-grade, visually distinctive interactive HTML presentations from prompts, outlines, or Markdown while strictly eliminating generic AI-slop aesthetics. Use whenever the user asks for slides, pitch decks, product launch decks, tech talk presentations, board updates, or academic talks.
---

# DeckCraft — Keynote-Grade Presentation Agent Skill

Never generate generic purple-gradient card-slop slides or walls of text. Follow this structured workflow to craft intentional, publication-grade interactive HTML presentations.

## Workflow

1. **Choose ONE intentional design system** based on the audience and subject (never mix styles):
   - **Product Launch / Keynote**: `keynote-noir` (obsidian dark) or `warm-atelier` (terracotta dark)
   - **Design / Strategy / Brand**: `swiss-editorial` (cream + vermilion) or `bauhaus-studio`
   - **Engineering / DevTools / Roadmap**: `linear-glass` or `terminal-craft`
   - **Board / Enterprise / Consulting**: `mckinsey-exec` or `nordic-calm`
   - **Research / Paper Defense / Essay**: `academic-seminar` or `paper-ink`
   - **Security / SRE / Ops**: `cyber-telemetry`
   - **Indie Pitch / Hackathon**: `brutalist-zine`

2. **Enforce Anti-Slop Rules** (see `references/anti-slop-rules.md`):
   - **<= 65–85 words per slide** (strictly zero walls of text).
   - **<= 5 bullets per slide**, each bullet <= 14 words.
   - **Never repeat the same layout more than 2 slides in a row** — alternate between `hero`, `metrics`, `split`, `bars`, `timeline`, `code`, `table`, `quote`, and `closing`.
   - **Ban cliché buzzwords** ("unlock the power of", "seamless synergy", "revolutionize your workflow", "game-changer") and **emoji bullet spam** (`🚀✨💡🔥`).
   - **Use action titles** (state the takeaway, not a generic label: write *"Latency dropped 68% after removing the proxy"* instead of *"Performance Results"*).
   - **Always write concise speaker notes** (`<!-- note: ... -->`) so the presenter knows what to say while slides stay minimal.

3. **Author clean DeckCraft Markdown** (see `references/layout-patterns.md`):
   - Put YAML frontmatter (`title`, `author`, `theme`) at the top.
   - Separate slides with `---`.
   - Use `:::metrics`, `:::bars`, `:::timeline`, and `|||` column splits for visual variety.

4. **Build and Self-Audit in a Loop**:
   ```bash
   deckcraft build slides.md -t keynote-noir -o slides.html
   deckcraft lint slides.html --min-score 92 --json
   ```
   If the Craft Score is below `92/100`, read the JSON diagnostics, fix every flagged slide (trim word count, vary layout, remove clichés), rebuild, and re-lint until `score >= 92`.

5. **Deliver**:
   - Report the output HTML path, chosen theme, slide count, and verified Craft Score.
   - Remind the user of keyboard shortcuts: `←/→` navigate, `G` overview grid, `S` speaker notes, `T` live theme switcher, `F` fullscreen, `Ctrl/Cmd+P` landscape PDF export.
