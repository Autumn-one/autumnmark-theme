import { gilt, polish, wrappedGrip } from '../../src/themeInteraction/steel'
import { clamp, ease, noise, tau, type Pen } from './api'
import { at, bronze, cinnabar, dot, flame, glow, gold, ink, jade, leaf, light, lotus, mala, pearl, ramp, ring, scatter, shape, star } from './ink'
import { halo, rays } from './visions'

const panel = new Path2D('M0-72H17L28-60V57L20 69H0Z')
const trim = new Path2D('M5-64H15L22-56V53L15 61H5ZM4-42H24M4 44H24')
const curl = new Path2D('M13 0Q0-12 15-27Q22-36 13-36Q6-35 13-30M13-2Q24 11 11 27Q6 34 13 36Q19 34 12 31')

export function casket(c: Pen, t: number, burst: boolean) {
  const open = burst ? ease((t - .22) * 2.2) : .63 * Math.sin(t * Math.PI)
  const grow = ease(t * 6.2)
  at(c, 0, 0, grow, -.22 + .22 * open, () => {
    glow(c, 0, 0, 95 + 46 * open)
    if (burst) rays(c, t, 45, '#f8a427')
    else halo(c, 87, -t, 12, jade)
    for (const s of [-1, 1]) {
      c.save()
      c.scale(s, 1)
      c.translate((burst ? 68 : 41) * open, s * open * 10)
      c.rotate(open * (burst ? .5 : .16))
      const paint = ramp(c, 21, 13, ['#672722', '#8f4822', '#ffcf70', '#9c5825', '#fdd176'])
      shape(c, panel, paint, '#773b23', 1.65)
      shape(c, trim, null, light, 1.45)
      shape(c, curl, null, '#803726', 2.3)
      shape(c, curl, null, '#ffe084', 1.1)
      for (const y of [-54, 52]) pearl(c, 13, y, 4.8, cinnabar)
      for (const y of [-43, 42]) shape(c, `M0 ${y}h28`, null, bronze, 3.5)
      star(c, 9, -42, 8)
      c.restore()
    }
    if (burst) {
      c.save()
      c.scale(.09 + open, 1)
      glow(c, 0, 0, 99)
      c.restore()
      lotus(c, 0, 16, 50 * open, open)
    } else {
      at(c, 0, 0, .72 + .31 * open, t * 1.45, () => {
        dot(c, 0, 0, 25, ink)
        ring(c, 25, gold, 3)
        mala(c, 0, 23, 12)
      })
      flame(c, 0, 2, 15)
    }
  })
  if (!burst) return
  for (let i = 0; i < 44; i++) {
    const a = .3 * i + noise(i)
    const u = clamp((t - .21) * (1.35 + noise(i + 1)))
    const r = (74 + 69 * noise(i + 31)) * ease(u)
    at(c, r * Math.cos(a), r * Math.sin(a) + 37 * u * u, Math.sin(u * Math.PI) * (.16 + noise(i + 17)), u * 8 + a, () => {
      shape(c, 'M-3 2L-1-12L4 3L-2 10Z', i % 3 ? gold : bronze, '#fff0a6', .9)
      shape(c, 'M-1-10L3 3L-1 8Z', '#ffdc76')
    })
  }
}

export function gather(c: Pen, seconds: number) {
  const strength = clamp(seconds / 1.4)
  const size = .36 + .64 * ease(seconds * 1.26)
  const turn = 3 * seconds + 1.8 * strength * seconds
  const beat = Math.sin(turn * 2)
  at(c, 0, 0, size, 0, () => {
    glow(c, 0, 0, 43 + strength * 61 + 4 * beat)
    at(c, 0, 0, 1, -.33, () => mala(c, turn, 84 - 13 * strength, 30, .77))
    for (let i = 0; i < 20; i++) {
      const u = (seconds * .94 + noise(i)) % 1
      const a = i * tau / 20 - u * 1.93
      const r = 117 - 96 * u
      const x = r * Math.cos(a)
      const y = r * Math.sin(a)
      at(c, x, y, Math.sin(Math.PI * u), a, () => {
        shape(c, 'M0 0L8-16L2-2Z', i % 2 ? gold : cinnabar)
        star(c, 0, 0, 5.2, i % 2 ? cinnabar : light)
      })
    }
    halo(c, 28 + strength * 23, -turn * .4, 12, cinnabar)
    flame(c, 0, 4, 18 + strength * 11 + 3 * beat)
  })
}

