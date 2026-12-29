import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { aqua, arc, at, glint, glow, gold, petal, red, silk, stroke } from './silk'

function cover(c: Pen, { art: [x, y, width, height], slot }: Heading, seconds: number) {
  if (width < 40 || height < 24 || y > innerHeight || y + height < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, width, height, [3, 24, 3, 24])
  c.clip()
  const t = seconds + slot
  const h = height
  const w = width
  const size = Math.min(w * .086, h * .27)
  const light = slot === 1 || slot === 3 ? aqua : gold
  if (slot === 1) {
    at(c, .57 * w, .36 * h, 1, 0, () => {
      c.rotate(-.14)
      c.scale(.23, 1)
      arc(c, h * .79, '#fbffff8c', 2, 2.03 + .24 * Math.sin(.9 * t), 1.4)
    })
  } else if (slot === 2) {
    at(c, .62 * w, .95 * h, 1, 0, () => {
      c.scale(1, .17)
      for (let i = 0; i < 4; i++) arc(c, size * (.7 + i * .64), '#c7fffcb3', 2.6, t * .7 + i * 2.4, 1.8)
    })
  } else if (slot === 4) {
    at(c, .9 * w, .04 * h, 1, 0, () => {
      for (let i = 0; i < 3; i++) {
        const r = size * (1.54 + i * .26)
        const a = t * .41 + i * tau / 3
        arc(c, r, '#ffcf7597', .8, a - 1.8, 1.8)
        glint(c, r * Math.cos(a), r * Math.sin(a), 8, gold)
      }
    })
  } else if (slot === 5) {
    at(c, .71 * w, .31 * h, 1, 0, () => {
      for (let i = 0; i < 18; i++) {
        c.rotate(tau / 18)
        arc(c, size * (1.08 + .09 * Math.sin(.8 * t)), gold, 1.2, t * .13, .15)
      }
    })
  }
  for (let i = 0; i < 27; i++) {
    const u = (noise(i + 41) + t * (.035 + noise(i) * .045)) % 1
    const px = w * (.46 + .54 * noise(i + 5)) + Math.sin(u * 8 + i) * size * .2
    const py = (slot === 4 || slot === 5 ? 1 - u : u) * h
    if (px > w * .61 && px < w * .86 && py < .77 * h) continue
    if (slot === 3 && i % 2 === 0) {
      c.beginPath()
      c.moveTo(px, py)
      c.lineTo(px - 1, py + 12)
      stroke(c, '#fffef399', 1)
    } else if (i % 4 === 1 && slot <= 2) petal(c, px, py, size * .113, u * 6 + i)
    else {
      const r = 2.4 + 1.9 * Math.cos(2 * t + i)
      glow(c, px, py, r * 1.5, light)
      glint(c, px, py, r, silk)
    }
  }
  const u = t / 8 % 1
  const px = (.16 + .32 * u) * w
  const py = h * (.856 + .042 * Math.sin(u * 11 + 1))
  glow(c, px, py, size * .19, gold)
  glint(c, px, py, size * .12)
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 28; i++) {
    const u = (noise(i + 19) + t * (.019 + noise(i) * .037)) % 1
    const edge = (.01 + .102 * noise(i + 3)) * innerWidth
    const x = (i % 2 ? innerWidth - edge : edge) + 14 * Math.sin(i + 7 * u)
    const y = u * innerHeight
    c.globalAlpha = Math.sin(u * Math.PI) * .33
    if (i % 3 === 0) petal(c, x, y, 6 + noise(i) * 5, t + i)
    else glint(c, x, y, 3 + Math.cos(t + i) * 2, i % 2 ? gold : red)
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
    const paused = !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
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
