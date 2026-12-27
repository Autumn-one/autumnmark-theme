import type { Point } from '../canvas'
import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { draw, duration, trail, type Cast, type Kind } from './draw'
import { clamp, type Pen } from './ink'
import type { Input, Plugin } from './main'

const holdMs = 420
const loopMs = 3200
const major = new Set<Kind>(['middle', 'circle', 'reverseCircle', 'release', 'combo'])
const edges = new Set<Kind>(['arrival', 'departure'])

export function interaction(api: Plugin, c: Pen, crossing: () => Pen) {
  const options = api.settings
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const full = options.level === 'full'
  let active = true
  let composing = false
  let mutedUntil = 0
  let frame = 0
  let casts: Cast[] = []
  let edge: Pen | undefined
  let tail: Sample[] = []
  const path: Sample[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let dragged = false
  let blockedClick = false
  let hold = 0
  let rest = 0
  let flick = 0
  let lastMiddle = -Infinity
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastLoop = -Infinity
  let lastType = -Infinity
  let selected = false
  let caret: Point | undefined
  const ready = () => active && !document.hidden && !composing && options.level !== 'off' &&
    !(options.reduce && reduced.matches)
  const busy = () => casts.some(item => major.has(item.kind))
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint)
  }

  function paint(time: number) {
    frame = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    casts = casts.filter(item => item.kind === 'charge' || time < item.start + duration[item.kind])
    tail = tail.filter(point => time < point.time + (dragged ? duration.stroke : duration.hover))
    const boundary = casts.findLast(item => edges.has(item.kind) && item.start <= time)
    if (boundary && !edge) edge = crossing()
    if (edge) {
      edge.clearRect(0, 0, innerWidth, innerHeight)
      if (boundary) edge.canvas.dataset.response = boundary.kind
      else delete edge.canvas.dataset.response
    }
    for (const item of casts) {
      const layer = edges.has(item.kind) ? edge : c
      if (layer) draw(layer, item, time, innerWidth, innerHeight, full)
    }
    trail(c, tail, time, dragged)
    const latest = casts.findLast(item => !edges.has(item.kind) && item.start <= time)
    c.canvas.dataset.response = latest?.kind ?? (tail.length ? dragged ? 'stroke' : 'hover' : '')
    if (casts.length || tail.length) schedule()
  }

  function show(kind: Kind, point: Point, detail: Partial<Cast> = {}) {
    if (!ready()) return
    if (major.has(kind) || kind === 'charge') {
      casts = casts.filter(item => edges.has(item.kind))
      tail = []
    } else {
      casts = casts.filter(item => item.kind !== kind || kind === 'click')
    }
    const { x, y } = point
    casts.push({ kind, x, y, start: performance.now(), ...detail })
    if (casts.length > 5) casts.shift()
    schedule()
  }

  function cancelPress() {
    clearTimeout(hold)
    press = undefined
    dragged = false
    casts = casts.filter(item => item.kind !== 'charge')
  }

  function cancelMotion() {
    clearTimeout(rest)
    clearTimeout(flick)
    path.length = 0
    tail = []
    cancelPress()
  }

  function reset() {
    cancelMotion()
    combo = undefined
    selected = false
    blockedClick = false
    casts = []
    cancelAnimationFrame(frame)
    frame = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    delete c.canvas.dataset.response
    if (edge) {
      edge.clearRect(0, 0, innerWidth, innerHeight)
      delete edge.canvas.dataset.response
    }
  }

  function move(event: Input, point: Sample) {
    const now = point.time
    if (press && !(event.buttons & 1)) cancelPress()
    if (press && distance(point, press) > 7 && !dragged) {
      clearTimeout(hold)
      casts = casts.filter(item => item.kind !== 'charge')
      blockedClick = dragged = true
    }
    if (press && !dragged) return
    if (!press && event.buttons) return
    clearTimeout(rest)
    clearTimeout(flick)
    if (!press && options.dwell) {
      rest = window.setTimeout(() => {
        if (!selected && !busy()) show('dwell', point)
      }, 2250)
    }
    const previous = path.at(-1)
    if (previous && now - previous.time > 340) path.length = 0
    if (previous && distance(point, previous) < 2 && path.length) return
    path.push(point)
    while (path.length > 320 || now - path[0].time > loopMs) path.shift()
    if (options.circle && now - lastLoop > 340) {
      const loop = circleIn(path, true, loopMs)
      if (loop) {
        show(loop.spin > 0 ? 'circle' : 'reverseCircle', loop, { loop })
        api.send('cue', 'circle')
        lastLoop = now
        path.length = 0
        blockedClick = true
        clearTimeout(rest)
        return
      }
    }
    if (busy()) return
    if (dragged ? options.stroke : options.hover) {
      const last = tail.at(-1)
      if (last && (now - last.time > 120 || distance(point, last) > 156)) tail = []
      tail.push(point)
      if (tail.length > 108) tail.shift()
      schedule()
    }
    if (!press && options.flick && now - lastFlick > 550) {
      const start = flickFrom(path)
      if (start) {
        const angle = Math.atan2(point.y - start.y, point.x - start.x)
        flick = window.setTimeout(() => {
          if (busy()) return
          show('flick', point, { angle })
          lastFlick = performance.now()
        }, 81)
      }
    }
  }

  function input(event: Input) {
    const now = performance.now()
    const { name, x, y, button, buttons } = event
    const point = { x, y, time: now }
    if (name === 'compositionstart') {
      composing = true
      reset()
    }
    if (name === 'compositionend') composing = false
    if (name === 'beforeinput' || name === 'input' || name === 'compositionend') {
      if (options.pause) {
        cancelMotion()
        mutedUntil = now + 1500
      }
      if (options.writing && name !== 'beforeinput' && now - lastType > 90 && caret) {
        show('type', caret)
        lastType = now
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || name === 'pointerleave') {
      cancelMotion()
      casts = casts.filter(item => item.kind !== 'flick')
    }
    if (!ready() || event.device === 'touch' || event.modified || event.shift) {
      cancelMotion()
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      const kind = name === 'pointerenter' ? 'arrival' : 'departure'
      if (options[kind] && !buttons && event.active && !busy() && now >= mutedUntil) {
        casts = casts.filter(item => !edges.has(item.kind))
        show(kind, point)
      }
      return
    }
    if (name === 'wheel') {
      cancelMotion()
      const delta = event.dy || event.dx
      if (options.wheel && delta && now - lastWheel > 160) {
        const origin = { x: clamp(x, innerWidth * 0.25, innerWidth * 0.75), y: clamp(y, innerHeight * 0.2, innerHeight * 0.8) }
        show('wheel', origin, { power: Math.sign(delta) })
        api.send('cue', 'wheel')
        lastWheel = now
      }
      return
    }
    if ((button === 1 || buttons === 4) && ['pointerdown', 'mousedown', 'auxclick', 'mouseup'].includes(name)) {
      if (options.middle && (name === 'pointerdown' || now - lastMiddle > 380)) {
        cancelMotion()
        show('middle', point)
        api.send('cue', 'middle')
        lastMiddle = now
      }
      return
    }
    if (name === 'pointerdown') {
      cancelMotion()
      blockedClick = false
      if (button !== 0) return
      press = point
      path.push(point)
      if (options.charge) {
        hold = window.setTimeout(() => {
          if (!press || dragged) return
          blockedClick = true
          show('charge', point, { start: point.time + holdMs })
        }, holdMs)
      }
    } else if (name === 'pointermove' && (now >= mutedUntil || press)) {
      move(event, point)
    } else if (name === 'pointerup' && button === 0 && press) {
      const elapsed = now - press.time
      if (!dragged && options.charge && elapsed >= holdMs && distance(point, press) < 8) {
        blockedClick = true
        show('release', point, { power: clamp((elapsed - holdMs) / duration.charge) })
        api.send('cue', 'scene')
      } else if (!dragged && options.combo && distance(point, press) < 8) {
        combo = nextCombo(combo, point)
        if (combo.count === 3 || combo.count === 5) {
          blockedClick = true
          show('combo', point)
        }
      }
      path.length = 0
      cancelPress()
    } else if (name === 'contextmenu' && options.click) {
      show('context', point)
      api.send('cue', 'tap')
    } else if (name === 'dblclick' && options.click && !blockedClick) {
      show('double', point)
    } else if (name === 'click' && !blockedClick && event.detail <= 1) {
      if (options.writing && event.kind === 'INPUT' && event.checked) {
        show('reward', point)
        api.send('cue', 'task')
      } else if (options.scene && event.kind === 'H1') {
        show('scene', point)
        api.send('cue', 'heading')
      } else if (options.click) {
        show('click', point)
        api.send('cue', 'tap')
      }
    }
  }

  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(message => {
    switch (message.type) {
      case 'event':
        input(message.value)
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'blur':
        composing = false
        reset()
        break
      case 'scroll':
        cancelMotion()
        casts = casts.filter(item => item.kind !== 'selection')
        break
      case 'document': {
        reset()
        const transition = message.value.previous && options.departure
        if (transition) show('departure', { x: innerWidth * 0.83, y: innerHeight * 0.17 })
        if (options.arrival) show('arrival', center(), { start: performance.now() + (transition ? 880 : 0) })
        break
      }
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        const row = rows.at(-1)
        caret = row ? { x: row[0] + row[2], y: row[1] + row[3] / 2 } : undefined
        casts = casts.filter(item => item.kind !== 'selection')
        if (selected && options.selection && rows.length && !busy()) {
          show('selection', center(), { rows: rows.slice(0, 40) })
        }
        break
      }
      case 'celebrate':
        if (options.writing) {
          show('reward', { x: innerWidth * 0.75, y: Math.min(106, innerHeight / 2) })
          api.send('cue', message.value)
        }
        break
      case 'focus':
        if (options.scene) show('double', center())
        break
    }
  })
}
