import { ease, tau, type Pen } from './api'
import { deep, disc, gold, gradient, halo, ivory, jade, mint, path, ring, star } from './brush'
import { seal, taiji } from './sword'

function mane(c: Pen, t: number) {
  const turn = 1.3 * t
  for (let i = 0; i < 24; i++) {
    c.save()
    c.rotate(i * tau / 24)
    c.translate(0, -53)
    c.scale(i % 2 ? -1 : 1, .9 + .15 * Math.sin(i * 4 + 10 * t))
    const sweep = Math.round(12 * Math.sin(6 * t + i) + 6)
    path(c, `M-13 0Q-23-23 -6-39Q${sweep}-51 0-72C30-50 1-41 17-25Q21-13 10 1Z`,
      gradient(c, 0, 0, 0, -67, deep, jade, mint, '#d0fff400'), '#40c9aa')
    path(c, 'M-7 0C-24-35 11-30 4-54C18-25-7-25 1 0', gradient(c, 0, 0, 0, -54, '#1aa18a', ivory))
    c.translate(0, -13)
    c.rotate(turn)
    disc(c, 0, 0, 12, jade)
    path(c, 'M3-14C-17-14-19 12-1 12C13 12 11-8 1-6Q-6-5-2 2', null, i % 2 ? gold : mint, 1.9)
    c.restore()
  }
}

function halfMask(c: Pen, roar: number) {
  path(c, 'M26-30Q52-82 73-56Q71-27 43-13Z', deep, gold, 1.8)
  path(c, 'M40-37Q65-64 66-49Q58-30 40-30Z', jade, mint)
  path(c, 'M0-57Q30-58 47-28Q66 1 49 25L25 46L0 43Z', gradient(c, 0, 14, 46, -39, deep, jade, '#27baa1'), gold, 1.2)
  path(c, 'M3-4C12-27 44-4 51-30Q55-8 41 2Q21 16 3-4Z', deep, ivory, 1)
  path(c, 'M9-4Q21-14 41-10Q27 10 9-4', '#ffcb44', gold, 1.4)
  path(c, 'M20-8Q25-11 29-10Q27 9 20-8', deep)
  star(c, 30, -7, 7 + roar * 5)
  path(c, 'M3-10C11-45 38-16 42-44C63-48 53-26 42-21Q19-24 3-10', gradient(c, 0, 0, 44, -35, mint, ivory, gold), deep)
  path(c, 'M2-30Q18-29 32-41M3-35Q22-39 25-49M6-25Q13-27 19-34', null, mint, 2.1)
  path(c, 'M35 4Q70 0 74-24Q74 8 54 14Q78 21 87 3Q68 38 31 26', jade, gold, 1.5)
  path(c, 'M12 6Q35 0 39 21C36 46 5 31 0 24Z', gradient(c, 6, 29, 33, 7, ivory, '#7fdbc1', jade), mint, 1.4)
  path(c, 'M14 31L29 30Q29 39 21 46Z', ivory, gold)
  path(c, 'M29 22C70 8 90 47 112 14M30 25C64 24 92 64 117 35M29 28Q69 40 75 64', null, ivory, 1.5)
  path(c, 'M19 17Q45 7 66 1M22 19L52 16', null, gold, 1.2)
}

export function lion(c: Pen, t: number) {
  const rise = ease(t * 3.8)
  const roar = Math.sin(ease((t - .34) / .44) * Math.PI)
  halo(c, 0, 0, 150 * rise, jade, deep)
  seal(c, 108 * rise, -t * 2)
  c.save()
  c.scale(rise + roar * .12, rise + roar * .12)
  mane(c, t)
  c.translate(0, 7 - roar * 7)
  disc(c, 0, 0, 56, deep)
  c.save()
  c.translate(0, roar * 13)
  path(c, 'M-35 23Q-29 64 0 61Q29 64 35 23Z', '#532038', gold, 2.2)
  path(c, 'M-20 48Q0 37 20 48Q0 69-20 48', '#d25555')
  path(c, 'M-31 43Q-26 81 0 91Q27 77 31 43Q0 68-31 43', jade, gold, 2)
  path(c, 'M0 58V83M-18 56L-10 72M18 56L10 72', null, mint, 2)
  c.restore()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    halfMask(c, roar)
    c.restore()
  }
  c.save()
  c.translate(0, -35)
  taiji(c, 13, t * 4)
  c.restore()
  path(c, 'M-17 8Q0 2 17 8Q15 17 0 23Q-15 17-17 8', deep, gold, 1.7)
  path(c, 'M-9 12L-6 15M9 12L6 15', null, mint, 2.5)
  star(c, 0, -52, 11)
  c.restore()
  if (t < .32) return
  for (let i = 0; i < 4; i++) {
    const u = ease((t - .32 - i * .079) / .45)
    if (u === 0 || u === 1) continue
    c.save()
    c.translate(0, 42 * (1 - u))
    c.globalAlpha *= 1 - u
    ring(c, 131 * u, mint, 8)
    ring(c, 131 * u + 4, ivory, 1.4)
    c.restore()
  }
}
