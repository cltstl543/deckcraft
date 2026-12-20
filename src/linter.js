/**
 * DeckCraft — Anti-Slop Craft Linter
 *
 * Audits any HTML presentation deck (DeckCraft or external AI-generated HTML)
 * against measurable typographic, density, contrast, and anti-cliché rules.
 * Returns a 0-100 Craft Score + actionable diagnostics.
 */

const SLOP_BUZZWORDS = [
  'unlock the power of',
  'revolutionize your workflow',
  'seamless synergy',
  'game-changer',
  'next-gen paradigm',
  'leverage cutting-edge',
  'supercharge your productivity',
  'in today\'s fast-paced world',
  'delve into',
];

const PURPLE_SLOP_PATTERNS = [
  /#(?:7c3aed|8b5cf6|6366f1|a855f7|9333ea|6d28d9|5b21b6)/i,
  /linear-gradient\([^)]*(?:purple|violet|fuchsia|magenta|#7c3aed|#8b5cf6|#6366f1|#a855f7)[^)]*\)/i,
];

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

export function contrastRatio(hexA, hexB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return null;
  const luminance = ([r, g, bl]) => {
    const [rs, gs, bs] = [r, g, bl].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text) {
  if (!text) return 0;
  // Count CJK characters as 0.6 words each + standard whitespace tokens
  const cjkMatches = text.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || [];
  const nonCjk = text.replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, ' ').trim();
  const latinWords = nonCjk ? nonCjk.split(/\s+/).filter(Boolean).length : 0;
  return Math.round(latinWords + cjkMatches.length * 0.6);
}

function extractSlides(html) {
  const sections = [];
  const sectionRegex = /<section\b([^>]*)>([\s\S]*?)<\/section>/gi;
  let m;
  while ((m = sectionRegex.exec(html)) !== null) {
    const attrs = m[1] || '';
    const inner = m[2] || '';
    const layoutMatch = attrs.match(/data-layout="([^"]+)"/i);
    const notesMatch = attrs.match(/data-notes="([^"]*)"/i);
    sections.push({
      index: sections.length + 1,
      attrs,
      inner,
      layout: layoutMatch ? layoutMatch[1] : 'unknown',
      hasNotes: Boolean(notesMatch && notesMatch[1].trim().length > 0),
    });
  }
  if (sections.length === 0) {
    // Fallback: treat entire body as 1 slide
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    sections.push({
      index: 1,
      attrs: '',
      inner: bodyMatch ? bodyMatch[1] : html,
      layout: 'unknown',
      hasNotes: false,
    });
  }
  return sections;
}

