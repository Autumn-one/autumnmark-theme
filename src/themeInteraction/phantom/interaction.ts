import { unit, type Pen } from '../arcs/ink'
import { responseCanvas, type Point } from '../canvas'
import { circleIn, distance, flickFrom, nextCombo, type Loop, type Sample } from '../pointerPath'
import { outline } from './circles'
import type { Input, Layout, Plugin, Rect } from './plugin'
import { chargeTime, covers, duration, paint, selection, trail, type Spell } from './stage'
import { cannon } from './weapons'

const holdMs = 440
const loopMs = 3100
const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
const aim = (x: number) => x < innerWidth / 2 ? -0.12 : Math.PI + 0.12

interface Cast {
  loop?: Loop
  power?: number
  angle?: number
  size?: number
  slot?: number
}

// Separate the document transition from pointer movement so a fast entrance can also land a flick.
type Layer = 'page' | 'edge' | 'cast' | 'trail' | 'wheel' | 'ink' | 'selection'

export function attach(api: Plugin) {
  const options = api.settings
  if (options.level === 'off') return
  const full = options.level === 'full'
  const strength = full ? 1 : 0.73
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const layers = new Map<Layer, { pen: Pen; frame: number }>()
  let headings: Layout['headings'] = []
  let active: boolean | 'hidden' = true
  let mutedUntil = 0
  let composing = false
  let selected = false
  let caret: Rect | undefined
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let holdTimer = 0
  let dwellTimer = 0
  let flickTimer = 0
  let enterTimer = 0
  let suppress = false
  let charging = false
  let nextFlick = 0
  let nextLoop = 0
  let nextWheel = 0
  let lastWheel = 0
  const path: Sample[] = []
  const marks: Sample[] = []
  const available = () => active !== 'hidden' && !document.hidden && !composing &&
    !(options.reduce && reduced.matches) && performance.now() >= mutedUntil

  function stop(layer: Layer) {
    const current = layers.get(layer)
    if (!current) return
    cancelAnimationFrame(current.frame)
    current.pen.canvas.remove()
    layers.delete(layer)
  }

  function animate(layer: Layer, name: string, draw: (c: Pen, age: number, now: number) => void, life: number, at?: Point, radius = 0) {
    stop(layer)
    const left = at ? Math.max(0, Math.floor(at.x - radius)) : 0
    const top = at ? Math.max(0, Math.floor(at.y - radius)) : 0
    const width = (at ? Math.min(innerWidth, Math.ceil(at.x + radius)) : innerWidth) - left
    const height = (at ? Math.min(innerHeight, Math.ceil(at.y + radius)) : innerHeight) - top
    if (width <= 0 || height <= 0) return
    const pen = responseCanvas(width, height, name, 2300000)
    if (!pen) return
    pen.canvas.style.left = left + 'px'
    pen.canvas.style.top = top + 'px'
    const start = performance.now()
    const item = { pen, frame: 0 }
    layers.set(layer, item)
    const tick = (now: number) => {
      const age = Math.max(0, now - start)
      const expired = layer === 'trail' ? now - (marks.at(-1)?.time ?? 0) >= life : age >= life
      if (expired || !available()) {
        stop(layer)
        return
      }
      pen.clearRect(0, 0, width, height)
      pen.save()
      pen.translate(-left, -top)
      draw(pen, age, now)
      pen.restore()
      if (layer !== 'selection') item.frame = requestAnimationFrame(tick)
    }
    tick(start)
  }

  function cast(kind: Spell, at: Point, data: Cast = {}, layer: Layer = 'cast') {
    const size = data.size ?? (data.loop ? Math.min(1.62, Math.max(0.78, data.loop.radius / 145)) : 1)
    const scale = Math.min(innerWidth / 420, innerHeight / 400, strength * size)
    const radius = Math.max(300 * scale, (data.loop?.radius ?? 0) * 1.6)
    animate(layer, kind, (c, age) => {
      const t = age / duration[kind]
      if (data.slot && !c.canvas.dataset.slot) c.canvas.dataset.slot = String(data.slot)
      c.translate(at.x, at.y)
      c.scale(scale, scale)
      if (data.loop) outline(c, data.loop, t, scale)
      paint(c, kind, t, data.power, data.angle)
    }, duration[kind], kind === 'release' || data.loop ? undefined : at, radius)
  }

  function cancelPress() {
    window.clearTimeout(holdTimer)
    if (charging) stop('cast')
    charging = false
    press = undefined
  }

  function clearPath() {
    window.clearTimeout(flickTimer)
    window.clearTimeout(dwellTimer)
    path.length = 0
    marks.length = 0
    stop('trail')
  }

  function reset() {
    cancelPress()
    clearPath()
    window.clearTimeout(enterTimer)
    for (const key of layers.keys()) stop(key)
    combo = undefined
    caret = undefined
    selected = false
    nextLoop = nextFlick = nextWheel = mutedUntil = 0
  }

  function cross(kind: 'arrival' | 'departure', point?: Point) {
    if (!options[kind] || !available()) return
    const spot = center()
    if (point) {
      const pad = Math.min(156 * strength, innerWidth / 2, innerHeight / 2)
      spot.x = Math.min(innerWidth - pad, Math.max(pad, point.x))
      spot.y = Math.min(innerHeight - pad, Math.max(pad, point.y))
    }
    cast(kind, spot, { size: point ? 0.83 : 1.36 }, point ? 'edge' : 'page')
  }

  function charge(start: Sample) {
    if (!available() || selected || start !== press) return
    charging = true
    suppress = true
    animate('cast', 'charge', (c, age) => {
      c.translate(start.x, start.y)
      c.scale(strength, strength)
      cannon(c, age / 1000, unit(age / chargeTime), true)
    }, Infinity, start, 220 * strength)
  }

  function move(p: Sample, dragging: boolean) {
    if (press && distance(press, p) > 6) {
      suppress = true
      cancelPress()
    }
    if (press || selected && dragging) return
    window.clearTimeout(dwellTimer)
    if (options.dwell && !dragging) {
      dwellTimer = window.setTimeout(() => {
        if (available() && active === true && !layers.has('cast')) cast('dwell', p, { size: 0.77 })
      }, 2450)
    }
    const prev = path.at(-1)
    if (prev && distance(prev, p) < 2.5) return
    path.push(p)
    while (path.length > 320 || p.time - path[0].time > loopMs) path.shift()
    if (dragging ? options.stroke : options.hover) {
      marks.push(p)
      while (marks.length > 128 || p.time - marks[0].time > 750) marks.shift()
      if (marks.length > 1 && !layers.has('trail')) {
        animate('trail', dragging ? 'stroke' : 'hover', (c, _, now) => {
          c.globalAlpha *= full ? 1 : 0.7
          trail(c, marks, now, dragging)
        }, dragging ? 740 : 490)
      }
    }
    const loop = options.circle && p.time >= nextLoop ? circleIn(path, true, loopMs) : undefined
    if (loop) {
      clearPath()
      nextLoop = p.time + 420
      nextFlick = p.time + 2050
      cast(loop.spin > 0 ? 'circle' : 'reverseCircle', loop, { loop, angle: loop.origin })
      api.send('cue', 'circle')
      return
    }
    if (dragging || !options.flick || p.time < nextFlick) return
    const start = flickFrom(path)
    if (!start) return
    window.clearTimeout(flickTimer)
    const angle = Math.atan2(p.y - start.y, p.x - start.x)
    flickTimer = window.setTimeout(() => {
      if (!available() || performance.now() < nextFlick) return
      nextFlick = performance.now() + 420
      cast('flick', p, { angle, size: 0.7 })
    }, 58)
  }

  function click(event: Input, point: Sample) {
    if (suppress || event.button !== 0) return
    combo = nextCombo(combo, point)
    if (options.combo && (combo.count === 3 || combo.count === 5)) {
      cast('combo', point, { power: combo.count / 5 })
      api.send('cue', 'scene')
      return
    }
    if (event.detail > 1 || selected) return
    const heading = event.kind === 'H1' ? headings.find(({ art: [x, y, w, h] }) =>
      point.x > x + w * 0.42 && point.x <= x + w && point.y >= y && point.y <= y + h) : undefined
    if (heading && options.scene) {
      const [x, y, w, h] = heading.art
      const at = { x: x + w * 0.51, y: y + h * 0.52 }
      cast(covers[heading.slot - 1] ?? 'circle', at, { slot: heading.slot, size: h / 284 })
      api.send('cue', 'scene')
    } else if (options.click) {
      cast('click', point, { size: 0.62 })
      api.send('cue', 'tap')
    }
  }

  function input(e: Input) {
    const now = performance.now()
    const p: Sample = { x: e.x, y: e.y, time: now }
    if (e.name === 'compositionstart') {
      reset()
      composing = true
      return
    }
    if (e.name === 'compositionend') composing = false
    if (e.kind === 'INPUT') {
      if (e.name === 'click' && e.checked && options.writing && available()) {
        cast('reward', p, { size: 0.52 }, 'ink')
        api.send('cue', 'task')
      }
      return
    }
    if (e.name === 'beforeinput' || e.name === 'input' || e.name === 'compositionend') {
      if (options.pause) {
        reset()
        mutedUntil = now + 1500
      } else if (options.writing && e.name !== 'beforeinput' && available() && caret && !selected) {
        cast('type', { x: caret[0], y: caret[1] + caret[3] }, { size: 0.23 }, 'ink')
      }
      return
    }
    if (e.name === 'pointercancel' || e.name === 'dragstart' || e.modified || e.shift) {
      cancelPress()
      clearPath()
      return
    }
    if (!available() || e.device === 'touch') return
    switch (e.name) {
      case 'pointerenter':
        cross('arrival', p)
        break
      case 'pointerleave':
        cancelPress()
        clearPath()
        if (layers.get('cast')?.pen.canvas.dataset.response === 'flick') stop('cast')
        cross('departure', p)
        break
      case 'pointermove':
        if (e.buttons <= 1) move(p, e.buttons === 1)
        break
      case 'pointerdown':
        clearPath()
        cancelPress()
        suppress = false
        if (e.button === 0) {
          press = p
          path.push(p)
          if (options.charge) holdTimer = window.setTimeout(() => charge(p), holdMs)
        } else if (e.button === 1 && options.middle) {
          cast('middle', p)
          nextFlick = now + duration.middle
          api.send('cue', 'middle')
        }
        break
      case 'pointerup': {
        const start = press
        const charged = charging
        cancelPress()
        if (e.button !== 0) break
        if (start && options.charge && !selected && distance(start, p) <= 6 && (charged || now - start.time >= holdMs)) {
          suppress = true
          const power = unit((now - start.time - holdMs) / chargeTime)
          cast('release', p, { power, angle: aim(p.x) })
          nextFlick = now + duration.release
          api.send('cue', 'scene')
        }
        path.length = 0
        break
      }
      case 'contextmenu':
        if (options.click) {
          cast('context', p, { size: 0.84 })
          api.send('cue', 'scene')
        }
        break
      case 'click':
        click(e, p)
        break
      case 'dblclick':
        if (options.click && !suppress) cast('double', p, { size: 0.52 })
        break
      case 'wheel': {
        const direction = Math.sign(e.dy || e.dx)
        if (!options.wheel || !direction || (now < nextWheel && lastWheel === direction)) break
        nextWheel = now + 490
        lastWheel = direction
        const at = { x: p.x < innerWidth / 2 ? 62 : innerWidth - 62, y: p.y }
        cast('wheel', at, { power: direction, size: 0.78 }, 'wheel')
        api.send('cue', 'wheel')
        break
      }
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'event':
        input(message.value)
        break
      case 'document': {
        reset()
        const leave = message.value.previous && options.departure
        if (leave) cross('departure')
        if (options.arrival) enterTimer = window.setTimeout(() => cross('arrival'), leave ? duration.departure : 0)
        break
      }
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        caret = rows[0]
        stop('selection')
        if (selected && options.selection && rows.length && available()) {
          animate('selection', 'selection', c => {
            for (const [x, y, w, h] of rows) {
              if (w > 1 && h > 2 && h < 100) selection(c, { x, y }, w, h)
            }
          }, Infinity)
        }
        break
      }
      case 'celebrate':
        if (options.writing && available()) {
          const cue = message.value
          const at = { x: innerWidth / 2, y: innerHeight * 0.72 }
          cast(cue === 'save' ? 'save' : 'reward', at, { size: 0.65 }, 'ink')
          api.send('cue', cue)
        }
        break
      case 'scroll':
        clearPath()
        stop('selection')
        break
      case 'blur':
        reset()
        composing = false
        break
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
}
