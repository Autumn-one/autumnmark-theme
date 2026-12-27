import { responseCanvas, type Point } from '../canvas'
import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import { clamp, type Pen } from './drawing'
import { moves, paint, type Cast, type Move } from './effects'
import { activeSlot, type Heading, type Input, type Plugin } from './host'
import { relics } from './ritual'

const holdDelay = 420
const localRadius: Partial<Record<Move, number>> = {
  click: 95,
  context: 188,
  charge: 278,
  release: 388,
  double: 168,
  combo: 197,
  middle: 248,
  dwell: 80,
  reward: 148,
  flick: 388,
  scene: 286,
  save: 119,
  milestone: 250
}

interface Layer {
  pen: Pen
  shot: Cast
  start: number
  left: number
  top: number
  width: number
  height: number
}

function renderer(api: Plugin, host: HTMLElement) {
  const art = relics(api.media)
  const layers = new Map<Move, Layer>()
  const full = api.settings.level === 'full'
  let pending = 0

  function stop(...kinds: Move[]) {
    for (const key of kinds) {
      layers.get(key)?.pen.canvas.remove()
      layers.delete(key)
    }
  }

  function frame(now: number) {
    pending = 0
    for (const [kind, layer] of layers) {
      const { start, pen, left, top, width, height, shot } = layer
      const elapsed = Math.max(0, now - start)
      const t = elapsed / moves[kind][0]
      if (t >= 1 && kind !== 'charge') {
        stop(kind)
        continue
      }
      pen.clearRect(left, top, width, height)
      pen.globalAlpha = full ? 1 : 0.81
      paint(pen, shot, clamp(t), elapsed / 1000, innerWidth, innerHeight, art, full ? 1 : 0.79)
    }
    if (layers.size) pending = requestAnimationFrame(frame)
  }

  function cast(shot: Cast, cue?: string) {
    const { kind, x, y } = shot
    const now = performance.now()
    const previous = layers.get(kind)
    const local = localRadius[kind]
    if (
      previous &&
      !local &&
      (kind === 'hover' || kind === 'stroke' || kind === 'selection' || kind === 'wheel')
    ) {
      previous.shot = shot
      if (kind !== 'wheel' || now - previous.start > 710) previous.start = now
      return
    }
    stop(kind)
    // Reserve independent canvases for the two page boundaries during rapid crossings.
    if (layers.size >= 5) {
      const oldest = [...layers.keys()].find(
        (key) => !['arrival', 'departure', 'circle', 'reverseCircle'].includes(key)
      )
      if (oldest) stop(oldest)
    }
    const left = local ? Math.max(0, x - local) : 0
    const top = local ? Math.max(0, y - local) : 0
    const width = local ? Math.min(innerWidth, x + local) - left : innerWidth
    const height = local ? Math.min(innerHeight, y + local) - top : innerHeight
    if (width < 1 || height < 1) return
    const pen = responseCanvas(
      width,
      height,
      kind === 'reverseCircle' ? 'circle' : kind,
      1900000,
      host
    )
    if (!pen) return
    pen.canvas.style.left = left + 'px'
    pen.canvas.style.top = top + 'px'
    pen.canvas.dataset.effect = kind
    if (kind === 'circle' || kind === 'reverseCircle') {
      pen.canvas.dataset.direction = kind === 'circle' ? 'clockwise' : 'counterclockwise'
    }
    pen.translate(-left, -top)
    layers.set(kind, { pen, shot, start: now, left, top, width, height })
    if (!pending) pending = requestAnimationFrame(frame)
    if (cue) api.send('cue', cue)
  }

  return {
    cast,
    stop,
    playing: (key: Move) => layers.has(key),
    clear() {
      cancelAnimationFrame(pending)
      pending = 0
      stop(...layers.keys())
    }
  }
}

