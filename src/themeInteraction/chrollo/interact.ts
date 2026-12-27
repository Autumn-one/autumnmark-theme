import { responseCanvas, type Point } from '../canvas'
import { circleIn, distance, flickFrom, nextCombo, type Loop, type Sample } from '../pointerPath'
import type { Heading, Input, Plugin, Rect } from './main'
import { focalPoint } from './atmosphere'
import { clamp } from './art'
import { draw, duration, paintTrail, type Effect, type Details } from './effects'

const holdDelay = 420
const circleWindow = 3100
type Channel = 'spell' | 'dash' | 'edge' | 'wheel' | 'trail' | 'ink'
interface Press {
  start: Sample
  line: Sample[]
  charging: boolean
}

export function interact(api: Plugin) {
  const settings = api.settings
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const full = settings.level === 'full'
  const layers = new Map<Channel, { kind: Effect; stop(): void }>()
  const path: Sample[] = []
  let headings: Heading[] = []
  let active = true
  let composing = false
  let selected = false
  let caret: Rect | undefined
  let press: Press | undefined
  let holdTimer = 0
  let dwellTimer = 0
  let flickTimer = 0
  let switchTimer = 0
  let resting: Point | undefined
  let suppressClick = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastMiddle = -Infinity
  let lastCircle = -Infinity
  let lastSpin = 0
  let lastWheel = -Infinity
  let lastInput = -Infinity

  const ready = () =>
    active && !composing && settings.level !== 'off' && !(settings.reduce && reduced.matches)
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
  const size = () => Math.min(315, Math.min(innerWidth, innerHeight) * 0.38) * (full ? 1 : 0.77)

  function stop(channel: Channel) {
    layers.get(channel)?.stop()
    layers.delete(channel)
  }

  function cast(
    kind: Effect,
    point: Point,
    r: number,
    detail: Details = {},
    channel: Channel = 'spell'
  ) {
    if (!ready() || innerWidth < 1 || innerHeight < 1) return
    stop(channel)
    const trail = kind === 'hover' || kind === 'stroke'
    const extent = trail ? Infinity : Math.max(r * 1.6, (detail.width ?? 0) / 2 + 42)
    const left = Math.max(0, Math.floor(point.x - extent))
    const top = Math.max(0, Math.floor(point.y - extent))
    const w = Math.min(innerWidth, Math.ceil(point.x + extent)) - left
    const h = Math.min(innerHeight, Math.ceil(point.y + extent)) - top
    if (w <= 0 || h <= 0) return
    const context = responseCanvas(w, h, kind, 1750000, pane)
    if (!context) return
    const p = context
    p.canvas.style.left = left + 'px'
    p.canvas.style.top = top + 'px'
    p.canvas.dataset.slot = String(detail.slot ?? 1)
    const start = performance.now()
    let frame = 0
    const points = detail.path ?? []
    function render(now: number) {
      const t = Math.max(0, now - start) / duration[kind]
      const done = trail
        ? !points.length || now - points[points.length - 1].time >= duration[kind]
        : kind !== 'charge' && t >= 1
      if (done || !ready()) {
        stop(channel)
        return
      }
      p.clearRect(0, 0, w, h)
      p.save()
      if (trail) {
        paintTrail(p, points, now, kind === 'stroke')
      } else {
        p.translate(point.x - left, point.y - top)
        draw(p, kind, t, r, detail)
      }
      p.restore()
      frame = requestAnimationFrame(render)
    }
    layers.set(channel, {
      kind,
      stop() {
        cancelAnimationFrame(frame)
        p.canvas.remove()
      }
    })
    frame = requestAnimationFrame(render)
  }

  function cancelHold() {
    window.clearTimeout(holdTimer)
    if (press?.charging) stop('spell')
    press = undefined
  }

  function clearPath() {
    path.length = 0
    resting = undefined
    window.clearTimeout(dwellTimer)
    window.clearTimeout(flickTimer)
    stop('trail')
    stop('dash')
  }

  function reset() {
    clearPath()
    cancelHold()
    window.clearTimeout(switchTimer)
    for (const channel of layers.keys()) stop(channel)
    combo = undefined
    lastCircle = lastMiddle = lastWheel = -Infinity
    suppressClick = false
  }

  function boundary(enter: boolean) {
    const kind = enter ? 'arrival' : 'departure'
    if (settings[kind]) cast(kind, center(), size() * 1.14, {}, 'edge')
  }

  function down(v: Input, point: Sample) {
    clearPath()
    cancelHold()
    suppressClick = false
    if (v.button !== 0) return
    press = { start: point, charging: false, line: [point] }
    if (!settings.charge) return
    holdTimer = window.setTimeout(() => {
      if (!press || !ready() || selected) return
      suppressClick = true
      press.charging = true
      cast('charge', point, size() * 0.65)
    }, holdDelay)
  }

  function up(point: Sample, cover: boolean) {
    if (!press) return
    const { start, line, charging } = press
    const elapsed = point.time - start.time
    cancelHold()
    if (suppressClick && !charging) return
    if (line.length > 1 || distance(start, point) > 5 || selected) {
      suppressClick = true
      return
    }
    if (settings.charge && (charging || elapsed >= holdDelay)) {
      suppressClick = true
      combo = undefined
      cast('release', start, size(), { power: clamp((elapsed - holdDelay) / duration.charge) })
      api.send('cue', 'scene')
    } else if (cover && settings.scene) {
      combo = undefined
    } else if (settings.combo) {
      combo = nextCombo(combo, point)
      if (combo.count === 3 || combo.count === 5) {
        suppressClick = true
        cast('combo', point, size() * 0.7, { power: combo.count === 5 ? 1 : 0.5 })
      }
    }
  }

  function drag(point: Sample) {
    if (!press || selected) return
    const { start, line } = press
    if (distance(start, point) < 5 && line.length === 1) return
    window.clearTimeout(holdTimer)
    suppressClick = true
    if (press.charging) {
      stop('spell')
      press.charging = false
    }
    if (distance(line[line.length - 1], point) < 3) return
    record(line, point)
    const loop = settings.circle ? circleIn(line, true, circleWindow) : undefined
    if (loop) {
      cancelHold()
      circle(loop, point.time)
    } else if (settings.stroke && layers.get('trail')?.kind !== 'stroke') {
      cast('stroke', point, 0, { path: line }, 'trail')
    }
  }

  function record(samples: Sample[], point: Sample) {
    while (samples.length && point.time - samples[0].time > circleWindow) samples.shift()
    if (samples.length >= 256)
      samples.splice(0, 128, ...samples.slice(0, 128).filter((_, i) => i % 2 === 0))
    samples.push(point)
  }

  function circle(loop: Loop, time: number) {
    clearPath()
    if (loop.spin === lastSpin && time - lastCircle < 850) return
    lastSpin = loop.spin
    lastCircle = time
    const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
    const r = Math.min(size() * 1.12, Math.max(size() * 0.81, loop.radius * 1.35))
    const trace = loop.trace?.map(({ x, y }) => ({ x: x - loop.x, y: y - loop.y }))
    cast(kind, loop, r, { trace, angle: loop.origin })
    api.send('cue', 'circle')
  }

  function move(point: Sample) {
    if (settings.pause && point.time - lastInput < 500) return
    if (settings.dwell && (!resting || distance(resting, point) > 5)) {
      window.clearTimeout(dwellTimer)
      if (layers.get('spell')?.kind === 'dwell') stop('spell')
      resting = point
      dwellTimer = window.setTimeout(() => {
        if (!selected && !press && !layers.has('spell')) cast('dwell', point, size() * 0.47)
      }, 2650)
    }
    const previous = path.at(-1)
    if (previous && distance(previous, point) < 3) return
    if (previous && point.time - previous.time > 240) path.length = 0
    record(path, point)
    const loop = settings.circle ? circleIn(path, true, circleWindow) : undefined
    if (loop) {
      circle(loop, point.time)
      return
    }
    if (settings.hover && layers.get('trail')?.kind !== 'hover')
      cast('hover', point, 0, { path }, 'trail')
    if (settings.flick && point.time - lastCircle > duration.counterclockwise) {
      const from = flickFrom(path)
      if (!from) return
      window.clearTimeout(flickTimer)
      flickTimer = window.setTimeout(() => {
        cast(
          'flick',
          point,
          size() * 0.63,
          { angle: Math.atan2(point.y - from.y, point.x - from.x) },
          'dash'
        )
      }, 80)
    }
  }

  function tap(v: Input, point: Sample) {
    if (suppressClick) {
      suppressClick = false
      return
    }
    if (v.kind === 'H1' && v.box && settings.scene) {
      const top = v.box[1]
      const heading = headings.find((h) => Math.abs(h.box[1] - top) < 3)
      if (heading) {
        cast('scene', focalPoint(heading), Math.min(size(), heading.art[3] * 0.51), {
          slot: heading.slot
        })
        api.send('cue', 'scene')
        return
      }
    }
    if (settings.click && v.detail <= 1) {
      cast('click', point, size() * 0.29)
      api.send('cue', 'tap')
    }
  }

  function event(v: Input) {
    const { name, x, y } = v
    const point = { x, y, time: performance.now() }
    if (name === 'compositionend') composing = false
    if (name === 'compositionstart' || name === 'beforeinput') {
      if (name === 'compositionstart') composing = true
      lastInput = point.time
      if (settings.pause || composing) reset()
      return
    }
    if (
      name === 'pointercancel' ||
      name === 'dragstart' ||
      name === 'pointerleave' ||
      v.modified ||
      v.shift
    ) {
      clearPath()
      cancelHold()
      if (name === 'pointerleave' && !v.buttons && !v.modified && !v.shift && v.active) {
        window.clearTimeout(switchTimer)
        boundary(false)
      }
      return
    }
    if (!ready() || v.device === 'touch') return
    if (name === 'input' || name === 'compositionend') {
      lastInput = point.time
      if (settings.writing && !settings.pause && caret)
        cast('writing', { x: caret[0] + 4, y: caret[1] }, 30, {}, 'ink')
    } else if (name === 'pointerenter') {
      window.clearTimeout(switchTimer)
      if (v.active && !v.buttons) boundary(true)
    } else if (name === 'wheel') {
      clearPath()
      cancelHold()
      if (settings.wheel && point.time - lastWheel > 170 && (v.dy || v.dx)) {
        lastWheel = point.time
        cast('wheel', { x, y }, size() * 0.83, { angle: Math.sign(v.dy || v.dx) }, 'wheel')
        api.send('cue', 'wheel')
      }
    } else if (
      v.button === 1 &&
      ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)
    ) {
      if (!settings.middle || (name !== 'pointerdown' && point.time - lastMiddle < 480)) return
      lastMiddle = point.time
      clearPath()
      cancelHold()
      cast('middle', point, size() * 0.85)
      api.send('cue', 'middle')
    } else if (name === 'pointerdown') down(v, point)
    else if (name === 'pointerup' && v.button === 0) up(point, v.kind === 'H1')
    else if (name === 'pointermove' && v.active) {
      if (v.buttons === 1) drag(point)
      else if (!v.buttons) {
        if (press) cancelHold()
        move(point)
      }
    } else if (name === 'click' && v.button === 0) tap(v, point)
    else if (name === 'contextmenu' && settings.click) {
      cast('context', point, size() * 0.61)
      api.send('cue', 'tap')
    } else if (name === 'dblclick' && settings.click && !suppressClick && v.kind !== 'H1')
      cast('double', point, size() * 0.48)
    else if (name === 'change' && v.kind === 'INPUT' && v.checked && settings.writing && v.box) {
      cast('reward', { x: v.box[0], y: v.box[1] }, size() * 0.5)
    }
  }

  reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)
  api.listen((message) => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'event':
        event(message.value)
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
        clearPath()
        break
      case 'selection': {
        selected = !message.value.collapsed
        caret = message.value.rows.at(-1)
        if (selected) {
          cancelHold()
          stop('trail')
          if (settings.selection && caret) {
            const [x, y, width, height] = caret
            cast('selection', { x: x + width / 2, y: y + height }, 42, { width }, 'ink')
          }
        }
        break
      }
      case 'document':
        reset()
        composing = selected = false
        caret = undefined
        if (message.value.previous && settings.departure) {
          boundary(false)
          switchTimer = window.setTimeout(() => boundary(true), duration.departure)
        } else boundary(true)
        break
      case 'celebrate':
        if (settings.writing) {
          cast(
            message.value === 'save' ? 'save' : 'reward',
            { x: innerWidth * 0.83, y: innerHeight * 0.2 },
            size() * 0.55
          )
          api.send('cue', message.value)
        }
        break
      case 'focus':
        if (settings.scene && !layers.has('edge'))
          cast('scene', center(), size() * 0.68, { slot: headings[0]?.slot })
    }
  })
}
