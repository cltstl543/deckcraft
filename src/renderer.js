/**
 * DeckCraft — Single-File Interactive HTML Presentation Renderer
 *
 * Emits a self-contained, zero-CDN, print-ready HTML deck with:
 * - Keyboard / touch / hash navigation
 * - Slide overview grid (G)
 * - Presenter notes drawer (S)
 * - Live theme switcher (T) across all 12 curated design systems
 * - Fullscreen (F) and landscape PDF export (@media print)
 */

import { getTheme, THEMES, THEME_IDS } from './themes.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderInline(text) {
  let out = escapeHtml(text);
  // Inline code first so markdown inside backticks stays literal
  const codeSpans = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });
  // Links [label](url)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  // Bold **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Restore code spans
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)]);
  return out;
}

function highlightCode(rawCode) {
  const escaped = escapeHtml(rawCode);
  return escaped
    .replace(/(\/\/[^\n]*|#[^\n]*)/g, '<span class="tok-cmt">$1</span>')
    .replace(
      /(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g,
      '<span class="tok-str">$1</span>'
    )
    .replace(
      /\b(const|let|var|function|return|import|export|from|async|await|if|else|for|while|class|def|fn|pub|struct|impl|type|interface|true|false|null|None)\b/g,
      '<span class="tok-kw">$1</span>'
    )
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
}

function renderBlock(block) {
  switch (block.type) {
    case 'heading': {
      const tag = `h${Math.min(3, Math.max(1, block.level))}`;
      return `<${tag}>${renderInline(block.text)}</${tag}>`;
    }
    case 'paragraph':
      return `<p>${renderInline(block.text)}</p>`;
    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul';
      const items = block.items
        .map((item) => `<li>${renderInline(item)}</li>`)
        .join('');
      return `<${tag} class="dc-list">${items}</${tag}>`;
    }
    case 'quote': {
      const attr = block.attribution
        ? `<cite>— ${renderInline(block.attribution)}</cite>`
        : '';
      return `<figure class="dc-quote"><blockquote>${renderInline(
        block.text
      )}</blockquote>${attr}</figure>`;
    }
    case 'code':
      return `<div class="dc-code-wrap"><div class="dc-code-head"><span>${escapeHtml(
        block.lang
      )}</span></div><pre><code>${highlightCode(block.code)}</code></pre></div>`;
    case 'table': {
      const thead = block.headers
        .map((h) => `<th>${renderInline(h)}</th>`)
        .join('');
      const tbody = block.rows
        .map(
          (row) =>
            `<tr>${row.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`
        )
        .join('');
      return `<div class="dc-table-wrap"><table class="dc-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`;
    }
    case 'metrics': {
      const cards = block.items
        .map(
          (m) => `
        <div class="dc-metric">
          <div class="dc-metric-value">${renderInline(m.value)}</div>
          <div class="dc-metric-label">${renderInline(m.label)}</div>
          ${
            m.delta
              ? `<div class="dc-metric-delta">${renderInline(m.delta)}</div>`
              : ''
          }
        </div>`
        )
        .join('');
      return `<div class="dc-metrics" style="--cols:${Math.min(
        4,
        Math.max(1, block.items.length)
      )}">${cards}</div>`;
    }
    case 'bars': {
      const rows = block.items
        .map((b) => {
          const pct = Math.max(
            2,
            Math.min(100, Math.round((b.value / (b.max || 100)) * 100))
          );
          const displayVal = `${b.value}${b.unit ? ' ' + b.unit : ''}`;
          return `
        <div class="dc-bar-row">
          <div class="dc-bar-meta">
            <span class="dc-bar-label">${renderInline(b.label)}</span>
            <span class="dc-bar-val">${escapeHtml(displayVal)}</span>
          </div>
          <div class="dc-bar-track"><div class="dc-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
        })
        .join('');
      return `<div class="dc-bars">${rows}</div>`;
    }
    case 'timeline': {
      const steps = block.items
        .map(
          (t) => `
        <div class="dc-step">
          <div class="dc-step-badge">${renderInline(t.step)}</div>
          <div class="dc-step-title">${renderInline(t.title)}</div>
          <div class="dc-step-detail">${renderInline(t.detail)}</div>
        </div>`
        )
        .join('');
      return `<div class="dc-timeline" style="--steps:${Math.min(
        5,
        Math.max(1, block.items.length)
      )}">${steps}</div>`;
    }
    default:
      return '';
  }
}

function renderSlide(slide, total, meta) {
  const kickerHtml = slide.kicker
    ? `<div class="slide-kicker">${escapeHtml(slide.kicker)}</div>`
    : '';

  let bodyHtml = '';
  if (slide.columns && slide.columns.length > 1) {
    const headerHtml = slide.headerBlocks.map(renderBlock).join('\n');
    const colsHtml = slide.columns
      .map(
        (col) => `<div class="dc-card dc-col">${col.map(renderBlock).join('\n')}</div>`
      )
      .join('\n');
    bodyHtml = `${headerHtml}<div class="dc-split" style="--split-cols:${slide.columns.length}">${colsHtml}</div>`;
  } else {
    bodyHtml = slide.blocks.map(renderBlock).join('\n');
  }

  const footerLeft = escapeHtml(meta.author || meta.title);
  const slideNum = `${String(slide.index + 1).padStart(2, '0')} / ${String(
    total
  ).padStart(2, '0')}`;

  return `
  <section class="slide layout-${escapeHtml(slide.layout)}"
           data-index="${slide.index}"
           data-layout="${escapeHtml(slide.layout)}"
           data-title="${escapeHtml(slide.title)}"
           data-notes="${escapeHtml(slide.notes)}"
           aria-label="Slide ${slide.index + 1} of ${total}">
    <div class="slide-inner">
      ${kickerHtml}
      <div class="slide-body">
        ${bodyHtml}
      </div>
      <footer class="slide-footer">
        <span>${footerLeft}</span>
        <span class="slide-num">${slideNum}</span>
      </footer>
    </div>
  </section>`;
}

function buildThemeCssMap() {
  const map = {};
  for (const id of THEME_IDS) {
    const t = THEMES[id];
    map[id] = {
      name: t.name,
      mode: t.mode,
      vars: {
        '--dc-bg': t.tokens.bg,
        '--dc-bg-alt': t.tokens.bgAlt,
        '--dc-surface': t.tokens.surface,
        '--dc-border': t.tokens.surfaceBorder,
        '--dc-text': t.tokens.text,
        '--dc-muted': t.tokens.textMuted,
        '--dc-accent': t.tokens.accent,
        '--dc-accent-soft': t.tokens.accentSoft,
        '--dc-accent-text': t.tokens.accentText,
        '--dc-code-bg': t.tokens.codeBg,
        '--dc-code-text': t.tokens.codeText,
        '--dc-bar-track': t.tokens.barTrack,
        '--dc-radius': t.radius,
        '--dc-font-display': t.fonts.display,
        '--dc-font-body': t.fonts.body,
        '--dc-font-mono': t.fonts.mono,
      },
      extraCss: t.extraCss,
    };
  }
  return map;
}

export function renderDeckHtml(deck, options = {}) {
  const themeId = options.theme || deck.meta.theme || 'keynote-noir';
  const theme = getTheme(themeId);
  const slidesHtml = deck.slides
    .map((s) => renderSlide(s, deck.slides.length, deck.meta))
    .join('\n');

  const themeMapJson = JSON.stringify(buildThemeCssMap()).replace(
    /</g,
    '\\u003c'
  );

  return `<!DOCTYPE html>
<html lang="${escapeHtml(deck.meta.lang || 'en')}" data-theme="${escapeHtml(
    theme.id
  )}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="generator" content="DeckCraft 1.0.0" />
  <meta name="deckcraft-theme" content="${escapeHtml(theme.id)}" />
  <title>${escapeHtml(deck.meta.title)}</title>
  <style id="dc-base-styles">
    :root {
      --dc-bg: ${theme.tokens.bg};
      --dc-bg-alt: ${theme.tokens.bgAlt};
      --dc-surface: ${theme.tokens.surface};
      --dc-border: ${theme.tokens.surfaceBorder};
      --dc-text: ${theme.tokens.text};
      --dc-muted: ${theme.tokens.textMuted};
      --dc-accent: ${theme.tokens.accent};
      --dc-accent-soft: ${theme.tokens.accentSoft};
      --dc-accent-text: ${theme.tokens.accentText};
      --dc-code-bg: ${theme.tokens.codeBg};
      --dc-code-text: ${theme.tokens.codeText};
      --dc-bar-track: ${theme.tokens.barTrack};
      --dc-radius: ${theme.radius};
      --dc-font-display: ${theme.fonts.display};
      --dc-font-body: ${theme.fonts.body};
      --dc-font-mono: ${theme.fonts.mono};
    }

    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #050608;
      color: var(--dc-text);
      font-family: var(--dc-font-body);
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }

    .deck-viewport {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--dc-bg);
    }

    .slide {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      transform: translateY(10px) scale(0.992);
      transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1),
                  transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
                  visibility 280ms;
      background: var(--dc-bg);
      color: var(--dc-text);
      padding: clamp(28px, 4.5vw, 68px);
    }

    .slide.is-active {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
      z-index: 2;
    }

    .slide-inner {
      width: 100%;
      max-width: 1180px;
      height: 100%;
      max-height: 760px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 20px;
    }

    .slide-kicker {
      font-size: clamp(11px, 1vw, 13px);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--dc-accent);
    }

    .slide-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: clamp(14px, 2vh, 26px);
      min-height: 0;
    }

    .slide h1 {
      margin: 0;
      font-family: var(--dc-font-display);
      font-size: clamp(36px, 5.2vw, 68px);
      line-height: 1.06;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--dc-text);
    }

    .slide h2 {
      margin: 0;
      font-family: var(--dc-font-display);
      font-size: clamp(28px, 3.6vw, 48px);
      line-height: 1.14;
      font-weight: 750;
      letter-spacing: -0.025em;
      color: var(--dc-text);
    }

    .slide h3 {
      margin: 0 0 8px 0;
      font-family: var(--dc-font-display);
      font-size: clamp(18px, 1.8vw, 24px);
      line-height: 1.25;
      color: var(--dc-accent);
    }

    .slide p {
      margin: 0;
      font-size: clamp(17px, 1.7vw, 24px);
      line-height: 1.55;
      color: var(--dc-muted);
      max-width: 72ch;
    }

    .slide.layout-hero p {
      font-size: clamp(19px, 2.1vw, 27px);
      max-width: 56ch;
    }

    .slide.layout-closing .slide-body {
      align-items: center;
      text-align: center;
    }

    .slide a {
      color: var(--dc-accent);
      text-decoration: underline;
      text-underline-offset: 4px;
    }

    .slide strong { color: var(--dc-text); font-weight: 700; }

    .slide code {
      font-family: var(--dc-font-mono);
      font-size: 0.86em;
      padding: 0.14em 0.42em;
      border-radius: 5px;
      background: var(--dc-accent-soft);
      color: var(--dc-accent);
    }

    .dc-list {
      margin: 0;
      padding-left: 1.25em;
      display: flex;
      flex-direction: column;
      gap: clamp(10px, 1.3vh, 16px);
      font-size: clamp(16px, 1.55vw, 22px);
      line-height: 1.48;
      color: var(--dc-text);
    }

    .dc-list li::marker { color: var(--dc-accent); font-weight: 700; }

    .dc-split {
      display: grid;
      grid-template-columns: repeat(var(--split-cols, 2), minmax(0, 1fr));
      gap: clamp(18px, 2.4vw, 32px);
      align-items: stretch;
    }

    .dc-card {
      background: var(--dc-surface);
      border: 1px solid var(--dc-border);
      border-radius: var(--dc-radius);
      padding: clamp(18px, 2.2vw, 28px);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .dc-metrics {
      display: grid;
      grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
      gap: clamp(14px, 2vw, 24px);
    }

    .dc-metric {
      background: var(--dc-surface);
      border: 1px solid var(--dc-border);
      border-radius: var(--dc-radius);
      padding: clamp(18px, 2.4vw, 30px);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .dc-metric-value {
      font-family: var(--dc-font-display);
      font-size: clamp(32px, 4vw, 56px);
      font-weight: 800;
      line-height: 1.05;
      color: var(--dc-accent);
      letter-spacing: -0.03em;
    }

    .dc-metric-label {
      font-size: clamp(14px, 1.25vw, 17px);
      font-weight: 600;
      color: var(--dc-text);
    }

    .dc-metric-delta {
      font-size: clamp(12px, 1.05vw, 14px);
      color: var(--dc-muted);
    }

    .dc-bars {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 920px;
    }

    .dc-bar-row { display: flex; flex-direction: column; gap: 6px; }
    .dc-bar-meta {
      display: flex;
      justify-content: space-between;
      font-size: clamp(14px, 1.3vw, 18px);
      font-weight: 600;
    }
    .dc-bar-val { font-family: var(--dc-font-mono); color: var(--dc-accent); }
    .dc-bar-track {
      height: 14px;
      border-radius: 999px;
      background: var(--dc-bar-track);
      overflow: hidden;
    }
    .dc-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--dc-accent);
      transition: width 500ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dc-timeline {
      display: grid;
      grid-template-columns: repeat(var(--steps, 4), minmax(0, 1fr));
      gap: 18px;
    }

    .dc-step {
      background: var(--dc-surface);
      border: 1px solid var(--dc-border);
      border-radius: var(--dc-radius);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .dc-step-badge {
      display: inline-flex;
      align-self: flex-start;
      padding: 3px 10px;
      border-radius: 999px;
      font-family: var(--dc-font-mono);
      font-size: 12px;
      font-weight: 700;
      background: var(--dc-accent-soft);
      color: var(--dc-accent);
    }

    .dc-step-title {
      font-weight: 700;
      font-size: clamp(16px, 1.4vw, 20px);
      color: var(--dc-text);
    }

    .dc-step-detail {
      font-size: clamp(13px, 1.15vw, 16px);
      line-height: 1.45;
      color: var(--dc-muted);
    }

    .dc-quote {
      margin: 0;
      padding: clamp(20px, 3vw, 40px);
      border-left: 4px solid var(--dc-accent);
      background: var(--dc-surface);
      border-radius: var(--dc-radius);
    }

    .dc-quote blockquote {
      margin: 0;
      font-family: var(--dc-font-display);
      font-size: clamp(24px, 3vw, 40px);
      line-height: 1.28;
      color: var(--dc-text);
    }

    .dc-quote cite {
      display: block;
      margin-top: 16px;
      font-style: normal;
      font-size: clamp(14px, 1.3vw, 18px);
      color: var(--dc-muted);
    }

    .dc-code-wrap {
      border-radius: var(--dc-radius);
      overflow: hidden;
      border: 1px solid var(--dc-border);
      background: var(--dc-code-bg);
    }

    .dc-code-head {
      padding: 8px 16px;
      font-family: var(--dc-font-mono);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--dc-muted);
      border-bottom: 1px solid var(--dc-border);
    }

    .dc-code-wrap pre {
      margin: 0;
      padding: 18px 20px;
      overflow-x: auto;
      font-family: var(--dc-font-mono);
      font-size: clamp(13px, 1.15vw, 16px);
      line-height: 1.55;
      color: var(--dc-code-text);
    }

    .dc-code-wrap pre code {
      background: none;
      color: inherit;
      padding: 0;
      font-size: inherit;
    }

    .tok-kw { color: var(--dc-accent); font-weight: 600; }
    .tok-str { color: #86EFAC; }
    .tok-num { color: #FBBF24; }
    .tok-cmt { opacity: 0.58; font-style: italic; }

    .dc-table-wrap { overflow-x: auto; }
    .dc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: clamp(14px, 1.25vw, 18px);
    }
    .dc-table th, .dc-table td {
      text-align: left;
      padding: 12px 16px;
      border-bottom: 1px solid var(--dc-border);
    }
    .dc-table th {
      font-weight: 700;
      color: var(--dc-accent);
      background: var(--dc-surface);
    }

    .slide-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: var(--dc-muted);
      letter-spacing: 0.04em;
    }

    .slide-num { font-family: var(--dc-font-mono); }

    /* Progress bar & HUD controls */
    .dc-progress {
      position: fixed;
      bottom: 0;
      left: 0;
      height: 3px;
      background: var(--dc-accent);
      z-index: 30;
      transition: width 260ms ease;
    }

    .dc-hud {
      position: fixed;
      top: 14px;
      right: 18px;
      z-index: 30;
      display: flex;
      gap: 6px;
      opacity: 0.28;
      transition: opacity 200ms ease;
    }
    .dc-hud:hover, .dc-hud:focus-within { opacity: 1; }

    .dc-btn, .dc-select {
      appearance: none;
      border: 1px solid var(--dc-border);
      background: var(--dc-bg-alt);
      color: var(--dc-text);
      font-family: var(--dc-font-mono);
      font-size: 11px;
      padding: 5px 9px;
      border-radius: 6px;
      cursor: pointer;
    }

    /* Overview Grid */
    .dc-overview {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: rgba(8, 10, 14, 0.94);
      padding: 36px;
      overflow-y: auto;
      display: none;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
      align-content: start;
    }
    .dc-overview.is-open { display: grid; }
    .dc-thumb {
      background: var(--dc-bg-alt);
      border: 1px solid var(--dc-border);
      border-radius: 10px;
      padding: 16px;
      color: var(--dc-text);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      text-align: left;
    }
    .dc-thumb.is-current { border-color: var(--dc-accent); }
    .dc-thumb-num { font-family: var(--dc-font-mono); font-size: 11px; color: var(--dc-accent); }
    .dc-thumb-title { font-weight: 700; font-size: 14px; }

    /* Presenter Notes */
    .dc-notes {
      position: fixed;
      left: 20px;
      right: 20px;
      bottom: 18px;
      z-index: 40;
      background: var(--dc-bg-alt);
      border: 1px solid var(--dc-border);
      border-radius: 10px;
      padding: 14px 18px;
      font-size: 14px;
      line-height: 1.5;
      color: var(--dc-text);
      display: none;
      max-height: 28vh;
      overflow-y: auto;
    }
    .dc-notes.is-open { display: block; }
    .dc-notes-label {
      font-family: var(--dc-font-mono);
      font-size: 11px;
      text-transform: uppercase;
      color: var(--dc-accent);
      margin-bottom: 4px;
    }

    @media (max-width: 820px) {
      .dc-split, .dc-metrics, .dc-timeline {
        grid-template-columns: 1fr;
      }
    }

    @media print {
      html, body { overflow: visible; height: auto; background: var(--dc-bg); }
      .deck-viewport { display: block; height: auto; width: auto; }
      .dc-hud, .dc-progress, .dc-overview, .dc-notes { display: none !important; }
      .slide {
        position: relative !important;
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        width: 100vw;
        height: 100vh;
        page-break-after: always;
        break-after: page;
      }
      @page { size: landscape; margin: 0; }
    }
  </style>
  <style id="dc-theme-extra">${theme.extraCss}</style>
</head>
<body>
  <main class="deck-viewport" role="region" aria-label="${escapeHtml(
    deck.meta.title
  )}">
    ${slidesHtml}
  </main>

  <div class="dc-progress" id="dc-progress"></div>

  <div class="dc-hud" aria-label="Presentation controls">
    <button class="dc-btn" id="dc-prev" title="Previous (Left)">←</button>
    <button class="dc-btn" id="dc-next" title="Next (Right)">→</button>
    <button class="dc-btn" id="dc-grid-btn" title="Overview (G)">Grid</button>
    <button class="dc-btn" id="dc-notes-btn" title="Speaker Notes (S)">Notes</button>
    <select class="dc-select" id="dc-theme-select" title="Switch Theme (T)" aria-label="Switch Theme"></select>
  </div>

  <div class="dc-overview" id="dc-overview" aria-label="Slide overview"></div>

  <aside class="dc-notes" id="dc-notes" aria-label="Speaker notes">
    <div class="dc-notes-label">Speaker Notes (press S to close)</div>
    <div id="dc-notes-text"></div>
  </aside>

  <script>
    (function () {
      const THEMES = ${themeMapJson};
      const slides = Array.from(document.querySelectorAll('.slide'));
      const progress = document.getElementById('dc-progress');
      const overview = document.getElementById('dc-overview');
      const notesPanel = document.getElementById('dc-notes');
      const notesText = document.getElementById('dc-notes-text');
      const themeSelect = document.getElementById('dc-theme-select');
      const themeExtra = document.getElementById('dc-theme-extra');
      let current = 0;

      function applyTheme(id) {
        const t = THEMES[id];
        if (!t) return;
        const root = document.documentElement;
        root.setAttribute('data-theme', id);
        Object.entries(t.vars).forEach(([k, v]) => root.style.setProperty(k, v));
        themeExtra.textContent = t.extraCss || '';
        themeSelect.value = id;
      }

      Object.entries(THEMES).forEach(([id, t]) => {
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = t.name;
        themeSelect.appendChild(opt);
      });
      themeSelect.value = document.documentElement.getAttribute('data-theme') || 'keynote-noir';
      themeSelect.addEventListener('change', (e) => applyTheme(e.target.value));

      function renderOverview() {
        overview.innerHTML = '';
        slides.forEach((s, i) => {
          const btn = document.createElement('button');
          btn.className = 'dc-thumb' + (i === current ? ' is-current' : '');
          btn.innerHTML =
            '<span class="dc-thumb-num">' + String(i + 1).padStart(2, '0') + ' · ' + (s.dataset.layout || 'slide') + '</span>' +
            '<span class="dc-thumb-title">' + (s.dataset.title || ('Slide ' + (i + 1))) + '</span>';
          btn.addEventListener('click', () => {
            overview.classList.remove('is-open');
            go(i);
          });
          overview.appendChild(btn);
        });
      }

      function go(idx) {
        current = Math.max(0, Math.min(slides.length - 1, idx));
        slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
        const pct = slides.length > 1 ? ((current + 1) / slides.length) * 100 : 100;
        progress.style.width = pct + '%';
        const note = slides[current]?.dataset.notes || 'No speaker notes for this slide.';
        notesText.textContent = note;
        try { history.replaceState(null, '', '#slide-' + (current + 1)); } catch (_) {}
      }

      document.getElementById('dc-prev').addEventListener('click', () => go(current - 1));
      document.getElementById('dc-next').addEventListener('click', () => go(current + 1));
      document.getElementById('dc-grid-btn').addEventListener('click', () => {
        renderOverview();
        overview.classList.toggle('is-open');
      });
      document.getElementById('dc-notes-btn').addEventListener('click', () => {
        notesPanel.classList.toggle('is-open');
      });

      window.addEventListener('keydown', (e) => {
        if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
          e.preventDefault(); go(current + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault(); go(current - 1);
        } else if (e.key === 'Home') {
          go(0);
        } else if (e.key === 'End') {
          go(slides.length - 1);
        } else if (e.key === 'g' || e.key === 'G') {
          renderOverview(); overview.classList.toggle('is-open');
        } else if (e.key === 's' || e.key === 'S') {
          notesPanel.classList.toggle('is-open');
        } else if (e.key === 'f' || e.key === 'F') {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
          else document.exitFullscreen?.();
        } else if (e.key === 't' || e.key === 'T') {
          const keys = Object.keys(THEMES);
          const next = keys[(keys.indexOf(themeSelect.value) + 1) % keys.length];
          applyTheme(next);
        } else if (e.key === 'Escape') {
          overview.classList.remove('is-open');
          notesPanel.classList.remove('is-open');
        }
      });

      let touchStartX = null;
      window.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
      window.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 45) go(current + (dx < 0 ? 1 : -1));
        touchStartX = null;
      }, { passive: true });

      const hashMatch = location.hash.match(/^#slide-(\d+)$/);
      const params = new URLSearchParams(location.search);
      if (params.get('theme') && THEMES[params.get('theme')]) {
        applyTheme(params.get('theme'));
      }
      go(hashMatch ? Number(hashMatch[1]) - 1 : 0);
    })();
  </script>
</body>
</html>
`;
}