export function interaction(api: Plugin, host: HTMLElement) {
  const { settings } = api
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const view = renderer(api, host)
  const { cast, stop } = view
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let selected = false
  let composing = false
  let resume = 0
  let holdTimer = 0
  let dwellTimer = 0
  let entranceTimer = 0
  let rest: Point | undefined
  let press: Sample | undefined
  let ignoreClick = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastWheel = -Infinity
  const path: Sample[] = []
  let trace: Sample[] = []

  function ready() {
    return active === true && !document.hidden && !composing && !(settings.reduce && motion.matches)
  }

  function cancelPress() {
    window.clearTimeout(holdTimer)
    press = undefined
    stop('charge')
  }

  function cancelRest() {
    window.clearTimeout(dwellTimer)
    rest = undefined
    stop('dwell')
  }

  function resetPointer() {
    cancelPress()
    cancelRest()
    path.length = 0
    trace = []
    combo = undefined
    stop('stroke', 'hover', 'flick')
  }

  function reset() {
    clearTimeout(entranceTimer)
    resetPointer()
    view.clear()
    selected = false
    composing = false
    ignoreClick = false
  }

  function boundary(kind: 'arrival' | 'departure', index = activeSlot(headings)) {
    if (settings[kind] && ready() && !view.playing(kind)) cast({ kind, slot: index, x: 0, y: 0 })
  }

  function move(e: Input, point: Sample) {
    if (e.buttons > 1) return
    const dragging = e.buttons === 1
    if (press && (distance(point, press) > 6 || !dragging)) {
      ignoreClick = true
      cancelPress()
    }
    if (press) return
    if (!dragging && settings.dwell && (!rest || distance(rest, point) > 6)) {
      cancelRest()
      rest = point
      dwellTimer = window.setTimeout(() => {
        if (ready() && !selected && !view.playing('circle') && !view.playing('reverseCircle')) {
          cast({ kind: 'dwell', ...point })
        }
      }, 880)
    }
    const previous = path.at(-1)
    if (previous && point.time - previous.time > 300) path.length = 0
    else if (previous && distance(previous, point) < 3) return
    path.push(point)
    while (path.length > 320 || point.time - path[0].time > loopWindowMs) path.shift()
    const loop = settings.circle ? circleIn(path) : undefined
    if (loop) {
      const kind = loop.spin > 0 ? 'circle' : 'reverseCircle'
      resetPointer()
      ignoreClick = dragging
      if (!view.playing(kind)) {
        stop('circle', 'reverseCircle')
        cast({ ...loop, kind }, 'circle')
      }
      return
    }
    if (view.playing('circle') || view.playing('reverseCircle')) return
    const from = settings.flick && !dragging ? flickFrom(path) : undefined
    if (from && point.time - lastFlick > 330) {
      lastFlick = point.time
      cast({ kind: 'flick', ...point, angle: Math.atan2(point.y - from.y, point.x - from.x) })
    }
    if (dragging ? settings.stroke : settings.hover) {
      trace = [
        ...trace.filter((s) => point.time - s.time < (dragging ? 510 : 228)).slice(-45),
        point
      ]
      cast({ kind: dragging ? 'stroke' : 'hover', ...point, points: trace })
    }
  }

  function start(point: Sample) {
    cancelRest()
    cancelPress()
    path.length = 0
    trace = []
    stop('hover', 'stroke')
    ignoreClick = false
    press = point
    if (settings.charge) {
      holdTimer = window.setTimeout(() => {
        if (press && ready() && !selected) cast({ kind: 'charge', ...point })
      }, holdDelay)
    }
  }

  function finish(point: Sample) {
    const origin = press
    cancelPress()
    path.length = 0
    trace = []
    if (!origin || distance(origin, point) > 6) {
      ignoreClick = true
      return
    }
    const elapsed = point.time - origin.time
    if (settings.charge && elapsed >= holdDelay && !selected) {
      ignoreClick = true
      combo = undefined
      cast(
        { kind: 'release', ...origin, power: clamp((elapsed - holdDelay) / moves.charge[0]) },
        'scene'
      )
    } else if (settings.combo) {
      combo = nextCombo(combo, point)
      if (combo.count === 3) {
        ignoreClick = true
        stop('click', 'double')
        cast({ kind: 'combo', ...point }, 'scene')
      }
    }
  }

  function event(e: Input) {
    const { name, x, y, button } = e
    if (name === 'compositionstart') {
      resetPointer()
      composing = true
    }
    if (name === 'compositionend') composing = false
    if (name === 'input' || name === 'beforeinput' || name === 'compositionend') {
      if (settings.pause) {
        resetPointer()
        resume = performance.now() + 1500
      }
      return
    }
    if (name === 'pointerleave' || name === 'pointercancel' || name === 'dragstart') {
      resetPointer()
      if (name === 'pointerleave' && e.active && !e.buttons && e.device === 'mouse')
        boundary('departure')
      return
    }
    const time = performance.now()
    if (!ready() || !e.active || e.modified || e.shift || e.device === 'touch' || time < resume) {
      cancelPress()
      return
    }
    const point = { x, y, time }
    if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      if (settings.middle && (name === 'pointerdown' || time - lastMiddle > 440)) {
        resetPointer()
        lastMiddle = time
        cast({ kind: 'middle', ...point }, 'middle')
      }
      return
    }
    switch (name) {
      case 'pointerenter':
        if (!e.buttons) boundary('arrival')
        break
      case 'pointermove':
        move(e, point)
        break
      case 'pointerdown':
        if (button === 0) start(point)
        else resetPointer()
        break
      case 'pointerup':
        if (button === 0) finish(point)
        break
      case 'click': {
        if (ignoreClick || button !== 0 || e.detail > 1) return
        if (e.kind === 'INPUT') {
          if (settings.writing && e.checked) cast({ ...point, kind: 'reward' }, 'task')
          return
        }
        if (settings.scene && e.kind === 'H1' && e.box) {
          const top = e.box[1]
          const cover = headings.find((h) => Math.abs(h.box[1] - top) < 3)
          cast({ kind: 'scene', ...point, slot: cover?.slot ?? activeSlot(headings) }, 'scene')
        } else if (settings.click && !selected) cast({ kind: 'click', ...point }, 'tap')
        break
      }
      case 'contextmenu':
        if (settings.click && button === 2) cast({ kind: 'context', ...point }, 'scene')
        break
      case 'dblclick':
        if (settings.click && !ignoreClick) cast({ kind: 'double', ...point })
        break
      case 'wheel':
        resetPointer()
        if (settings.wheel && (e.dx || e.dy) && !e.buttons) {
          cast(
            { kind: 'wheel', ...point, slot: activeSlot(headings), angle: e.dy || e.dx },
            time - lastWheel > 400 ? 'wheel' : undefined
          )
          lastWheel = time
        }
        break
    }
  }

  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  motion.addEventListener('change', reset)
  api.listen(({ type, value }) => {
    switch (type) {
      case 'event':
        event(value)
        break
      case 'active':
        active = value
        if (!active || active === 'hidden') reset()
        break
      case 'blur':
        reset()
        break
      case 'scroll':
        cancelRest()
        stop('selection', 'hover')
        break
      case 'layout':
        headings = value.headings
        break
      case 'selection':
        selected = !value.collapsed
        if (selected) cancelPress()
        if (settings.selection && selected && ready() && value.rows.length) {
          cast({ kind: 'selection', x: 0, y: 0, rows: value.rows.slice(-48) })
        } else stop('selection')
        break
      case 'document':
        reset()
        resume = 0
        if (value.previous) boundary('departure', value.slot)
        entranceTimer = window.setTimeout(
          () => boundary('arrival'),
          value.previous && settings.departure ? 1120 : 80
        )
        break
      case 'focus':
        boundary('arrival')
        break
      case 'celebrate':
        if (settings.writing && ready()) {
          cast({ kind: value, x: innerWidth - 95, y: innerHeight - 115 }, value)
        }
        break
    }
  })
}
