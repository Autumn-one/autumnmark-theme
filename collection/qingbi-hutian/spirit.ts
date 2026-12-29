import { clamp, ease, noise, tau, type Pen } from './api'
import { aqua, arc, at, blue, burst, glint, glow, gold, gradient, night, orb, red, seal, shape, silk, sparks, streamer } from './silk'

export function eye(c: Pen, open: number, t: number) {
  at(c, 0, 0, .91, 0, () => {
    const rim = gradient(c, -82, 0, 82, 0, red, gold, silk, gold, red)
    c.scale(1, .02 + .98 * open)
    shape(c, 'M-95 0Q-41-22-10-43L0-56L10-43Q42-21 95 0Q42 16 0 45Q-42 16-95 0Z', night, rim, 2.8)
    shape(c, 'M-74 0Q0-62 74 0Q0 59-74 0Z', gradient(c, 0, -29, 0, 29, '#326c98', '#defffa', '#3c839b'), gold, 2)
    orb(c, 0, 0, 30, night)
    seal(c, 25, -t * 3.4, 16, aqua)
    glow(c, 0, 0, 23, aqua)
    shape(c, 'M0-18Q17 0 0 18Q-17 0 0-18', night, gold, 1.2)
    glint(c, 0, 0, 11)
    glint(c, 9, -13, 6)
    for (const x of [-1, 1]) {
      at(c, 0, 0, x, 0, () => {
        shape(c, 'M-103-21Q-73-4-33-38Q-56-10-103-21M-84 15Q-60 18-32 37Q-68 22-84 15', rim)
        glint(c, -95, 0, 13, gold)
      })
    }
  })
}

export function lights(c: Pen, t: number, count: number, radius: number) {
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + 4 * ease(t * .98)
    const color = [gold, aqua, '#ff7181'][i]
    const x = Math.cos(a) * radius
    const y = Math.sin(a) * radius
    arc(c, radius, color, 2.5, a - 1.7, 1.7)
    glow(c, x, y, 29, color)
    at(c, x, y, 1, 0, () => {
      if (i === 0) {
        orb(c, 0, 0, 12, silk)
        seal(c, 16, t, 12)
      } else if (i === 1) {
        shape(c, 'M3-15A16 16 0 1 0 16 5Q-5 9 3-15Z', silk, blue)
      } else {
        glint(c, 0, 0, 22, red)
        glint(c, 0, 0, 13)
      }
    })
  }
}

function mudra(c: Pen) {
  const gilding = gradient(c, -24, -33, 28, 33, '#ffdd90', silk, '#f4b154', '#a44327', gold)
  shape(c, 'M-13 53L-14 36C-30 26-31 10-26-6C-25-11-20-12-17-10L-14-42Q-11-53-6-44L-5-16L-3-53Q1-63 5-55L7-16C10-22 16-21 17-14L18-4C21-12 28-10 28-4Q31 17 18 32L17 53Z',
    gradient(c, -29, -30, 26, 50, '#fffbde', '#ffe3ad', '#d8813b', '#a33236'), '#8b452b', 3.8)
  shape(c, 'M-13 53L-14 36C-30 26-31 10-26-6C-25-11-20-12-17-10L-14-42Q-11-53-6-44L-5-16L-3-53Q1-63 5-55L7-16C10-22 16-21 17-14L18-4C21-12 28-10 28-4Q31 17 18 32L17 53',
    undefined, silk, 1.45)
  shape(c, 'M7-16L5 3Q9 12 16 6L18-4M16 6Q20 14 25 6M-17-10Q-15-1 1-3Q8-2 3 4Q-2 9-12 8Q3 15-2 30M-5-16L-5-6M-7 18Q9 15 16 11', undefined, '#85422e', 1.5)
  shape(c, 'M-17 34Q0 42 21 34V43Q0 54-17 42Z', gilding, silk)
  orb(c, 1, 42, 5, blue)
  glint(c, 1, 42, 5)
}

