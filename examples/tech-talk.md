---
title: "Zero-Dependency Systems Engineering in 2026"
author: "Engineering Talk"
theme: "terminal-craft"
lang: "en"
---

<!-- layout: hero -->
<!-- kicker: SYSTEMS TALK -->
# Delete Half Your Dependency Tree

Why small, deterministic toolchains ship faster, boot in milliseconds, and survive supply-chain chaos.

<!-- note: Open by asking the room how many packages sit inside their node_modules right now. -->

---

<!-- kicker: MEASURED IMPACT -->
## What Happened After Removing 140 Transitive Packages

:::metrics
11 ms | Cold Start | Down from 480 ms
0 | High-Severity CVEs | Over 12 consecutive months
3.8x | Faster CI | No registry cache misses
:::

<!-- note: Emphasize that reliability improved alongside raw speed. -->

---

<!-- kicker: BENCHMARK -->
## Cold Start Latency Comparison (Lower Is Better)

:::bars
Zero-Dep Native ESM | 11 | 100 | ms
Bundled CLI + SDK | 46 | 100 | ms
Legacy Framework Runner | 89 | 100 | ms
:::

<!-- note: Measured on Node.js 24 across 50 warm and cold runs. -->

---

<!-- kicker: IMPLEMENTATION -->
## Built-In Test Runner Needs Zero Configuration

```js
import test from 'node:test';
import assert from 'node:assert/strict';

test('deterministic build stays under 25ms', () => {
  const start = performance.now();
  const output = compileDeck(source);
  assert.ok(performance.now() - start < 25);
  assert.ok(output.includes('<!DOCTYPE html>'));
});
```

<!-- note: Modern Node ships a rock-solid test runner and assertion library right out of the box. -->

---

<!-- layout: closing -->
<!-- kicker: TAKEAWAY -->
# Ship Smaller. Ship Faster.

Audit your runtime dependencies before adding the next helper package.