// The palm is drawn around its seal. The wrist stays below the contact point as it thrusts forward.
const palm = new Path2D('M-22 57Q-24 37-39 23L-58-5Q-61-17-51-13L-33 3Q-26 7-27-4L-34-55C-35-67-22-68-20-56L-14-24L-13-72C-13-83 0-83 1-72L2-23L6-62C7-74 21-72 20-61L18-19L26-44C31-55 41-51 39-40L34-9Q32 18 23 32L21 57Q0 65-22 57Z')
const lines = new Path2D('M-33 3Q-25 6-17 24M-18-16Q0-9 17-17M-14 34Q-3 42 12 34M-20 47Q-3 53 20 47')
export function strike(c: Pen, t: number) {
  const thrust = ease((t - .12) * 4.2)
  const size = .19 + .81 * thrust + .07 * Math.sin(thrust * Math.PI)
  glow(c, 0, 0, 123 * size)
  if (thrust > .08) rays(c, t, 39, '#e88e24')
  at(c, 0, 0, size, 0, () => {
    for (let i = 0; i < 18; i++) {
      const a = i * tau / 18 + t * .77
      leaf(c, 52 * Math.sin(a), -52 * Math.cos(a), 34 + 19 * thrust, a, i % 3 ? gold : cinnabar)
    }
    halo(c, 73, -.88 * t, 18)
    const goldLeaf = ramp(c, 26, 61, ['#a2222c','#fbb63d','#fff7a4','#e58924','#ac4226'])
    shape(c, palm, goldLeaf, bronze, 3.5)
    shape(c, palm, null, light, 1.66)
    shape(c, lines, null, '#a5572c', 1.7)
    glow(c, 0, 7, 31)
    flame(c, 0, 9, 16)
    star(c, -11, -61, 12)
    for (let i = -4; i <= 4; i++) pearl(c, i * 5.9, 51 - i * i * .28, 3.65, i ? ink : cinnabar)
  })
  for (let i = 0; i < 2; i++) {
    const u = clamp((t - .23 - i * .18) * 2.07)
    if (u > 0 && u < 1) ring(c, 28 + 109 * ease(u), gold, 5 * (1 - u))
  }
  scatter(c, (t - .24) * 1.36, 78, cinnabar, 140)
}

const blade = new Path2D('M0 6L-4-6L-3-47H3L4-6Z')

export function sword(c: Pen, r: number) {
  at(c, 0, -r, 1, 0, () => {
    polish(c, blade, {
      root: [0, -47], tip: [0, 6], halfWidth: 3.7,
      shadow: ink, tint: jade, light: '#e2fff4'
    })
    wrappedGrip(c, [0, -47], [0, -62], 4.8, cinnabar, '#ffdb83')
    const fittings = gilt(c, -9, -52, 9, -45)
    shape(c, 'M-12-43Q-11-49-4-49L0-52L4-49Q11-49 12-43L4-46L0-41L-4-46ZM0-66L4-62L0-59L-4-62Z', fittings, bronze, .83)
    pearl(c, 0, -48, 3.8, cinnabar)
    star(c, 0, 5, 8)
  })
}

export function stillSwords(c: Pen, t: number, single: boolean) {
  const count = single ? 1 : 5
  const push = ease((t - .44) * 2.1)
  const r = 64 - 41 * ease(t * 3) + 44 * push
  glow(c, 0, 0, 73)
  if (single) {
    at(c, -17, 3, .92, -.22, () => {
      ring(c, 55, gold, 2, -.95, 1.9)
      ring(c, 59, bronze, 1.5, -.76, 1.5)
      lotus(c, -12, 19, 52, t * 3, jade)
    })
  } else mala(c, t, 18, 12)
  for (let i = 0; i < count; i++) {
    const a = single ? Math.PI / 2 : tau * i / 5 + t * .6
    at(c, 0, 0, 1, a, () => {
      at(c, 0, -r - 29, 1, Math.PI * push, () => sword(c, -29))
      glow(c, 0, -r + 5, 17)
      star(c, 0, -r + 5, 13, gold)
    })
  }
  scatter(c, (t - .23) * 1.35, 28, jade)
}
