import {
  circleIn,
  distance,
  flickFrom,
  loopWindowMs,
  nextCombo,
  type Sample
} from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input } from './api'
import { chapters, duration } from './arts'
import { clamp } from './jewels'
import { stage } from './stage'
import { threads } from './threads'

const holdMs = 410

export function interaction() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const trail = threads(host)
  const fx = stage(host)
  const s = api.settings
  const trace: Sample[] = []
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let caret: { x: number; y: number } | undefined
  let charging = false
  let selecting = false
  let composing = false
  let hold = 0,
    rest = 0,
    flick = 0
  let quietUntil = 0,
    skipClick = 0
  let lastFlick = -Infinity,
    lastMiddle = -Infinity,
    lastWheel = -Infinity,
    lastKey = -Infinity
  const enabled = () =>
    s.level !== 'off' && active !== 'hidden' && !document.hidden && !(s.reduce && reduced.matches)
  const available = () => enabled() && !composing && performance.now() >= quietUntil

  function cancelPress() {
    clearTimeout(hold)
    fx.stop('charge')
    press = undefined
    charging = false
  }

  function cancelTrace() {
    clearTimeout(rest)
    clearTimeout(flick)
    trace.length = 0
  }

  function reset() {
    cancelTrace()
    cancelPress()
    combo = undefined
    selecting = false
    trail.clear()
  }

  function clear() {
    reset()
    fx.clear()
  }

  function move(p: Sample, drag: boolean) {
    if (drag && selecting) return
    const prev = trace.at(-1)
    if (prev && distance(prev, p) < 2) return
    clearTimeout(rest)
    if (!drag && s.dwell) {
      rest = window.setTimeout(() => {
        if (available() && !selecting && active === true) fx.cast('dwell', 'sight', p, 92)
      }, 2150)
    }
    if (drag ? s.stroke : s.hover) trail.follow(p, drag)
    if (!s.circle && !s.flick) return
    while (trace.length && (p.time - trace[0].time > loopWindowMs || trace.length >= 420))
      trace.shift()
    trace.push(p)
    const loop = s.circle ? circleIn(trace) : undefined
    if (loop) {
      cancelTrace()
      fx.stop('flick')
      fx.stop('middle')
      fx.cast(
        'circle',
        loop.spin > 0 ? 'domain' : 'abyss',
        loop,
        Math.max(259, loop.radius * 2.72),
        { cue: 'circle' }
      )
      return
    }
    if (drag || !s.flick || p.time - lastFlick < 600) return
    const start = flickFrom(trace)
    if (!start) return
    lastFlick = p.time
    const middle = { x: (p.x + start.x) / 2, y: (p.y + start.y) / 2 }
    flick = window.setTimeout(() => {
      if (available())
        fx.cast('flick', 'dart', middle, 132, { angle: Math.atan2(p.y - start.y, p.x - start.x) })
    }, 90)
  }

  function cross(p: Sample, enter: boolean) {
    cancelTrace()
    cancelPress()
    if (!enter) {
      trail.clear()
      fx.stop('flick')
    }
    if (fx.transitioning() || !(enter ? s.arrival : s.departure)) return
    fx.stop(enter ? 'departure' : 'arrival')
    const point = {
      x: Math.max(61, Math.min(p.x, innerWidth - 61)),
      y: Math.max(61, Math.min(p.y, innerHeight - 61))
    }
    fx.cast(enter ? 'arrival' : 'departure', enter ? 'reign' : 'dissolve', point, 131)
  }

  function tap(p: Sample, e: Input) {
    if (e.button !== 0 || p.time < skipClick || e.kind === 'INPUT') return
    if (s.scene) {
      const cover = headings.find(
        ({ art: [x, y, w, h] }) => p.x >= x + w * 0.42 && p.x <= x + w && p.y >= y && p.y <= y + h
      )
      if (cover) {
        const [x, y, w, h] = cover.art
        const slot = cover.slot - 1
        const origin = {
          x: x + w * [0.55, 0.52, 0.47, 0.5, 0.48][slot],
          y: y + h * [0.49, 0.51, 0.54, 0.37, 0.52][slot]
        }
        fx.cast('scene', chapters[slot], origin, Math.min(w * 0.144, h * 0.46), { cue: 'scene' })
        return
      }
    }
    combo = nextCombo(combo, p)
    if (s.combo && (combo.count === 3 || combo.count === 5)) {
      fx.cast('combo', combo.count === 3 ? 'spears' : 'rakshasa', p, combo.count * 49, {
        cue: 'story'
      })
    } else if (s.click) fx.cast('click', 'moon', p, 77, { cue: 'tap' })
  }

  function input(e: Input) {
    const { name, x, y } = e
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'autumnmark:document-selected') {
      if (e.active && enabled() && s.selection) {
        cancelTrace()
        cancelPress()
        fx.cast('all', 'oath', { x: innerWidth * 0.5, y: innerHeight * 0.46 }, 263, {
          cue: 'story'
        })
      }
      return
    }
    if (['pointerdown', 'wheel', 'beforeinput'].includes(name)) fx.stop('all')
    if (name === 'compositionstart') {
      composing = true
      clear()
      return
    }
    if (name === 'compositionend') composing = false
    if (['beforeinput', 'input', 'compositionend'].includes(name)) {
      if (s.pause) {
        clear()
        quietUntil = time + 1450
      } else if (
        name !== 'beforeinput' &&
        s.writing &&
        available() &&
        e.active &&
        caret &&
        time - lastKey > 110
      ) {
        lastKey = time
        fx.cast('writing', 'fleck', caret, 21)
      }
      return
    }
    if (
      !available() ||
      !e.active ||
      e.device === 'touch' ||
      e.modified ||
      e.shift ||
      name === 'pointercancel' ||
      name === 'dragstart'
    ) {
      cancelPress()
      cancelTrace()
      return
    }
    if (name === 'pointerover') return
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (e.buttons) reset()
      else cross(p, name === 'pointerenter')
      return
    }
    if (name === 'wheel') {
      cancelTrace()
      cancelPress()
      if (s.wheel && (e.dx || e.dy) && time - lastWheel >= 160) {
        lastWheel = time
        fx.cast('wheel', 'spiral', p, 116, { angle: Math.atan2(-e.dx, e.dy), cue: 'wheel' })
      }
      return
    }
    if (name === 'contextmenu') {
      cancelPress()
      cancelTrace()
      if (s.click) fx.cast('context', 'bind', p, 169, { cue: 'scene' })
      return
    }
    if (e.button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      cancelPress()
      cancelTrace()
      if (s.middle && (name === 'pointerdown' || time - lastMiddle > 650)) {
        lastMiddle = time
        fx.stop('circle')
        fx.cast('middle', 'wings', p, 261, { cue: 'middle' })
      }
      return
    }
    if (name === 'pointerdown') {
      cancelPress()
      cancelTrace()
      if (e.button !== 0 || e.kind === 'INPUT') return
      press = p
      skipClick = 0
      if (s.charge) {
        hold = window.setTimeout(() => {
          if (press !== p || !available() || selecting) return
          charging = true
          fx.stop('click')
          fx.cast('charge', 'gather', p, 167)
        }, holdMs)
      }
    } else if (name === 'pointermove') {
      if (press) {
        if (e.buttons === 1 && distance(p, press) < 7) return
        cancelPress()
        skipClick = time + 500
      }
      if (e.buttons === 0 || e.buttons === 1) move(p, e.buttons === 1)
    } else if (name === 'pointerup') {
      if (press && charging && distance(p, press) < 8) {
        combo = undefined
        skipClick = time + 550
        const power = clamp((time - press.time - holdMs) / duration.gather)
        fx.cast('release', 'wound', press, 159 + 181 * power, { cue: 'story' })
      }
      cancelPress()
      cancelTrace()
    } else if (name === 'click') tap(p, e)
    else if (name === 'dblclick' && s.click && time >= skipClick) fx.cast('double', 'twins', p, 123)
    else if (name === 'change' && e.checked && e.box && s.writing) {
      const [left, top, w, h] = e.box
      fx.cast('task', 'seal', { x: left + w / 2, y: top + h / 2 }, 57, { cue: 'task' })
    }
  }

  reduced.addEventListener('change', clear)
  addEventListener('resize', reset)
  document.addEventListener('visibilitychange', clear)
  api.listen(({ type, value }) => {
    switch (type) {
      case 'event':
        input(value)
        break
      case 'layout':
        headings = value.headings
        break
      case 'active':
        active = value
        if (value === 'hidden') clear()
        else if (!value) reset()
        break
      case 'scroll':
        reset()
        fx.stop('scene')
        break
      case 'blur':
        composing = false
        reset()
        fx.stop('all')
        break
      case 'selection': {
        selecting = !value.collapsed
        const last = value.rows.at(-1)
        caret = last ? { x: last[0] + last[2], y: last[1] + last[3] } : undefined
        if (selecting) {
          cancelPress()
          cancelTrace()
        }
        trail.select(selecting && s.selection && available() ? value.rows : [])
        break
      }
      case 'document': {
        clear()
        composing = false
        caret = undefined
        quietUntil = 0
        skipClick = 0
        if (!enabled()) return
        const center = { x: innerWidth * 0.5, y: innerHeight * 0.46 }
        const leave = value.previous && s.departure
        if (leave) fx.cast('document-leave', 'dissolve', center, 274)
        if (s.arrival) fx.cast('document-enter', 'reign', center, 269, { delay: leave ? 730 : 0 })
        break
      }
      case 'celebrate':
        if (s.writing && enabled())
          fx.cast(
            value,
            value === 'save' ? 'seal' : 'halo',
            { x: innerWidth * 0.75, y: 100 },
            value === 'save' ? 73 : 123,
            { cue: value }
          )
        break
      case 'focus':
        if (s.dwell && available()) fx.cast('focus', 'sight', { x: innerWidth * 0.5, y: 111 }, 82)
        break
    }
  })
}
