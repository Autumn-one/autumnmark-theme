import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { at, blue, crescent, flash, gold, halo, palette, rose, shard, steel, white } from './ink'

function emberDrift(c: Pen, w: number, h: number, t: number, scale: number) {
  const x = w * .498
  const y = h * .866
  halo(c, x, y, (12 + 4 * Math.sin(5 * t)) * scale, gold)
  for (let i = 0; i < 22; i++) {
    const u = (noise(i) + t * (.29 + .12 * noise(i + 7))) % 1
    const px = x + scale * u * (26 * Math.sin(6 * u + i) + 37 * noise(i + 13))
    const py = y - h * u * .71
    shard(c, px, py, scale * 4 * Math.sin(u * Math.PI), -1.3 + .55 * Math.cos(i + u * 6), i % 2 ? gold : '#ff5037')
  }
}

function glidingPetals(c: Pen, w: number, h: number, t: number, scale: number, sunset: boolean) {
  for (let i = 0; i < 15; i++) {
    const u = (noise(i) + t * (.064 + .051 * noise(i + 7))) % 1
    const x = w * (.42 + .172 * u)
    const y = h * (.08 + .8 * noise(i + 6) + .094 * Math.sin(i + u * 6))
    const color = sunset ? rose : i % 3 ? white : gold
    at(c, x, y, scale * Math.sin(Math.PI * u), t + i, () => {
      c.beginPath()
      c.ellipse(0, 0, 4.9, 2.1, 0, 0, tau)
      c.fillStyle = color
      c.fill()
      if (i % 5 === 0) flash(c, -4, 0, 4)
    })
  }
}

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number) {
  if (w < 44 || h < 22 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 3)
  c.clip()
  const scale = Math.min(w / 740, h / 210)
  const t = time + slot
  const phase = t / 5 % 1
  const peak = 1 + Math.sin(phase * Math.PI) * 8
  flash(c, w * (.17 + .21 * phase), h - .047 * w, peak * scale)
  if (slot === 1 || slot === 3) {
    for (let i = 0; i < 13; i++) {
      const u = (noise(i + 6) + t * (.048 + noise(i) * .055)) % 1
      const px = .46 + .114 * noise(i + 9) + .028 * Math.cos(6 * u + i)
      if (slot === 1) {
        shard(c, w * px, h * u, scale * (2 + noise(i + 8) * 6), t + i, i % 2 ? rose : white)
      } else {
        flash(c, w * (i % 2 ? px : px + .45), h * (1 - u), scale * (4 + 3 * Math.cos(t * 1.9 + i)), gold)
      }
    }
  } else if (slot === 6 || slot === 8) {
    glidingPetals(c, w, h, t, scale, slot === 6)
  } else if (slot === 7) {
    emberDrift(c, w, h, t, scale)
  } else if (slot === 9) {
    at(c, w * .943, h * .196, scale, -.15, () => {
      for (let i = 0; i < 3; i++) {
        const u = (t * .44 + i / 3) % 1
        c.save()
        c.globalAlpha *= 1 - u
        crescent(c, 13 + u * 32, 1.77, 1.85, 1.5, white)
        c.restore()
      }
      flash(c, -6, 0, 5 + Math.cos(t * 2.7) * 3, steel)
    })
  } else if (slot === 5) {
    at(c, w * .536, h * .904, scale, -.07, () => {
      c.scale(1, .18)
      for (let i = 0; i < 4; i++) {
        const a = (phase + i / 4) % 1
        crescent(c, a * 124, a * tau, 5.2, 7 * (1 - a), i % 2 ? white : steel)
      }
      flash(c, -6, 0, 15, gold)
    })
  } else {
    for (let i = 0; i < 42; i++) {
      const u = (noise(i) + t * (.11 + .087 * noise(i + 3))) % 1
      const a = 7 * u + i
      const px = slot === 2 ? .47 + .09 * u + .019 * Math.sin(a) : .74 + .274 * Math.sin(a)
      if (slot === 4 && px > .7 && px < .965 && u < .56) continue
      const py = slot === 2 ? 1 - u : u - .06 * Math.cos(a)
      if (i % 8 === 2) flash(c, w * px, h * py, 6 * scale, steel)
      else shard(c, w * px, h * py, scale * (1 + 5 * noise(i + 11)), a / 2, i % 3 ? white : blue)
    }
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 36; i++) {
    const u = (noise(i + 19) + t * (.027 + noise(i) * .035)) % 1
    const edge = Math.min(innerWidth * .096, 106) * noise(i + 3)
    const x = (i % 2 ? innerWidth - edge : edge) + 12 * Math.sin(i + 9 * u)
    const y = (1 - u) * innerHeight
    c.globalAlpha = Math.sin(u * Math.PI) * .34
    if (i % 7 === 0) flash(c, x, y, 4 + Math.cos(t + i) * 3, gold)
    else shard(c, x, y, 1 + 6 * noise(i + 81), t + i, i % 4 === 2 ? rose : palette[i % 7])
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
      c.globalAlpha = gentle ? .51 : .87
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
