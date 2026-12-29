import type { Action, Cast } from './api'
import {
  arc, beam, blue, clamp, glow, gold, ice, ink, ivory, rise, seal,
  shard, silk, sparks, star, sword, tau, type Pen
} from './drawing'
import { charge, convergence, moon, release, slash, sunder, triple, wave } from './techniques'

function blindfold(c: Pen, t: number, reveal = false) {
  const k = reveal ? rise(t) : 1 - rise(t * 1.7)
  glow(c, 0, 0, 113, ink, .83)
  moon(c, 49)
  for (const side of [-1, 1]) {
    c.save()
    c.translate(k * side * 85, k * side * 60)
    c.rotate(side * (.17 + k * .59))
    silk(c, t * 4 + side, 260, 16, 12)
    c.restore()
  }
  if (reveal) {
    beam(c, 0, 135 * k, 10 * (1 - t), true)
    star(c, 0, 0, 29)
    sparks(c, t, 116, 53)
  } else {
    arc(c, 73, gold, 2, 2 * t, 6.1 * (1 - k))
    sword(c, 0, 0, 154, -.31, true)
    sparks(c, t, 109, 27, true)
  }
}

function gate(c: Pen, t: number, enter: boolean) {
  const k = enter ? rise(t * 1.4) : 1 - t ** 1.75
  glow(c, 0, 0, 96 * k, ink, .7)
  if (enter) moon(c, 46 * k)
  else seal(c, 75 * k, -t * 4, 8)
  for (const s of [-1, 1]) {
    c.save()
    c.rotate(s * (.2 + .9 * k))
    c.translate(0, s * (18 + 25 * k))
    silk(c, s * 4 * t, 240 * k, 11, 21, s < 0 && !enter)
    c.restore()
  }
  sword(c, 0, 77 * (1 - k), k * 150, (enter ? 1 : -1) * (1 - k) * Math.PI)
  if (enter) wave(c, t, 127, 0)
  else beam(c, Math.PI / 2, 100 * k, 9 * (1 - k), true)
  sparks(c, t, 126, 39, !enter)
}

function sweep(c: Pen, t: number, direction: number, held: boolean) {
  const reach = 104 * rise(t * 2.7)
  c.rotate(direction)
  if (held) {
    silk(c, t * 3, reach * 2, 12, 15)
    beam(c, 0, reach, 6)
  } else {
    for (const side of [-1, 1]) {
      c.save()
      c.translate(-58 * (1 - t), side * (7 + 10 * t))
      beam(c, 0, reach, 4, side === 1)
      c.restore()
    }
  }
  sword(c, reach * 1.6 - 100, 0, 102, Math.PI / 2, held)
  sparks(c, t, 78, 12)
}

