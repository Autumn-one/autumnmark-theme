import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import { chapters, duration, type Box, type Heading, type Input, type Plugin } from './host'
import { player } from './player'

const holdDelay = 400
const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

export function record(path: Sample[], point: Sample) {
  const last = path.at(-1)
  if (last && point.time - last.time > 620) path.length = 0
  if (path.length && last && distance(point, last) < 2) return
  // Preserve the beginning of a slow loop even on high-polling-rate mice.
  if (path.length >= 288) path.splice(0, path.length, ...path.filter((_, i) => i % 2 === 0))
  path.push(point)
}

export function interaction(api: Plugin, host: HTMLElement) {
  const { settings } = api
  const fx = player(api, host)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  let headings: Heading[] = []
  let active = true
  let composing = false
  let quietUntil = 0
  let selected = false
  let caret: Box | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let press: Sample | undefined
  let consumed = false
  let dragged = false
  let hold = 0
  let dwell = 0
  let enterTimer = 0
  let lastRight = -Infinity
  let lastMiddle = -Infinity
  let lastFlick = -Infinity

  const ready = () => active && !document.hidden && settings.level !== 'off' &&
    !(settings.reduce && reduced.matches) && !composing && performance.now() >= quietUntil

  function cancelHold() {
    clearTimeout(hold)
    if (fx.current() === 'charge') fx.stop('spell')
  }

  function forget() {
    cancelHold()
    clearTimeout(dwell)
    if (press) consumed = true
    press = undefined
    path.length = 0
    combo = undefined
    fx.stop('trail', 'flick')
  }

  function reset() {
    clearTimeout(enterTimer)
    enterTimer = 0
    forget()
    fx.clear()
    selected = composing = false
    quietUntil = 0
    caret = undefined
    lastRight = lastMiddle = lastFlick = -Infinity
  }

  function enter() {
    enterTimer = 0
    if (settings.arrival && ready()) fx.play('arrival', center())
  }

  function move(p: Sample, buttons: number) {
    if (buttons > 1) return
    if (press && !buttons) forget()
    clearTimeout(dwell)
    if (press && !dragged) {
      if (distance(press, p) <= 7) return
      cancelHold()
      consumed = dragged = true
      combo = undefined
    }
    record(path, p)
    const loop = settings.circle ? circleIn(path, false, 3600) : undefined
    if (loop) {
      forget()
      fx.play(loop.spin > 0 ? 'circle' : 'reverseCircle', loop, 'circle')
      return
    }
    const tail = () => path.slice(-32).filter(point => p.time - point.time < 360)
    if (buttons) {
      if (settings.stroke && press && !selected) fx.play('stroke', { ...p, path: tail() })
      return
    }
    const fast = settings.flick && p.time - lastFlick > 510 ? flickFrom(path) : undefined
    if (fast) {
      lastFlick = p.time
      fx.play('flick', { ...p, angle: Math.atan2(p.y - fast.y, p.x - fast.x) })
    }
    if (settings.hover) fx.play('hover', { ...p, path: tail() })
    if (settings.dwell) {
      dwell = window.setTimeout(() => {
        if (ready() && !press && !selected && !fx.current()) fx.play('dwell', p)
      }, 1550)
    }
  }

  function down(p: Sample) {
    clearTimeout(dwell)
    cancelHold()
    fx.stop('trail', 'flick')
    path.length = 0
    path.push(p)
    press = p
    consumed = dragged = false
    if (settings.charge) {
      hold = window.setTimeout(() => {
        if (ready() && press && !selected && !dragged) {
          consumed = true
          fx.play('charge', press)
        }
      }, holdDelay)
    }
  }

  function up(p: Sample) {
    if (!press) return
    const from = press
    press = undefined
    clearTimeout(hold)
    path.length = 0
    const elapsed = p.time - from.time
    if (dragged || distance(p, from) > 7 || (selected && elapsed >= holdDelay)) {
      cancelHold()
      consumed = true
    } else if (settings.charge && (elapsed >= holdDelay || fx.current() === 'charge')) {
      consumed = true
      combo = undefined
      const power = Math.min(1, Math.max(0, (elapsed - holdDelay) / duration.charge))
      fx.play('release', { ...from, power }, 'scene')
    }
  }

  function pointer(e: Input) {
    const { x, y, buttons, button, name } = e
    const p = { x, y, time: performance.now() }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift) {
      forget()
      return
    }
    if (name === 'pointerleave') {
      clearTimeout(enterTimer)
      enterTimer = 0
      forget()
      if (settings.departure && ready()) fx.play('departure', center())
      return
    }
    if (!ready()) return
    if (name === 'pointerenter') {
      if (!enterTimer) enter()
    } else if (name === 'wheel') {
      forget()
      const delta = Math.abs(e.dy) >= Math.abs(e.dx) ? e.dy : e.dx
      if (settings.wheel && delta) fx.play('wheel', { ...p, power: Math.sign(delta) }, 'wheel')
    } else if (name === 'change' && e.kind === 'INPUT' && e.checked && settings.writing) {
      const [left, top, w, h] = e.box ?? [x, y, 0, 0]
      fx.play('reward', { x: left + w / 2, y: top + h / 2 }, 'task')
    } else if (e.device === 'touch') return
    else if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      forget()
      if (settings.click && (name === 'pointerdown' || p.time - lastRight > 700)) {
        lastRight = p.time
        fx.play('context', p, 'tap')
      }
    } else if ((button === 1 || buttons === 4) && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)) {
      // Chromium may begin autoscrolling before it dispatches auxclick.
      forget()
      if (settings.middle && (name === 'pointerdown' || p.time - lastMiddle > 600)) {
        lastMiddle = p.time
        fx.play('middle', p, 'middle')
      }
    } else if (name === 'pointermove') move(p, buttons)
    else if (name === 'pointerdown' && button === 0) down(p)
    else if (name === 'pointerup' && button === 0) up(p)
    else if (name === 'dblclick' && !consumed && settings.click) fx.play('double', p, 'scene')
    else if (name === 'click' && button === 0 && !consumed && e.kind !== 'INPUT') {
      combo = nextCombo(combo, p)
      const heading = e.kind === 'H1' && headings.find(({ art: [a, b, w, h] }) => x >= a && y >= b && x <= a + w && y <= b + h)
      if (heading && settings.scene) fx.play(chapters[heading.slot - 1] ?? 'click', p, 'scene')
      else if (settings.combo && combo.count === 3) fx.play('combo', p, 'scene')
      else if (settings.click && e.detail <= 1) fx.play('click', p, 'tap')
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
        if (message.value.previous && settings.departure && ready()) {
          fx.play('departure', center())
          enterTimer = window.setTimeout(enter, 1190)
        } else enter()
        break
      case 'blur':
      case 'focus':
        forget()
        break
      case 'scroll':
        clearTimeout(dwell)
        fx.stop('trail', 'writing')
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        caret = rows.at(-1)
        if (selected && settings.selection && ready() && rows.length) fx.play('selection', { ...center(), rows })
        break
      }
      case 'celebrate':
        if (settings.writing && ready()) {
          fx.play(message.value === 'save' ? 'save' : 'reward', { x: innerWidth * 0.8, y: 68 }, message.value)
        }
        break
      case 'event': {
        const { name } = message.value
        if (name === 'compositionstart') {
          composing = true
          forget()
          fx.clear()
        } else if (name === 'input' || name === 'beforeinput' || name === 'compositionend') {
          if (name === 'compositionend') composing = false
          if (settings.pause) {
            forget()
            fx.clear()
            quietUntil = performance.now() + 1500
          } else if (settings.writing && name !== 'beforeinput' && ready() && caret && !selected) {
            fx.play('type', { x: caret[0], y: caret[1] + caret[3] })
          }
        } else pointer(message.value)
        break
      }
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  if (settings.reduce) reduced.addEventListener('change', reset)
}
