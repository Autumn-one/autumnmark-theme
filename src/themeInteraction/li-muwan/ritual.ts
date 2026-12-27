import {
  clamp,
  fire,
  glow,
  gold,
  jade,
  lotus,
  out,
  pearl,
  polar,
  ring,
  seal,
  silk,
  sparks,
  star,
  turn,
  wave,
  white,
  type Pen
} from './drawing'

export function relics(media: Record<string, string>) {
  function load(name: string) {
    const bitmap = new Image()
    bitmap.src = media['assets/themes/li-muwan-' + name + '.webp']
    return bitmap
  }
  return { furnace: load('furnace'), dragon: load('dragon') }
}
export type Relics = ReturnType<typeof relics>

function flare(p: Pen, strength: number, tint: string) {
  if (!strength) return
  p.save()
  p.globalAlpha *= strength
  p.globalCompositeOperation = 'lighter'
  p.scale(1, 0.035)
  glow(p, 0, 0, 375, tint)
  p.scale(0.2, 6)
  glow(p, 0, 0, 395, white)
  p.restore()
}

function current(p: Pen, phase: number, radius: number, tint: string, spiral: number) {
  const points = []
  for (let i = 0; i <= 36; i++) {
    const s = 1 - i / 36
    const angle = phase - Math.sign(spiral) * s * 2.8
    points.push(polar(angle, radius * (1 + s * spiral)))
  }
  silk(p, points, tint, 2.4)
  const head = points[36]
  glow(p, head.x, head.y, 22, tint)
  star(p, head.x, head.y, 12, white)
}

export function slip(p: Pen, t: number) {
  p.save()
  p.rotate(-0.12 + Math.sin(t * turn) * 0.1)
  glow(p, 0, 0, 104, jade, 0.54)
  const g = p.createLinearGradient(-29, -45, 34, -24)
  g.addColorStop(0, '#aff8d8')
  g.addColorStop(0.2, '#3ab2a4')
  g.addColorStop(0.71, '#0f706e')
  g.addColorStop(1, '#cefff0')
  p.fillStyle = g
  p.strokeStyle = white
  p.lineWidth = 1.5
  p.beginPath()
  p.roundRect(-29, -56, 58, 112, 10)
  p.fill()
  p.stroke()
  p.strokeStyle = '#fff2ae'
  p.lineWidth = 1
  p.strokeRect(-24, -49, 48, 98)
  p.beginPath()
  p.moveTo(-24, -29)
  p.lineTo(0, -45)
  p.lineTo(24, -29)
  p.moveTo(-24, 29)
  p.lineTo(0, 45)
  p.lineTo(24, 29)
  p.stroke()
  pearl(p, 0, -50, 4, jade)
  p.translate(0, 12)
  lotus(p, 25, 0.65, jade)
  for (let i = 0; i < 8; i++) {
    p.strokeStyle = i % 2 ? gold : '#43d2c3'
    p.beginPath()
    p.moveTo(0, 44)
    p.quadraticCurveTo(-6 + i * 1.9, 64, 15 * Math.sin(t * 8) + i * 2 - 7, 90 - (i % 3) * 4)
    p.stroke()
  }
  pearl(p, 0, 50, 5, gold)
  p.restore()
}

export function ward(p: Pen, t: number, strength = 1) {
  const r = 168 * out(t * 4)
  glow(p, 0, 0, r * 1.5, '#006787', 0.93)
  seal(p, r, -t * 1.9, jade)
  for (let i = 0; i < 6; i++) {
    const angle = -t * 2.4 + (i * turn) / 6
    const tip = polar(angle, r * 1.22)
    const next = polar(angle + turn / 3, r * 1.22)
    p.beginPath()
    p.moveTo(tip.x, tip.y)
    p.lineTo(next.x, next.y)
    p.strokeStyle = '#98fef5ad'
    p.lineWidth = 1.3
    p.stroke()
    star(p, tip.x, tip.y, 16, white)
    glow(p, tip.x, tip.y, 18 * strength, jade)
  }
  sparks(p, t, 225, jade, 48, -1.2)
}

