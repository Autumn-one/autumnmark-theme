import { clamp, ease, noise, tau, type Pen } from './api'
import { aqua, arc, at, blue, burst, glint, glow, gold, gradient, lily, night, orb, red, ripples, seal, shape, silk, sparks, streamer, stroke } from './silk'

export function palace(c: Pen, t: number) {
  const tile = gradient(c, 0, -20, 0, 0, '#10394e', '#227384', '#152541')
  const timber = gradient(c, -17, 0, 20, 0, '#a63827', '#ffce7b', '#a33831')
  for (let i = 0; i < 3; i++) {
    at(c, 0, -i * 14, 1 - i * .19, 0, () => {
      c.fillStyle = tile
      c.fillRect(-19, -6, 38, 14)
      for (let j = -3; j <= 3; j++) {
        c.fillStyle = timber
        c.fillRect(j * 6 - 1.1, -8, 2.2, 16)
        if (j < 3) {
          c.fillStyle = i ? '#ffd088' : '#bdfbff'
          c.fillRect(j * 6 + 1.5, -4, 3, 9)
        }
      }
      shape(c, 'M-35-14Q-20-8 0-24Q20-8 35-14Q28-4 0-5Q-28-4-35-14Z', tile, gold)
      shape(c, 'M-28-9Q0-6 28-9M0-23V-31M-28-8V1M28-8V1', undefined, silk, .65)
      for (const x of [-28, 28]) {
        orb(c, x, 1, 2.8, red)
        glow(c, x, 1, 4, gold)
      }
    })
  }
  glow(c, 0, -48, 11, gold)
  glint(c, 0, -48, 6 + Math.sin(t * 14) * 3)
}

function mountains(c: Pen, t: number) {
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath()
    c.moveTo(-90, 72)
    for (let i = -40; i <= 40; i++) {
      const x = 2.5 * i + 13 * (t - .45) * (layer + 1)
      const ridge = Math.sin((i + layer * 8) * .33) + Math.cos(i * .15 + layer * 15) + .86 * noise(i + layer * 12)
      c.lineTo(x, 6 + 21 * layer - ridge * 11 - Math.abs(x) * .2)
    }
    c.lineTo(90, 72)
    c.fillStyle = gradient(c, 0, -20, 0, 55, ['#327693', '#105470', '#132d45'][layer], '#c7faf9')
    c.fill()
    stroke(c, '#fff3cabb', .74)
  }
}

export function vessel(c: Pen, t: number, fill: string) {
  shape(c, 'M-7-26H7Q3-21 6-19C19-11 5-6 8-2C30 16 11 25 0 24C-11 25-30 16-8-2C-5-6-19-11-6-19Q-3-21-7-26Z',
    gradient(c, -12, -9, 15, 15, silk, fill, blue, night), gold, 1.6)
  shape(c, 'M-11-5Q0 0 12-5M-7-25H7M-8-22H8', undefined, gold, 2.6)
  shape(c, 'M-9-6Q0 2 11-6Q22-12 26-5Q31 0 18-1Q13-2 11-6Q15 15 33 8Q50 4 46 16', undefined, red, 1.9)
  glow(c, 0, 9, 10, fill)
  glint(c, 0, 9, 6 + 2 * Math.cos(t * tau))
}

