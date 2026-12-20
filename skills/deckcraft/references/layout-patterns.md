# DeckCraft Layout Archetypes Reference

Use these Markdown constructs to compose visually varied slides cleanly:

## 1. Hero Slide
```markdown
<!-- layout: hero -->
<!-- kicker: PRODUCT LAUNCH 2026 -->
# Zero-Latency Local Inference

Run 32B models on laptop hardware with predictable memory and instant cold start.
```

## 2. KPI Metrics (`:::metrics`)
```markdown
<!-- kicker: IMPACT -->
## Measured Gains Across 40 Production Repos

:::metrics
68% | Lower Token Spend | Verified across 10k agent turns
14 ms | Median Startup | Single native binary, zero cold start
99.4% | Pass Rate | Deterministic CI verification
:::
```

## 3. Two-Column Comparison (`|||`)
```markdown
<!-- kicker: BEFORE VS AFTER -->
## Replacing Fragile Glue Scripts

### Legacy Pipeline
- 14 YAML files across 3 services
- Silent schema drift in production
- 22-minute local feedback loop

|||

### Unified Engine
- Single declarative manifest
- Compile-time contract checks
- 400 ms local dry-run
```

## 4. Horizontal Benchmark Bars (`:::bars`)
```markdown
<!-- kicker: BENCHMARKS -->
## End-to-End Build Time (Lower Is Better)

:::bars
DeckCraft (Zero-Dep ESM) | 18 | 100 | ms
Legacy Bundler A | 64 | 100 | ms
Legacy Bundler B | 92 | 100 | ms
:::
```

## 5. Horizontal Roadmap / Process (`:::timeline`)
```markdown
<!-- kicker: ROLLOUT -->
## Four Weeks From Prototype to GA

:::timeline
Week 1 | Core Compiler | Markdown AST + 12 design systems
Week 2 | Craft Linter | Contrast math + anti-slop rules
Week 3 | Agent Skill | Claude Code, Cursor & Codex adapters
Week 4 | Public Launch | Live gallery + v1.0 release
:::
```
