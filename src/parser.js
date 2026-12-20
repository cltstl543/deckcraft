/**
 * DeckCraft — Zero-Dependency Markdown Presentation Compiler
 *
 * Parses frontmatter + `---` delimited slides + layout directives +
 * custom high-craft blocks (`:::metrics`, `:::bars`, `:::timeline`, `|||`).
 */

const VALID_LAYOUTS = new Set([
  'hero',
  'standard',
  'split',
  'metrics',
  'bars',
  'timeline',
  'quote',
  'code',
  'table',
  'closing',
]);

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized };
  }
  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const meta = {};
  for (const line of fmBlock.split('\n')) {
    const match = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    let val = match[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }
  return { meta, body };
}

/**
 * Splits markdown into raw slide strings on standalone `---` lines,
 * while ignoring `---` inside fenced code blocks.
 */
export function splitSlides(body) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const slides = [];
  let current = [];
  let inFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      current.push(line);
      continue;
    }
    if (!inFence && /^\s*---\s*$/.test(line)) {
      const chunk = current.join('\n').trim();
      if (chunk.length > 0) slides.push(chunk);
      current = [];
      continue;
    }
    current.push(line);
  }
  const last = current.join('\n').trim();
  if (last.length > 0) slides.push(last);
  return slides;
}

function extractDirectives(rawSlide) {
  let layout = null;
  let kicker = '';
  const notes = [];

  const cleaned = rawSlide.replace(
    /<!--\s*(layout|kicker|note)\s*:\s*([\s\S]*?)-->/gi,
    (_, kind, value) => {
      const k = kind.toLowerCase();
      const v = value.trim();
      if (k === 'layout' && VALID_LAYOUTS.has(v.toLowerCase())) {
        layout = v.toLowerCase();
      } else if (k === 'kicker') {
        kicker = v;
      } else if (k === 'note') {
        notes.push(v);
      }
      return '';
    }
  );

  return {
    layout,
    kicker,
    notes: notes.join('\n\n'),
    content: cleaned.trim(),
  };
}

function parseBlocks(markdown) {
  const lines = markdown.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Custom fenced directives: :::metrics, :::bars, :::timeline
    const customOpen = line.match(/^:::(metrics|bars|timeline)\s*$/i);
    if (customOpen) {
      const kind = customOpen[1].toLowerCase();
      const items = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) {
        const row = lines[i].trim();
        if (row) {
          const parts = row.split('|').map((p) => p.trim());
          if (kind === 'metrics') {
            items.push({
              value: parts[0] || '',
              label: parts[1] || '',
              delta: parts[2] || '',
            });
          } else if (kind === 'bars') {
            items.push({
              label: parts[0] || '',
              value: Number(parts[1]) || 0,
              max: Number(parts[2]) || 100,
              unit: parts[3] || '',
            });
          } else if (kind === 'timeline') {
            items.push({
              step: parts[0] || '',
              title: parts[1] || '',
              detail: parts[2] || '',
            });
          }
        }
        i++;
      }
      i++; // skip closing :::
      blocks.push({ type: kind, items });
      continue;
    }

    // Fenced code block
    const fenceMatch = line.match(/^```([a-zA-Z0-9_+-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // Markdown table
    if (
      line.trim().startsWith('|') &&
      i + 1 < lines.length &&
      /^\s*\|[\s:-]+\|/.test(lines[i + 1])
    ) {
      const parseRow = (rowStr) =>
        rowStr
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      i += 2; // skip header and separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      const joined = quoteLines.join('\n').trim();
      const parts = joined.split(/\n—\s*|\n--\s*/);
      blocks.push({
        type: 'quote',
        text: parts[0].trim(),
        attribution: parts[1] ? parts[1].trim() : '',
      });
      continue;
    }

    // Unordered or ordered list
    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s|```|:::|\s*>\s?|\s*([-*+]|\d+\.)\s|\|)/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

function inferLayout(blocks, index, total, hasColumns) {
  if (hasColumns) return 'split';
  if (index === 0) return 'hero';
  if (blocks.some((b) => b.type === 'metrics')) return 'metrics';
  if (blocks.some((b) => b.type === 'timeline')) return 'timeline';
  if (blocks.some((b) => b.type === 'bars')) return 'bars';
  if (blocks.length <= 3 && blocks.some((b) => b.type === 'quote')) return 'quote';
  if (blocks.some((b) => b.type === 'code')) return 'code';
  if (blocks.some((b) => b.type === 'table')) return 'table';
  if (index === total - 1 && blocks.length <= 3) return 'closing';
  return 'standard';
}

export function parseDeck(markdown) {
  const { meta, body } = parseFrontmatter(markdown);
  const rawSlides = splitSlides(body);

  const slides = rawSlides.map((raw, idx) => {
    const { layout, kicker, notes, content } = extractDirectives(raw);

    // Check for `|||` two-column split outside code fences
    const colParts = splitColumns(content);
    const hasColumns = colParts.length > 1;

    let headerBlocks = [];
    let columns = null;
    let blocks = [];

    if (hasColumns) {
      // Extract leading heading from column 0 so it spans full slide width
      const firstColBlocks = parseBlocks(colParts[0]);
      if (firstColBlocks.length > 0 && firstColBlocks[0].type === 'heading') {
        headerBlocks.push(firstColBlocks.shift());
      }
      columns = [firstColBlocks, ...colParts.slice(1).map((c) => parseBlocks(c))];
      blocks = [...headerBlocks, ...columns.flat()];
    } else {
      blocks = parseBlocks(content);
    }

    const resolvedLayout =
      layout || inferLayout(blocks, idx, rawSlides.length, hasColumns);

    const firstHeading = blocks.find((b) => b.type === 'heading');
    const title = firstHeading ? firstHeading.text : `Slide ${idx + 1}`;

    return {
      index: idx,
      title,
      kicker,
      notes,
      layout: resolvedLayout,
      headerBlocks,
      columns,
      blocks,
      raw: content,
    };
  });

  return {
    meta: {
      title: meta.title || (slides[0] ? slides[0].title : 'DeckCraft Presentation'),
      subtitle: meta.subtitle || '',
      author: meta.author || '',
      date: meta.date || new Date().toISOString().slice(0, 10),
      theme: meta.theme || 'keynote-noir',
      lang: meta.lang || 'en',
    },
    slides,
  };
}

function splitColumns(content) {
  const lines = content.split('\n');
  const cols = [];
  let current = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      current.push(line);
      continue;
    }
    if (!inFence && /^\s*\|\|\|\s*$/.test(line)) {
      cols.push(current.join('\n').trim());
      current = [];
      continue;
    }
    current.push(line);
  }
  cols.push(current.join('\n').trim());
  return cols.filter((c) => c.length > 0);
}