export function azureDragon(p: Pen, t: number, art: Relics) {
  const summon = out((t - 0.09) * 1.9)
  const close = out((t - 0.79) * 4.8)
  const r = 147 * summon * (1 - close * 0.4)
  ward(p, t, 1.5)
  p.save()
  p.globalAlpha *= clamp(t * 8)
  p.scale(0.71, 0.71)
  slip(p, t)
  p.restore()
  if (r === 0) return

  // The reveal starts at the tail and travels counterclockwise to the dragon's brow.
  const origin = Math.PI * 0.94
  const end = origin - turn * clamp((t - 0.09) * 2.8)
  p.save()
  p.beginPath()
  p.moveTo(0, 0)
  p.arc(0, 0, r * 1.5, origin, end, true)
  p.closePath()
  p.clip()
  if (art.dragon.naturalWidth) p.drawImage(art.dragon, -r, -r, r * 2, r * 2)
  p.restore()
  for (let i = 0; i < 3; i++) {
    current(p, end - t * 6.8 + (i * turn) / 3, r * 1.17, i ? jade : gold, -0.25)
  }
  const breath = wave((t - 0.36) / 0.47)
  const jaw = { x: -0.66 * r, y: -0.31 * r }
  if (breath > 0) {
    p.save()
    p.globalCompositeOperation = 'lighter'
    p.globalAlpha *= breath
    for (let i = 0; i < 8; i++) {
      p.beginPath()
      p.moveTo(jaw.x, jaw.y)
      p.bezierCurveTo(-r * 1.24, r * 0.35, -r * 0.29, (i * 0.085 + 0.17) * r, 0, 0)
      p.lineWidth = i === 0 ? 3 : 1
      p.strokeStyle = '#53ffeda6'
      p.stroke()
    }
    glow(p, jaw.x, jaw.y, 40, jade)
    p.restore()
  }
  flare(p, wave((t - 0.52) * 5), jade)
  sparks(p, (t - 0.44) * 1.8, 270, jade, 102, -1.8)
}

// Each flame retains its own phase as the pressure changes during a long hold.
function flames(p: Pen, clock: number, heat: number) {
  p.save()
  p.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 24; i++) {
    const z = i * 2.4 + 3 * clock
    const x = Math.sin(z) * 49
    const height = (20 + heat * 101) * (0.65 + 0.36 * Math.cos(z * 1.7 + clock * 9))
    const side = 19 * Math.sin(z * 1.8 + clock * 3)
    const g = p.createLinearGradient(x, 0, x, -height)
    g.addColorStop(0, '#ffbf3799')
    g.addColorStop(0.6, '#ff521733')
    g.addColorStop(1, '#ff4f1500')
    p.fillStyle = g
    p.beginPath()
    p.moveTo(x - 15, 0)
    p.bezierCurveTo(x + side, -height * 0.34, x - side, -height * 0.45, x * 0.48 + side, -height)
    p.quadraticCurveTo(x + 10 + side, -height * 0.4, x + 13, 0)
    p.fill()
  }
  p.restore()
}

export function crucible(p: Pen, t: number, art: Relics, clock: number, holding: boolean) {
  const hot = holding ? clamp(t) : wave(t * 1.02)
  const rise = holding ? 0 : out((t - 0.35) * 3.4)
  const opening = out(t * 5)
  glow(p, 0, 15, 260, '#bd3709', 0.6)
  p.save()
  p.translate(0, 115)
  p.scale(1, 0.29)
  seal(p, 205 * opening, clock * 0.64, gold)
  p.restore()
  const y = 10 - 104 * rise
  p.save()
  p.translate(0, y)
  for (let i = 0; i < 6; i++) {
    const radius = holding ? 148 - 85 * hot : (130 - 86 * hot + rise * 105) * opening
    current(p, (i * turn) / 6 + clock * 3.5, radius, i % 2 ? fire : gold, 0.57)
  }
  p.restore()
  p.save()
  p.translate(0, 11)
  p.scale(opening, opening)
  if (art.furnace.naturalWidth) p.drawImage(art.furnace, -98, -14, 196, 131)
  flames(p, clock, hot)
  p.restore()
  const size = 5 + 12 * hot + rise * 6
  pearl(p, 0, y - 16, size, fire)
  if (rise > 0) {
    p.save()
    p.translate(0, y - 16)
    ring(p, 37 * rise, gold, 1.5)
    seal(p, 61 * rise, t * 6, gold)
    flare(p, wave((t - 0.47) * 4), gold)
    sparks(p, (t - 0.46) * 1.89, 213, gold, 99, 1.2)
    p.restore()
  }
  for (let i = 0; i < 54; i++) {
    const u = (i * 0.731 + clock * (0.44 + (i % 7) * 0.063)) % 1
    const x = Math.sin(i * 17.6 + u * 3) * (62 + 96 * u)
    star(p, x, 19 - u * 215, wave(u) * ((i % 7) + 1), i % 3 ? gold : fire)
  }
}

export function nova(p: Pen, t: number, power: number) {
  const r = 42 + 107 * power
  glow(p, 0, 0, r * 1.75, fire, 0.56)
  ring(p, r * 1.55 * out(t * 1.5), gold, 3 * (1 - t))
  p.save()
  p.rotate(t * 1.6)
  for (let i = 0; i < 12; i++) {
    p.rotate(turn / 12)
    p.beginPath()
    p.moveTo(0, 0)
    p.quadraticCurveTo(r * 0.34, r * 0.31, 0, r * out(t * 3))
    p.quadraticCurveTo(-r * 0.32, r * 0.62, 0, 0)
    p.fillStyle = i % 2 ? '#ffd85f40' : '#ff652879'
    p.fill()
    p.strokeStyle = gold
    p.lineWidth = 1.6
    p.stroke()
  }
  p.restore()
  pearl(p, 0, 0, 18 * (1 - t) + 3, gold)
  flare(p, wave(t * 2.1), gold)
  sparks(p, t, r * 1.94, gold, 58 + power * 86, 1)
}