export function paint(c: Pen, kind: Action, t: number, cast: Cast) {
  const k = rise(t * 1.8)
  switch (kind) {
    case 'clockwise':
      convergence(c, t, cast.angle)
      break
    case 'counterclockwise':
      sunder(c, t)
      break
    case 'click':
      slash(c, t, -.57)
      star(c, 0, 0, 25 * (1 - t), gold)
      break
    case 'context':
      blindfold(c, t)
      break
    case 'middle':
      triple(c, t)
      break
    case 'charge':
      charge(c, t)
      break
    case 'release':
      release(c, t, cast.power ?? 1)
      break
    case 'arrival':
    case 'departure':
      gate(c, t, kind === 'arrival')
      break
    case 'move':
      c.translate(-80 + k * 125, 22 * Math.sin(t * tau))
      c.rotate(-.22)
      silk(c, t * 7, 162, 8, 20)
      shard(c, 81, 0, Math.PI / 2, 12)
      sparks(c, t, 65, 15)
      break
    case 'wheel':
      c.rotate(cast.angle ?? 0)
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(0, 74 * k - 66 + i * 19)
        silk(c, t * 4 + i, 153 - 26 * i, 6, 11, i === 1)
        c.restore()
      }
      break
    case 'flick':
    case 'stroke':
      sweep(c, t, cast.angle ?? -.3, kind === 'stroke')
      break
    case 'double':
      slash(c, t, .56)
      slash(c, t - .12, -.74, 94, true)
      break
    case 'combo':
      for (let i = 0; i < 3; i++) slash(c, t - i * .13, i * tau / 3, 112 - i * 12, i === 1)
      wave(c, t - .26, 87, -.21)
      break
    case 'dwell':
      glow(c, 0, 0, 58, blue, .52)
      arc(c, k * 43, gold, 1.8, t, tau * k)
      sword(c, 0, -5 * Math.sin(t * tau), 106, 0)
      silk(c, t * 3, 159, 6, 16)
      break
    case 'input':
      for (let i = 0; i < 4; i++) {
        const a = i * 1.15 - 3.2
        shard(c, 38 * k * Math.cos(a), 48 * k * Math.sin(a) - 13, a + 1.57, 12 * (1 - t))
      }
      break
    case 'task':
      wave(c, t, 97, -.52, true)
      slash(c, t, -.94, 63)
      sword(c, 12, -9, 102 * k, .78)
      break
    case 'save':
      seal(c, 73 * k, t, 8)
      glow(c, 0, 0, 61, blue)
      sword(c, 0, 37 * (1 - k), 104, Math.PI, true)
      sparks(c, t, 83, 27, true)
      break
    case 'focus':
      moon(c, k * 54)
      for (let i = 0; i < 3; i++) {
        c.translate(0, 22)
        wave(c, t - i * .08, 129 - i * 14, 0)
      }
      break
    case 'all':
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8)
        sword(c, 0, -105 + k * 47, 78, Math.PI, i % 2 === 0)
      }
      seal(c, 95, t)
      beam(c, -.4, k * 138, 11)
      break
    case 'milestone':
      for (let i = 0; i < 5; i++) sword(c, (i - 2) * 31, (1 - k) * 92 + Math.abs(i - 2) * 19, 136 - 23 * Math.abs(i - 2), (i - 2) * .38, i === 2)
      sparks(c, t, 145, 80)
      wave(c, t, 134, 0, true)
      break
    case 'vow':
      glow(c, 0, 0, 107, blue, .52)
      arc(c, k * 76, ivory, 4, t, k * tau)
      sword(c, 0, 0, k * 184)
      c.rotate(-.28)
      silk(c, t * tau, 276, 17, 25)
      starsOnSilk(c, t)
      break
    case 'listen':
      for (let i = 0; i < 4; i++) wave(c, t - .09 * i, 138 - i * 11, -.4 + i * .18, i === 2)
      sword(c, 0, 0, k * 135, Math.PI / 2 + .13)
      sparks(c, t, 104, 32, true)
      break
    case 'cut':
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(0, (i - 1) * 31)
        slash(c, t * 1.28 - .18 * i, [0, .58, -.74][i], 117, i === 2)
        c.restore()
      }
      break
    case 'moon':
      glow(c, 0, 0, 116 * k, ink, .7)
      moon(c, 57 * k)
      c.rotate(-.5)
      sword(c, Math.sin(t * tau) * 90, 59 * Math.cos(t * tau), 94, Math.PI * .5 - t * tau)
      silk(c, -t * 6, 245, 8, 37)
      sparks(c, t, 128, 43)
      break
    case 'reveal':
      blindfold(c, t, true)
      break
    case 'union':
      glow(c, 0, 0, 126, blue, .75)
      for (let i = -3; i <= 3; i++) {
        sword(c, (1 - k) * i * 34, 0, 157, Math.PI / 2 + (1 - k) * i * .4, i === 3)
      }
      seal(c, 70 * k, -.9 * t)
      sparks(c, t, 143, 50, true)
      beam(c, 0, 178 * rise((t - .45) * 3), 13 * k)
      star(c, 0, 0, 25 * k)
      break
  }
}

function starsOnSilk(c: Pen, t: number) {
  for (let i = 0; i < 12; i++) {
    const u = (t + i / 12) % 1
    star(c, (u - .5) * 276, Math.sin((t + u) * tau) * 25, 6 * clamp(Math.sin(u * Math.PI)), i % 2 ? ice : ivory)
  }
}
