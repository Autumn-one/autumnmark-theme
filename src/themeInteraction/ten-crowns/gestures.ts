import type { Point } from '../canvas'
import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import { clamp } from './light'
import { stage } from './stage'
import type { Chapter, Plugin, Pointer } from './main'

const holdMs = 420
const jitter = 5

export function interactions(api: Plugin) {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const opt = api.settings
  const full = opt.level === 'full'
  const art = stage(full, pane)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const radius = () => Math.min(innerWidth, innerHeight) * (full ? 0.315 : 0.256)
  const allowed = () => active && !document.hidden && opt.level !== 'off' && !(opt.reduce && reduced.matches)
  const available = () => allowed() && !composing && (!opt.pause || performance.now() >= quietUntil)
  const cue = (name: string) => api.send('cue', name)

  let active = true
  let selected = false
  let composing = false
  let quietUntil = 0
  let chapters: Chapter[] = []
  let path: Sample[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let moved = false
  let suppressClick = false
  let hold = 0
  let rest = 0
  let opening = 0
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastLoop = -Infinity
  let lastMiddle = -Infinity
  let lastContext = -Infinity
  let lastWriting = -Infinity
  let caret: number[] | undefined

  function cancelPress() {
    clearTimeout(hold)
    press = undefined
    art.stop('charge')
  }
  function interrupt() {
    cancelPress()
    clearTimeout(rest)
    path = []
    combo = undefined
    art.stop('hover')
    art.stop('dwell')
    art.stop('stroke')
    art.stop('flick')
  }
  function reset() {
    interrupt()
    clearTimeout(opening)
    art.reset()
  }
  function crossing(enter: boolean, point: Point, slot = 1) {
    const kind = enter ? 'arrival' : 'departure'
    if (!opt[kind] || !available()) return
    const r = radius() * 0.77
    const x = clamp(point.x, r, innerWidth - r)
    const y = clamp(point.y, r, innerHeight - r)
    art.play({ kind, x, y, slot, radius: r, spin: x > innerWidth / 2 ? -1 : 1 })
  }
  function changeDocument(previous: boolean, slot: number) {
    reset()
    caret = undefined
    selected = false
    composing = false
    quietUntil = 0
    const anchor = { x: innerWidth * 0.69, y: innerHeight * 0.38 }
    if (previous) crossing(false, anchor, slot)
    opening = window.setTimeout(() => {
      crossing(true, { x: innerWidth * 0.28, y: innerHeight * 0.37 }, chapters[0]?.slot)
    }, previous && opt.departure ? 470 : 80)
  }
  function down(p: Sample) {
    interruptTrail()
    cancelPress()
    suppressClick = false
    moved = false
    press = p
    path = [p]
    if (!opt.charge) return
    hold = window.setTimeout(() => {
      if (press !== p || moved || selected || !available()) return
      art.play({ ...p, kind: 'charge', radius: Math.min(radius(), full ? 150 : 105) })
    }, holdMs)
  }
  function up(p: Sample) {
    if (!press) return
    const start = press
    const release = art.has('charge') && distance(start, p) <= jitter
    cancelPress()
    path = []
    suppressClick = release || moved || distance(start, p) > jitter
    if (release) {
      const level = clamp((p.time - start.time - holdMs) / 1050)
      art.play({ ...p, kind: 'release', radius: radius() * (0.76 + level * 0.62), spin: p.x < innerWidth / 2 ? 1 : -1 })
      combo = undefined
      cue('scene')
    }
  }
  function click(p: Sample, event: Pointer) {
    if (suppressClick || event.button !== 0) return
    if (opt.writing && event.kind === 'INPUT') {
      art.play({ ...p, kind: 'task', radius: 50 })
      cue('task')
      return
    }
    if (opt.combo) {
      combo = nextCombo(combo, p)
      if (combo.count >= 3) {
        art.play({ ...p, kind: 'combo', radius: radius() * (0.5 + 0.12 * combo.count) })
        cue('scene')
        return
      }
    }
    if (selected || event.detail > 1) return
    const target = chapters.find(({ art: [x, y, w, h] }) =>
      p.x >= x + w * 0.45 && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (opt.scene && target) {
      const { art: [x, y, w, h], slot } = target
      art.play({ kind: 'scene', x: x + 0.72 * w, y: y + 0.5 * h, radius: h * 0.44, slot })
      cue('scene')
    } else if (opt.click) {
      art.play({ ...p, kind: 'click', radius: full ? 93 : 62 })
      cue('tap')
    }
  }
  function interruptTrail() {
    clearTimeout(rest)
    art.stop('dwell')
    art.stop('flick')
    art.stop('hover')
  }
  function move(p: Sample, drag: boolean) {
    if (drag && (!press || selected)) return
    if (press && !drag) cancelPress()
    if (press && !moved) {
      if (distance(press, p) <= jitter) return
      clearTimeout(hold)
      art.stop('charge')
      moved = true
      combo = undefined
    }
    const last = path.at(-1)
    if (last && distance(last, p) < 2.5) return
    clearTimeout(rest)
    art.stop('dwell')
    if (!drag && opt.dwell && !selected) {
      rest = window.setTimeout(() => {
        if (available() && !selected && !art.has('circle') && !art.has('middle') && !art.has('release')) {
          art.play({ ...p, kind: 'dwell', radius: full ? 66 : 49 })
        }
      }, 860)
    }
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path = path.filter((_, i) => i % 2 === 0)
    path.push(p)
    const loop = opt.circle && p.time - lastLoop > 670 ? circleIn(path) : undefined
    if (loop) {
      interruptTrail()
      art.stop('stroke')
      const r = clamp(loop.radius * 1.67, radius() * 0.71, radius() * 1.08)
      art.play({ kind: 'circle', x: loop.x, y: loop.y, radius: r, spin: loop.spin, angle: loop.origin })
      cue('circle')
      path = []
      lastLoop = p.time
      return
    }
    if (art.has('circle') || art.has('release') || art.has('middle')) return
    if (drag) {
      if (opt.stroke) art.play({ kind: 'stroke', x: 0, y: 0, radius: 0, path: path.slice(-100) })
      return
    }
    const start = opt.flick && p.time - lastFlick > 520 ? flickFrom(path) : undefined
    if (start) {
      lastFlick = p.time
      art.play({ kind: 'flick', angle: Math.atan2(p.y - start.y, p.x - start.x),
        x: (p.x + start.x) / 2, y: (p.y + start.y) / 2, radius: radius() * 0.77 })
    } else if (opt.hover && !art.has('flick')) {
      const tail = path.slice(-30).filter(point => p.time - point.time <= 225)
      art.play({ kind: 'hover', x: 0, y: 0, radius: 0, path: tail })
    }
  }
  function typing(name: string) {
    if (name === 'compositionstart') composing = true
    if (name === 'compositionend') composing = false
    quietUntil = performance.now() + 1500
    if (composing || opt.pause) interrupt()
    if (name !== 'input' || composing || !opt.writing || !caret || !allowed()) return
    const now = performance.now()
    if (now - lastWriting < 360) return
    lastWriting = now
    art.play({ kind: 'writing', x: caret[0] + 4, y: caret[1] - 1, radius: 21 })
  }
  function handle(event: Pointer) {
    const { name, x, y, button, buttons, device } = event
    if (['input', 'beforeinput', 'compositionstart', 'compositionend'].includes(name)) {
      typing(name)
      return
    }
    if (name === 'pointerleave' || name === 'pointercancel' || name === 'dragstart') interrupt()
    if (event.modified || event.shift || !available() || device === 'touch') {
      if (press) cancelPress()
      return
    }
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      path = []
      if (!buttons && event.active && !art.has('middle')) crossing(name === 'pointerenter', p)
    } else if (name === 'pointermove') {
      if (buttons <= 1 && event.active) move(p, buttons === 1)
    } else if (name === 'wheel') {
      interrupt()
      if (!opt.wheel || buttons || (!event.dy && !event.dx) || time - lastWheel < 130) return
      lastWheel = time
      art.play({ ...p, kind: 'wheel', radius: radius() * 0.88, spin: Math.sign(event.dy || event.dx) })
      cue('wheel')
    } else if (button === 1 && ['pointerdown', 'mousedown', 'auxclick', 'mouseup', 'pointerup'].includes(name)) {
      if (opt.middle && time - lastMiddle > 480) {
        interrupt()
        lastMiddle = time
        art.play({ ...p, kind: 'middle', radius: radius() })
        cue('middle')
      }
    } else if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      if (opt.click && time - lastContext > 260) {
        interrupt()
        lastContext = time
        art.play({ ...p, kind: 'context', radius: radius() * 0.73, spin: x < innerWidth / 2 ? 1 : -1 })
        cue('tap')
      }
    } else if (name === 'pointerdown' && button === 0) down(p)
    else if (name === 'pointerup' && button === 0) up(p)
    else if (name === 'click') click(p, event)
    else if (name === 'dblclick' && !suppressClick && opt.click) {
      art.play({ ...p, kind: 'double', radius: radius() * 0.63 })
      cue('tap')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'layout':
        chapters = message.value.headings
        break
      case 'document':
        changeDocument(message.value.previous, message.value.slot)
        break
      case 'event':
        handle(message.value)
        break
      case 'blur':
        interrupt()
        break
      case 'scroll':
        path = []
        clearTimeout(rest)
        art.stop('selection')
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        caret = collapsed ? rows.at(-1) : undefined
        if (selected) {
          cancelPress()
          art.stop('stroke')
          clearTimeout(rest)
          if (opt.selection && rows.length && available()) {
            art.play({ kind: 'selection', x: 0, y: 0, radius: 0, rows: rows.slice(0, 48) })
          }
        } else art.stop('selection')
        break
      }
      case 'focus':
        if (opt.scene && allowed()) art.play({ kind: 'focus', x: innerWidth / 2, y: innerHeight * 0.34, radius: radius() })
        break
      case 'celebrate':
        if (opt.writing && allowed()) {
          const kind = message.value === 'heading' ? 'scene' : message.value
          art.play({ kind, x: innerWidth * 0.77, y: innerHeight * 0.23, radius: radius() * (kind === 'save' ? 0.46 : 0.76) })
          cue(message.value)
        }
        break
    }
  })
  reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
}
