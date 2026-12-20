/**
 * DeckCraft — Zero-Dependency Live-Reload Preview Server
 *
 * Watches a Markdown deck file and streams SSE reload events to the browser
 * whenever you save edits, recompiling the single-file HTML in ~18 ms.
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { parseDeck } from './parser.js';
import { renderDeckHtml } from './renderer.js';
import { lintDeckHtml } from './linter.js';

const LIVE_RELOAD_SNIPPET = `
<script>
  (function () {
    const es = new EventSource('/__deckcraft_events');
    es.onmessage = () => location.reload();
  })();
</script>
</body>`;

export function createLiveDeckServer(inputFile, options = {}) {
  const resolved = path.resolve(inputFile);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Input file not found: ${resolved}`);
  }
  const themeOverride = options.theme || null;
  const clients = new Set();

  function compileCurrent() {
    const md = fs.readFileSync(resolved, 'utf8');
    const deck = parseDeck(md);
    const theme = themeOverride || deck.meta.theme || 'keynote-noir';
    const html = renderDeckHtml(deck, { theme });
    const audit = lintDeckHtml(html);
    return {
      html: html.replace('</body>', LIVE_RELOAD_SNIPPET),
      slides: deck.slides.length,
      theme,
      audit,
    };
  }

  const server = http.createServer((req, res) => {
    if (req.url === '/__deckcraft_events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write('retry: 1000\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    if (req.url === '/__deckcraft_health') {
      const compiled = compileCurrent();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          file: path.basename(resolved),
          slides: compiled.slides,
          theme: compiled.theme,
          craftScore: compiled.audit.score,
          grade: compiled.audit.grade,
        })
      );
      return;
    }

    try {
      const compiled = compileCurrent();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(compiled.html);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`DeckCraft compile error: ${err.message}`);
    }
  });

  let watcher = null;
  let debounce = null;
  if (options.watch !== false) {
    watcher = fs.watch(resolved, () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        for (const res of clients) {
          try {
            res.write('data: reload\n\n');
          } catch {
            clients.delete(res);
          }
        }
      }, 80);
    });
  }

  server.on('close', () => {
    if (watcher) watcher.close();
    for (const res of clients) {
      try {
        res.end();
      } catch {}
    }
    clients.clear();
  });

  return server;
}
