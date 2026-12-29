import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { arc, flake, gold, mist, petal, star, stroke, white } from './brush'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number, gentle: boolean) {
  if (w < 48 || h < 26 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 20, 4, 20])
  c.clip()
  const scale = Math.min(w / 850, h / 268, 1.6)
  const clock = t * (gentle ? .54 : 1)
  const phase = clock * .18 % 1
  const travel = 1 - phase
  if (slot === 1) {
    for (let j = 0; j < 18; j++) {
      const a = clock * .54 + tau * j / 18
      const px = (.474 + .104 * Math.cos(a)) * w
      const py = (.49 + .27 * Math.sin(a) - .053 * Math.cos(2 * a)) * h
      if (j % 3 === 0) petal(c, px, py, scale * 5, a + 1)
      else star(c, px, py, scale * (2.5 + 2 * Math.sin(a + j)), white)
    }
  } else if (slot === 2 || slot === 5) {
    const frost = slot === 2
    const px = (frost ? .785 - phase * .66 : .604 - phase * .37) * w
    const py = (frost ? .855 - .029 * phase : .42 + .21 * phase + .326 * phase ** 2) * h
    star(c, px, py, scale * Math.sin(phase * Math.PI) * 17, frost ? mist : '#ffe6a0')
  } else if (slot === 3 || slot === 6) {
    for (let i = 0; i < 4; i++) {
      const v = (phase * 2 + i / 4) % 1
      const px = w * (slot === 3 ? .11 + i * .082 : .51 + i * .095)
      arc(c, px, h * (.8 + .037 * i), w * .064 * v, 0, tau, '#ffffffbe', Math.sin(v * Math.PI), .12)
    }
  } else if (slot === 4) {
    star(c, w * .5, h * .216, scale * (3 + Math.cos(2 * t) * 3), gold)
    star(c, w * (.568 + .025 * travel), h * (.52 - .07 * travel), scale * 5, white)
  }
  for (let k = 0; k < (gentle ? 13 : 29); k++) {
    const u = (noise(k + 44) + clock * (.044 + .078 * noise(k))) % 1
    const px = w * (.39 + noise(k + 7) * .61) + Math.sin(u * 7 + k) * 16
    const py = u * h
    if (slot !== 6 && px > w * .57 && px < w * .89 && u < .84) continue
    const size = scale * (3.2 + 2.4 * noise(k + 17))
    if (slot === 3) {
      c.beginPath()
      c.moveTo(px, py)
      c.lineTo(px - 2, py + 15)
      stroke(c, '#ffffffce', .86)
    } else if (slot === 1 || slot === 5) petal(c, px, py, size, u * 8 + k, Math.cos(7 * u + k))
    else if (slot !== 4 && k % 4 === 2) flake(c, px, py, size, k + t * .4)
    else star(c, px, py, size * (.65 + .35 * Math.cos(k + clock * 2)), white)
  }
  c.restore()
}

function margins(c: Pen, t: number, gentle: boolean) {
  for (let i = 0; i < (gentle ? 12 : 26); i++) {
    const u = (noise(i) + t * (.022 + .026 * noise(i + 17))) % 1
    const inset = (.012 + noise(i + 19) * .087) * innerWidth
    const x = (i % 2 ? inset : innerWidth - inset) + Math.sin(i + u * 8) * 15
    c.globalAlpha = (gentle ? .16 : .31) * Math.sin(u * Math.PI)
    if (i % 3 === 0) petal(c, x, u * innerHeight, 7, i + u * 7, Math.cos(i + u * 3))
    else flake(c, x, u * innerHeight, 3 + 4 * noise(i + 40), i + u * 4)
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
    else if (message.type === 'layout') headings = message.value.headings
    else return
    update()
  })
}
