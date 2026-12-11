import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Cores: creme quente de dia, grafite quente à noite, destaque terracota.
const { theme, problems: CLAUDE_PROBLEMS } = makeColors({
  label: 'Claude',
  roles: { accent: '#c96442', danger: '#c0392b', success: '#4f8a4a', warning: '#b7791f', pro: '#7b61a8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f0ebe1',
        'surface-1': '#f6f2ea',
        'surface-2': '#fbf9f4',
        'text-primary': '#1f1e1b',
        'text-secondary': '#45423c',
        'text-muted': '#625e56',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1f1e1c',
        'surface-1': '#262523',
        'surface-2': '#2d2c29',
        'surface-3': '#33322f',
        'text-primary': '#f2efe8',
        'text-secondary': '#cfcac0',
        'text-muted': '#aaa59b',
      },
    },
  },
})

// Cena parada: só o fundo (degradê vertical, para o shader copiar a cor pela
// borda esquerda) e o boneco de frente, no mesmo quadrado onde o shader
// desenha o boneco girando. É o que aparece quando o shader não roda
// (celular, movimento reduzido, GPU lenta).
// Quadrado: centro em 80% da largura e 50% da altura, lado = min(30% da
// largura, 50% da altura). O shader usa a mesma conta.
const FIGURE =
  `<ellipse cx="0" cy="0.58" rx="0.41" ry="0.07" class="sh"/>` +
  `<rect x="-0.275" y="0.31" width="0.16" height="0.24" rx="0.04" class="limb"/>` +
  `<rect x="0.115" y="0.31" width="0.16" height="0.24" rx="0.04" class="limb"/>` +
  `<rect x="-0.63" y="-0.05" width="0.21" height="0.14" rx="0.04" class="limb"/>` +
  `<rect x="0.42" y="-0.05" width="0.21" height="0.14" rx="0.04" class="limb"/>` +
  `<rect x="-0.015" y="-0.485" width="0.03" height="0.21" class="stick"/>` +
  `<circle cx="0" cy="-0.53" r="0.064" class="ball"/>` +
  `<rect x="-0.42" y="-0.29" width="0.84" height="0.625" rx="0.075" class="body"/>` +
  `<rect x="-0.19" y="-0.13" width="0.08" height="0.18" rx="0.02" class="eye"/>` +
  `<rect x="0.11" y="-0.13" width="0.08" height="0.18" rx="0.02" class="eye"/>`

export const CLAUDE_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">` +
  `<style>` +
  `.g0 { stop-color: #f4efe6; } .g1 { stop-color: #e9e1d2; }` +
  `.body { fill: #d97757; } .limb { fill: #c2664a; } .stick { fill: #5a524c; }` +
  `.ball { fill: #f2b26b; } .eye { fill: #1f1a17; } .sh { fill: #00000022; }` +
  `@media (prefers-color-scheme: dark) { .g0 { stop-color: #262522; } .g1 { stop-color: #1b1a18; } .stick { fill: #8a817a; } .sh { fill: #00000055; } }` +
  `</style>` +
  `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient></defs>` +
  `<rect width="100%" height="100%" fill="url(#bg)"/>` +
  `<svg x="65%" y="25%" width="30%" height="50%" viewBox="-1 -1 2 2" preserveAspectRatio="xMidYMid meet">${FIGURE}</svg>` +
  `</svg>`

export const CLAUDE_LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'claude', glass: { blur: 10, opacity: 0.5 } },
}

export { CLAUDE_PROBLEMS }
