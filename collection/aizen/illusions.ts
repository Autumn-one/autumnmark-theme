import { clamp, ease, noise, tau, type Pen } from './api'
import { blade, face, glint, gold, ice, ink, light, line, moon, orb, ring, ripples, scatter, shard, slash, teal, violet, white } from './optics'

export function mirror(c: Pen, x: number, y: number, r: number, angle: number, phase: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r, r)
  const glass = c.createLinearGradient(-.6, -1, .45, .86)
  glass.addColorStop(0, '#29749b')
  glass.addColorStop(.38, '#09173f')
  glass.addColorStop(.62, '#036786')
  glass.addColorStop(.63, '#bdfdff')
  glass.addColorStop(1, '#4e7db3')
  face(c, [0, -1.22, .56, -.62, .49, .64, 0, 1.04, -.49, .64, -.56, -.62], glass, ink, .065)
  c.clip()
  light(c, 0, -.3, .76, '#6cefffaa')
  for (let i = 0; i < 11; i++) {
    glint(c, noise(i + 1) - .5, .1 - noise(i + 9), .018 + .017 * Math.sin(i + phase))
    line(c, -.5, .18 + .06 * i, .39 * Math.sin(i + phase), .18 + .06 * i, '#faffffa6', .018)
  }
  moon(c, 0, -.34, .32, -.44 + .19 * Math.sin(phase))
  c.save()
  c.scale(1, -.42)
  moon(c, 0, -1.08, .32, -.44, '#d8ffffad')
  c.restore()
  face(c, [-1, .16, .38, -1.13, .54, -.8, -.73, .53], '#deffff45')
  line(c, -.65, .82, .64, -.83, '#baffffb6', .027)
  line(c, -.52, -.64, -.47, .69, ice, .052)
  line(c, .52, -.64, .47, .65, gold, .035)
  c.restore()
}

export function fracture(c: Pen, t: number, r: number, count = 13) {
  c.save()
  c.globalAlpha *= 1 - clamp((t - .5) * 2)
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count)
    const span = r * (.47 + .53 * noise(i + 1)) * ease(t * 3 - .4 * noise(i))
    c.beginPath()
    c.moveTo(0, 0)
    for (let j = 1; j <= 5; j++) {
      const x = span * j * .2
      const y = (noise(i * 6 + j) - .5) * x * .31
      c.lineTo(x, y)
      if (j === 3) {
        c.lineTo(x * 1.17, y + x * .15)
        c.lineTo(x * 1.39, y + x * .24)
        c.moveTo(x, y)
      }
    }
    c.lineWidth = 1.36
    c.strokeStyle = ink
    c.stroke()
    c.lineWidth = .66
    c.strokeStyle = ice
    c.stroke()
  }
  c.restore()
}

function incantation(c: Pen, t: number, label: string, dark: boolean) {
  const reveal = ease((t - .09) * 5)
  if (!reveal || t > .74) return
  c.save()
  const half = label.length * 9 + 5
  c.globalAlpha *= reveal * (1 - ease((t - .58) * 6.25))
  c.translate(108 + (1 - reveal) * 17, -57)
  c.transform(1, -.12, -.065, 1, 0, 0)
  const undertone = dark ? '#391570' : '#00516b'
  face(c, [-12, -half - 3, 12, -half, 10, half - 2, 5, half, -10, half + 6], dark ? '#100720' : '#f4feff', undertone)
  line(c, -9.5, -half - 10, -9.5, half + 3, dark ? '#c591ff' : gold, .95)
  c.fillStyle = dark ? '#f7eaff' : ink
  c.font = 'bold 16px KaiTi, STKaiti, SimSun, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (let i = 0; i < label.length; i++) {
    c.fillText(label[i], .4, -half + 14 + 18 * i)
  }
  glint(c, -9.5, half, 5.5, dark ? violet : gold)
  c.restore()
}

function discharge(c: Pen, t: number, count: number, radius: number, dark: boolean) {
  c.save()
  const alpha = c.globalAlpha
  for (let i = 0; i < count; i++) {
    const angle = i * tau / count + .13 * Math.cos(i * 31)
    const reach = radius * (.66 + .34 * noise(i + 1))
    const u = clamp((t - noise(i + 3) * .29) * 1.48)
    if (u <= 0 || u >= 1) continue
    c.globalAlpha = alpha * Math.sin(Math.PI * u)
    c.save()
    c.rotate(angle)
    c.beginPath()
    c.moveTo(0, 0)
    for (let j = 1; j <= 10; j++) {
      const k = j / 10
      const bend = 16 * (noise(13 * i + j) - .5) * Math.sin(k * Math.PI)
      c.lineTo(k * reach * ease(u * 2), bend + 3 * Math.sin(i + j + u * 12))
    }
    c.lineWidth = 1.85
    c.strokeStyle = dark ? '#8f3bea' : '#1883b9'
    c.stroke()
    c.lineWidth = .77
    c.strokeStyle = dark ? '#ffdcff' : white
    c.stroke()
    c.restore()
  }
  c.restore()
}