// The island opens into a second sky while the brass orbits keep turning outside its rim.
export function heaven(c: Pen, t: number, origin: number) {
  const open = ease((t - .075) * 2.7)
  const a = origin + tau * (t + ease(t * 2) * .23)
  glow(c, 0, 0, 135 * open, '#1a6a91')
  burst(c, (t - .13) * 1.75, aqua, 68)
  at(c, 0, 0, open, 0, () => {
    c.save()
    c.beginPath()
    c.arc(0, 0, 71, 0, tau)
    c.clip()
    c.fillStyle = gradient(c, 0, -72, 0, 73, '#0d3458', '#207b96', '#fff0cb', '#8edfe1', '#143546')
    c.fillRect(-74, -74, 148, 148)
    for (let i = 0; i < 60; i++) glint(c, noise(i) * 144 - 72, noise(i + 89) * 80 - 72, 1 + Math.sin(i + 21 * t))
    glow(c, 26, -37, 33, gold)
    orb(c, 26, -37, 12, silk)
    mountains(c, t)
    at(c, 0, 14 - 9 * open, 1.03, 0, () => palace(c, t))
    shape(c, 'M-44 9Q-3 4 42 9L20 17L14 29L10 20L3 36L-7 22L-17 32L-22 17Z', night, gold, 1)
    shape(c, 'M-41 10L-20 13L-17 28L-22 15ZM0 10L19 12L16 26L12 18L3 33L6 19L-11 12Z', '#418897')
    shape(c, 'M-35 10Q2 15 39 10M-10 15L-6 19L-4 16M11 17L8 21L9 16', undefined, '#ffc67e', .75)
    for (let i = 0; i < 19; i++) {
      const x = i % 2 ? -26 + i * .6 : 20 + i * .56
      const y = 10 + (t * 165 + i * 4) % 58
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 1, y + 15)
      stroke(c, i % 2 ? '#eeffffcc' : '#73fffe', 1.7)
    }
    ripples(c, t, 80, 54)
    c.restore()
    arc(c, 72, silk, 2.3)
    seal(c, 87, a * .46, 24)
    c.save()
    c.rotate(-.34)
    c.scale(1, .4)
    for (let i = 0; i < 3; i++) arc(c, 122 - i * 5, i === 1 ? silk : gold, 2, a + i * .3, Math.PI)
    c.restore()
    for (let i = 0; i < 2; i++) {
      const b = a + i * Math.PI
      streamer(c, b, 107, i ? aqua : gold)
      const x = Math.cos(b) * 93
      const y = Math.sin(b) * 93
      glow(c, x, y, 26, i ? aqua : gold)
      glint(c, x, y, 14)
    }
  })
  at(c, 0, open * 77, 1.6 - open * .87, Math.sin(t * 8) * .19, () => vessel(c, t, aqua))
  sparks(c, t, 151, 108, gold)
}

function chains(c: Pen, shift: number, a: number) {
  at(c, 0, 0, 1, a, () => {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const x = side * (shift * 76 + i * 11 + 5)
        const y = side * (i % 2 ? 1 : -1) * shift * (45 - 4.5 * i)
        at(c, x, y, 1, shift * (i * 2 - 3), () => {
          c.beginPath()
          c.ellipse(0, 0, 8, i % 2 ? 2 : 4, 0, 0, tau)
          stroke(c, '#25162e', 4.9)
          stroke(c, '#dd8c53', 1.25)
        })
      }
    }
  })
}

function coffin(c: Pen, t: number, split: number) {
  const copper = gradient(c, -29, 0, 29, 0, '#a95133', '#ffdf9a', '#8d4327')
  for (const side of [-1, 1]) {
    at(c, side * 55 * split, 10 * split, 1 - split * .24, split * side * .48, () => {
      c.scale(side, 1)
      shape(c, 'M0-69H21L32-47L22 62L15 67H0Z', gradient(c, 0, 0, 32, 0, '#241a30', '#0c1829', '#66213a'), copper, 2.4)
      shape(c, 'M4-63H18L26-45L17 55L5 61ZM15-55L21-44L13 45L6 16Z', undefined, copper, 1)
      shape(c, 'M1-33L24 0L1 33M1-24L18 0L1 24M2-48V48', '#78192f', gold)
      orb(c, 7, 0, 4, '#fc4451')
      glint(c, 7, 0, 4 + Math.sin(14 * t) * 3)
    })
  }
}

export function unbind(c: Pen, t: number, origin: number) {
  const split = ease((t - .26) * 3.4)
  const angle = origin - t * tau * 1.12
  glow(c, 0, 0, 136, '#a01340')
  at(c, 0, 0, ease(t * 6), -.08 + .08 * split, () => {
    seal(c, 84 + 22 * split, angle * .43, 15, '#ff6849')
    c.save()
    c.globalAlpha *= 1 - .77 * split
    coffin(c, t, split)
    chains(c, split, .54)
    chains(c, split, -.54)
    c.restore()
    for (let i = 0; i < 3; i++) streamer(c, angle + i * tau / 3, 77 + 36 * split, red, -1, 2.9)
  })
  const flash = 1 - clamp(Math.abs(t - .32) * 7)
  at(c, 0, 0, 1, 0, () => {
    c.scale(.08 + flash * .38, 1)
    glow(c, 0, 0, 133 * (flash + .12), '#ffbc80')
    glint(c, 0, 0, 146 * flash)
  })
  if (split > 0) {
    burst(c, (t - .26) * 2.34, '#ff4932', 72)
    glow(c, 0, 0, 93 * split, '#ffdf9b')
    lily(c, 0, 0, 92 * split, split, angle * .39)
    sparks(c, (t - .26) * 1.27, 146, 120, '#dc2741', -1, true)
  }
}