function extractColorPair(html) {
  const bgVar = html.match(/--dc-bg\s*:\s*(#[0-9a-fA-F]{3,6})/);
  const textVar = html.match(/--dc-text\s*:\s*(#[0-9a-fA-F]{3,6})/);
  if (bgVar && textVar) {
    return { bg: bgVar[1], text: textVar[1] };
  }
  const bodyBlock = html.match(/body\s*\{([^}]+)\}/i);
  if (bodyBlock) {
    const bg = bodyBlock[1].match(/background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})/i);
    const color = bodyBlock[1].match(/(?:^|;|\s)color\s*:\s*(#[0-9a-fA-F]{3,6})/i);
    if (bg && color) return { bg: bg[1], text: color[1] };
  }
  return null;
}

export function lintDeckHtml(html) {
  const issues = [];
  let score = 100;

  const penalize = (severity, rule, message, points, slide = null) => {
    score = Math.max(0, score - points);
    issues.push({ severity, rule, message, penalty: points, slide });
  };

  const slides = extractSlides(html);
  const fullText = stripHtml(html);
  const lowerText = fullText.toLowerCase();

  // 1. Purple-gradient / generic AI slop aesthetic check
  const cssOnly = (html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n');
  const styleAttrs = (html.match(/style="[^"]*"/gi) || []).join('\n');
  const combinedStyles = cssOnly + '\n' + styleAttrs;
  if (PURPLE_SLOP_PATTERNS.some((re) => re.test(combinedStyles))) {
    penalize(
      'error',
      'no-purple-slop',
      'Detected cliché purple/indigo AI-slop gradient styling. Use an intentional design system palette.',
      18
    );
  }

  // 2. Cliché AI buzzwords check
  const matchedBuzz = SLOP_BUZZWORDS.filter((phrase) => lowerText.includes(phrase));
  if (matchedBuzz.length > 0) {
    penalize(
      'warning',
      'no-buzzword-slop',
      `Detected hollow AI buzzwords: ${matchedBuzz.map((b) => `"${b}"`).join(', ')}. Replace with concrete metrics or claims.`,
      Math.min(16, matchedBuzz.length * 6)
    );
  }

  // 3. Emoji spam check (🚀✨💡🔥🎯⚡🌟)
  const emojiMatches = fullText.match(/[🚀✨💡🔥🎯⚡🌟🎉🤖💪🙌]/gu) || [];
  if (emojiMatches.length > 5) {
    penalize(
      'warning',
      'no-emoji-spam',
      `Found ${emojiMatches.length} decorative cliché emojis across slides. Prefer typographic hierarchy or geometric badges.`,
      10
    );
  }

  // 4. Per-slide word density, bullet count, heading hierarchy
  let denseSlides = 0;
  let totalWords = 0;
  let missingHeadings = 0;

  for (const s of slides) {
    const clean = stripHtml(s.inner);
    const words = countWords(clean);
    totalWords += words;

    if (words > 125) {
      denseSlides++;
      penalize(
        'error',
        'slide-word-density',
        `Slide ${s.index} has ~${words} words (wall of text). Keep slides concise (<= 85 words).`,
        10,
        s.index
      );
    } else if (words > 85) {
      denseSlides++;
      penalize(
        'warning',
        'slide-word-density',
        `Slide ${s.index} has ~${words} words. Trim to <= 85 words for keynote scannability.`,
        4,
        s.index
      );
    }

    const liCount = (s.inner.match(/<li\b/gi) || []).length;
    const maxBullets = s.layout === 'split' ? 8 : 6;
    if (liCount > maxBullets) {
      penalize(
        'warning',
        'bullet-overload',
        `Slide ${s.index} has ${liCount} list items (max recommended: ${maxBullets}). Split into two slides or use metrics/columns.`,
        6,
        s.index
      );
    }

    const hasFocalHeading =
      /<h[1-3]\b/i.test(s.inner) ||
      (s.layout === 'quote' && /<blockquote\b/i.test(s.inner));
    if (!hasFocalHeading) {
      missingHeadings++;
      penalize(
        'warning',
        'heading-hierarchy',
        `Slide ${s.index} is missing a clear heading (<h1>/<h2>/<h3>).`,
        5,
        s.index
      );
    }
  }

  // 5. Layout monotony check (3+ identical non-unknown layouts in a row)
  if (slides.length >= 4) {
    let run = 1;
    let flaggedMonotony = false;
    for (let i = 1; i < slides.length; i++) {
      if (slides[i].layout === slides[i - 1].layout) {
        run++;
        if (run >= 4 && !flaggedMonotony) {
          flaggedMonotony = true;
          penalize(
            'warning',
            'layout-variety',
            `Detected ${run} consecutive slides with the same layout ("${slides[i].layout}"). Vary visual rhythm (split, metrics, code, quote, bars).`,
            8,
            slides[i].index
          );
        }
      } else {
        run = 1;
      }
    }
  }

  // 6. Real WCAG 2.1 contrast check
  let contrast = null;
  const pair = extractColorPair(html);
  if (pair) {
    contrast = contrastRatio(pair.bg, pair.text);
    if (contrast !== null && contrast < 4.5) {
      penalize(
        'error',
        'wcag-contrast',
        `Text contrast ratio between ${pair.text} and ${pair.bg} is ${contrast}:1 (WCAG AA requires >= 4.5:1).`,
        15
      );
    }
  }

  // 7. Print-to-PDF & viewport readiness
  if (!/@media\s+print/i.test(html)) {
    penalize(
      'info',
      'print-ready',
      'Missing @media print rules for clean landscape PDF export.',
      6
    );
  }
  if (!/name="viewport"/i.test(html)) {
    penalize(
      'info',
      'responsive-viewport',
      'Missing responsive <meta name="viewport"> tag.',
      4
    );
  }

  const grade =
    score >= 95
      ? 'S'
      : score >= 88
      ? 'A'
      : score >= 75
      ? 'B'
      : score >= 60
      ? 'C'
      : score >= 45
      ? 'D'
      : 'F';

  return {
    score,
    grade,
    stats: {
      slideCount: slides.length,
      avgWordsPerSlide: slides.length ? Math.round(totalWords / slides.length) : 0,
      denseSlides,
      missingHeadings,
      contrastRatio: contrast,
      notesCoverage: slides.length
        ? Math.round(
            (slides.filter((s) => s.hasNotes).length / slides.length) * 100
          )
        : 0,
    },
    issues,
  };
}
