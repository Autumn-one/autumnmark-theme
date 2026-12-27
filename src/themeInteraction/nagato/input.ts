import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Heading, Input, Plugin } from './main'
import { chapters, duration, type Rect } from './effects'
import { player } from './player'

const holdDelay = 420
const loopWindow = 3400

export function trace(path: Sample[], point: Sample) {
  const last = path.at(-1)
  if (last && point.time - last.time > 650) path.length = 0
  else if (last && distance(point, last) < 2.5) return
  if (path.length >= 320) path.splice(0, path.length, ...path.filter((_, i) => i % 2 === 0))
  path.push(point)
  return circleIn(path, false, loopWindow)
}

export function interaction(api: Plugin, pane: HTMLElement) {
  const { settings } = api
  const fx = player(api, pane)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
  let active: boolean | 'hidden' = true
  let composing = false
  let mutedUntil = 0
  let headings: Heading[] = []
  let selected = false
  let caret: Rect | undefined
  let start: Sample | undefined
  let consumed = false
  let dragged = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let hold = 0
  let dwell = 0
  let entering = 0
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastRight = -Infinity

  const available = () => active === true && settings.level !== 'off' && !document.hidden &&
    !composing && performance.now() >= mutedUntil && !(settings.reduce && reduced.matches)

  function forgetPointer() {
    clearTimeout(dwell)
    clearTimeout(hold)
    if (start) consumed = true
    start = undefined
    combo = undefined
    path.length = 0
    fx.stop('trail', 'flick')
    if (fx.gesture() === 'charge') fx.stop('gesture')
  }

  function reset() {
    clearTimeout(entering)
    entering = 0
    forgetPointer()
    fx.clear()
    composing = false
    selected = false
    caret = undefined
    mutedUntil = 0
    lastFlick = lastMiddle = lastRight = -Infinity
  }

  function enter() {
    clearTimeout(entering)
    entering = 0
    if (settings.arrival && available()) fx.play('arrival', center())
  }

  function move(point: Sample, buttons: number) {
    if (buttons > 1) return
    clearTimeout(dwell)
    if (start && !buttons) forgetPointer()
    if (start && !dragged) {
      if (distance(point, start) <= 6) return
      clearTimeout(hold)
      consumed = dragged = true
      combo = undefined
      if (fx.gesture() === 'charge') fx.stop('gesture')
    }
    if (settings.circle) {
      const loop = trace(path, point)
      if (loop) {
        forgetPointer()
        fx.play(loop.spin > 0 ? 'circle' : 'reverseCircle', loop, 'circle')
        return
      }
    } else {
      if (path.length >= 40) path.shift()
      path.push(point)
    }
    if (buttons === 1) {
      if (settings.stroke && dragged && !selected && start) fx.play('stroke', { ...point, path: path.slice(-28) })
      return
    }
    const fast = settings.flick && point.time - lastFlick > 480 ? flickFrom(path) : undefined
    if (fast) {
      lastFlick = point.time
      fx.play('flick', { ...point, angle: Math.atan2(point.y - fast.y, point.x - fast.x) })
    }
    if (settings.hover) {
      fx.play('hover', { ...point, path: path.slice(-28).filter(p => point.time - p.time < 300) })
    }
    if (settings.dwell) {
      dwell = window.setTimeout(() => {
        if (available() && !start && !selected && !fx.gesture()) fx.play('dwell', point)
      }, 1650)
    }
  }

  function press(point: Sample) {
    clearTimeout(dwell)
    clearTimeout(hold)
    fx.stop('trail', 'flick')
    path.length = 0
    path.push(point)
    start = point
    consumed = dragged = false
    if (settings.charge) {
      hold = window.setTimeout(() => {
        if (start && available() && !dragged && !selected) {
          consumed = true
          fx.play('charge', start)
        }
      }, holdDelay)
    }
  }

  function release(point: Sample) {
    if (!start) return
    const from = start
    clearTimeout(hold)
    start = undefined
    path.length = 0
    const elapsed = point.time - from.time
    if (dragged || distance(point, from) > 6 || (selected && elapsed >= holdDelay)) {
      if (fx.gesture() === 'charge') fx.stop('gesture')
      consumed = true
      return
    }
    if (settings.charge && (fx.gesture() === 'charge' || elapsed >= holdDelay)) {
      consumed = true
      combo = undefined
      const power = Math.max(0, Math.min(1, (elapsed - holdDelay) / duration.charge))
      fx.play('release', { ...from, power }, 'scene')
    }
  }

  function pointer(event: Input) {
    const { name, button, buttons, x, y } = event
    const point: Sample = { x, y, time: performance.now() }
    if (name === 'pointercancel' || name === 'dragstart' || event.modified || event.shift) {
      forgetPointer()
      return
    }
    if (name === 'pointerleave') {
      clearTimeout(entering)
      entering = 0
      forgetPointer()
      fx.stop('edge')
      if (available() && settings.departure) fx.play('departure', center())
      return
    }
    if (!available()) return
    if (name === 'pointerenter') {
      if (!entering) enter()
      return
    }
    if (name === 'wheel') {
      forgetPointer()
      const delta = Math.abs(event.dx) > Math.abs(event.dy) ? event.dx : event.dy
      if (delta && settings.wheel) fx.play('wheel', { ...point, power: Math.sign(delta) }, 'wheel')
      return
    }
    if (event.device === 'touch') return
    if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      forgetPointer()
      if (settings.click && (name === 'pointerdown' || point.time - lastRight > 620)) {
        lastRight = point.time
        fx.play('context', point, 'tap')
      }
      return
    }
    // Autoscroll can cancel the pointer stream before auxclick reaches the editor.
    if ((button === 1 || buttons === 4) && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)) {
      forgetPointer()
      if (settings.middle && (name === 'pointerdown' || point.time - lastMiddle > 500)) {
        lastMiddle = point.time
        fx.play('middle', point, 'middle')
      }
      return
    }
    if (name === 'pointermove') move(point, buttons)
    else if (name === 'pointerdown' && button === 0) press(point)
    else if (name === 'pointerup' && button === 0) release(point)
    else if (name === 'dblclick' && !consumed && settings.click) fx.play('double', point, 'scene')
    else if (name === 'click' && button === 0 && !consumed && event.kind !== 'INPUT') {
      combo = nextCombo(combo, point)
      const heading = event.kind === 'H1' && headings.find(({ art: [left, top, width, height] }) =>
        x >= left && x <= left + width && y >= top && y <= top + height)
      if (heading && settings.scene) fx.play(chapters[heading.slot - 1] ?? 'double', point, 'scene')
      else if (settings.combo && combo.count === 3) fx.play('combo', point, 'scene')
      else if (settings.click && event.detail <= 1) fx.play('click', point, 'tap')
    } else if (name === 'change' && event.kind === 'INPUT' && event.checked && settings.writing) {
      const [left, top, width, height] = event.box ?? [x, y, 0, 0]
      fx.play('reward', { x: left + width / 2, y: top + height / 2 }, 'task')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'document':
        reset()
        if (message.value.previous && settings.departure && available()) {
          fx.play('departure', center())
          entering = window.setTimeout(enter, 960)
        } else enter()
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'blur':
      case 'focus':
        forgetPointer()
        break
      case 'scroll':
        clearTimeout(dwell)
        fx.stop('trail', 'note')
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        caret = rows.at(-1)
        if (selected && settings.selection && available() && rows.length) {
          fx.play('selection', { ...center(), rows })
        }
        break
      }
      case 'celebrate':
        if (available() && settings.writing) {
          fx.play(message.value === 'save' ? 'save' : 'reward', { x: innerWidth * 0.81, y: 60 }, message.value)
        }
        break
      case 'event': {
        const e = message.value
        if (e.name === 'compositionstart') {
          composing = true
          forgetPointer()
          fx.clear()
        } else if (e.name === 'input' || e.name === 'beforeinput' || e.name === 'compositionend') {
          if (e.name === 'compositionend') composing = false
          if (settings.pause) {
            forgetPointer()
            fx.clear()
            mutedUntil = performance.now() + 1500
          } else if (settings.writing && e.name !== 'beforeinput' && available() && caret && !selected) {
            fx.play('type', { x: caret[0], y: caret[1] + caret[3] })
          }
        } else pointer(e)
        break
      }
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  if (settings.reduce) reduced.addEventListener('change', reset)
}