export function halo(c: Pen, t: number, gesture: boolean) {
  const rise = ease(3 * t)
  const a = t * 2 + .21
  at(c, 0, 15 * (1 - rise), rise, 0, () => {
    glow(c, 0, 0, 142, '#f69430')
    glow(c, 0, 0, 108, '#6f3051')
    const ray = gradient(c, 0, -124, 0, -32, '#ffdf7600', gold, silk, '#d33a35')
    for (let i = 0; i < 36; i++) {
      const k = i * tau / 36
      at(c, 0, 0, .93 + .08 * Math.sin(k * 6 + 13 * t), k + t * .32, () => {
        shape(c, 'M-3-66L0-126L3-66L0-48Z', ray)
      })
    }
    orb(c, 0, 0, 74, gradient(c, 0, -74, 0, 74, '#af4a38', '#3b2344', '#185777'))
    seal(c, 88, a * .6, 24)
    seal(c, 65, -a * .55, 12, silk)
    for (let i = 0; i < 12; i++) {
      at(c, 0, 0, 1, i * tau / 12 - a * .55, () => {
        shape(c, 'M0-18Q-25-40 0-57Q25-40 0-18M0-25Q-14-39 0-51Q14-39 0-25', undefined, '#ffc776', 1)
      })
    }
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      c.rotate(.095 * Math.sin(t * 10))
      shape(c, 'M0 49C72 98 81-5 140 14C85 5 96 126 0 63', gradient(c, 13, 54, 142, 0, silk, '#85cee7', silk, '#fff9e200'), gold, .9)
      shape(c, 'M0 54C95 130 92-8 147 21M2 54C66 79 88-41 137 11', undefined, silk, 1.6)
      c.restore()
    }
    if (gesture) {
      at(c, 0, 42 * (1 - ease(t * 3.6)), 1.03, 0, () => mudra(c))
      glow(c, 1, -55, 20, gold)
      glint(c, 1, -55, 18)
    } else {
      for (let i = 0; i < 3; i++) streamer(c, a + i * tau / 3, 47, i === 0 ? aqua : gold)
      eye(c, ease(4 * t), t)
    }
  })
  burst(c, (t - .1) * 1.89, gold, 60)
  sparks(c, t, 155, 93, gold)
}

export function flame(c: Pen, t: number, power: number) {
  const height = .7 + power * .43
  at(c, 0, 9, height, 0, () => {
    glow(c, 0, -5, 61, '#ff8425')
    for (let i = 0; i < 8; i++) {
      const phase = i * 2.3 + t * 9
      at(c, Math.sin(phase) * 8, -5 + 4 * Math.cos(phase), 1 - i * .084, Math.sin(phase) * .48, () => {
        shape(c, 'M0 24C-32 13-8-13-19-29Q-8-26-6-14C6-29-5-39 6-59C3-32 42 4 0 24',
          gradient(c, 0, -56, 0, 24, '#ff311c02', i < 3 ? '#e8191bca' : '#ffa31c', gold, silk))
      })
    }
    glow(c, 0, -7, 22, silk)
    glint(c, 0, -8, 18)
  })
}

export function kindle(c: Pen, t: number) {
  const power = clamp(t / 1.4)
  const r = 63 + 15 * power
  const a = 3 * t + 2 * t * power
  seal(c, r, -a * .25, 18)
  for (let i = 0; i < 3; i++) {
    const angle = a + i * tau / 3
    arc(c, r + 7, power === 1 ? red : gold, 4, angle, 1.94 * power)
    streamer(c, angle, r - 10, i === 2 ? '#f48d23' : red, 1, 2.1)
  }
  for (let i = 0; i < 46; i++) {
    const d = 1 - ((t * .87 + noise(i)) % 1)
    const b = i * 2.4 - d * 2.3
    glint(c, d * Math.cos(b) * 122, d * Math.sin(b) * 122, (1 - d) * 5, gold)
  }
  flame(c, t, power)
}

export function pierce(c: Pen, t: number) {
  const spread = ease(t * 3)
  const r = spread * 109
  const flash = 1 - clamp((t - .19) / .73)
  glow(c, 0, 0, r * 1.4, '#ff832e')
  at(c, 0, 0, spread, 0, () => {
    c.scale(.46 * flash, 1.14)
    glow(c, 0, 0, 123, '#ff4518')
    glint(c, 0, 0, 135)
  })
  for (let i = 0; i < 21; i++) {
    at(c, 0, 0, spread, i * tau / 21, () => {
      const d = 52 + noise(i) * 53
      c.translate(0, -d)
      c.rotate(.48 * Math.sin(i + 5 * t))
      shape(c, 'M0-28L5 3L1 14L-6 6Z', i % 3 ? '#ffcc5da6' : '#923845ab', silk, 1)
      shape(c, 'M0-25V10L5 3Z', i % 3 ? '#fff3b7' : '#ff7646')
    })
  }
  for (let i = 0; i < 4; i++) {
    arc(c, r - i * 2, i % 2 ? silk : '#ff7735', 1.6, t * 5 + i * 1.4, 2.6)
  }
  burst(c, t * 1.67, '#ff9c35', 65)
  flame(c, t * 2, 1)
  sparks(c, t, 148, 94, gold, 1, true)
}
