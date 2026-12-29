import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { glint, gold, jade, pearl, petal, stroke } from './brush'
import { lantern } from './objects'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [26, 3, 26, 3])
  c.clip()
  const size = Math.min(w / 825, h / 260, 1.55)
  const t = time * (gentle ? .53 : 1)
  const u = (t * .21) % 1
  const cx = w * .426
  const cy = h * .47
  if (slot === 2 || slot === 5) {
    for (let j = 0; j < (slot === 5 ? 3 : 2); j++) {
      const swing = .21 * Math.sin(t * 1.32 + j)
      const px = cx + (j - .5) * 29 * size
      const py = h * (.16 + .16 * (j % 2))
      c.beginPath()
      c.moveTo(px, 0)
      c.lineTo(px + py * swing, py)
      stroke(c, gold, size)
      lantern(c, px + py * swing, py, (17 - 2 * j) * size, -swing)
    }
  } else if (slot === 6) {
    for (let j = 0; j < 3; j++) {
      const d = ((t * .37 + j / 3) % 1) * size
      c.beginPath()
      c.ellipse(w * .2, h * .935, d * 75, d * 9, 0, 0, tau)
      stroke(c, j % 2 ? gold : '#18878294', .94)
    }
  } else if (slot === 3 || slot === 7) {
    for (let j = 0; j < 13; j++) {
      const a = j * tau / 13 + t * .38
      const r = h * .119
      const px = cx + r * Math.cos(a)
      const py = cy + r * Math.sin(a * (slot === 3 ? 1 : 2))
      pearl(c, px, py, size * (3.5 + Math.sin(a)), j % 4 === 0)
    }
  } else if (slot === 1) {
    glint(c, w * (.094 + u * .22), h * .24, 12 * size * Math.sin(Math.PI * u))
  }
  for (let i = 0; i < (gentle ? 10 : 24); i++) {
    const f = (noise(i) + t * (.059 + noise(i + 21) * .125)) % 1
    const left = w * (i % 4 ? .35 + noise(i + 39) * .158 : .961) + Math.sin(i + f * 6) * 14 * size
    const r = size * (4 + noise(i + 27) * 7) * Math.sin(Math.PI * f)
    if (slot === 8) pearl(c, left, f * h, r * .35)
    else if (i % 3 === 2 || slot === 4) petal(c, left, f * h, r * 1.2, i + f * tau)
    else glint(c, left, h * (1 - f), r, slot === 6 ? jade : gold)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 11 : 27); i++) {
    const u = (noise(i) + t * (.028 + noise(31 + i) * .049)) % 1
    const inset = (.014 + noise(i + 17) * .052) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 9) * 12
    c.globalAlpha = (gentle ? .25 : .44) * Math.sin(u * Math.PI)
    if (i % 7 === 2) lantern(c, x, (1 - u) * innerHeight, 11 + noise(i) * 6, Math.sin(u * 10) * .23)
    else if (i % 3 === 0) pearl(c, x, u * innerHeight, 3.65, i % 2 === 1)
    else petal(c, x, u * innerHeight, 7 + noise(i + 11) * 10, 8 * u + i)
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
    if (behind) margins(c, time, gentle)
    else {
      c.globalAlpha = gentle ? .52 : .89
      for (const heading of headings) cover(c, heading, time, gentle)
    }
  }
  function update() {
    const paused = api.settings.themeMotion === 'off' || !active || document.hidden || (api.settings.themeMotionReduce && reduced.matches)
    if (paused || (!behind && !headings.some(({ art: [, y, , h] }) => y < innerHeight && y + h > 0))) {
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
    else if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
    } else return
    update()
  })
}
