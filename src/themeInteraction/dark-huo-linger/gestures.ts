import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Point } from '../canvas'
import type { Input, Plugin } from './main'
import { clamp } from './ornaments'
import { stage } from './stage'

const hold = 420
const loopWindow = 5200
const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

export function interact(api: Plugin, host: HTMLElement) {
  const options = api.settings
  const fx = stage(host, options.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  let active: boolean | 'hidden' = true
  let composing = false
  let selected = false
  let caret: Point | undefined
  let press: Sample | undefined
  let dragged = false
  let chargeTimer = 0
  let restTimer = 0
  let flickTimer = 0
  let entryTimer = 0
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastWheel = -Infinity
  let lastMiddle = -Infinity
  let lastCircle = -Infinity
  let lastSpin = 0
  let lastInput = -Infinity
  let skipClick = false

  const canPlay = (explicit = false) =>
    (active === true || (explicit && active !== 'hidden')) &&
    !document.hidden &&
    !composing &&
    options.level !== 'off' &&
    !(options.reduce && reduced.matches)
  const allowed = (explicit = false) =>
    canPlay(explicit) && (!options.pause || performance.now() - lastInput > 1500)

  function cancelPress() {
    clearTimeout(chargeTimer)
    fx.remove('charge')
    press = undefined
    dragged = false
  }

  function cancelMotion() {
    clearTimeout(restTimer)
    clearTimeout(flickTimer)
    path.length = 0
    fx.remove('dwell')
    fx.clearTrail()
  }

  function reset() {
    clearTimeout(entryTimer)
    cancelPress()
    cancelMotion()
    combo = undefined
    caret = undefined
    selected = false
    skipClick = false
    lastInput = lastCircle = lastWheel = lastMiddle = -Infinity
    composing = false
    fx.clear()
  }

  function move(event: Input, p: Sample) {
    const previous = path.at(-1)
    if (previous && p.time - previous.time > 620) cancelMotion()
    else if (previous && distance(previous, p) < 3) return
    if (press && !event.buttons) cancelPress()
    if (event.buttons > 1) return
    if (press && !dragged) {
      if (distance(press, p) < 6) return
      clearTimeout(chargeTimer)
      fx.remove('charge')
      dragged = skipClick = true
      combo = undefined
      path.push(press)
    }
    if (event.buttons && selected) return
    clearTimeout(restTimer)
    clearTimeout(flickTimer)
    fx.remove('dwell')
    while (path.length && p.time - path[0].time > loopWindow) path.shift()
    if (path.length >= 224) path.splice(0, 112, ...path.slice(0, 112).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = options.circle ? circleIn(path, false, loopWindow) : undefined
    if (loop) {
      cancelPress()
      cancelMotion()
      skipClick = true
      if (p.time - lastCircle < 790 && loop.spin === lastSpin) return
      lastCircle = p.time
      lastSpin = loop.spin
      fx.remove('flick')
      fx.cast(loop, { kind: 'circle', spin: loop.spin }, Math.min(1.4, 0.96 + loop.radius / 415))
      api.send('cue', 'circle')
      return
    }
    if (event.buttons ? options.stroke : options.hover) fx.follow(p, !!event.buttons)
    if (event.buttons) return
    if (options.dwell) {
      restTimer = window.setTimeout(() => {
        if (allowed() && !selected && !fx.has('circle')) fx.cast(p, { kind: 'dwell' })
      }, 2100)
    }
    const start = options.flick ? flickFrom(path) : undefined
    if (start) {
      flickTimer = window.setTimeout(() => {
        if (allowed() && !fx.has('circle') && !fx.has('middle')) {
          fx.cast(p, { kind: 'flick', angle: Math.atan2(p.y - start.y, p.x - start.x) })
        }
      }, 56)
    }
  }

  function down(e: Input, p: Sample) {
    cancelMotion()
    cancelPress()
    skipClick = false
    if (e.button !== 0) return
    press = p
    if (options.charge) {
      chargeTimer = window.setTimeout(() => {
        if (allowed() && press && !selected) fx.cast(p, { kind: 'charge' })
      }, hold)
    }
  }

  function up(p: Sample) {
    if (!press) return
    const start = press
    const moved = dragged || distance(start, p) >= 6
    const charged = options.charge && p.time - start.time >= hold && !selected
    cancelPress()
    path.length = 0
    skipClick = moved || charged
    if (moved) return
    if (charged) {
      combo = undefined
      const power = clamp((p.time - start.time - hold) / 1100)
      fx.cast(start, { kind: 'release', power }, 0.75 + power * 0.46)
      api.send('cue', 'scene')
    } else if (options.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        skipClick = true
        fx.cast(p, { kind: 'combo' }, combo.count === 5 ? 1.36 : 1)
        api.send('cue', 'scene')
      }
    }
  }

  function input(e: Input) {
    if (e.name === 'compositionstart') {
      cancelPress()
      cancelMotion()
      composing = true
      return
    }
    if (e.name === 'compositionend') composing = false
    if (e.name === 'input' || e.name === 'compositionend' || e.name === 'beforeinput') {
      lastInput = performance.now()
      clearTimeout(restTimer)
      if (options.writing && e.active && canPlay() && caret && e.name !== 'beforeinput') {
        fx.cast(caret, { kind: 'writing' })
      }
      return
    }
    const explicit = [
      'pointerdown',
      'pointerup',
      'mousedown',
      'mouseup',
      'auxclick',
      'click',
      'contextmenu',
      'dblclick'
    ].includes(e.name)
    if (e.name === 'pointercancel' || e.name === 'dragstart' || e.modified || e.shift || !allowed(explicit)) {
      cancelPress()
      cancelMotion()
      return
    }
    if (e.device === 'touch' || (!e.active && e.name === 'pointermove')) return
    const p = { x: e.x, y: e.y, time: performance.now() }
    // Native autoscroll can cancel pointer events after the initial middle press.
    if (e.button === 1 && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(e.name)) {
      cancelPress()
      cancelMotion()
      if (options.middle && (e.name === 'pointerdown' || (p.time - lastMiddle > 500 && !fx.has('middle')))) {
        lastMiddle = p.time
        fx.cast(p, { kind: 'middle' })
        api.send('cue', 'middle')
      }
      return
    }
    switch (e.name) {
      case 'pointerenter':
        if (options.arrival && !e.buttons) fx.cast(p, { kind: 'arrival' })
        break
      case 'pointerleave':
        cancelMotion()
        cancelPress()
        combo = undefined
        fx.remove('flick')
        if (options.departure && !e.buttons) fx.cast(p, { kind: 'departure' })
        break
      case 'pointermove':
        move(e, p)
        break
      case 'pointerdown':
        down(e, p)
        break
      case 'pointerup':
        if (e.button === 0) up(p)
        break
      case 'contextmenu':
        cancelPress()
        cancelMotion()
        if (options.click) {
          fx.cast({ x: p.x - 40, y: p.y - 27 }, { kind: 'context' })
          api.send('cue', 'tap')
        }
        break
      case 'click':
        if (e.kind === 'INPUT') {
          if (options.writing && e.checked) {
            fx.cast(p, { kind: 'task' })
            api.send('cue', 'task')
          }
        } else if (!skipClick && e.detail <= 1 && e.button === 0) {
          if (options.scene && e.kind === 'H1') fx.cast(p, { kind: 'scene' })
          else if (options.scene && e.kind?.startsWith('H')) fx.cast(p, { kind: 'heading' })
          else if (options.click) fx.cast(p, { kind: 'click' })
          else return
          api.send('cue', 'tap')
        }
        skipClick = false
        break
      case 'dblclick':
        if (options.click) fx.cast(p, { kind: 'double' })
        break
      case 'wheel': {
        cancelPress()
        cancelMotion()
        const delta = e.dy || e.dx
        if (options.wheel && delta && p.time - lastWheel > 345) {
          lastWheel = p.time
          fx.cast(p, { kind: 'wheel', spin: Math.sign(delta) })
          api.send('cue', 'wheel')
        }
        break
      }
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'event':
        input(value)
        break
      case 'active':
        active = value
        if (active !== true) reset()
        break
      case 'blur':
        reset()
        break
      case 'document':
        reset()
        if (!canPlay()) return
        if (value.previous && options.departure) {
          fx.cast(center(), { kind: 'departure', spin: value.slot % 2 ? 1 : -1 })
        }
        if (options.arrival) {
          entryTimer = window.setTimeout(
            () => {
              if (allowed()) fx.cast(center(), { kind: 'arrival' })
            },
            value.previous && options.departure ? 460 : 0
          )
        }
        break
      case 'focus':
        if (options.scene && allowed()) fx.cast(center(), { kind: 'scene', spin: -1 })
        break
      case 'selection': {
        selected = !value.collapsed
        const row = value.rows.at(-1)
        caret = row ? { x: row[0] + row[2], y: row[1] + row[3] / 2 } : undefined
        if (selected) {
          cancelPress()
          cancelMotion()
          if (row && options.selection && allowed()) {
            fx.cast({ x: row[0] + row[2] / 2, y: row[1] + row[3] }, { kind: 'selection', span: row[2] })
          }
        }
        break
      }
      case 'celebrate':
        if (canPlay() && options.writing) {
          fx.cast(value === 'save' ? { x: innerWidth - 85, y: 94 } : center(), { kind: value })
          api.send('cue', value)
        }
        break
      case 'scroll':
        cancelMotion()
        break
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
}
