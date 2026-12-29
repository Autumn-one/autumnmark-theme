import { api, reduced, resize, surface, type Heading, type Pen } from './api'
import { arc, gold, haze, ivory, jade, jewel, noise, ramp, ruby, star, violet } from './jewels'

function filaments(c: Pen, time: number, full: boolean) {
  for (const edge of [-1, 1]) {
    c.save()
    c.translate(edge < 0 ? 0 : innerWidth, 0)
    c.scale(-edge, 1)
    const w = Math.min(innerWidth * 0.12, 156)
    c.strokeStyle = ramp(c, 0, 0, w, 0, '#ab70d74f', '#c8a0e730', '#a263db00')
    c.lineWidth = 0.75
    for (let k = 0; k < 4; k++) {
      const x = w * (0.32 + k * 0.21)
      c.beginPath()
      c.moveTo(x, -6)
      c.bezierCurveTo(-x, innerHeight * 0.4, x, innerHeight * 0.6, x * 0.4, innerHeight)
      c.stroke()
    }
    const count = full ? 25 : 12
    for (let i = 1; i <= count; i++) {
      const x = w * (0.2 + noise(i) * 0.65 + 0.1 * Math.sin(time * 0.43 + i))
      const y = innerHeight * ((noise(i + edge + 7) + time * (0.014 + noise(i + 8) * 0.019)) % 1)
      c.globalAlpha = 0.2 + 0.24 * noise(i)
      jewel(c, x, y, 1.6 + 3.1 * noise(i + 8), i % 2 ? violet : gold, time * 0.32 + i)
      if (i % 4 === 0) star(c, x, y, 6, gold, time * 0.23)
    }
    c.restore()
  }
}

function illumination(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number, full: boolean) {
  if (w < 12 || h < 20 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.rect(0, 0, w * 0.62, h)
  c.clip()
  const color = [gold, violet, jade, ruby, violet][slot - 1]
  const r = Math.min(0.18 * w, 0.58 * h)
  c.translate(
    w * [0.56, 0.48, 0.45, 0.5, 0.47][slot - 1],
    h * [0.2, 0.32, 0.43, 0.28, 0.41][slot - 1]
  )
  const speed = time * (full ? 0.65 : 0.39)
  c.globalAlpha = 0.57
  if (slot === 1 || slot === 4) {
    c.save()
    c.scale(1, 0.19)
    for (let i = 0; i < 2; i++) {
      const a = speed + i * Math.PI
      arc(c, r * (0.66 + i * 0.17), ivory, 1, a, a + 1.85)
    }
    c.restore()
  }
  for (let i = 0; i < (full ? 19 : 10); i++) {
    const a = noise(i + slot) * Math.PI * 2 + speed * 0.21
    const d = r * (0.2 + noise(i + 2) * 0.93)
    const u = d * Math.cos(a),
      v = d * Math.sin(a)
    const pulse = (1 + Math.cos(2.2 * speed + i * 4)) * 0.5
    const size = (0.8 + noise(i + 6) * 2.4) * pulse
    if (i % 3 === 0) {
      haze(c, u, v, size * 5, color, 0.65)
      star(c, u, v, size * 4, '#ffffff', a)
    } else jewel(c, u, v, size * 1.65, i % 2 ? color : gold, a)
  }
  c.restore()
}

export function atmosphere() {
  const background = api.layer === 'background'
  const c = surface(document.body, background ? 'dawn-air' : 'dawn-foil')
  const full = api.settings.themeMotion === 'full'
  let headings: Heading[] = []
  let active = true
  let frame = 0,
    last = 0
  function render(now: number) {
    frame = 0
    if (now - last >= 1000 / (full ? 30 : 18)) {
      last = now
      c.clearRect(0, 0, innerWidth, innerHeight)
      if (background) filaments(c, now / 1000, full)
      else for (const h of headings) illumination(c, h, now / 1000, full)
    }
    frame = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (
      !active ||
      document.hidden ||
      api.settings.themeMotion === 'off' ||
      (reduced.matches && api.settings.themeMotionReduce)
    )
      return
    if (!background && !headings.length) return
    last = -Infinity
    frame = requestAnimationFrame(render)
  }
  function fit() {
    resize(c, innerWidth, innerHeight)
    refresh()
  }
  fit()
  addEventListener('resize', fit)
  reduced.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  api.listen(({ type, value }) => {
    if (type === 'layout' && !background) {
      headings = value.headings
      refresh()
    }
    if (type === 'active') {
      active = value === true
      refresh()
    }
  })
}
