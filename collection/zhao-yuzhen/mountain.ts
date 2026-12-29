import { ease, noise, tau, type Pen } from './api'
import { deep, disc, gold, gradient, halo, ivory, jade, lilac, mint, path, ring, star, stroke } from './brush'
import { current, seal, sword, taiji } from './sword'

export function ridges(c: Pen, t: number, span: number) {
  for (let j = 0; j < 3; j++) {
    c.save()
    c.translate(0, (1 - t) * 35 + j * 33 - 29)
    c.scale(span, 1)
    const rock = ['#429895', '#217365', deep][j]
    const mist = gradient(c, 0, -39, 0, 62, rock, rock + 'ac', '#e6f8eb00')
    c.beginPath()
    c.moveTo(-133, 62)
    for (let i = 1; i < 54; i++) {
      const x = 5 * i - 133
      const edge = Math.min(1, (133 - Math.abs(x)) / 43)
      const y = 62 - edge * (50 + 20 * Math.cos(x / 14 + j * 2) + 26 * noise(i + 19 * j) + .25 * Math.abs(x))
      c.quadraticCurveTo(x - 2, y + 6, x, y)
    }
    c.lineTo(133, 62)
    c.fillStyle = mist
    c.fill()
    stroke(c, gradient(c, 0, -36, 0, 26, '#fff1aa', '#9b923620'), .66)
    c.restore()
  }
}

export function gate(c: Pen, t: number, entering: boolean) {
  const u = entering ? ease(t * 1.3) : 1 - ease(t * 1.1)
  const reveal = ease(t * 5)
  halo(c, 0, 0, 120 * reveal, '#6bd5bf', ivory)
  disc(c, 31, -49 - u * 20, 32 * reveal, gradient(c, 0, -89, 0, -32, '#e9674f', '#ffd78a'))
  ridges(c, reveal, .47 + .52 * u)
  c.save()
  c.scale(.73 + .27 * u, reveal)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, 'M46-38H56V57H46ZM72-17H78V46H72Z', gradient(c, 45, 0, 57, 0, deep, jade, deep), gold)
    path(c, 'M0-61Q54-36 88-57Q70-34 57-31H0ZM50-20Q81-10 97-30Q85-7 50-6Z', deep, gold, 1.7)
    path(c, 'M0-52Q46-35 74-45M0-38H55M50-13H80', null, ivory, 1)
    path(c, 'M41 62V51H62V62ZM41-24V-30H61V-24Z', jade, gold)
    c.translate(44, 0)
    c.scale(1 - .94 * u, 1)
    path(c, 'M0-31H-44V57H0Z', '#114648e5', gold, 1.25)
    path(c, 'M-5-25H-39V52H-5ZM-7-17L-30 6L-7 29M-44-12L-21 11L-44 34', null, '#e4bc7b', 1)
    disc(c, -35, 11, 3.8, gold)
    c.restore()
  }
  c.translate(0, -44)
  taiji(c, 10, t * 2)
  c.restore()
  sword(c, 0, 16 - 40 * u, .92 * u, entering ? -.04 : Math.PI, 'wood', t)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4 + u
    star(c, Math.cos(a) * 99 * reveal, Math.sin(a) * 68, 4 + 3 * Math.sin(a * 3))
  }
}

export function guardian(c: Pen, t: number) {
  const open = ease(t * 3)
  halo(c, 0, 0, 129 * open, lilac, '#472654')
  seal(c, 102 * open, t * -.7, 1, '#593076')
  c.save()
  c.scale(open, open)
  for (let i = 0; i < 2; i++) {
    current(c, t * 6 + i * Math.PI, 105, i ? mint : gold, -2.94)
    c.save()
    c.scale(i ? -1 : 1, 1)
    path(c, 'M17-24Q46-60 72-18Q70 45 37 37L16 20Z', '#744985', gold, 1.5)
    path(c, 'M19-4Q44-33 60-18L49 12Q39 28 24 12Z', '#c28be9', ivory)
    path(c, 'M16 8Q26 47 62 9Q47 59 8 36Z', ivory, gold)
    c.restore()
  }
  path(c, 'M0-46C46-46 40-6 17 21C-2 57 5 79 35 55Q15 98-10 67Q-21 58-17 21C-38-6-42-46 0-46Z',
    gradient(c, -25, 0, 26, 0, '#412852', lilac, '#442564'), gold, 1.7)
  for (const x of [-19, 19]) star(c, x, 0, 8)
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(-13, 18 + i * 7)
    c.quadraticCurveTo(-5, 24 + i * 7, 8 - i * 1.9, 18 + i * 7)
    stroke(c, gold, 1.35)
  }
  c.translate(0, -24)
  taiji(c, 11, t * tau)
  c.restore()
  c.save()
  c.rotate(-3 + t * tau)
  c.translate(0, -87 * open)
  c.scale(open, open)
  path(c, 'M-9-16L-42-43L-36-23L-57-31L-23-9L-34 2L-16 6L1 19L34 14L28 0L9-2Z', jade, gold, 2)
  path(c, 'M-5-9L14 0L-3 1ZM16 6Q56 5 63-21M16 9Q53 20 69 5', null, ivory, 1.5)
  star(c, 2, -4, 7)
  c.restore()
  ring(c, 75 * open, gold, 1, 2.2, 1.6)
}
