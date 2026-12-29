import { api, fit, reduced, surface, type Heading, type Pen } from './api'
import { leaf, light, noise, orbit, sparkle, sprig, tau, wash } from './brush'

function illumination(c: Pen, { art: [x, y, w, h], slot }: Heading, time: number, full: boolean) {
  if (w < 1 || h < 1 || y + h < 0 || y > innerHeight) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [4, 4, 22, 4])
  c.clip()
  c.scale(w / 800, h / 232)
  const sway = Math.sin(time * .69 + slot) * 14
  c.globalAlpha = full ? .69 : .41
  sprig(c, 32, -24, sway + 8, 173, 32, 1, 9, time * .15)
  sprig(c, 802, -10, sway - 10, 127, -23, 1, 7, time * .19, true)
  if (slot === 2) {
    for (let i = 0; i < 8; i++) {
      const u = (noise(i) + time * .54) % 1
      c.globalAlpha = (1 - u) * .8
      orbit(c, 33 + noise(9 + i) * 359, 185 + noise(i) * 42, u * 41, .142, light, 1.5)
    }
  }
  for (let i = 0; i < (full ? 38 : 16); i++) {
    const f = (noise(i) + time * (.05 + .042 * noise(i + 32))) % 1
    const px = f * 864 - 32
    const py = 193 + Math.sin(f * tau + i) * 29 - noise(i + 13) * (i % 3 ? 45 : 180)
    if ((px > 435 && px < 711 && py < 173) || (px > 68 && px < 414 && py < 167)) continue
    c.globalAlpha = (.52 + .35 * Math.cos(i + time * 2)) * (full ? 1 : .58)
    if (i % 3 === 0) {
      leaf(c, px, py, -.45 + Math.sin(i + time) * .53, 13 + i * .48, slot === 3 || slot === 5, Math.sin(f * 13 + i))
    } else {
      wash(c, px, py, 13, '#ffea81c6')
      sparkle(c, px, py, 4 + (i % 7), time * .2)
    }
  }
  c.restore()
}

export function motion() {
  const air = api.layer === 'background'
  const c = surface(document.body, air ? 'am-air' : 'theme-motion-scene am-title-fx')
  const s = api.settings
  const full = s.themeMotion === 'full'
  let headings: Heading[] = []
  let visible = true
  let request = 0
  let last = -Infinity
  const enabled = () => visible && !document.hidden && s.themeMotion !== 'off' &&
    !(s.themeMotionReduce && reduced.matches) && (air || headings.length > 0)
  function animate(now: number) {
    request = 0
    if (!enabled()) return
    request = requestAnimationFrame(animate)
    if (now - last < (air || !full ? 64 : 32)) return
    last = now
    const time = now / 1000
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (air) {
      c.save()
      c.globalAlpha = .16
      const sway = Math.sin(time * .5) * 13
      for (let i = 0; i < 3; i++) {
        sprig(c, innerWidth - 46 + 14 * i, -12, sway, 213 - 52 * i, 43, 1, 11, time * .13, i === 2)
      }
      for (let i = 0; i < 21; i++) {
        const f = (noise(i) + time * (.016 + noise(7 + i) * .02)) % 1
        const side = 54 * noise(i + 9) + 24 * Math.sin(i + f * tau)
        const x = i % 2 ? innerWidth - side : side
        leaf(c, x, f * (innerHeight + 60) - 30, f * 8 + i, 17 + i * .52, i % 3 === 0, Math.cos(i + 10 * f))
      }
      c.restore()
    } else {
      for (const heading of headings) illumination(c, heading, time, full)
    }
  }
  function refresh() {
    cancelAnimationFrame(request)
    last = -Infinity
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (enabled()) request = requestAnimationFrame(animate)
  }
  window.addEventListener('resize', () => {
    fit(c)
    refresh()
  })
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  api.listen(message => {
    if (message.type === 'layout') {
      headings = message.value.headings
      document.documentElement.style.setProperty('--editor-area-width', message.value.editorWidth)
      if (!air) refresh()
    }
    if (message.type === 'active') {
      visible = message.value === true
      refresh()
    }
  })
  refresh()
}
