import { api, resize, surface, type Heading, type Pen } from './api'
import { bolt, gold, halo, light, noise, orbit, petal, pulse, red, star, tau, violet } from './brush'
import { ward } from './relics'

function illuminate(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 5)
  c.clip()

  const count = api.settings.themeMotion === 'full' ? 54 : 26
  const warm = slot === 1 || slot === 5
  for (let i = 0; i < count; i++) {
    const depth = noise(i + 7)
    const u = (time * (.044 + depth * .087) + noise(i)) % 1
    const px = (noise(i + 19) + .08 * Math.sin(6 * u + i)) * w
    const py = h * (warm ? u : 1 - u)
    if (px < w * .41 && py > h * .18 && py < h * .8) continue
    if (px > w * .56 && px < w * .91 && py < h * .71) continue
    const r = pulse(u) * (1 + depth * 3)
    if (warm && i % 3 === 0) petal(c, px, py, 1.68 * r, time * .78 + i)
    else {
      halo(c, px, py, 3.6 * r, slot === 2 ? red : gold, .57)
      star(c, px, py, 1.5 * r, light)
    }
  }

  const cycle = time * .22 % 1
  c.globalAlpha = pulse(cycle) * .66
  if (slot === 1 || slot === 5) {
    c.translate(w * (slot === 1 ? .403 : .428), h * (slot === 1 ? .513 : .282))
    halo(c, 0, 0, h * .153, gold, .85)
    star(c, 0, 0, 5 + 6 * pulse(cycle))
  } else if (slot === 2 && cycle < .5) {
    c.globalAlpha = pulse(cycle * 2) * .46
    bolt(c, w * .63, h * .41, w * .36, h * .44, 52 + Math.floor(6 * cycle), red, .9)
  } else if (slot === 3) {
    c.translate(.469 * w, h * .112)
    c.rotate(-.14)
    c.scale(1, .64)
    ward(c, h * .18, time * .27, gold, 6)
  } else if (slot === 4) {
    c.translate(.529 * w, h * .113)
    halo(c, 0, 0, h * .2, light, 1)
    orbit(c, h * (.08 + cycle * .43), violet, 1.15, .22, time, tau * .67)
    star(c, 0, 0, h * .11, '#ffffff')
  }
  c.restore()
}

function margins(c: Pen, time: number) {
  const band = Math.min(innerWidth * .073, 85)
  for (let side = 0; side < 2; side++) {
    c.save()
    if (side) {
      c.translate(innerWidth, 0)
      c.scale(-1, 1)
    }
    const offset = Math.sin(time * .39 + side)
    for (let i = 0; i < 3; i++) {
      const d = band * (.36 + .09 * i + offset * .1)
      c.beginPath()
      c.moveTo(-15, 0)
      c.bezierCurveTo(d * 3, innerHeight * .16, -d * 1.7, innerHeight * .68, d, innerHeight)
      c.strokeStyle = i === 1 ? '#c728201e' : '#ba7b302e'
      c.lineWidth = i === 1 ? 4 : .9
      c.stroke()
    }
    for (let i = 0; i < 18; i++) {
      const seed = i + side * 56
      const u = (time * (.033 + .034 * noise(seed)) + noise(seed + 9)) % 1
      const x = band * (.19 + .68 * noise(seed + 21)) + 11 * Math.sin(u * 9 + i)
      c.globalAlpha = .46 * pulse(u)
      if (i % 3 === 0) petal(c, x, u * innerHeight, 3 + 5 * noise(seed), time + i)
      else star(c, x, (1 - u) * innerHeight, 2 + noise(seed + 7) * 4, gold)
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
    if (now - last >= 40) {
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
    if (active && !document.hidden && (sky || headings.length)) {
      last = 0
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