export function hypnosis(c: Pen, t: number, origin: number) {
  const wake = ease(t * 4.8)
  const broken = clamp((t - .59) / .41)
  const spin = origin + t * 3 + ease(t * 2.4) * 1.8
  c.save()
  light(c, 0, 0, 125 * wake, '#00345eea')
  ripples(c, t, 139, 33, ice)
  c.save()
  c.globalAlpha *= 1 - ease(broken)
  for (let i = 0; i < 5; i++) {
    const a = spin + tau * i / 5
    const r = (89 + i * 2) * wake
    ring(c, 0, 0, r, r, i % 2 ? gold : teal, i === 0 ? 1.45 : .54, a, wake * 2.53)
    ring(c, 0, 0, r - 1, r - 1, white, .85, a, wake * 1.35)
  }
  for (let i = 0; i < 60; i++) {
    c.save()
    c.rotate(tau * i / 60 + spin)
    line(c, 98 * wake, 0, (i % 3 ? 100 : 105) * wake, 0, i % 3 ? teal : gold, i % 3 ? .55 : 1.26)
    c.restore()
  }
  c.restore()
  for (let i = 0; i < 5; i++) {
    const a = spin + tau * i / 5
    const open = ease((t - i * .027) * 5)
    const d = 68 * open + 47 * ease(broken)
    const x = d * Math.cos(a)
    const y = d * Math.sin(a)
    const scale = open * (1 - ease(broken))
    mirror(c, x, y, 32 * scale, a + Math.PI / 2 + 2.4 * broken, i + 10 * t)
    glint(c, x, y, 14 * Math.sin(broken * Math.PI), white)
    if (broken) {
      c.save()
      c.translate(x * .73, y * .73)
      scatter(c, broken, 15, 76)
      c.restore()
    }
  }
  for (let i = 0; i < 14; i++) {
    const a = i * tau / 14 - spin
    shard(c, Math.cos(a) * 111 * wake, Math.sin(a) * 111 * wake, 4 + 3 * noise(i), a * 2)
  }
  light(c, 0, 0, 50 * wake, ice)
  moon(c, 0, 0, 40 * wake, -.5 - t)
  c.save()
  c.rotate(-.28 + .28 * wake + 1.83 * ease(broken))
  blade(c, .86 * wake * (1 - broken))
  c.restore()
  glint(c, 0, 0, 8 + 32 * Math.sin(Math.PI * ease(broken)))
  if (t > .46) fracture(c, (t - .46) * 2.6, 128, 19)
  discharge(c, (t - .48) * 2.17, 13, 125, false)
  incantation(c, t, '鏡花水月', false)
  slash(c, (t - .56) * 2.5, -.43, teal, 141)
  c.restore()
}

function lance(c: Pen, a: number, offset: number, t: number) {
  if (t <= 0 || t >= 1) return
  c.save()
  c.rotate(a)
  c.translate(0, offset)
  const end = 123 - 110 * ease(t * 3.5) - 23 * ease((t - .4) * 2)
  const root = end + 77 + noise(offset) * 24
  face(c, [end, 0, root - 13, -3, root, 0, root - 13, 3], '#070415', '#9566ff', .66)
  line(c, end, 0, root - 7, -1, '#b698ff', .72)
  line(c, root - 16, -8, root - 16, 8, '#130525', 2.5)
  glint(c, end, 0, 3.6, violet)
  c.restore()
}

