import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { sizeCanvas, type Heading, type Input, type Plugin } from './api'
import { duration, paint, type Box, type Cast, type Effect } from './effects'
import { clamp } from './art'

const holdDelay = 420
const traceWindow = 3400
const middleEvents = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick']
const chapters: Effect[] = ['dwell', 'context', 'middle', 'release', 'departure']

export function interact(api: Plugin) {
  const opt = api.settings
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const layers = new Map<string, CanvasRenderingContext2D>()
  let frame = 0
  let active = true
  let composing = false
  let mutedUntil = 0
  let selected = false
  let caret: Box | undefined
  let headings: Heading[] = []
  let casts: Cast[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let rest: Sample | undefined
  let holdTimer = 0
  let restTimer = 0
  let suppressClick = false
  let lastMiddle: { time: number; step: number } | undefined
  let lastFlick = -Infinity
  let lastWriting = -Infinity
  const path: Sample[] = []
  const ready = () => active && !document.hidden && !composing && !(opt.reduce && reduced.matches)
  const center = () => ({ x: innerWidth / 2, y: innerHeight * 0.43 })

  // A fast crossing can start a flick before the entrance has drawn its first frame.
  function plane(name: Effect) {
    return name === 'arrival' || name === 'departure' ? name : 'pointer'
  }

  function surface(name: Effect) {
    const key = plane(name)
    const current = layers.get(key)
    if (current) return current
    const canvas = document.createElement('canvas')
    canvas.className = 'theme-response'
    canvas.style.position = 'absolute'
    canvas.style.inset = '0'
    const next = sizeCanvas(canvas, innerWidth, innerHeight)
    layers.set(key, next)
    pane.append(canvas)
    return next
  }

  function draw(now: number) {
    frame = 0
    casts = casts.filter((c) => c.name === 'charge' || now - c.start < duration[c.name])
    for (const [key, pen] of layers) {
      const items = casts.filter((c) => plane(c.name) === key)
      if (!items.length) {
        pen.canvas.remove()
        layers.delete(key)
        continue
      }
      const top = items.findLast((c) => c.name !== 'hover') ?? items[0]
      if (pen.canvas.dataset.response !== top.name) pen.canvas.dataset.response = top.name
      pen.clearRect(0, 0, innerWidth, innerHeight)
      for (const cast of items) {
        if (now < cast.start) continue
        paint(pen, cast, now - cast.start, innerWidth, innerHeight, opt.level === 'full')
      }
    }
    if (casts.length) frame = requestAnimationFrame(draw)
  }

  function remove(...names: Effect[]) {
    casts = casts.filter((c) => !names.includes(c.name))
  }

  function cast(name: Effect, point: { x: number; y: number }, extra: Partial<Cast> = {}) {
    if (!ready()) return
    const now = performance.now()
    if (name !== 'click') remove(name)
    const effect = { name, x: point.x, y: point.y, start: now, ...extra }
    casts.push(effect)
    if (casts.length > 7)
      casts.splice(
        casts.findIndex((c) => plane(c.name) === 'pointer'),
        1
      )
    const pen = surface(name)
    if (name !== 'hover' || !pen.canvas.dataset.response) pen.canvas.dataset.response = name
    if (!frame) frame = requestAnimationFrame(draw)
    if (name === 'clockwise' || name === 'counterclockwise') api.send('cue', 'circle')
    else if (name === 'middle' || name === 'wheel' || name === 'task') api.send('cue', name)
    else if (['click', 'context', 'release', 'combo', 'double'].includes(name))
      api.send('cue', 'tap')
  }

  function cancelPress() {
    clearTimeout(holdTimer)
    press = undefined
    remove('charge')
  }

  function cancelRest() {
    clearTimeout(restTimer)
    rest = undefined
    remove('dwell')
  }

  function stopTracking() {
    cancelPress()
    cancelRest()
    path.length = 0
    combo = undefined
    remove('hover', 'stroke')
  }

  function reset() {
    stopTracking()
    casts = []
    cancelAnimationFrame(frame)
    frame = 0
    for (const pen of layers.values()) pen.canvas.remove()
    layers.clear()
    lastMiddle = undefined
    suppressClick = false
  }

  function move(e: Input, pt: Sample) {
    if (e.device !== 'mouse') return
    if (e.buttons) {
      if (!press || distance(press, pt) <= 6) return
      clearTimeout(holdTimer)
      remove('charge')
      suppressClick = true
      if (opt.stroke && !selected && e.buttons === 1) {
        if (!path.length) path.push(press)
        path.push(pt)
        if (path.length > 160) path.shift()
        cast('stroke', pt, { path })
      }
      return
    }
    if (press) cancelPress()
    const last = path.at(-1)
    if (last && pt.time - last.time > 350) path.length = 0
    else if (last && distance(pt, last) < 3) return
    const circling = casts.some((c) => c.name === 'clockwise' || c.name === 'counterclockwise')
    if (opt.dwell && !selected && !circling && (!rest || distance(pt, rest) > 6)) {
      cancelRest()
      rest = pt
      restTimer = window.setTimeout(() => cast('dwell', pt), 870)
    }
    while (path.length && pt.time - path[0].time > traceWindow) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(pt)
    const loop = opt.circle ? circleIn(path, true, traceWindow) : undefined
    if (loop) {
      const name = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      path.length = 0
      cancelRest()
      if (casts.some((c) => c.name === name && pt.time - c.start < 950)) return
      remove('clockwise', 'counterclockwise', 'flick', 'hover')
      cast(name, loop, { angle: loop.origin, radius: loop.radius, path: loop.trace })
      return
    }
    if (circling) return
    const start = opt.flick && pt.time - lastFlick > 520 ? flickFrom(path) : undefined
    if (start) {
      lastFlick = pt.time
      cast('flick', pt, { angle: Math.atan2(pt.y - start.y, pt.x - start.x) })
    }
    if (opt.hover)
      cast('hover', pt, { path: path.filter((item) => pt.time - item.time < 285).slice(-48) })
  }

  function down(pt: Sample) {
    cancelPress()
    cancelRest()
    remove('hover', 'stroke')
    path.length = 0
    suppressClick = false
    press = pt
    if (!opt.charge) return
    holdTimer = window.setTimeout(() => {
      if (selected || !press || !ready()) return
      suppressClick = true
      cast('charge', pt, { start: pt.time + holdDelay })
    }, holdDelay)
  }

  function up(pt: Sample) {
    const start = press
    cancelPress()
    path.length = 0
    if (!start || selected || distance(start, pt) > 6) return
    const held = pt.time - start.time
    if (opt.charge && held >= holdDelay) {
      suppressClick = true
      combo = undefined
      cast('release', start, { power: clamp((held - holdDelay) / 1070) })
    } else if (opt.combo && !suppressClick) {
      combo = nextCombo(combo, pt)
      if (combo.count === 3 || combo.count === 5) {
        suppressClick = true
        remove('click', 'double')
        cast('combo', pt)
      }
    }
  }

  function input(e: Input) {
    const { name, button } = e
    const time = performance.now()
    if (name === 'compositionstart' || name === 'beforeinput') {
      if (name === 'compositionstart') composing = true
      stopTracking()
      if (opt.pause) mutedUntil = time + 1500
      return
    }
    if (name === 'compositionend') composing = false
    if (!ready() || !e.active) return
    if (name === 'input' || name === 'compositionend') {
      if (opt.writing && caret && time - lastWriting > 120) {
        lastWriting = time
        cast('writing', { x: caret[0], y: caret[1] })
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified) {
      stopTracking()
      return
    }
    if (time < mutedUntil) return
    const pt = { x: e.x, y: e.y, time }
    if (e.device === 'mouse' && (button === 1 || e.buttons === 4) && opt.middle) {
      const step = middleEvents.indexOf(name)
      if (step < 0) return
      const duplicate =
        lastMiddle && step > lastMiddle.step && (step >= 2 || time - lastMiddle.time < 350)
      lastMiddle = { time, step }
      if (!duplicate) {
        stopTracking()
        cast('middle', pt)
      }
      return
    }
    switch (name) {
      case 'pointermove':
        move(e, pt)
        break
      case 'pointerdown':
        if (button === 0 && e.device === 'mouse') down(pt)
        else stopTracking()
        break
      case 'pointerup':
        if (button === 0) up(pt)
        break
      case 'click': {
        const cover =
          e.kind === 'H1' &&
          opt.scene &&
          headings.find(
            ({ art: [x, y, w, h] }) => pt.x >= x && pt.x <= x + w && pt.y >= y && pt.y <= y + h
          )
        if (e.kind === 'INPUT' && opt.writing) cast('task', pt)
        else if (cover && !suppressClick) cast(chapters[cover.slot - 1], pt)
        else if (opt.click && !suppressClick) cast('click', pt)
        suppressClick = false
        break
      }
      case 'contextmenu':
        if (opt.click) cast('context', pt)
        break
      case 'dblclick':
        if (opt.click) {
          remove('click')
          cast('double', pt)
        }
        break
      case 'wheel':
        stopTracking()
        if (!opt.wheel || !(e.dy || e.dx)) break
        if (!casts.some((c) => c.name === 'wheel' && time - c.start < 430)) {
          cast('wheel', pt, { angle: e.dy || e.dx })
        }
        break
      case 'pointerenter':
      case 'pointerleave': {
        if (name === 'pointerleave') {
          stopTracking()
          remove('flick')
        } else {
          lastFlick = -Infinity
          path.length = 0
        }
        const edge = name === 'pointerenter' ? 'arrival' : 'departure'
        if (
          opt[edge] &&
          !e.buttons &&
          e.device === 'mouse' &&
          !casts.some((c) => c.name === 'middle' || c.name === edge)
        ) {
          cast(edge, center())
        }
        break
      }
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'layout':
        headings = value.headings
        break
      case 'event':
        input(value)
        break
      case 'active':
        active = value === true
        if (!active) reset()
        break
      case 'blur':
        reset()
        break
      case 'scroll':
        stopTracking()
        break
      case 'selection': {
        const changed = !value.collapsed && !selected
        selected = !value.collapsed
        caret = value.rows.at(-1)
        if (selected) {
          stopTracking()
          if (changed && opt.selection && value.rows.length)
            cast('selection', center(), { rows: value.rows })
        }
        break
      }
      case 'document':
        reset()
        caret = undefined
        selected = false
        mutedUntil = 0
        if (value.previous && opt.departure) cast('departure', center())
        if (opt.arrival)
          cast('arrival', center(), {
            start: performance.now() + (value.previous && opt.departure ? 850 : 0)
          })
        break
      case 'focus':
        if (opt.scene) cast('dwell', center())
        break
      case 'celebrate':
        if (opt.writing) cast(value, { x: innerWidth * 0.82, y: innerHeight * 0.19 })
        break
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
}
