import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { at, feather, frost, glow, gold, ice, ivory, pearl, ring, star } from './brush'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 80 || h < 40 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [3, 22, 3, 22])
  c.clip()
  const cold = slot === 3 || slot === 5
  const light = cold ? frost : gold
  const size = Math.min(h, w * .32)
  const center = slot === 6 ? .46 : .5
  at(c, center * w, h * .78, size / 200, 0, () => {
    if (slot === 1 || slot === 5) {
      const z = 4 * Math.sin(t)
      pearl(c, 0, z, 10, t * .62, slot === 1)
      at(c, 0, z, 1, -.44, () => {
        c.scale(1, .33)
        ring(c, 35, ivory, 2, t * 1.3, 4.9)
        ring(c, 26, light, 2, -t, 4.2)
      })
    } else if (slot === 2 || slot === 4) {
      for (let i = 0; i < 5; i++) {
        const u = (i * .2 + t * .18) % 1
        feather(c, 39 * u, 33 - u * 92, 24 - u * 12, -u - .2, slot === 4)
      }
    } else {
      for (const sign of [-1, 1]) {
        const rise = sign * 10 * Math.cos(t * 1.5)
        glow(c, sign * 15, rise, 22, sign > 0 ? gold : frost)
        star(c, sign * 15, rise, 9, ice)
      }
    }
  })
  for (let i = 0; i < 22; i++) {
    const u = (noise(i + 77) + t * (.07 + .06 * noise(i))) % 1
    const px = (i % 2 ? .48 + noise(i + 9) * .09 : .91 + noise(i + 9) * .09) * w
    const py = h * (cold ? u : 1 - u)
    const r = 1.3 + 2.8 * Math.sin(u * Math.PI) ** 3
    glow(c, px, py, r * 1.8, light)
    star(c, px, py, r, ivory)
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 27; i++) {
    const cold = i % 2 === 0
    const u = (noise(i + 19) + t * (.022 + noise(i) * .026)) % 1
    const dx = (.016 + noise(i + 34) * .084) * innerWidth
    const x = (cold ? dx : innerWidth - dx) + 13 * Math.sin(8 * u + i)
    const y = innerHeight * (cold ? u : 1 - u)
    c.globalAlpha = Math.sin(u * Math.PI) * .46
    if (i % 3 === 0) feather(c, x, y, 15 + 9 * noise(i), i + tau * u, cold)
    else {
      glow(c, x, y, 8, cold ? frost : gold)
      star(c, x, y, 4)
    }
  }
}

export function atmosphere() {
  const behind = api.layer === 'background'
  const gentle = api.settings.themeMotion !== 'full'
  const canvas = document.createElement('canvas')
  const pen = canvas.getContext('2d')
  if (!pen) return
  const c: Pen = pen
  canvas.className = behind ? 'am-air' : 'theme-motion-scene'
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  document.body.append(canvas)
  let headings: Heading[] = []
  let active = true
  let frame = 0
  let last = 0
  let time = 0

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < (gentle || behind ? 50 : 33) - 1) return
    time += Math.min(85, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (behind) margins(c, time)
    else {
      c.globalAlpha = gentle ? .52 : .89
      for (const heading of headings) cover(c, heading, time)
    }
  }
  function update() {
    const paused = !active || document.hidden || api.settings.themeMotion === 'off' || (behind && gentle) || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.length)) {
      cancelAnimationFrame(frame)
      frame = 0
      c.clearRect(0, 0, innerWidth, innerHeight)
    } else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.6, Math.sqrt(1750000 / Math.max(1, innerWidth * innerHeight)))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  api.listen(message => {
    if (message.type === 'active') active = message.value === true
    else if (message.type === 'layout') headings = message.value.headings
    else return
    update()
  })
}
