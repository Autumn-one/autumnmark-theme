import { ease, noise, tau, type Pen } from './api'
import { at, bronze, cinnabar, dot, flame, glow, gold, ink, jade, leaf, light, lotus, pearl, ramp, ring, ripple, shape, star } from './ink'
import { bronzeBell } from './visions'

export function flakes(c: Pen, t: number, rising: boolean, count: number) {
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const u = (t * (.72 + .49 * noise(i)) + noise(i + 29)) % 1
    const x = 198 * noise(i + 46) - 99 + 18 * Math.sin(u * 5 + i)
    const y = (rising ? -1 : 1) * (u - .5) * 208
    c.globalAlpha = alpha * Math.sin(u * Math.PI)
    if (i % 3 === 0) star(c, x, y, 2.4 + 4.5 * noise(i + 9), '#5ea99d')
    else {
      dot(c, x, y, 3.2, '#387f745e')
      dot(c, x, y, 2.1, light)
    }
  }
  c.globalAlpha = alpha
}

export function eaves(c: Pen, x: number, y: number, size: number) {
  at(c, x, y, size, 0, () => {
    shape(c, 'M-70-21Q-57-7-25-22L0-40L25-22Q57-7 70-21Q64-2 40 0H-40Q-64-2-70-21Z',
      ramp(c, 0, 37, ['#72ad9a', jade, ink]), bronze, 1.3)
    shape(c, 'M-68-19Q-36-5 0-39Q36-5 68-19M-53-3Q0-9 53-3M0-37V-51', null, gold, 2.1)
    for (let i = -5; i <= 5; i++) {
      c.beginPath()
      c.moveTo(i * 6, Math.abs(i) * 3 - 30)
      c.lineTo(i * 9, -8)
      c.strokeStyle = '#fef8ce99'
      c.lineWidth = 1
      c.stroke()
    }
    pearl(c, 0, -50, 3.6, cinnabar)
    shape(c, 'M-47 1H47L40 7H-40Z', cinnabar, bronze)
  })
}

export function temple(c: Pen, t: number, gate: boolean) {
  const u = ease(t * 2.65)
  glow(c, 0, -12, 105 * u)
  dot(c, 19, -32, 42 * u, '#ffbb5b96')
  at(c, 0, 32 * (1 - u) + 12, u, 0, () => {
    if (gate) {
      shape(c, 'M-51 50H51L72 60H-72Z', '#cce4d1', jade)
      for (const side of [1, -1]) {
        c.save()
        c.scale(side, 1)
        shape(c, 'M33 44V-23H44V44Z', ramp(c, 37, 1, [bronze, cinnabar, '#fa9863', cinnabar]), bronze)
        shape(c, 'M29 42H47L51 51H25Z', jade, gold)
        c.translate(33, -19)
        c.scale(1 - .94 * ease((t - .14) * 2.4), 1)
        shape(c, 'M0 0H-33V63H0Z', '#932b2f', bronze)
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 3; j++) dot(c, -8 - j * 9, 10 + i * 14, 1.8, '#ffd371')
        }
        c.restore()
      }
      eaves(c, 0, -28, 1.23)
      lotus(c, 0, 40, 29 * u, t)
    } else {
      for (let i = 3; i >= 0; i--) {
        const w = 72 - 10 * i
        const y = 30 - i * 23
        c.fillStyle = '#933537'
        c.fillRect(-w / 2, y, w, 28)
        for (let j = -1; j <= 1; j++) {
          c.fillStyle = light
          c.fillRect(j * .25 * w - 3, y + 7, 6, 11)
        }
        eaves(c, 0, y, w / 78)
      }
      flakes(c, t * .6, false, 33)
    }
  })
  ripple(c, 0, 76, 123, t, jade)
}

