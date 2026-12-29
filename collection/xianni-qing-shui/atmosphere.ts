import { api, resize, surface, type Heading, type Pen } from './api'
import { blue, bolt, glint, gold, ice, mist, noise, pearl, pulse, ring, shape } from './ink'
import { drop } from './rain'
import { orb } from './souls'

function illuminate(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 4)
  c.clip()
  // Mask the text column and the portrait independently even when the title wraps.
  c.beginPath()
  c.rect(0, 0, w, h)
  c.rect(0, h * .1, w * .408, h * .8)
  c.rect(w * .612, 0, w * .314, h * .82)
  c.clip('evenodd')
  const count = api.settings.themeMotion === 'full' ? 47 : 24
  for (let i = 0; i < count; i++) {
    const depth = noise(i)
    const u = (noise(i + 14) + time * (.07 + depth * .14)) % 1
    const px = noise(i + 18) * w
    const py = noise(i + 27) * h
    const size = (.8 + 3.4 * depth) * pulse(u)
    const wave = Math.sin(u * 6 + i)
    const rise = h * (1 - u)
    c.globalAlpha = .8 * pulse(u)
    switch (slot) {
      case 1:
        c.beginPath()
        c.moveTo(w * (1 - u), py + wave * 18)
        c.quadraticCurveTo(w * (1.04 - u), py + wave * 13 - 12, w * (1.16 - u), py + wave * 7 - 3)
        c.strokeStyle = i % 3 ? '#d6f6ffbc' : '#efba5fbf'
        c.lineWidth = .4 + depth
        c.stroke()
        glint(c, w * (1 - u), py + wave * 18, size)
        break
      case 2:
        drop(c, px - u * 18, h * u, size, '#36869c')
        break
      case 3:
        if (i % 3 === 0) orb(c, px + wave * 22, rise, size * 1.8, i % 2 ? '#ad7bbe' : gold)
        else glint(c, px - wave * 17, rise, size, pearl)
        break
      case 4:
        mist(c, px + wave * 12, rise, size * 3, gold, .65)
        shape(c, '#ffe299', px + wave * 12, rise, px + wave * 12 + size, rise + size, px + wave * 12, rise + size * 4)
        break
      case 5:
        glint(c, px + 44 * u, rise, size * 1.3, i % 2 ? '#ffcb88' : '#ff4051')
        break
    }
  }
  const flash = (time * .28) % 1
  c.globalAlpha = pulse(flash)
  if (slot === 1 || slot === 2) {
    const [dx, dy] = slot === 1 ? [w * .461, h * .407] : [w * .604, h * .373]
    mist(c, dx, dy, h * .08, slot === 1 ? gold : ice, .76)
    glint(c, dx, dy, h * .032)
  } else if (slot === 3) {
    c.translate(w * .45, h * .27)
    ring(c, h * .11, '#fff5d4', 1.3, .7, time * 2, 3.5)
  } else if (slot === 5 && flash < .36) {
    c.globalAlpha = .66 * pulse(flash / .36)
    bolt(c, .611 * w, .411 * h, .411 * w, h * .47, Math.floor(flash * 13), '#ff3b57', 1.8)
  }
  c.restore()
}

function margins(c: Pen, time: number) {
  const band = Math.min(87, innerWidth * .077)
  for (const sign of [-1, 1]) {
    c.save()
    if (sign < 0) {
      c.translate(innerWidth, 0)
      c.scale(-1, 1)
    }
    for (let i = 0; i < 6; i++) {
      const x = band * (.56 + .19 * Math.sin(time * .31 + sign) + i * .082)
      c.beginPath()
      c.moveTo(-band * .2, 0)
      c.bezierCurveTo(x * 2, innerHeight * .29, -x * .96, innerHeight * .58, x * .71, innerHeight)
      c.lineWidth = i === 2 ? 8 : 1
      c.strokeStyle = i === 2 ? '#338ab10d' : i % 3 ? '#347ba82b' : '#c1914d4d'
      c.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const u = (time * (.032 + .057 * noise(i)) + noise(i + sign * 36)) % 1
      const x = band * (.08 + .76 * noise(i + 4)) + 8 * Math.sin(u * 6 + i)
      c.globalAlpha = pulse(u) * .48
      if (i % 3 === 0) glint(c, x, innerHeight * (1 - u), 4, gold)
      else drop(c, x, innerHeight * u, 1.8 + 2.8 * noise(i), blue)
    }
    c.restore()
  }
}

export function atmosphere() {
  const sky = api.layer === 'background'
  const pen = surface(document.body, sky ? 'am-air' : 'theme-motion-scene')
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0
  let time = 0

  function tick(now: number) {
    if (now - last >= (sky ? 68 : 42)) {
      time += Math.min(80, now - last) / 1000
      last = now
      pen.clearRect(0, 0, innerWidth, innerHeight)
      if (sky) margins(pen, time)
      else for (const item of headings) illuminate(pen, item, time)
    }
    frame = requestAnimationFrame(tick)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    pen.clearRect(0, 0, innerWidth, innerHeight)
    if (api.settings.themeMotion !== 'off' && active && !document.hidden && (sky || headings.length)) {
      last = performance.now() - 80
      frame = requestAnimationFrame(tick)
    }
  }
  function fit() {
    resize(pen, innerWidth, innerHeight)
    refresh()
  }
  api.listen(({ type, value }) => {
    if (type === 'active') {
      active = value === true
      refresh()
    } else if (type === 'layout') {
      document.documentElement.style.setProperty('--editor-area-width', value.editorWidth)
      if (!sky) {
        headings = value.headings.filter(({ art: [, y, w, h] }) => w > 0 && h > 0 && y + h > 0 && y < innerHeight)
        refresh()
      }
    }
  })
  window.addEventListener('resize', fit)
  document.addEventListener('visibilitychange', refresh)
  fit()
}
