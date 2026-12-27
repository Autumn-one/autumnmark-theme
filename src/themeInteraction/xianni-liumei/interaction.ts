import {
  circleIn,
  distance,
  flickFrom,
  nextCombo,
  type Sample
} from '../pointerPath'
import { type Point } from '../canvas'
import type { Heading, Input, Plugin } from './api'
import { type Spell, duration } from './effects'
import { clamp, PI } from './art'
import { player } from './player'

const holdDelay = 420
const loopWindow = 3000

export function interaction(api: Plugin, host: HTMLElement) {
  const options = api.settings
  const full = options.level === 'full'
  const fx = player(host, full)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const history: Sample[] = []
  let headings: Heading[] = []
  let press: Sample | undefined
  let dragged = false
  let skipClick = false
  let selected = false
  let composing = false
  let active = true
  let muteUntil = 0
  let combo: ReturnType<typeof nextCombo> | undefined
  let hold = 0
  let dwell = 0
  let entrance = 0
  let lastCircle = -Infinity
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastMiddle = -Infinity
  let lastRight = -Infinity
  const ready = () =>
    active &&
    !document.hidden &&
    !composing &&
    !(options.reduce && reduced.matches) &&
    performance.now() >= muteUntil
  const size = () => Math.min(innerWidth, innerHeight, 860) * (full ? 0.4 : 0.31)
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  function resetPointer() {
    clearTimeout(hold)
    clearTimeout(dwell)
    press = undefined
    dragged = false
    history.length = 0
    fx.drop('press')
    fx.drop('silk')
  }
  function reset() {
    resetPointer()
    clearTimeout(entrance)
    fx.clear()
    combo = undefined
    skipClick = false
    lastCircle = -Infinity
  }
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)

  function cast(kind: Spell, { x, y }: Point, radius: number, angle = 0, slot = 1) {
    fx.play({ kind, x, y, radius, angle, slot })
  }

  function boundary(leaving: boolean, slot = 1) {
    const kind = leaving ? 'departure' : 'arrival'
    if (options[kind] && ready()) cast(kind, center(), size(), 0, slot)
  }

  function move(point: Sample, buttons: number) {
    clearTimeout(dwell)
    if (fx.current('tap') === 'dwell') fx.drop('tap')
    if (press && buttons !== 1) resetPointer()
    if (buttons && (!press || buttons !== 1)) return
    if (press && !dragged) {
      if (distance(press, point) <= 6) return
      dragged = true
      skipClick = true
      clearTimeout(hold)
      fx.drop('press')
    }
    if (!press && options.dwell) {
      dwell = window.setTimeout(() => {
        if (ready() && !selected && !fx.current('cast')) cast('dwell', point, size() * 0.32)
      }, 2050)
    }
    const last = history.at(-1)
    if (last && distance(last, point) < 2) return
    while (history.length && point.time - history[0].time > loopWindow) history.shift()
    // Retain the beginning of slow circles on high-polling mice.
    if (history.length > 180) {
      const sparse = history.filter((_, i) => i % 2 === 0)
      history.splice(0, history.length, ...sparse)
    }
    history.push(point)
    if (options.circle && point.time - lastCircle > 720) {
      const loop = circleIn(history, true, loopWindow)
      if (loop) {
        lastCircle = point.time
        fx.drop('silk')
        fx.drop('tap')
        const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
        const radius = Math.min(size() * 1.3, Math.max(size() * 0.84, loop.radius * 1.58))
        fx.play({ ...loop, kind, angle: loop.origin, radius, path: loop.trace })
        api.send('cue', 'circle')
        history.length = 0
        return
      }
    }
    if (point.time - lastCircle < 460) return
    if (press ? options.stroke : options.hover) {
      const path = history.filter((sample) => point.time - sample.time < (press ? 450 : 220))
      if (path.length > 1) fx.play({ ...point, radius: 0, kind: press ? 'stroke' : 'hover', path })
    }
    if (options.flick && !press && point.time - lastFlick > 480 && !fx.current('cast')) {
      const start = flickFrom(history, 2.1)
      if (start) {
        lastFlick = point.time
        cast(
          'flick',
          point,
          Math.min(size(), distance(start, point)),
          Math.atan2(point.y - start.y, point.x - start.x)
        )
      }
    }
  }

  function down(point: Sample) {
    resetPointer()
    press = point
    skipClick = false
    history.push(point)
    if (options.charge) {
      hold = window.setTimeout(() => {
        if (press === point && ready() && !dragged && !selected) {
          cast('charge', point, size() * 0.59)
        }
      }, holdDelay)
    }
  }

  function release(point: Sample) {
    const start = press
    const age = start ? point.time - start.time - holdDelay : -1
    if (start && (dragged || distance(start, point) > 6)) {
      skipClick = true
    } else if (options.charge && age >= 0 && !selected) {
      skipClick = true
      combo = undefined
      fx.play({ ...point, kind: 'release', radius: size(), power: clamp(age / duration.charge) })
      api.send('cue', 'scene')
    }
    clearTimeout(hold)
    fx.drop('press')
    press = undefined
    history.length = 0
  }

  function click(point: Sample, e: Input) {
    if (skipClick || e.kind === 'INPUT') return
    const cover =
      options.scene &&
      headings.find(
        ({ art: [x, y, w, h] }) =>
          point.x >= x + w * 0.44 && point.x <= x + w && point.y >= y && point.y <= y + h
      )
    if (cover) {
      cast('scene', point, size() * 0.72, 0, cover.slot)
      api.send('cue', 'story')
      return
    }
    if (options.combo) {
      combo = nextCombo(combo, point)
      if (combo.count === 3) {
        fx.drop('tap')
        cast('combo', point, size() * 0.91)
        api.send('cue', 'scene')
        return
      }
    }
    if (options.click && e.detail <= 1 && !selected) {
      cast('click', point, Math.min(104, size() * 0.44))
      api.send('cue', 'tap')
    }
  }

  function input(e: Input) {
    const { name, x, y, buttons, button } = e
    const time = performance.now()
    const point = { x, y, time }
    if (
      name === 'compositionstart' ||
      name === 'compositionend' ||
      name === 'beforeinput' ||
      name === 'input'
    ) {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (options.pause || composing) {
        reset()
        if (options.pause) muteUntil = time + 1500
      }
      return
    }
    if (
      name === 'pointercancel' ||
      name === 'dragstart' ||
      e.modified ||
      e.shift ||
      !e.active ||
      e.device === 'touch'
    ) {
      resetPointer()
      return
    }
    if (!ready()) return
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (name === 'pointerleave') {
        resetPointer()
        if (fx.current('tap') === 'flick') fx.drop('tap')
      }
      if (!buttons) boundary(name === 'pointerleave')
      return
    }
    if (name === 'pointermove') {
      move(point, buttons)
      return
    }
    if (name === 'wheel') {
      resetPointer()
      if (options.wheel && (e.dy || e.dx) && time - lastWheel > 158) {
        lastWheel = time
        cast('wheel', point, size() * 0.61, Math.sign(e.dy || e.dx))
        api.send('cue', 'wheel')
      }
      return
    }
    if (name === 'change' && options.writing && e.checked && e.box) {
      const [left, top, width, height] = e.box
      cast('reward', { x: left + width / 2, y: top + height / 2 }, size() * 0.42)
      api.send('cue', 'task')
    }
    if (button === 1 && options.middle && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      resetPointer()
      if (name === 'pointerdown' || time - lastMiddle > 420) {
        lastMiddle = time
        cast('middle', point, size())
        api.send('cue', 'middle')
      }
    } else if (
      button === 2 &&
      options.click &&
      (name === 'pointerdown' || name === 'contextmenu')
    ) {
      resetPointer()
      if (name === 'pointerdown' || time - lastRight > 480) {
        lastRight = time
        cast('context', point, size() * 0.67, x > innerWidth * 0.25 ? -PI / 2 : 0)
        api.send('cue', 'tap')
      }
    } else if (button === 0) {
      if (name === 'pointerdown') down(point)
      if (name === 'pointerup') release(point)
      if (name === 'click') click(point, e)
      if (name === 'dblclick' && options.click && !skipClick) cast('double', point, size() * 0.46)
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'active':
        active = value === true
        if (!active) reset()
        break
      case 'blur':
      case 'scroll':
        resetPointer()
        fx.drop('selection')
        break
      case 'event':
        input(value)
        break
      case 'layout':
        headings = value.headings
        break
      case 'selection':
        selected = !value.collapsed
        if (selected) {
          clearTimeout(hold)
          fx.drop('press')
        }
        if (selected && options.selection && ready() && value.rows.length) {
          fx.play({ ...center(), kind: 'selection', radius: 0, rows: value.rows.slice(0, 38) })
        } else fx.drop('selection')
        break
      case 'document':
        reset()
        selected = false
        composing = false
        muteUntil = 0
        if (value.previous) boundary(true, value.slot)
        entrance = window.setTimeout(
          () => boundary(false, headings[0]?.slot),
          value.previous && options.departure ? 930 : 70
        )
        break
      case 'focus':
        boundary(false)
        break
      case 'celebrate':
        if (options.writing && ready()) {
          cast(
            value === 'save' ? 'save' : 'reward',
            { x: innerWidth / 2, y: 58 },
            value === 'save' ? innerWidth * 0.36 : 86
          )
          api.send('cue', value)
        }
        break
    }
  })
}