export function ferry(c: Pen, t: number) {
  const u = ease(t)
  glow(c, 37, -26, 65)
  dot(c, 37, -26, 29, '#ffb15b9c')
  shape(c, 'M-112 19L-58-13L-39-3L-14-22L8-7L15-12L53 9L75-4L115 16Z',
    ramp(c, 0, 25, [jade, '#9bbfaaa1', '#fffde400']))
  at(c, -58 + 117 * u, 52 - 40 * u + 3 * Math.sin(t * 13), 1.25 - .92 * u, -.045, () => {
    shape(c, 'M-65-11Q-7 3 68-16L43 4H-34Q-45 3-65-11Z', ink, gold, 1.9)
    shape(c, 'M-29-8V-15C-24-44 1-39 8-27L18-8Z', bronze, gold)
    shape(c, 'M-22-8Q-22-34-12-32Q0-32 3-8Z', ink)
    shape(c, 'M-46-18L-80 16M23-8V-31H38', null, bronze, 2.3)
    glow(c, 35, -23, 16)
    flame(c, 35, -21, 7)
  })
  ripple(c, 0, 36, 128, t)
  for (let i = 0; i < 5; i++) {
    leaf(c, 71 - 135 * t + i * 19, 62 + Math.sin(i + t * 6) * 9, 13, i + t * 2)
  }
}

export function lantern(c: Pen, x: number, y: number, size: number, t: number) {
  at(c, x, y, size, Math.sin(t * 6 + x) * .11, () => {
    glow(c, 0, 0, 64)
    shape(c, 'M-22-29Q0-41 22-29L16 14H-16Z', ramp(c, 0, 32, [cinnabar, '#f97635', '#ffdc67', light]), bronze, 1.65)
    shape(c, 'M-22-29L-9-23H9L22-29M-9-23L-6 14M9-23L6 14M-16 14Q0 20 16 14', null, bronze, 1.1)
    flame(c, 0, -6, 8)
    star(c, -10, -23, 7.3)
  })
}

export function snowfallBell(c: Pen, t: number) {
  flakes(c, t, false, 29)
  at(c, 0, -15 + 10 * ease(t * 4), 1.27, 0, () => {
    eaves(c, 0, -26, .87)
    shape(c, 'M0-20V6', null, bronze, 1.6)
    at(c, 0, 15, .44, .18 * Math.cos(t * tau), () => bronzeBell(c, t))
    ripple(c, 0, 47, 66, t, gold)
  })
}

export function scroll(c: Pen, t: number, seal: boolean) {
  const spread = ease(4 * t) * (1 - ease((t - .65) * 2.7))
  const w = seal ? 46 : 94 * spread
  at(c, 0, 0, seal ? 1.34 - .39 * ease(t * 5) : 1, seal ? -.12 : 0, () => {
    if (seal) {
      c.beginPath()
      c.roundRect(-w, -w, w * 2, w * 2, 7)
      c.fillStyle = '#af2e31f0'
      c.fill()
      c.strokeStyle = bronze
      c.lineWidth = 3
      c.stroke()
      c.strokeStyle = '#ffe58e'
      c.strokeRect(-39, -39, 78, 78)
      lotus(c, 0, 24, 36, 1, gold)
      flame(c, 0, -18, 10, gold)
    } else {
      c.fillStyle = ramp(c, 88, 0, ['#dca058','#fff3c7','#fffbed','#fff1c7','#d9a455'])
      c.fillRect(-w, -52, w * 2, 104)
      c.save()
      c.beginPath()
      c.rect(-w, -52, w * 2, 104)
      c.clip()
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) < 2) continue
        for (let k = 0; k < 9; k++) {
          c.fillStyle = k ? ink : cinnabar
          c.fillRect(i * 14 - 3, -39 + k * 9, 4 + 5 * noise(k - i), 2.7)
        }
      }
      flame(c, 0, 0, 21)
      c.restore()
      for (const x of [-w, w]) {
        at(c, x, 0, 1, 0, () => {
          c.fillStyle = ramp(c, 7, 0, [bronze,'#ffcf71',bronze])
          c.fillRect(-7, -60, 14, 120)
          pearl(c, 0, 62, 7)
          pearl(c, 0, -62, 7)
        })
      }
    }
  })
}

export function moon(c: Pen, t: number) {
  const y = 32 - 66 * ease(t * 1.5)
  glow(c, 0, y, 89, '#ffd16a')
  at(c, 0, y, ease(t * 3.5), 0, () => {
    dot(c, 0, 0, 46, ramp(c, 20, 42, [light, '#ffe594','#ee9552']))
    ring(c, 51, bronze, .95)
    ring(c, 54, jade, 1.4, t * 5, tau * .68)
    star(c, 37, -31, 12)
  })
  ripple(c, 0, 48, 113, t)
  lotus(c, 0, 51, 53, t * 2)
}
