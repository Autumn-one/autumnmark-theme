import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { chapters, moves, type Box, type Heading, type Input, type Plugin } from './api'
import { stage } from './stage'

const holdMs = 410

export function record(path: Sample[], point: Sample) {
  const prev = path.at(-1)
  if (prev && point.time - prev.time > 520) path.length = 0
  else if (prev && distance(prev, point) < 2) return
  if (path.length >= 320) path.splice(0, path.length, ...path.filter((_, i) => i % 2 === 0))
  path.push(point)
}

export function interaction(api: Plugin, pane: HTMLElement) {
  const fx = stage(api, pane)
  const opts = api.settings
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  let headings: Heading[] = []
  let active = true
  let composing = false
  let quietUntil = 0
  let selected = false
  let caret: Box | undefined
  let down: Sample | undefined
  let dragging = false
  let consumed = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastMiddle = -Infinity
  let lastContext = -Infinity
  let lastFlick = -Infinity
  let hold = 0
  let rest = 0
  let entry = 0
  let cover = 0

  const ready = () => active && !document.hidden && !composing && opts.level !== 'off' &&
    !(opts.reduce && reduce.matches) && performance.now() >= quietUntil
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  function stopHold() {
    clearTimeout(hold)
    if (fx.current() === 'charge') fx.stop('spell')
  }

  function cancelPointer() {
    if (down) consumed = true
    down = undefined
    combo = undefined
    path.length = 0
    clearTimeout(rest)
    cancelAnimationFrame(cover)
    stopHold()
    fx.stop('trail')
    fx.stop('wind')
  }

  function reset() {
    cancelPointer()
    clearTimeout(entry)
    entry = 0
    lastMiddle = lastContext = lastFlick = -Infinity
    quietUntil = 0
    selected = false
    caret = undefined
    fx.reset()
  }

  function arrive() {
    entry = 0
    if (opts.arrival && ready()) fx.play('arrival', center())
  }

  function move(point: Sample, buttons: number) {
    clearTimeout(rest)
    if (buttons > 1) return
    if (down && !buttons) cancelPointer()
    if (down && !dragging) {
      if (distance(point, down) < 7) return
      stopHold()
      dragging = consumed = true
      combo = undefined
    }
    record(path, point)
    if (buttons && selected) return
    const loop = opts.circle ? circleIn(path, false, 3200) : undefined
    if (loop) {
      cancelPointer()
      fx.play(loop.spin > 0 ? 'circle' : 'reverseCircle', { ...loop, angle: loop.origin }, 'circle')
      return
    }
    if (buttons) {
      if (opts.stroke && dragging && down) fx.play('stroke', { ...point, path: path.slice(-56) })
      return
    }
    const from = opts.flick && point.time - lastFlick > 490 ? flickFrom(path) : undefined
    if (from) {
      lastFlick = point.time
      fx.play('flick', { ...point, angle: Math.atan2(point.y - from.y, point.x - from.x) })
    }
    if (opts.hover) fx.play('hover', { ...point, path: path.slice(-36).filter(p => point.time - p.time < 330) })
    if (opts.dwell) {
      rest = window.setTimeout(() => {
        if (ready() && !down && !selected && !fx.current()) fx.play('dwell', point)
      }, 1560)
    }
  }

  function press(point: Sample) {
    clearTimeout(rest)
    stopHold()
    cancelAnimationFrame(cover)
    fx.stop('trail')
    fx.stop('wind')
    path.length = 0
    path.push(point)
    down = point
    dragging = consumed = false
    if (opts.charge) {
      hold = window.setTimeout(() => {
        if (ready() && down && !dragging && !selected) {
          consumed = true
          fx.play('charge', down)
        }
      }, holdMs)
    }
  }

  function release(point: Sample) {
    if (!down) return
    const start = down
    down = undefined
    clearTimeout(hold)
    path.length = 0
    const duration = point.time - start.time
    if (dragging || distance(start, point) >= 7 || (selected && duration >= holdMs)) {
      stopHold()
      consumed = true
    } else if (opts.charge && (duration >= holdMs || fx.current() === 'charge')) {
      consumed = true
      combo = undefined
      const strength = Math.min(1, Math.max(0, duration - holdMs) / moves.charge[0])
      fx.play('release', { ...start, strength }, 'scene')
    }
  }

  function chapter(e: Input, retries = 2) {
    if (!ready()) return
    const heading = headings.find(({ box: [, top, , h] }) =>
      e.box ? Math.abs(e.box[1] - top) < 2 : e.y >= top && e.y <= top + h)
    const move = heading && chapters[heading.slot - 1]
    if (move) fx.play(move, e, 'scene')
    else if (retries) {
      // A click that scrolls a new heading into view can precede its slot in the layout message.
      cover = requestAnimationFrame(() => chapter(e, retries - 1))
    } else if (opts.click) fx.play('click', e, 'tap')
  }

  function tap(e: Input, point: Sample) {
    if (consumed || e.kind === 'INPUT') return
    combo = nextCombo(combo, point)
    const count = e.detail > 1 ? e.detail : combo.count
    if (opts.scene && e.kind === 'H1') cover = requestAnimationFrame(() => chapter(e))
    else if (opts.combo && count === 5) fx.play('quintet', point, 'scene')
    else if (opts.combo && count === 3) fx.play('combo', point, 'middle')
    else if (opts.click && e.detail <= 1) fx.play('click', point, 'tap')
  }

  function pointer(e: Input) {
    const { name, button, buttons, x, y } = e
    const point = { x, y, time: performance.now() }
    if (name === 'pointerleave') {
      cancelPointer()
      clearTimeout(entry)
      entry = 0
      if (ready() && opts.departure) fx.play('departure', center())
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift) {
      cancelPointer()
      return
    }
    if (!ready() || e.device === 'touch') return
    if (name === 'pointerenter') {
      if (!entry) arrive()
    } else if (name === 'wheel') {
      cancelPointer()
      const delta = Math.abs(e.dy) >= Math.abs(e.dx) ? e.dy : e.dx
      if (opts.wheel && delta) fx.play('wheel', { ...point, strength: Math.sign(delta) }, 'wheel')
    } else if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      cancelPointer()
      if (opts.click && (name === 'pointerdown' || point.time - lastContext > 650)) {
        lastContext = point.time
        fx.play('context', point, 'tap')
      }
    } else if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      cancelPointer()
      if (opts.middle && (name === 'pointerdown' || point.time - lastMiddle > 650)) {
        lastMiddle = point.time
        fx.play('middle', point, 'middle')
      }
    } else if (name === 'pointermove') move(point, buttons)
    else if (name === 'pointerdown' && button === 0) press(point)
    else if (name === 'pointerup' && button === 0) release(point)
    else if (name === 'click' && button === 0) tap(e, point)
    else if (name === 'dblclick' && opts.click && !consumed && e.kind !== 'H1') fx.play('double', point, 'scene')
    else if (name === 'change' && e.checked && opts.writing && e.kind === 'INPUT') {
      const [left, top, w, h] = e.box ?? [x, y, 0, 0]
      fx.play('task', { x: left + w / 2, y: top + h / 2 }, 'task')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'document':
        reset()
        composing = false
        if (message.value.previous && opts.departure && ready()) {
          fx.play('departure', center())
          entry = window.setTimeout(arrive, moves.departure[0])
        } else arrive()
        break
      case 'blur':
      case 'focus':
        cancelPointer()
        break
      case 'scroll':
        clearTimeout(rest)
        fx.stop('row')
        fx.stop('trail')
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        caret = rows.at(-1)
        selected = !collapsed
        if (ready() && selected && opts.selection && rows.length) fx.play('selection', { ...center(), rows })
        else fx.stop('row')
        break
      }
      case 'celebrate': {
        if (!opts.writing || !ready()) return
        const move = message.value === 'heading' ? 'task' : message.value
        fx.play(move, { x: innerWidth * 0.79, y: Math.min(96, innerHeight * 0.25) }, message.value)
        break
      }
      case 'event': {
        const e = message.value
        if (e.name === 'compositionstart') {
          composing = true
          cancelPointer()
          fx.reset()
        } else if (['input', 'beforeinput', 'compositionend'].includes(e.name)) {
          if (e.name === 'compositionend') composing = false
          if (opts.pause) {
            quietUntil = performance.now() + 1350
            cancelPointer()
            fx.reset()
          } else if (e.name !== 'beforeinput' && caret && !selected && opts.writing && ready()) {
            fx.play('type', { x: caret[0], y: caret[1] + caret[3] })
          }
        } else pointer(e)
        break
      }
    }
  })
  if (opts.reduce) reduce.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
}
