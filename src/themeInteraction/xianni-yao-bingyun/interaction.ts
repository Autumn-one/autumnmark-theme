import { responseCanvas, type Point } from '../canvas'
import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { type API, loadCrest, type Input } from './api'
import { clamp, frost, line, plume, rose, star } from './ice'
import { chapterSpells, duration, paint, type Cast, type Spell } from './spells'

const hold = 420
const middleEvents = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick']
const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

type TimedCast = Cast & { start: number }
type Lane = 'arrival' | 'departure' | 'gesture' | 'wheel' | 'selection' | 'writing'

export function interact(api: API) {
  const settings = api.settings
  const full = settings.level === 'full'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const crest = loadCrest(api)
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const path: Sample[] = []
  const trail: Sample[] = []
  const effects = new Map<Lane, TimedCast>()
  let pen: ReturnType<typeof responseCanvas>
  let edgePen: ReturnType<typeof responseCanvas>
  let frame = 0
  let awake = true
  let composing = false
  let quietUntil = 0
  let pressed: Sample | undefined
  let held = 0
  let rest = 0
  let resting: Point | undefined
  let dragging = false
  let suppress = false
  let selected = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastCircle = -Infinity
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastStep = -1
  let lastWheel = -Infinity
  let lastSelection = 0
  let headings: { slot: number; art: number[] }[] = []

  function ready() {
    return awake && !document.hidden && !composing && !(settings.reduce && reduced.matches) &&
      performance.now() >= quietUntil
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function clearCanvas() {
    pen?.canvas.remove()
    edgePen?.canvas.remove()
    pen = undefined
    edgePen = undefined
  }

  function draw(time: number) {
    frame = 0
    const now = Math.max(time, performance.now())
    while (trail.length && now - trail[0].time > 465) trail.shift()
    for (const [lane, cast] of effects) {
      if (cast.kind !== 'charge' && now - cast.start >= duration[cast.kind]) effects.delete(lane)
    }
    if (!trail.length && !effects.size) {
      clearCanvas()
      return
    }
    edgePen?.clearRect(0, 0, innerWidth, innerHeight)
    pen?.clearRect(0, 0, innerWidth, innerHeight)
    let current = dragging ? 'stroke' : 'hover'
    let spin = ''
    let onEdge = false
    let foreground = false
    for (const cast of effects.values()) {
      const t = (now - cast.start) / duration[cast.kind]
      if (t < 0) continue
      if (cast.kind === 'arrival' || cast.kind === 'departure') {
        onEdge = true
        edgePen ??= responseCanvas(innerWidth, innerHeight, cast.kind, 2000000, pane)
        if (!edgePen) continue
        if (edgePen.canvas.dataset.response !== cast.kind) edgePen.canvas.dataset.response = cast.kind
        paint(edgePen, cast, t, full, crest, innerWidth, innerHeight)
        continue
      }
      foreground = true
      pen ??= responseCanvas(innerWidth, innerHeight, cast.kind, 3200000, pane)
      if (!pen) continue
      if (cast.kind === 'charge') cast.power = clamp(t)
      if (cast.kind === 'icebreak' || cast.kind === 'seal') {
        current = 'circle'
        spin = cast.kind === 'icebreak' ? 'clockwise' : 'counterclockwise'
      } else {
        current = cast.kind
        spin = ''
      }
      paint(pen, cast, t, full, crest, innerWidth, innerHeight)
    }
    if (!onEdge) {
      edgePen?.canvas.remove()
      edgePen = undefined
    }
    schedule()
    if (!foreground && !trail.length) {
      pen?.canvas.remove()
      pen = undefined
      return
    }
    pen ??= responseCanvas(innerWidth, innerHeight, current, 3200000, pane)
    if (!pen) return
    const p = pen
    p.lineJoin = 'round'
    p.lineCap = 'round'
    if (p.canvas.dataset.response !== current) p.canvas.dataset.response = current
    if (p.canvas.dataset.spin !== spin) p.canvas.dataset.spin = spin
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1]
      const b = trail[i]
      const f = 1 - (now - a.time) / 465
      const tone = dragging ? rose : frost
      p.globalAlpha = f * (full ? 0.8 : 0.54)
      line(p, tone + '42', 6 * f, a.x, a.y, b.x, b.y)
      line(p, tone, 1.6 * f, a.x, a.y, b.x, b.y)
      const drift = (1 - f) * 18
      if (Math.floor(a.time / 50) !== Math.floor(b.time / 50)) {
        star(p, a.x, a.y - drift, 5 * f, tone)
        if (dragging) plume(p, b.x, b.y + drift, f * 23, Math.atan2(b.y - a.y, b.x - a.x), f * 4)
      }
    }
    p.globalAlpha = 1
  }

  function cast(kind: Spell, point: Point, options: Partial<Cast> = {}, lane: Lane = 'gesture', delay = 0) {
    if (!ready()) return
    const start = performance.now() + delay
    effects.delete(lane)
    effects.set(lane, { x: point.x, y: point.y, ...options, kind, start })
    schedule()
  }

  function cancelHold() {
    clearTimeout(held)
    pressed = undefined
    dragging = false
    if (effects.get('gesture')?.kind === 'charge') effects.delete('gesture')
  }

  function cancelRest() {
    clearTimeout(rest)
    resting = undefined
    if (effects.get('gesture')?.kind === 'dwell') effects.delete('gesture')
  }

  function interrupt() {
    cancelHold()
    cancelRest()
    path.length = 0
    trail.length = 0
    combo = undefined
    suppress = true
  }

  function reset() {
    interrupt()
    selected = false
    effects.clear()
    cancelAnimationFrame(frame)
    frame = 0
    clearCanvas()
  }

  function boundary(kind: 'arrival' | 'departure', delay = 0) {
    if (!settings[kind]) return
    cast(kind, center(), {}, kind, delay)
  }

  function follow(point: Sample) {
    if (pressed && distance(point, pressed) > 5) {
      clearTimeout(held)
      dragging = true
      suppress = true
      combo = undefined
      if (effects.get('gesture')?.kind === 'charge') effects.delete('gesture')
    }
    if (point.time - (path.at(-1)?.time ?? 0) > 300) path.length = 0
    if (path.length && distance(point, path[path.length - 1]) < 3) return
    if (settings.dwell && !pressed && (!resting || distance(point, resting) > 6)) {
      cancelRest()
      resting = point
      rest = window.setTimeout(() => {
        if (!selected && !effects.has('gesture')) cast('dwell', point)
      }, 2000)
    }
    if ((!pressed && settings.hover) || (dragging && settings.stroke && !selected)) {
      trail.push(point)
      if (trail.length > 96) trail.shift()
      schedule()
    }
    if (!settings.circle && !settings.flick) return
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(point)
    const loop = settings.circle ? circleIn(path, false, 3000) : undefined
    if (loop) {
      const kind = loop.spin > 0 ? 'icebreak' : 'seal'
      const repeated = effects.get('gesture')?.kind === kind && point.time - lastCircle < 1000
      interrupt()
      if (!repeated) {
        lastCircle = point.time
        cast(kind, loop, { angle: loop.origin, radius: loop.radius })
        api.send('cue', 'circle')
      }
      return
    }
    const current = effects.get('gesture')?.kind
    if (!settings.flick || pressed || point.time - lastFlick < 400 ||
        (current && current !== 'flick' && current !== 'click')) return
    const from = flickFrom(path)
    if (from) {
      cast('flick', point, { from })
      lastFlick = point.time
    }
  }

  function release(point: Sample) {
    const start = pressed
    if (!start) return
    const elapsed = point.time - start.time
    const moved = dragging || distance(start, point) > 5
    cancelHold()
    path.length = 0
    suppress = moved
    if (moved) return
    if (settings.charge && !selected && elapsed >= hold) {
      suppress = true
      combo = undefined
      cast('release', start, { power: clamp((elapsed - hold) / duration.charge) })
      api.send('cue', 'circle')
    } else if (settings.combo) {
      combo = nextCombo(combo, point)
      if (combo.count === 3 || combo.count === 5) {
        suppress = true
        cast('combo', point, { power: combo.count / 5 })
      }
    }
  }

  function click(event: Input) {
    if (event.button || suppress || event.detail > 1) return
    const cover = headings.find(({ art: [x, y, w, h] }) =>
      event.x >= x && event.x <= x + w && event.y >= y && event.y <= y + h)
    if (settings.scene && cover) {
      const [x, y, w, h] = cover.art
      const point = { x: x + w * 0.53, y: y + h / 2 }
      cast(chapterSpells[cover.slot - 1] ?? 'middle', point, { radius: h * 0.36, from: { x: x + 0.12 * w, y: y + 0.81 * h } })
      api.send('cue', 'scene')
      api.send('cue', 'story')
    } else if (settings.click && !selected && event.kind !== 'INPUT') {
      cast('click', event)
      api.send('cue', 'tap')
    }
  }

  function input(event: Input) {
    const { name, active, button, buttons } = event
    if (name === 'compositionstart' || name === 'compositionend') composing = name === 'compositionstart'
    if (name.includes('input') || name.startsWith('composition')) {
      if (settings.pause || composing) reset()
      if (settings.pause) quietUntil = performance.now() + 1500
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || name === 'pointerleave') {
      interrupt()
      if (effects.get('gesture')?.kind === 'flick') effects.delete('gesture')
      if (name !== 'pointerleave') return
    }
    if (!ready() || event.modified || event.shift || event.device === 'touch') {
      interrupt()
      return
    }
    const point = { x: event.x, y: event.y, time: performance.now() }
    const step = middleEvents.indexOf(name)
    if (step >= 0 && (button === 1 || (step <= 1 && buttons === 4))) {
      // Autoscroll can stop the sequence at pointerdown, and some mice deliver only auxclick.
      const continuation = lastStep >= 0 && step > lastStep && (point.time - lastMiddle < 480 || step === 2)
      lastMiddle = point.time
      lastStep = step
      if (settings.middle && !continuation) {
        interrupt()
        const pad = Math.min(innerWidth * 0.37, innerHeight * 0.43, 330)
        cast('middle', {
          x: Math.max(pad, Math.min(innerWidth - pad, point.x)),
          y: Math.max(pad / 2, Math.min(innerHeight - pad / 2, point.y))
        })
        api.send('cue', 'middle')
      }
      return
    }
    switch (name) {
      case 'pointerenter':
      case 'pointerleave':
        if (active && !buttons) boundary(name === 'pointerenter' ? 'arrival' : 'departure')
        break
      case 'pointerdown':
        cancelRest()
        cancelHold()
        suppress = false
        path.length = 0
        trail.length = 0
        if (button || event.kind === 'INPUT') return
        pressed = point
        path.push(point)
        if (settings.charge) {
          held = window.setTimeout(() => {
            if (pressed && !selected && ready()) {
              suppress = true
              cast('charge', point)
            }
          }, hold)
        }
        break
      case 'pointermove':
        if (!active || buttons > 1) return
        if (pressed && !buttons) cancelHold()
        follow(point)
        break
      case 'pointerup':
        if (!button) release(point)
        break
      case 'click':
        click(event)
        break
      case 'contextmenu':
      case 'dblclick':
        if (settings.click && (name === 'contextmenu' || !suppress)) {
          cast(name === 'contextmenu' ? 'context' : 'double', point)
          api.send('cue', 'tap')
        }
        break
      case 'change':
        if (settings.writing && event.kind === 'INPUT' && event.checked && event.box) {
          const [left, top, width, height] = event.box
          cast('reward', { x: left + width / 2, y: top + height / 2 }, {}, 'writing')
          api.send('cue', 'task')
        }
        break
      case 'wheel':
        interrupt()
        if (settings.wheel && active && !buttons && (event.dy || event.dx)) {
          const power = -Math.sign(event.dy || event.dx)
          if (point.time - lastWheel < 220 && effects.get('wheel')?.power === power) return
          lastWheel = point.time
          cast('wheel', center(), { power }, 'wheel')
          api.send('cue', 'wheel')
        }
    }
  }

  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
  window.addEventListener('resize', clearCanvas)
  api.listen(({ type, value }) => {
    switch (type) {
      case 'active':
        awake = value === true
        if (!awake) reset()
        break
      case 'blur':
        interrupt()
        break
      case 'document':
        reset()
        composing = false
        quietUntil = 0
        if (value.previous) boundary('departure')
        boundary('arrival', value.previous && settings.departure ? 790 : 0)
        break
      case 'focus':
        if (settings.scene) cast('seal', center())
        break
      case 'event':
        input(value)
        break
      case 'layout':
        headings = value.headings
        break
      case 'scroll':
        cancelRest()
        effects.delete('selection')
        break
      case 'selection':
        selected = !value.collapsed
        if (selected) clearTimeout(held)
        if (!selected) effects.delete('selection')
        if (!settings.selection || !selected || !value.rows.length) break
        clearTimeout(lastSelection)
        lastSelection = window.setTimeout(() => {
          if (selected && effects.get('gesture')?.kind !== 'double') {
            cast('selection', { x: 0, y: 0 }, { rows: value.rows.slice(0, 32) }, 'selection')
          }
        }, 100)
        break
      case 'celebrate':
        if (settings.writing && ready()) {
          if (value === 'save') cast('save', { x: 0, y: 3 }, {}, 'writing')
          else cast('reward', center(), {}, 'writing')
          api.send('cue', value)
        }
    }
  })
}
