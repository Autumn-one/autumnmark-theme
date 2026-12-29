import { api, noise, reduced, tau, type Heading, type Pen } from './api'
import { arc, crane, gold, halo, ivory, jade, leaf, pose, rock, sea, star } from './ink'

function cover(c: Pen, { art: [x, y, w, h], slot }: Heading, t: number) {
  if (w < 40 || h < 24 || y > innerHeight || y + h < 0) return
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, [16, 3, 16, 3])
  c.clip()
  const r = Math.min(h * .24, w * .095)
  const a = t * .52 + slot
  if (slot === 1) {
    pose(c, w * .85, h * .84, r, 0, () => {
      c.scale(1, .16)
      for (let i = 0; i < 3; i++) arc(c, .5 + i * .34, sea + 'ab', .045, a + i * 2, 3.7)
    })
  } else if (slot === 2) {
    for (let i = 0; i < 6; i++) {
      const u = (t * .088 + i / 6) % 1
      leaf(c, w * (.83 + .12 * Math.sin(u * 5 + i)), h * u, r * .15, u * 5 + i)
    }
  } else if (slot === 3) {
    pose(c, .56 * w, .24 * h, r, 0, () => {
      arc(c, .5, ivory, .018, a, 5)
      star(c, .5 * Math.cos(a), .5 * Math.sin(a), .09)
    })
  } else if (slot === 4) {
    for (let i = 0; i < 4; i++) {
      rock(c, w * (.5 + .04 * Math.cos(a + i)), h * (.15 + .21 * i + .05 * Math.sin(a + i)), r * .11, a + i)
    }
  } else if (slot === 5) {
    pose(c, .73 * w, .33 * h, r, 0, () => {
      for (let i = 0; i < 24; i++) {
        c.rotate(tau / 24)
        arc(c, 1.6, '#ffca76c0', i % 3 === 0 ? .035 : .013, -a * .2, .18)
      }
    })
  } else {
    halo(c, w * .67, h * .41, r * (.63 + .15 * Math.sin(t * 2)), gold)
  }

  for (let i = 0; i < 26; i++) {
    const u = (noise(i + 6) + t * (.026 + .031 * noise(i))) % 1
    const px = (.39 + .63 * noise(i + 19)) * w + r * .3 * Math.sin(u * 6 + i)
    const py = h * (1 - u)
    if (px > .58 * w && px < .84 * w && py < .78 * h) continue
    star(c, px, py, 2.7 + 2.5 * Math.sin(t * 1.43 + i), i % 3 ? gold : ivory)
  }
  c.restore()
}

function margins(c: Pen, t: number) {
  for (let i = 0; i < 22; i++) {
    const u = (noise(i + 38) + t * (.014 + noise(i) * .027)) % 1
    const edge = (.012 + .08 * noise(i + 9)) * innerWidth
    const x = (i % 2 ? innerWidth - edge : edge) + 10 * Math.sin(i + 8 * u)
    c.globalAlpha = .38 * Math.sin(u * Math.PI)
    if (i % 4 === 0) leaf(c, x, u * innerHeight, 5 + noise(i) * 5, t * .64 + i, jade)
    else star(c, x, u * innerHeight, 3.5 + Math.sin(i + t) * 2, gold)
  }
  const flight = t / 18 % 1
  c.globalAlpha = .3 * Math.sin(Math.PI * flight)
  crane(c, innerWidth * (.03 + flight * .06), innerHeight * (1 - flight), 17, t * .26)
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
  let seconds = 0

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < (gentle || behind ? 50 : 33) - 1) return
    seconds += Math.min(85, now - last) / 1000
    last = now
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (behind) margins(c, seconds)
    else {
      c.globalAlpha = gentle ? .5 : .85
      for (const heading of headings) cover(c, heading, seconds)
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
