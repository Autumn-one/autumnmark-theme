import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { chapters, techniques, type Heading, type Input, type Plugin, type Rect } from './api'
import { clamp } from './ice'
import { stage } from './stage'

const holdDelay = 380

export function trace(path: Sample[], point: Sample, detect = true) {
  const prev = path.at(-1)
  if (prev && point.time - prev.time > 650) path.length = 0
  else if (prev && distance(prev, point) < 2.5) return
  if (path.length >= 320) path.splice(0, path.length, ...path.filter((_, i) => i % 2 === 0))
  path.push(point)
  if (detect) return circleIn(path, false, 3400)
}

export function interaction(api: Plugin, pane: HTMLElement) {
  const s = api.settings
  const fx = stage(api, pane)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
  let active = true
  let composing = false
  let selected = false
  let caret: Rect | undefined
  let headings: Heading[] = []
  let pressed: Sample | undefined
  let dragged = false
  let consumed = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let hold = 0
  let dwell = 0
  let entering = 0
  let coverFrame = 0
  let mutedUntil = 0
  let lastFlick = -Infinity
  let lastCircle = -Infinity
  let lastMiddle = -Infinity
  let lastRight = -Infinity
  const available = () => active && !document.hidden && !composing && s.level !== 'off' &&
    !(s.reduce && reduced.matches) && performance.now() >= mutedUntil

  function cancelCharge() {
    clearTimeout(hold)
    if (fx.current() === 'charge') fx.stop('cast')
  }

  function clearPointer() {
    cancelAnimationFrame(coverFrame)
    cancelCharge()
    clearTimeout(dwell)
    if (pressed) consumed = true
    pressed = undefined
    path.length = 0
    combo = undefined
    fx.stop('trail')
    fx.stop('dash')
  }

  function reset() {
    clearPointer()
    clearTimeout(entering)
    entering = 0
    composing = selected = false
    caret = undefined
    mutedUntil = 0
    lastCircle = lastFlick = lastMiddle = lastRight = -Infinity
    fx.reset()
  }

  function arrive() {
    entering = 0
    if (s.arrival && available()) fx.play('arrival', center())
  }

  function move(point: Sample, buttons: number) {
    clearTimeout(dwell)
    if (buttons > 1) return
    if (pressed && !buttons) clearPointer()
    if (pressed && !dragged) {
      if (distance(point, pressed) <= 6) return
      cancelCharge()
      dragged = consumed = true
      combo = undefined
    }
    const loop = trace(path, point, s.circle)
    if (loop) {
      lastCircle = point.time
      clearPointer()
      if (loop.spin > 0) fx.play('circle', loop, 'circle')
      else fx.play('reverseCircle', loop, 'middle')
      return
    }
    if (buttons === 1) {
      if (s.stroke && dragged && pressed && !selected) fx.play('stroke', { ...point, path: path.slice(-24) })
      return
    }
    if (point.time - lastCircle < 420) return
    const start = s.flick && point.time - lastFlick > 480 ? flickFrom(path) : undefined
    if (start) {
      lastFlick = point.time
      fx.play('flick', { ...point, angle: Math.atan2(point.y - start.y, point.x - start.x) })
    }
    if (s.hover && fx.current() !== 'circle') fx.play('hover', { ...point, path: path.slice(-32).filter(p => point.time - p.time < 300) })
    if (s.dwell) {
      dwell = window.setTimeout(() => {
        if (available() && !pressed && !selected && !fx.current()) fx.play('dwell', point)
      }, 1460)
    }
  }

  function press(point: Sample) {
    cancelAnimationFrame(coverFrame)
    clearTimeout(dwell)
    cancelCharge()
    fx.stop('trail')
    fx.stop('dash')
    path.length = 0
    path.push(point)
    pressed = point
    consumed = dragged = false
    if (s.charge) {
      hold = window.setTimeout(() => {
        if (available() && pressed && !dragged && !selected) {
          consumed = true
          fx.play('charge', pressed)
        }
      }, holdDelay)
    }
  }

  function release(point: Sample) {
    if (!pressed) return
    const from = pressed
    pressed = undefined
    clearTimeout(hold)
    path.length = 0
    const elapsed = point.time - from.time
    if (dragged || distance(from, point) > 6 || (selected && elapsed >= holdDelay)) {
      consumed = true
      cancelCharge()
    } else if (s.charge && (elapsed >= holdDelay || fx.current() === 'charge')) {
      consumed = true
      combo = undefined
      const power = clamp((elapsed - holdDelay) / techniques.charge[0])
      fx.play('release', { ...from, power }, 'middle')
    }
  }

  function showCover(e: Input, retries: number) {
    if (!available()) return
    const heading = headings.find(({ box: [, top, , height] }) =>
      e.box ? Math.abs(e.box[1] - top) < 2 : e.y >= top && e.y <= top + height)
    if (heading) fx.play(chapters[heading.slot - 1] ?? chapters[0], { x: e.x, y: e.y }, 'scene')
    else if (retries > 0) {
      // Chromium can deliver the click before the scroll layout for the newly visible H1.
      coverFrame = requestAnimationFrame(() => showCover(e, retries - 1))
    } else if (s.click) fx.play('click', e, 'tap')
  }

  function pointer(e: Input) {
    const { name, button, buttons, x, y } = e
    const point = { x, y, time: performance.now() }
    if (name === 'pointerleave') {
      clearPointer()
      clearTimeout(entering)
      entering = 0
      if (available() && s.departure) fx.play('departure', center())
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || (e.shift && name !== 'wheel')) {
      clearPointer()
      return
    }
    if (!available()) return
    if (name === 'pointerenter') {
      if (!entering) arrive()
    } else if (name === 'wheel') {
      clearPointer()
      const delta = Math.abs(e.dy) >= Math.abs(e.dx) ? e.dy : e.dx
      if (s.wheel && delta) fx.play('wheel', { ...point, power: Math.sign(delta) }, 'wheel')
    } else if (e.device === 'touch') return
    else if ((name === 'pointerdown' && button === 2) || name === 'contextmenu') {
      clearPointer()
      if (s.click && (name === 'pointerdown' || point.time - lastRight > 650)) {
        lastRight = point.time
        fx.play('context', point, 'tap')
      }
    } else if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      clearPointer()
      if (s.middle && (name === 'pointerdown' || point.time - lastMiddle > 650)) {
        lastMiddle = point.time
        fx.play('middle', point, 'middle')
      }
    } else if (name === 'pointermove') move(point, buttons)
    else if (name === 'pointerdown' && button === 0 && e.kind !== 'INPUT') press(point)
    else if (name === 'pointerup' && button === 0) release(point)
    else if (name === 'dblclick' && !consumed && s.click) fx.play('double', point, 'scene')
    else if (name === 'click' && button === 0 && !consumed && e.kind !== 'INPUT') {
      combo = nextCombo(combo, point)
      if (e.kind === 'H1' && s.scene) {
        coverFrame = requestAnimationFrame(() => showCover(e, 2))
      } else if (s.combo && (e.detail === 3 || (e.detail <= 1 && combo.count === 3))) fx.play('combo', point, 'middle')
      else if (s.click && e.detail <= 1) fx.play('click', point, 'tap')
    } else if (name === 'change' && e.kind === 'INPUT' && e.checked && s.writing) {
      const [left, top, w, h] = e.box ?? [x, y, 0, 0]
      fx.play('reward', { x: left + w / 2, y: top + h / 2 }, 'task')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'document':
        reset()
        if (message.value.previous && s.departure && available()) {
          fx.play('departure', center())
          entering = window.setTimeout(arrive, techniques.departure[0])
        } else arrive()
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'focus':
      case 'blur':
        clearPointer()
        composing = false
        break
      case 'scroll':
        clearTimeout(dwell)
        fx.stop('trail')
        fx.stop('ink')
        break
      case 'selection': {
        const { collapsed, rows } = message.value
        selected = !collapsed
        caret = rows.at(-1)
        if (available() && selected && s.selection && rows.length) fx.play('selection', { ...center(), rows })
        break
      }
      case 'celebrate':
        if (s.writing && available()) {
          fx.play(message.value === 'save' ? 'save' : 'reward', { x: innerWidth * 0.82, y: 68 }, message.value)
        }
        break
      case 'event': {
        const e = message.value
        if (e.name === 'compositionstart') {
          composing = true
          clearPointer()
          fx.reset()
        } else if (['beforeinput', 'input', 'compositionend'].includes(e.name)) {
          if (e.name === 'compositionend') composing = false
          if (s.pause) {
            clearPointer()
            fx.reset()
            mutedUntil = performance.now() + 1500
          } else if (e.name !== 'beforeinput' && available() && s.writing && caret && !selected) {
            fx.play('type', { x: caret[0], y: caret[1] + caret[3] })
          }
        } else pointer(e)
        break
      }
    }
  })
  if (s.reduce) reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
}
