import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { CLAUDE_LOOK, CLAUDE_PROBLEMS, CLAUDE_SVG } from './claude'
import { NATAL_BASE, NATAL_LOOK, NATAL_PROBLEMS, NATAL_SVG } from './natal'

// Temas do app Claude. Troque com /tema natal, /tema claude ou /tema nenhum.
// A escolha fica guardada ($.store) e vale para as próximas conversas.
type Choice = 'natal' | 'claude' | 'nenhum'

const PADRAO: Choice = 'claude'

function isChoice(x: unknown): x is Choice {
  return x === 'natal' || x === 'claude' || x === 'nenhum'
}


async function apply($: EngineInterface, choice: Choice): Promise<string> {
  if (choice === 'nenhum') {
    await $.theme.clear()
    return 'Tema desligado.'
  }

  const problems = choice === 'natal' ? NATAL_PROBLEMS : CLAUDE_PROBLEMS
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }

  const look: ThemeSetArgs = choice === 'natal' ? NATAL_LOOK : CLAUDE_LOOK
  let set
  try {
    set = await $.theme.set(look)
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(choice === 'natal' ? NATAL_BASE : CLAUDE_LOOK)
  }
  if (!set.isDrawn) {
    $.ui.status(set.reason)
    return `Tema ${choice} escolhido, mas esta tela não desenha temas.`
  }
  return choice === 'natal' ? '🎄 Tema de Natal ligado.' : 'Tema Claude ligado: boneco 3D girando.'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'tema',
      description: 'Troca o tema do app: natal, claude ou nenhum',
      argumentHint: 'natal | claude | nenhum',
    })
    const saved = await $.store.get('tema')
    await apply($, isChoice(saved) ? saved : PADRAO)
    return next(e)
  })

  on('command.run', { command: 'tema' }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()
    if (!isChoice(asked)) {
      const saved = await $.store.get('tema')
      const now = isChoice(saved) ? saved : PADRAO
      return { text: `Tema atual: ${now}. Use /tema natal, /tema claude ou /tema nenhum.` }
    }
    await $.store.set('tema', asked)
    return { text: await apply($, asked) }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg, Shader } = $.ui.resolve(e)
    if (e.props.scene === 'natal') {
      return <Svg source={NATAL_SVG} alt="Neve caindo sobre pinheiros de Natal sob um céu estrelado" />
    }
    if (e.props.scene === 'claude') {
      return (
        <Shader module="./boneco.ts">
          <Svg source={CLAUDE_SVG} alt="Um bonequinho cor de terracota com antena, girando devagar" />
        </Shader>
      )
    }
    return next(e)
  })
}
