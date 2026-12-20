<div align="center">

# DeckCraft

**把一句话或 Markdown 变成「顶级发布会质感」交互式 HTML 演示文稿 —— 彻底告别 AI 塑料味。**

12 套大师级视觉设计系统 · 自动化反 AI 塑料味质检器 · 离线单文件导出 · 全平台通用 Agent Skill

[![在线展厅](https://img.shields.io/badge/在线体验-12_套交互主题-38BDF8?style=for-the-badge)](https://cltstl543.github.io/deckcraft/)
[![CI](https://github.com/cltstl543/deckcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/cltstl543/deckcraft/actions/workflows/ci.yml)
[![零依赖](https://img.shields.io/badge/运行时依赖-0-34D399.svg)](#)
[![Node.js >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) | 简体中文

<br />

![DeckCraft 生成前后对比](docs/assets/hero-comparison.jpg)

</div>

---

## 为什么做 DeckCraft？

现在让 AI 编程助手或大模型做 PPT，产出几乎千篇一律地充满 **AI 塑料味**：荧光紫蓝渐变背景、满屏 150 字密密麻麻的文字墙、滥用的 Emoji 项目符号（`🚀✨💡`）、低对比度配色，打印成 PDF 更是惨不忍睹。

**DeckCraft 从底层机制根治 AI 幻灯片审美灾难**：
1. **12 套精挑细选的设计系统**：每套配色均通过 **WCAG AAA 级对比度校验（≥ 7:1）**，无需外部字体 CDN，断网也能完美演示。
2. **自动化 Anti-Slop 质检器（0–100 分）**：像 ESLint 一样定量审计任何 HTML 幻灯片——自动揪出紫蓝渐变套壳、空洞套话、Emoji 刷屏、单页字数超标、版式单调、WCAG 对比度不达标等问题。AI Agent 可直接读取 `--json` 结果自我修复直到 **S 级（≥ 95 分）**。
3. **零依赖单文件交互引擎**：纯 Node.js ESM 实现，~18 ms 把 Markdown 编译为一个便携 `.html` 单文件，自带键盘翻页、**一键在线换肤（`T`）**、缩略图总览（`G`）、演讲者备注（`S`）以及横版逐页 PDF 导出（`Ctrl/Cmd+P`）。
4. **全平台通用 Agent Skill**：一条命令自动安装到 **Claude Code、Cursor、Codex（`.agents`）、Antigravity、Gemini CLI**。

👉 **[点击直接在线体验全部 12 套交互主题 →](https://cltstl543.github.io/deckcraft/)**

---

## 10 秒一行命令上手（无需手动 Clone）

### 方式一：Claude Code 原生插件一行安装

```bash
claude plugin install deckcraft --marketplace cltstl543/deckcraft
```

### 方式二：全平台一键安装（同时配好 Claude Code / Cursor / Codex / Antigravity / Gemini CLI）

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/cltstl543/deckcraft/main/install.sh | sh

# Windows PowerShell
irm https://raw.githubusercontent.com/cltstl543/deckcraft/main/install.ps1 | iex
```

### 方式三：命令行编译 & 浏览器实时热更新预览

```bash
# 生成示例 Markdown
node ~/.deckcraft/bin/deckcraft.js init pitch.md --theme keynote-noir

# 启动零依赖本地热更新预览（改完 Markdown 浏览器自动刷新）
node ~/.deckcraft/bin/deckcraft.js serve pitch.md --theme swiss-editorial

# 编译离线单文件 HTML 并运行反 AI 塑料味质检
node ~/.deckcraft/bin/deckcraft.js build pitch.md -t keynote-noir -o pitch.html
node ~/.deckcraft/bin/deckcraft.js lint pitch.html --min-score 95
```

---

## 实测对比：质检器前后打分

```text
$ node bin/deckcraft.js lint examples/slop-before.html
  Craft Score : 10/100 (Grade F)
  Slides      : 1 | Avg words/slide: 150 | Contrast: 1.44:1 | Notes: 0%
  Issues (9)  : 检出紫蓝渐变塑料味、空洞套话、16 个冗余 Emoji、文字墙超标、对比度仅 1.44:1...

$ node bin/deckcraft.js lint docs/demos/keynote-noir.html --min-score 95
  Craft Score : 100/100 (Grade S)
  Slides      : 9 | Avg words/slide: 47 | Contrast: 18.34:1 | Notes: 100%
  Result      : Clean! Zero AI-slop defects detected.
```

---

## 12 套内置视觉设计系统

![DeckCraft 12 套设计系统展示](docs/assets/theme-mosaic.jpg)

| 主题 ID | 风格 | 视觉气质 | 适用场景 |
| :--- | :---: | :--- | :--- |
| `keynote-noir` | 深色 | 曜石黑舞台、利落排版、微光聚光灯 | 产品发布会、旗舰 Demo |
| `swiss-editorial` | 浅色 | 瑞士国际主义网格、暖白底 + 朱红强调 | 设计评审、品牌战略 |
| `linear-glass` | 深色 | 精密暗黑工程 UI、极细网格线与青绿高亮 | 研发路线图、开发者工具 |
| `mckinsey-exec` | 浅色 | 董事局级咨询简报、衬线行动标题体系 | 汇报复盘、企业级方案 |
| `paper-ink` | 浅色 | 温润日式纸墨质感、克制衬线留白 | 深度分享、创意提案 |
| `terminal-craft` | 深色 | 哑光终端磷光绿、等宽字体基准数据 | 技术大会、CLI/系统分享 |
| `bauhaus-studio` | 浅色 | 包豪斯几何现代主义、三原色视觉框架 | 设计体系、产品愿景 |
| `nordic-calm` | 浅色 | 北欧极简呼吸感、柔和鼠尾草绿 | 全员会、用研分享 |
| `academic-seminar` | 浅色 | 严谨学术答辩排版、清晰页脚标注 | 论文答辩、技术研讨会 |
| `cyber-telemetry` | 深色 | 高对比度运维安全 HUD、琥珀色遥测指标 | 安全审计、故障复盘 |
| `brutalist-zine` | 浅色 | 粗黑框粗野主义独立杂志、柠檬黄高冲击 | 种子轮路演、黑客松 Demo |
| `warm-atelier` | 深色 | 炭灰与陶土暖调工作室美学 | 消费级产品、设计作品集 |

> **小技巧**：打开任意生成的 HTML 后，直接按键盘 **`T`** 即可实时循环预览全部 12 套主题！

---

## 演示快捷键

| 快捷键 | 功能 |
| :---: | :--- |
| `←` / `→` / `空格` | 上一页 / 下一页（手机端支持左右滑动） |
| `G` | 打开/关闭 **全局缩略图网格** |
| `S` | 打开/关闭 **演讲者备注** |
| `T` | **实时切换 12 套视觉主题** |
| `F` | 全屏演示 |
| `Ctrl / Cmd + P` | 一键导出横版 **每页一屏高清 PDF** |

---

## 同系列零依赖 Agent 开源工具（by `cltstl543`）

- **[TokenGuard](https://github.com/cltstl543/tokenguard)** — 零依赖仓库上下文 X 光扫描、多 Agent 离线账单审计、一键 `.claudeignore`/`.cursorignore` 瘦身器与原生 Stdio MCP Server。

---

## 测试与开源协议

零外部依赖，直接用 Node.js 原生测试运行器验证：

```bash
npm test
npm run build:demos
npm run lint:demos
```

欢迎提 PR 贡献更多高对比度视觉主题或质检规则（见 [CONTRIBUTING.md](CONTRIBUTING.md)）。本项目采用 [MIT License](LICENSE) 开源——如果它帮你告别了丑陋的紫蓝渐变 AI 幻灯片，欢迎点一颗 **★ Star** 支持！
