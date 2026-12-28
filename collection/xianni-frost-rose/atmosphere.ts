import { api, reduced, resize, surface, type Heading, type Pen } from './api'
import { drift, elements, frost, glint, halo, line, noise, pulse, ring, rose, seal, tau } from './art'

function snowfall(c: Pen, w: number, h: number, time: number, count: number, opacity: number) {
  c.save()
  c.globalAlpha *= opacity
  for (let i = 0; i < count; i++) {
    const distance = noise(i * 3)
    const period = 7 + distance * 20
    const x = w * noise(i + 3) + 23 * Math.cos(time * .66 + i)
    const y = (h + 40) * ((noise(i) + time / period) % 1) - 20
    if (i % 13 === 0) drift(c, x, y, 10 - 4 * distance, time * 1.2 + i, i % 2 === 0)
    else if (i % 4 === 0) frost(c, x, y, 9 - distance * 4, time * .38 + i)
    else glint(c, x, y, 2 + 2.7 * distance, i % 3 ? '#ffffff' : '#559ddf', i)
  }
  c.restore()
}

function margin(c: Pen, w: number, h: number, time: number) {
  const r = Math.min(183, w * .14, h * .23)
  c.save()
  c.globalAlpha = .14
  halo(c, w, h, 3.1 * r, '#6abbee')
  seal(c, 0, 0, r * 1.4, time * .025)
  c.translate(w - r * .29, h - r * .21)
  frost(c, -r * .1, -r * .04, 1.28 * r, -time * .037)
  rose(c, .85 * r, .81 + .13 * Math.sin(time * .58), time * .017)
  c.restore()
  for (const side of [0, 1]) {
    c.save()
    c.translate(side * w, 0)
    c.scale(side ? -1 : 1, 1)
    snowfall(c, w * .14, h, time, 28, .39)
    c.restore()
  }
}

function decorate(c: Pen, { art: [left, top, w, h], slot }: Heading, time: number, full: boolean) {
  if (top >= innerHeight || top + h <= 0 || w <= 0 || h <= 0) return
  c.save()
  c.translate(left, top)
  c.beginPath()
  c.roundRect(0, 0, w, h, 5)
  c.clip()
  c.globalAlpha = full ? .94 : .67
  if (slot === 1) {
    snowfall(c, w * .56, h, time, 54, 1)
    c.translate(w * .83, 0)
    snowfall(c, w * .22, h, time + 3, 29, .88)
  } else if (slot === 2) {
    for (let i = 0; i < 5; i++) {
      const a = time * .62 + i * tau / 5
      const x = w * (.58 + .115 * Math.cos(a))
      const y = h * (.45 + .36 * Math.sin(a))
      if (x > w * .62 && y < .5 * h) continue
      for (let j = 0; j < 12; j++) {
        const b = a - j * .024
        glint(c, w * (.58 + .115 * Math.cos(b)), h * (.45 + .36 * Math.sin(b)), 3 - j * .19, elements[i])
      }
      halo(c, x, y, h * .115, elements[i])
      glint(c, x, y, h * .059, '#fffce6', a)
    }
  } else if (slot === 3) {
    halo(c, w * .524, h * .48, h * .42, '#40dcff', .25 * pulse((time * .29) % 1))
    for (let i = 0; i < 21; i++) {
      const a = time * .33 + i * 2.4
      const p = (time * .26 + noise(i)) % 1
      const d = (.14 + .27 * p) * h
      const x = w * .525 + Math.cos(a) * d
      const y = h * .5 + Math.sin(a) * d
      if (i % 4) glint(c, x, y, h * .052 * pulse(p), '#fff', a)
      else drift(c, x, y, h * .054 * pulse(p), a)
    }
  } else if (slot === 4) {
    for (let i = 0; i < 4; i++) {
      const t = (time * .19 + i / 4) % 1
      const x = (.8 - t * .61) * w
      const y = (.97 - t * .27) * h
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + .081 * w, y + h * .037)
      line(c, '#fff1ccad', 1)
      glint(c, x, y, pulse(t) * h * .091)
      drift(c, x, (.37 + .29 * Math.sin(t * 7 + i)) * h, pulse(t) * h * .066, t * 7, true)
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const t = (time * .22 + noise(i)) % 1
      c.save()
      c.translate((.05 + noise(2 * i) * .47) * w, (.71 + .28 * noise(i + 4)) * h)
      c.scale(1, .15)
      c.globalAlpha *= pulse(t)
      ring(c, t * w * .09, '#ffffff', 3)
      ring(c, t * w * .075, '#2982c097', 2)
      c.restore()
    }
    const x = w * (.38 + .13 * Math.sin(time * .5))
    glint(c, x, .78 * h, 12, '#fff')
  }
  c.restore()
}

export function atmosphere(layer: 'background' | 'motion') {
  const c = surface(document.body)
  const full = api.settings.themeMotion === 'full'
  let headings: Heading[] = []
  let running = true
  let pending = 0
  let previous = 0

  function refresh() {
    cancelAnimationFrame(pending)
    pending = 0
    if (!running || document.hidden || (api.settings.themeMotionReduce && reduced.matches)) return
    if (layer === 'motion' && headings.length === 0) {
      c.clearRect(0, 0, innerWidth, innerHeight)
      return
    }
    previous = 0
    pending = requestAnimationFrame(frame)
  }
  function frame(now: number) {
    pending = requestAnimationFrame(frame)
    if (now - previous < (full ? 33 : 54)) return
    previous = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (layer === 'background') margin(c, innerWidth, innerHeight, now / 1000)
    else for (const heading of headings) decorate(c, heading, now / 1000, full)
  }
  function fit() {
    resize(c, innerWidth, innerHeight)
    refresh()
  }
  fit()
  window.addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  api.listen(({ type, value }) => {
    if (type === 'active') {
      running = value === true
      refresh()
    }
    if (type === 'layout' && layer === 'motion') {
      headings = value.headings
      refresh()
    }
  })
}