// Each corner keeps its depth as the lid rises so the visible faces turn together.
export function coffin(c: Pen, t: number, origin: number) {
  const rise = ease((t - .09) / .35)
  const crush = ease((t - .67) / .25)
  const spin = origin - t * 3.45
  const w = 65 * (1 - .98 * crush)
  const bottom = 62 - 59 * crush
  const top = bottom - (126 * rise) * (1 - crush)
  const sweep = ease(5 * t)
  light(c, 0, 0, 139 * sweep, '#30154ed4')
  for (let i = 0; i < 4; i++) {
    const r = (128 - i * 7) * sweep
    ring(c, 0, bottom, r, r * .21, i === 1 ? '#ae6aff' : '#190531', i === 0 ? 1.7 : .8, spin - i, 5.65)
  }
  for (let i = 0; i < 50; i++) {
    const a = i * tau / 50 + spin
    const k = (t * 1.56 + noise(i)) % 1
    const d = sweep * (119 - 54 * k)
    const x = Math.cos(a) * d
    const y = bottom + Math.sin(a) * d * .27 - (39 + 115 * noise(i + 4)) * k * k
    shard(c, x, y, (2 + 8 * noise(i + 1)) * (1 - k), a - 8 * k, true)
  }
  c.save()
  c.globalAlpha *= 1 - crush
  const corner = (i: number, y: number) => {
    const a = i * Math.PI / 2 + .39 - .39 * t
    return [Math.cos(a) * w, y + Math.sin(a) * w * .29]
  }
  const shadow = c.createLinearGradient(0, top - 14, 0, bottom + 14)
  shadow.addColorStop(0, '#352069')
  shadow.addColorStop(.17, '#10091f')
  shadow.addColorStop(.76, '#070516')
  shadow.addColorStop(1, '#4a1b88')
  for (let i = 0; i < 2; i++) {
    face(c, [...corner(i, top), ...corner(i + 1, top), ...corner(i + 1, bottom), ...corner(i, bottom)],
      i === 0 ? shadow : '#100822', '#ae6dff', 1.18)
    c.save()
    c.clip()
    for (let j = 0; j < 20; j++) {
      const x = (noise(j + 8) - .5) * 132
      const h = (1 - noise(j + 40)) * 126 * rise
      line(c, x, bottom + 12, x, bottom - h, '#b372ff38', .5 + j % 3)
    }
    c.restore()
  }
  face(c, [...corner(0, top), ...corner(1, top), ...corner(2, top), ...corner(3, top)], '#26124a', '#d199ff', 1.2)
  light(c, 0, top, 36, '#b95aff97')
  for (let i = 0; i < 18; i++) {
    const right = i % 2 === 0
    lance(c, (right ? .21 : Math.PI - .21) + .05 * noise(i), (i % 9 - 4) * 13, (t - .27 - noise(i + 1) * .18) * 1.7)
  }
  for (let i = -4; i <= 4; i++) lance(c, -Math.PI / 2, i * 10, (t - .41 - .04 * noise(i)) * 2.1)
  c.restore()
  discharge(c, (t - .19) * 1.9, 12, 126, true)
  incantation(c, t, '黒棺', true)
  if (t > .64) {
    const u = (t - .64) / .36
    slash(c, u, Math.PI / 2, violet, 121)
    light(c, 0, 0, 91 * Math.sin(Math.PI * u), '#caa2ff')
    scatter(c, u, 64, 135, true)
    ripples(c, u, 132, 0, violet)
  }
}

export function resonance(c: Pen, time: number, progress: number) {
  const charge = clamp(progress)
  const r = 14 + charge * 16 + 1.5 * Math.sin(10 * time)
  for (let i = 0; i < 36; i++) {
    const phase = (noise(i) + time * (.64 + .45 * charge)) % 1
    const a = tau * i / 36 - phase * 2.5
    const d = 102 - 85 * phase
    shard(c, d * Math.cos(a), d * Math.sin(a), (3 + 3 * noise(i + 1)) * Math.sin(Math.PI * phase), a, i % 3 !== 0)
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.rotate(i * Math.PI / 3 + time * .93)
    ring(c, 0, 0, 64 + 12 * charge, 22, i === 2 ? teal : violet, 1)
    ring(c, 0, 0, 65 + 12 * charge, 23, white, 1.1, time * 4, 2.6)
    c.restore()
  }
  ring(c, 0, 0, 48, 48, '#49298d4d', 3)
  ring(c, 0, 0, 48, 48, charge === 1 ? '#dda03e' : violet, 3, -Math.PI / 2, tau * charge)
  orb(c, r, time)
  glint(c, 48 * Math.sin(tau * charge), -48 * Math.cos(tau * charge), 7, gold)
}

export function wings(c: Pen, t: number, strength: number) {
  const spread = ease(t * 3.2) * (1 - .27 * ease((t - .67) * 3))
  const arc = .8 + .2 * strength
  light(c, 0, 0, 116 * spread, '#7139f4a8')
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign * spread, spread)
    for (let j = 0; j < 3; j++) {
      c.save()
      c.rotate((j - 1) * .68 + .5 * (1 - spread))
      const length = (j === 0 ? 122 : j === 1 ? 105 : 92) * arc
      for (let i = 0; i < 6; i++) {
        const d = length - i * 5
        c.rotate(.064)
        face(c, [4, 0, .48 * d, -18, d, -33, .8 * d, -12, .6 * d, -10, .41 * d, 1],
          i % 2 ? '#eef6ff' : '#c6c5ff', '#472579', .66)
        face(c, [5, 0, .64 * d, -14, d, -33, .72 * d, -14], i % 2 ? '#754cc0' : white)
      }
      c.restore()
    }
    c.restore()
  }
  discharge(c, t * 1.3, 9 + Math.round(7 * strength), 124, true)
  orb(c, (16 + 10 * strength) * (1 - t ** 3), 5 * t)
  ring(c, 0, 0, 121 * ease(t), 121 * ease(t), '#9460e7', 1.45 * (1 - t))
  scatter(c, t, 36 + Math.round(30 * strength), 135)
  if (t > .26) slash(c, (t - .26) * 1.43, -.06, violet, 134)
}
