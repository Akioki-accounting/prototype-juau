// Boneco 3D girando, desenhado na GPU por raymarching.
// Cada pixel do quadrado lança um raio e anda por ele até encostar no boneco,
// que é descrito por funções de distância (caixas arredondadas e uma esfera).
import {
  vec2, vec3, vec4, abs, max, min, length, normalize, dot, sin, cos, mix, pow,
  step, smoothstep, time, size, still, picture, shader, range, scene,
} from 'claude-code/shader'

// Distância até uma caixa de meias-medidas b e cantos arredondados r.
function sdBox(p: vec3, b: vec3, r: number): number {
  const q = vec3(abs(p) - b + r)
  return length(max(q, 0)) + min(max(q.x, max(q.y, q.z)), 0) - r
}

// Gira um ponto em torno do eixo vertical.
function rotY(p: vec3, a: number): vec3 {
  const c = cos(a)
  const s = sin(a)
  return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z)
}

function body(p: vec3): number {
  return sdBox(vec3(p - vec3(0, 0.12, 0)), vec3(0.56, 0.42, 0.36), 0.1)
}

function limbs(p: vec3): number {
  const m = vec3(abs(p.x), p.y, p.z)
  const arm = sdBox(vec3(m - vec3(0.7, 0.12, 0)), vec3(0.14, 0.09, 0.11), 0.05)
  const leg = sdBox(vec3(m - vec3(0.26, -0.42, 0)), vec3(0.11, 0.16, 0.11), 0.05)
  return min(arm, leg)
}

function stick(p: vec3): number {
  return sdBox(vec3(p - vec3(0, 0.66, 0)), vec3(0.025, 0.14, 0.025), 0.02)
}

function ball(p: vec3): number {
  return length(p - vec3(0, 0.86, 0)) - 0.085
}

function sdf(p: vec3): number {
  return min(min(body(p), limbs(p)), min(stick(p), ball(p)))
}

export default shader({
  fps: 30,
  passes: [
    picture(px => {
      // O mesmo quadrado da cena parada: centro em 80% x 50%.
      const side = min(size.x * 0.3, size.y * 0.5)
      const center = vec2(size.x * 0.8, size.y * 0.5)
      const q = vec2((px.point - center) / (side * 0.5))

      if (abs(q.x) > 1 || abs(q.y) > 1) {
        return vec4(0)
      }

      // Fundo copiado da borda esquerda da cena (mesma altura): segue o
      // modo claro/escuro da cena sem o shader precisar saber qual é.
      const bg = scene.sample(vec2(0.004, px.uv.y))

      const moving = 1 - still
      const angle = 0.6 + time * 0.7 * moving
      const bob = sin(time * 1.5) * 0.04 * moving

      // Sombra no chão, que encolhe quando o boneco sobe.
      const sh = 1 - smoothstep(0, 1, length(vec2(q.x / 0.55, (q.y + 0.58) / 0.09)))
      const ground = vec3(bg.rgb * (1 - sh * (0.22 - bob * 1.5)))

      const ro = vec3(0, 0.15, 3.2)
      const rd = normalize(vec3(q.x, q.y, -2.4))
      const lift = vec3(0, bob, 0)

      let t = 0
      for (const i of range(64)) {
        t = t + sdf(rotY(vec3(ro + rd * t - lift), -angle)) * 0.95
      }
      t = min(t, 8)
      const pos = rotY(vec3(ro + rd * t - lift), -angle)
      const d = sdf(pos)
      const hit = (1 - smoothstep(0.004, 0.02, d)) * step(t, 7)

      // Normal pela variação da distância em cada eixo.
      const e = 0.002
      const nL = normalize(vec3(
        sdf(vec3(pos + vec3(e, 0, 0))) - sdf(vec3(pos - vec3(e, 0, 0))),
        sdf(vec3(pos + vec3(0, e, 0))) - sdf(vec3(pos - vec3(0, e, 0))),
        sdf(vec3(pos + vec3(0, 0, e))) - sdf(vec3(pos - vec3(0, 0, e))),
      ))
      const n = rotY(nL, angle)

      // Material: corpo terracota, membros um pouco mais escuros, haste
      // cinza, bola da antena luminosa e olhos escuros na frente do corpo.
      const dBody = body(pos)
      const dLimb = limbs(pos)
      const dStick = stick(pos)
      const dBall = ball(pos)
      const isLimb = step(dLimb, dBody)
      const isStick = step(dStick, min(dBody, dLimb))
      const isBall = step(dBall, min(min(dBody, dLimb), dStick))
      const eyeX = step(abs(abs(pos.x) - 0.2), 0.055)
      const eyeY = step(abs(pos.y - 0.2), 0.12)
      const isEye = eyeX * eyeY * step(0.3, pos.z) * (1 - isLimb) * (1 - isBall) * (1 - isStick)

      let col = vec3(0.851, 0.467, 0.341)
      col = vec3(mix(col, vec3(0.76, 0.4, 0.29), isLimb))
      col = vec3(mix(col, vec3(0.35, 0.32, 0.3), isStick))
      col = vec3(mix(col, vec3(0.1, 0.08, 0.07), isEye))

      const L = normalize(vec3(0.5, 0.8, 0.6))
      const diff = max(dot(n, L), 0)
      const h = normalize(vec3(L - rd))
      const spec = pow(max(dot(n, h), 0), 32) * 0.22 * (1 - isEye)
      const rim = pow(1 - max(dot(n, vec3(rd * -1)), 0), 3) * 0.2
      let lit = vec3(col * (0.4 + 0.72 * diff) + spec + rim)

      // A bola da antena brilha devagar (sem piscar).
      const glow = 0.85 + 0.15 * sin(time * 2.0 * moving)
      lit = vec3(mix(lit, vec3(vec3(1.0, 0.74, 0.42) * glow), isBall))

      return vec4(mix(ground, lit, hit), 1)
    }),
  ],
})
