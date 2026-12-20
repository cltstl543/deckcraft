import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLiveDeckServer } from '../src/server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE = path.resolve(__dirname, '..', 'examples', 'ai-pitch.md');

test('createLiveDeckServer serves compiled HTML and health JSON with Grade S', async () => {
  const server = createLiveDeckServer(SAMPLE, { theme: 'swiss-editorial', watch: false });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    const htmlRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('data-theme="swiss-editorial"'));
    assert.ok(html.includes('/__deckcraft_events'));

    const healthRes = await fetch(`http://127.0.0.1:${port}/__deckcraft_health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.theme, 'swiss-editorial');
    assert.equal(health.grade, 'S');
    assert.ok(health.craftScore >= 95);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
