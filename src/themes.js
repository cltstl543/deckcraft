/**
 * DeckCraft — 12 Curated Presentation Design Systems
 *
 * Every palette is tuned for WCAG AA/AAA contrast (>= 7:1 body text) and
 * works 100% offline using refined native typographic stacks.
 */

export const THEMES = {
  'keynote-noir': {
    id: 'keynote-noir',
    name: 'Keynote Noir',
    tagline: 'Obsidian stage, razor typography, subtle spotlight depth.',
    mode: 'dark',
    bestFor: ['Product Launches', 'Flagship Keynotes', 'Investor Demos'],
    fonts: {
      display: "'SF Pro Display', 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      body: "'SF Pro Text', 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'SF Mono', 'Cascadia Code', ui-monospace, monospace",
    },
    tokens: {
      bg: '#090B10',
      bgAlt: '#111520',
      surface: 'rgba(255, 255, 255, 0.045)',
      surfaceBorder: 'rgba(255, 255, 255, 0.11)',
      text: '#F5F7FA',
      textMuted: '#98A2B3',
      accent: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.14)',
      accentText: '#06131D',
      codeBg: '#0D1119',
      codeText: '#E2E8F0',
      barTrack: 'rgba(255, 255, 255, 0.08)',
    },
    radius: '14px',
    extraCss: `
      .slide {
        background:
          radial-gradient(900px 460px at 82% -8%, rgba(56, 189, 248, 0.14), transparent 62%),
          radial-gradient(640px 420px at 10% 108%, rgba(14, 165, 233, 0.08), transparent 60%),
          var(--dc-bg);
      }
      .slide-kicker { letter-spacing: 0.18em; }
      .slide.layout-hero h1 { letter-spacing: -0.04em; }
    `,
  },

  'swiss-editorial': {
    id: 'swiss-editorial',
    name: 'Swiss Editorial',
    tagline: 'International Typographic Style — crisp grid, vermilion focus, zero ornament.',
    mode: 'light',
    bestFor: ['Design Reviews', 'Brand Strategy', 'Architecture Talks'],
    fonts: {
      display: "'Helvetica Neue', 'Inter', 'Arial', system-ui, sans-serif",
      body: "'Helvetica Neue', 'Inter', 'Arial', system-ui, sans-serif",
      mono: "'IBM Plex Mono', 'SF Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#F6F4EE',
      bgAlt: '#ECE8DF',
      surface: '#FFFFFF',
      surfaceBorder: '#181818',
      text: '#111111',
      textMuted: '#4E4B45',
      accent: '#D92D20',
      accentSoft: 'rgba(217, 45, 32, 0.10)',
      accentText: '#FFFFFF',
      codeBg: '#161616',
      codeText: '#F4F4F0',
      barTrack: '#DFDBD0',
    },
    radius: '2px',
    extraCss: `
      .slide {
        background: var(--dc-bg);
      }
      .slide::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 6px;
        background: var(--dc-accent);
      }
      .dc-card, .dc-metric { border-width: 1.5px; box-shadow: none; }
      .slide h1, .slide h2 { letter-spacing: -0.035em; font-weight: 800; }
    `,
  },

  'linear-glass': {
    id: 'linear-glass',
    name: 'Linear Glass',
    tagline: 'Precision dark UI, razor hairlines, calm engineering craft.',
    mode: 'dark',
    bestFor: ['Engineering Roadmaps', 'Developer Tools', 'SaaS Pitch Decks'],
    fonts: {
      display: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      body: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
      mono: "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace",
    },
    tokens: {
      bg: '#0C0D10',
      bgAlt: '#13151B',
      surface: 'rgba(255, 255, 255, 0.035)',
      surfaceBorder: 'rgba(255, 255, 255, 0.09)',
      text: '#F2F4F8',
      textMuted: '#8B92A5',
      accent: '#5EEAD4',
      accentSoft: 'rgba(94, 234, 212, 0.12)',
      accentText: '#05231E',
      codeBg: '#111319',
      codeText: '#DDE4EE',
      barTrack: 'rgba(255, 255, 255, 0.07)',
    },
    radius: '12px',
    extraCss: `
      .slide {
        background-image:
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
        background-size: 48px 48px;
        background-color: var(--dc-bg);
      }
      .dc-card, .dc-metric { backdrop-filter: blur(8px); }
    `,
  },

  'mckinsey-exec': {
    id: 'mckinsey-exec',
    name: 'McKinsey Executive',
    tagline: 'Boardroom-grade consulting brief with action-title hierarchy and crisp data.',
    mode: 'light',
    bestFor: ['Board Meetings', 'Quarterly Business Reviews', 'Enterprise Proposals'],
    fonts: {
      display: "'Georgia', 'Cambria', 'Times New Roman', serif",
      body: "'Segoe UI', 'Inter', system-ui, sans-serif",
      mono: "'Cascadia Mono', 'Consolas', ui-monospace, monospace",
    },
    tokens: {
      bg: '#FFFFFF',
      bgAlt: '#F3F6FA',
      surface: '#F7F9FC',
      surfaceBorder: '#D2DCE8',
      text: '#0F2537',
      textMuted: '#4A5D70',
      accent: '#0A4D8C',
      accentSoft: 'rgba(10, 77, 140, 0.10)',
      accentText: '#FFFFFF',
      codeBg: '#102437',
      codeText: '#EEF4FA',
      barTrack: '#DDE6F0',
    },
    radius: '4px',
    extraCss: `
      .slide {
        border-top: 8px solid var(--dc-accent);
      }
      .slide h1, .slide h2 {
        font-weight: 700;
        border-bottom: 1.5px solid #D2DCE8;
        padding-bottom: 0.32em;
      }
      .slide.layout-hero h1 { border-bottom: none; }
    `,
  },

  'paper-ink': {
    id: 'paper-ink',
    name: 'Paper & Ink',
    tagline: 'Warm archival Japanese print aesthetic with calm editorial serif rhythm.',
    mode: 'light',
    bestFor: ['Essays & Stories', 'Creative Pitches', 'Humanities & Culture'],
    fonts: {
      display: "'Iowan Old Style', 'Georgia', 'Songti SC', 'Noto Serif SC', serif",
      body: "'Inter', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
      mono: "'IBM Plex Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#FBF8F1',
      bgAlt: '#F2ECE0',
      surface: '#FFFDF8',
      surfaceBorder: '#DED4C3',
      text: '#1F1B16',
      textMuted: '#5F5548',
      accent: '#9A3412',
      accentSoft: 'rgba(154, 52, 18, 0.10)',
      accentText: '#FFFDF8',
      codeBg: '#231E18',
      codeText: '#F6EFE2',
      barTrack: '#E6DEC9',
    },
    radius: '6px',
    extraCss: `
      .slide {
        background:
          radial-gradient(circle at 85% 15%, rgba(154, 52, 18, 0.05), transparent 45%),
          var(--dc-bg);
      }
      .dc-quote blockquote { font-style: italic; }
    `,
  },

  'terminal-craft': {
    id: 'terminal-craft',
    name: 'Terminal Craft',
    tagline: 'Matte phosphor engineering deck for systems talks, CLIs, and benchmarks.',
    mode: 'dark',
    bestFor: ['Open-Source Launches', 'Systems & CLI Talks', 'Benchmark Deep Dives'],
    fonts: {
      display: "'JetBrains Mono', 'Cascadia Code', 'SF Mono', ui-monospace, monospace",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', 'Cascadia Code', 'SF Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#0A0E0C',
      bgAlt: '#101814',
      surface: 'rgba(16, 185, 129, 0.05)',
      surfaceBorder: 'rgba(52, 211, 153, 0.22)',
      text: '#ECFDF5',
      textMuted: '#86B8A3',
      accent: '#34D399',
      accentSoft: 'rgba(52, 211, 153, 0.14)',
      accentText: '#041C12',
      codeBg: '#060908',
      codeText: '#A7F3D0',
      barTrack: 'rgba(52, 211, 153, 0.12)',
    },
    radius: '6px',
    extraCss: `
      .slide-kicker::before { content: "$ "; opacity: 0.7; }
      .dc-metric-value { font-family: var(--dc-font-mono); }
    `,
  },

  'bauhaus-studio': {
    id: 'bauhaus-studio',
    name: 'Bauhaus Studio',
    tagline: 'Geometric modernism with bold primary color architecture and sharp framing.',
    mode: 'light',
    bestFor: ['Design Systems', 'Creative Agencies', 'Product Vision'],
    fonts: {
      display: "'Futura', 'Montserrat', 'Segoe UI', system-ui, sans-serif",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#FAF8F2',
      bgAlt: '#F0ECE0',
      surface: '#FFFFFF',
      surfaceBorder: '#161616',
      text: '#141414',
      textMuted: '#4A4A4A',
      accent: '#1D4ED8',
      accentSoft: 'rgba(29, 78, 216, 0.10)',
      accentText: '#FFFFFF',
      codeBg: '#141414',
      codeText: '#F9F7F1',
      barTrack: '#E3DEC8',
    },
    radius: '0px',
    extraCss: `
      .slide::after {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 10px;
        background: linear-gradient(180deg, #DC2626 0 33%, #EAB308 33% 66%, #1D4ED8 66% 100%);
      }
      .dc-card, .dc-metric {
        border: 2px solid #141414;
        box-shadow: 4px 4px 0 #141414;
      }
    `,
  },

  'nordic-calm': {
    id: 'nordic-calm',
    name: 'Nordic Calm',
    tagline: 'Scandinavian minimalism — airy whitespace, muted sage, effortless readability.',
    mode: 'light',
    bestFor: ['All-Hands Updates', 'UX Research', 'Product Strategy'],
    fonts: {
      display: "'Inter', 'SF Pro Display', 'Segoe UI', system-ui, sans-serif",
      body: "'Inter', 'SF Pro Text', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#F7F8F6',
      bgAlt: '#ECEFE9',
      surface: '#FFFFFF',
      surfaceBorder: '#DCE2D9',
      text: '#1C2420',
      textMuted: '#53615A',
      accent: '#2F6F5E',
      accentSoft: 'rgba(47, 111, 94, 0.11)',
      accentText: '#FFFFFF',
      codeBg: '#1C2420',
      codeText: '#ECF1ED',
      barTrack: '#DFE5DD',
    },
    radius: '16px',
    extraCss: `
      .dc-card, .dc-metric { box-shadow: 0 2px 14px rgba(28, 36, 32, 0.04); }
    `,
  },

  'academic-seminar': {
    id: 'academic-seminar',
    name: 'Academic Seminar',
    tagline: 'Crisp conference paper defense with structured hierarchy and citation polish.',
    mode: 'light',
    bestFor: ['Research Papers', 'Thesis Defenses', 'Technical Workshops'],
    fonts: {
      display: "'Cambria', 'Georgia', 'Times New Roman', serif",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', 'Consolas', ui-monospace, monospace",
    },
    tokens: {
      bg: '#FCFCFD',
      bgAlt: '#F2F4F8',
      surface: '#FFFFFF',
      surfaceBorder: '#CFD7E6',
      text: '#141B2D',
      textMuted: '#4A5568',
      accent: '#2B4C7E',
      accentSoft: 'rgba(43, 76, 126, 0.10)',
      accentText: '#FFFFFF',
      codeBg: '#161D2F',
      codeText: '#EDF2F7',
      barTrack: '#DFE6F2',
    },
    radius: '4px',
    extraCss: `
      .slide-footer { border-top: 1px solid var(--dc-border); padding-top: 10px; }
    `,
  },

  'cyber-telemetry': {
    id: 'cyber-telemetry',
    name: 'Cyber Telemetry',
    tagline: 'High-contrast ops & security HUD with amber telemetry accents.',
    mode: 'dark',
    bestFor: ['Security Audits', 'SRE Postmortems', 'Infrastructure Reviews'],
    fonts: {
      display: "'Space Grotesk', 'Segoe UI', system-ui, sans-serif",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace",
    },
    tokens: {
      bg: '#0B0E14',
      bgAlt: '#131823',
      surface: 'rgba(245, 158, 11, 0.05)',
      surfaceBorder: 'rgba(245, 158, 11, 0.25)',
      text: '#F8FAFC',
      textMuted: '#94A3B8',
      accent: '#F59E0B',
      accentSoft: 'rgba(245, 158, 11, 0.14)',
      accentText: '#1A1102',
      codeBg: '#07090D',
      codeText: '#FDE68A',
      barTrack: 'rgba(245, 158, 11, 0.14)',
    },
    radius: '4px',
    extraCss: `
      .slide-kicker { font-family: var(--dc-font-mono); }
    `,
  },

  'brutalist-zine': {
    id: 'brutalist-zine',
    name: 'Brutalist Zine',
    tagline: 'Unapologetic indie pitch zine — bold black frames, acid yellow punch.',
    mode: 'light',
    bestFor: ['Seed Pitch Decks', 'Hackathon Demos', 'Indie Launches'],
    fonts: {
      display: "'Arial Black', 'Inter', system-ui, sans-serif",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#F4F4EE',
      bgAlt: '#E8E8DC',
      surface: '#FFFFFF',
      surfaceBorder: '#0D0D0D',
      text: '#0D0D0D',
      textMuted: '#3B3B3B',
      accent: '#CA8A04',
      accentSoft: '#FEF08A',
      accentText: '#0D0D0D',
      codeBg: '#111111',
      codeText: '#FEF08A',
      barTrack: '#D8D8CC',
    },
    radius: '0px',
    extraCss: `
      .dc-card, .dc-metric {
        border: 2.5px solid #0D0D0D;
        box-shadow: 5px 5px 0 #0D0D0D;
      }
      .slide-kicker {
        display: inline-block;
        background: #FEF08A;
        color: #0D0D0D;
        padding: 3px 10px;
        border: 2px solid #0D0D0D;
      }
    `,
  },

  'warm-atelier': {
    id: 'warm-atelier',
    name: 'Warm Atelier',
    tagline: 'Studio charcoal & terracotta warmth for flagship product and design showcases.',
    mode: 'dark',
    bestFor: ['Design Portfolios', 'Consumer Products', 'Brand Launches'],
    fonts: {
      display: "'Georgia', 'Iowan Old Style', serif",
      body: "'Inter', 'Segoe UI', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
    },
    tokens: {
      bg: '#161311',
      bgAlt: '#211C18',
      surface: 'rgba(255, 244, 234, 0.05)',
      surfaceBorder: 'rgba(234, 155, 114, 0.22)',
      text: '#FBF5EE',
      textMuted: '#B8A89A',
      accent: '#EA8C55',
      accentSoft: 'rgba(234, 140, 85, 0.16)',
      accentText: '#1A0D06',
      codeBg: '#100D0B',
      codeText: '#F6E6D7',
      barTrack: 'rgba(255, 244, 234, 0.10)',
    },
    radius: '12px',
    extraCss: `
      .slide {
        background:
          radial-gradient(760px 420px at 85% 10%, rgba(234, 140, 85, 0.13), transparent 60%),
          var(--dc-bg);
      }
    `,
  },
};

export const THEME_IDS = Object.keys(THEMES);

export function getTheme(id) {
  const key = (id || 'keynote-noir').toLowerCase().trim();
  if (!THEMES[key]) {
    throw new Error(
      `Unknown theme "${id}". Available themes: ${THEME_IDS.join(', ')}`
    );
  }
  return THEMES[key];
}

export function listThemes() {
  return THEME_IDS.map((id) => THEMES[id]);
}
