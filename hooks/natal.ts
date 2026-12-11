import type { ThemeSetArgs, ThemeMessageRule } from 'claude-code'

import { makeColors } from './make-colors.js'

// Cores: neve quente de dia, floresta de pinheiros à noite.
const { theme, problems: NATAL_PROBLEMS } = makeColors({
  label: 'Natal',
  roles: { accent: '#b8202e', danger: '#d9480f', success: '#2e7d4f', warning: '#c99a12', pro: '#8a5cb8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#eee8da',
        'surface-1': '#f4efe4',
        'surface-2': '#faf7ef',
        'text-primary': '#1c2620',
        'text-secondary': '#3f4a42',
        'text-muted': '#5a6359',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e1b15',
        'surface-1': '#13241c',
        'surface-2': '#182c23',
        'surface-3': '#1d3329',
        'text-primary': '#f4ede0',
        'text-secondary': '#d3cbbb',
        'text-muted': '#aea694',
      },
    },
  },
})

// Cena: céu, estrelas piscando devagar, pinheiros nos cantos e neve caindo.
// Gerada uma única vez quando o módulo carrega.
function rand(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildScene(): string {
  const r = rand(1225)
  const W = 1600
  const H = 1000

  const stars: string[] = []
  for (let i = 0; i < 40; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * H * 0.55)
    const rad = (0.8 + r() * 1.4).toFixed(1)
    const d = (4 + r() * 4).toFixed(1)
    const delay = (r() * 6).toFixed(1)
    stars.push(`<circle class="st" cx="${x}" cy="${y}" r="${rad}" style="animation-duration:${d}s;animation-delay:-${delay}s"/>`)
  }

  // Três camadas de neve: cada uma é uma faixa de altura H repetida duas vezes.
  const layers: string[] = []
  const conf = [
    { n: 70, rmin: 1.2, rmax: 2.2, dur: 38, cls: 'f1' },
    { n: 45, rmin: 2.2, rmax: 3.4, dur: 26, cls: 'f2' },
    { n: 22, rmin: 3.4, rmax: 5.0, dur: 18, cls: 'f3' },
  ]
  for (const c of conf) {
    const flakes: string[] = []
    for (let i = 0; i < c.n; i++) {
      const x = Math.round(r() * W)
      const y = Math.round(r() * H)
      const rad = (c.rmin + r() * (c.rmax - c.rmin)).toFixed(1)
      flakes.push(`<circle cx="${x}" cy="${y}" r="${rad}"/>`)
      flakes.push(`<circle cx="${x}" cy="${y - H}" r="${rad}"/>`)
    }
    layers.push(`<g class="snow ${c.cls}" style="animation-duration:${c.dur}s">${flakes.join('')}</g>`)
  }

  const tree = (x: number, s: number) => {
    const t = `translate(${x} ${H}) scale(${s})`
    return `<g transform="${t}">` +
      `<rect class="trunk" x="-10" y="-40" width="20" height="40"/>` +
      `<path class="pine" d="M0 -330 L70 -220 L40 -220 L110 -120 L70 -120 L140 -40 L-140 -40 L-70 -120 L-110 -120 L-40 -220 L-70 -220 Z"/>` +
      `<path class="cap" d="M0 -330 L30 -284 L12 -276 L0 -290 L-12 -276 L-30 -284 Z"/>` +
      `<circle class="ball b1" cx="-50" cy="-80" r="9"/>` +
      `<circle class="ball b2" cx="45" cy="-150" r="8"/>` +
      `<circle class="ball b3" cx="-25" cy="-200" r="7"/>` +
      `<path class="star" d="M0 -362 L8 -342 L29 -342 L12 -330 L18 -310 L0 -322 L-18 -310 L-12 -330 L-29 -342 L-8 -342 Z"/>` +
      `</g>`
  }

  const style = `
    .sky0 { stop-color: #e9eef2; } .sky1 { stop-color: #f6f1e6; }
    .ground { fill: #ffffff; } .pine { fill: #2e6b46; } .cap { fill: #ffffff; }
    .trunk { fill: #6b4a2f; } .st { fill: #c9a227; opacity: 0.5; }
    .snow circle { fill: #b9c8d4; }
    @media (prefers-color-scheme: dark) {
      .sky0 { stop-color: #08131f; } .sky1 { stop-color: #10261d; }
      .ground { fill: #dfe7ea; } .pine { fill: #1f4d33; } .cap { fill: #e8eef0; }
      .trunk { fill: #4a3322; } .st { fill: #f5e6a8; }
      .snow circle { fill: #ffffff; }
    }
    .ball.b1 { fill: #c0262f; } .ball.b2 { fill: #d4a52a; } .ball.b3 { fill: #c0262f; }
    .star { fill: #e8c040; }
    .snow { animation-name: fall; animation-timing-function: linear; animation-iteration-count: infinite; }
    .f1 { opacity: 0.55; } .f2 { opacity: 0.75; } .f3 { opacity: 0.9; }
    .st { animation-name: tw; animation-timing-function: ease-in-out; animation-iteration-count: infinite; animation-direction: alternate; }
    @keyframes fall { from { transform: translateY(0px); } to { transform: translateY(${H}px); } }
    @keyframes tw { from { opacity: 0.35; } to { opacity: 0.9; } }
  `

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${style}</style>` +
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky0"/><stop offset="1" class="sky1"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<g>${stars.join('')}</g>` +
    tree(110, 0.95) + tree(260, 0.6) + tree(1490, 1.0) + tree(1350, 0.65) +
    `<path class="ground" d="M0 ${H - 30} Q400 ${H - 60} 800 ${H - 35} T1600 ${H - 40} V${H} H0 Z"/>` +
    layers.join('') +
    `</svg>`
}

export const NATAL_SVG = buildScene()

const bubble: ThemeMessageRule = { radius: 14, padding: 14, borderWidth: 1 }

export const NATAL_BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'natal', glass: { blur: 12, opacity: 0.55 } },
}

export const NATAL_LOOK: ThemeSetArgs = {
  ...NATAL_BASE,
  style: {
    UserMessage: { ...bubble, backgroundColor: 'surface-1', borderColor: '#b8202e' },
    AssistantMessage: { ...bubble, backgroundColor: 'surface-1', borderColor: '#2e7d4f' },
  },
}
export { NATAL_PROBLEMS }
