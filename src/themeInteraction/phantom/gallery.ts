import type { Pen } from '../arcs/ink'
import { chargeTime, duration, paint, selection, trail, type Spell } from './stage'
import { cannon } from './weapons'

const spells = Object.keys(duration) as Spell[]
const extras = { charge: chargeTime + duration.release, hover: 1600, stroke: 1480, selection: 1350 }
const names = [...spells, ...Object.keys(extras) as (keyof typeof extras)[]]

export const phantomPreviews = names.map(kind => ({
  label: 'experience.phantomEffects.' + kind,
  duration: duration[kind as Spell] ?? extras[kind as keyof typeof extras],
  paint(c: Pen, t: number) {
    if (kind === 'hover' || kind === 'stroke') {
      const now = t * extras[kind]
      const samples = Array.from({ length: 1 + Math.min(60, Math.floor(t * 78)) }, (_, i) => ({
        x: i * 12 - 360, y: 82 * Math.sin(i * 0.175), time: i * extras[kind] / 78
      }))
      c.scale(1.23, 1.23)
      trail(c, samples, now, kind === 'stroke')
      return
    }
    if (kind === 'selection') {
      c.scale(2.4, 2.4)
      for (let i = 0; i < 3; i++) {
        const width = Math.min(1, Math.max(0, t * 4 - i)) * (285 - 27 * i)
        if (width > 0) selection(c, { x: -135, y: i * 34 - 47 }, width, 23)
      }
      return
    }
    if (kind === 'charge' || kind === 'release') {
      c.translate(-212, 0)
      const elapsed = t * extras.charge
      if (kind === 'charge' && elapsed < chargeTime) cannon(c, elapsed / 1000, elapsed / chargeTime, true)
      else paint(c, 'release', kind === 'charge' ? (elapsed - chargeTime) / duration.release : t)
      return
    }
    if (kind === 'type') c.scale(2, 2)
    paint(c, kind, t)
  }
}))
