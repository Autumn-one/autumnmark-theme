import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input, type Rect } from './api'
import { clamp } from './art'
import { chapters, moves } from './effects'
import { stage } from './stage'

export function interact() {
  const fx = stage()
  const settings = api.settings
  const path: Sample[] = []
  const holdDelay = 340
  const loopDuration = 2800
  let headings: Heading[] = []
  let active = true
  let composing = false
  let selected = false
  let caret: Rect | undefined
  let mutedUntil = 0
  let holdTimer = 0
  let restTimer = 0
  let press: Sample | undefined
  let rest: Sample | undefined
  let charging = false
  let dragged = false
  let suppressClick = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastMiddle = -Infinity
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastCircle: { direction: string; time: number } | undefined
  const available = () => active && !document.hidden && !composing && !(settings.reduce && reduced.matches)
  const ready = () => available() && performance.now() >= mutedUntil

  function cancelHold() {
    clearTimeout(holdTimer)
    if (charging) fx.clear('cast')
    charging = false
  }

  function clearPath() {
    clearTimeout(restTimer)
    rest = undefined
    path.length = 0
    fx.clear('trail')
  }

  function reset() {
    clearPath()
    cancelHold()
    press = undefined
    lastCircle = undefined
    combo = undefined
    dragged = false
    suppressClick = false
    selected = false
    caret = undefined
    fx.reset()
  }

  function boundary(kind: 'arrival' | 'departure', x: number, y: number, delay = 0) {
    if (!settings[kind]) return
    const inset = Math.min(150, innerWidth * 0.22, innerHeight * 0.23)
    const point = {
      x: Math.min(innerWidth - inset, Math.max(inset, x)),
      y: Math.min(innerHeight - inset, Math.max(inset, y))
    }
    fx.cast(kind, point, kind, { delay })
  }

  function move(point: Sample, buttons: number) {
    if (buttons) {
      if (buttons !== 1 || !press || selected) return
      if (!dragged && distance(point, press) < 7) return
      cancelHold()
      dragged = true
      suppressClick = true
      combo = undefined
    } else if (press) {
      cancelHold()
      press = undefined
    }
    if (!buttons && settings.dwell && (!rest || distance(rest, point) > 7)) {
      rest = point
      clearTimeout(restTimer)
      restTimer = window.setTimeout(() => {
        if (ready() && !selected && !press && !fx.casting()) fx.cast('dwell', point)
      }, 960)
    }
    const prev = path.at(-1)
    if (prev && distance(point, prev) < 3) return
    if (buttons ? settings.stroke : settings.hover) fx.follow(point, !!buttons)
    if (!settings.circle && !settings.flick) return
    if (prev && point.time - prev.time > 430) path.length = 0
    while (path.length && point.time - path[0].time > loopDuration) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(point)
    const loop = settings.circle ? circleIn(path, true, loopDuration) : undefined
    if (loop) {
      clearPath()
      const direction = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      if (lastCircle?.direction === direction && point.time - lastCircle.time < 990) return
      lastCircle = { direction, time: point.time }
      fx.clear('small')
      fx.cast(direction, loop, 'cast', {
        angle: loop.origin,
        trace: loop.trace,
        radius: Math.max(moves[direction].radius, loop.radius * 1.5)
      })
      api.send('cue', 'circle')
      return
    }
    if (!buttons && settings.flick && !fx.casting() && point.time - lastFlick > 410) {
      const from = flickFrom(path)
      if (from) {
        lastFlick = point.time
        fx.cast('flick', point, 'small', { angle: Math.atan2(point.y - from.y, point.x - from.x) })
      }
    }
  }

  function tap(event: Input, point: Sample) {
    if (suppressClick) {
      suppressClick = false
      return
    }
    if (event.kind === 'INPUT') {
      if (event.checked && settings.writing) {
        fx.cast('reward', point)
        api.send('cue', 'task')
      }
      return
    }
    if (selected) return
    const heading = headings.find(
      ({ art: [x, y, w, h] }) => point.x >= x + 0.46 * w && point.x <= x + w && point.y >= y && point.y <= y + h
    )
    if (settings.scene && heading) {
      const [x, y, w, h] = heading.art
      combo = undefined
      fx.cast(chapters[heading.slot - 1] ?? 'grove', { x: x + w * 0.53, y: y + h * 0.55 }, 'cast')
      api.send('cue', 'scene')
      api.send('cue', 'story')
      return
    }
    if (settings.combo) combo = nextCombo(combo, point)
    if (combo?.count === 3) {
      combo = undefined
      fx.cast('combo', point)
      api.send('cue', 'scene')
    } else if (settings.click) {
      fx.cast('click', point)
      api.send('cue', 'tap')
    }
  }

  function handle(event: Input) {
    const { name, x, y, buttons, button } = event
    const time = performance.now()
    const point = { x, y, time }
    if (['compositionstart', 'compositionend', 'beforeinput', 'input'].includes(name)) {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (settings.pause) mutedUntil = time + 1500
      if (settings.pause || composing) reset()
      else if (name === 'input' && ready() && settings.writing && caret) {
        fx.cast('writing', { x: caret[0], y: caret[1] })
      }
      return
    }
    if (
      !ready() ||
      event.modified ||
      event.shift ||
      event.device === 'touch' ||
      name === 'dragstart' ||
      name === 'pointercancel'
    ) {
      clearPath()
      cancelHold()
      press = undefined
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      clearPath()
      if (name === 'pointerleave') {
        cancelHold()
        press = undefined
        combo = undefined
        fx.clear('small')
      }
      if (event.active && !buttons) boundary(name === 'pointerenter' ? 'arrival' : 'departure', x, y)
      return
    }
    if (button === 1 && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)) {
      if (!settings.middle || (name !== 'pointerdown' && time - lastMiddle < 550)) return
      lastMiddle = time
      clearPath()
      cancelHold()
      press = undefined
      fx.cast('middle', point, 'cast')
      api.send('cue', 'middle')
      return
    }
    switch (name) {
      case 'pointermove':
        move(point, buttons)
        break
      case 'pointerdown':
        clearPath()
        cancelHold()
        dragged = false
        suppressClick = false
        press = undefined
        if (button !== 0 || event.kind === 'INPUT') return
        press = point
        if (settings.charge) {
          holdTimer = window.setTimeout(() => {
            if (press !== point || selected || !ready()) return
            charging = true
            suppressClick = true
            fx.cast('charge', point, 'cast')
          }, holdDelay)
        }
        break
      case 'pointerup': {
        const start = press
        const release = charging && start && !selected && distance(point, start) < 7
        cancelHold()
        press = undefined
        path.length = 0
        if (release) {
          const power = clamp((time - start.time - holdDelay) / moves.charge.duration)
          fx.cast('release', point, 'cast', { radius: moves.release.radius * (1 + 0.66 * power) })
          api.send('cue', 'scene')
        }
        break
      }
      case 'click':
        if (button === 0) tap(event, point)
        break
      case 'dblclick':
      case 'contextmenu':
        if (settings.click && (name === 'contextmenu' || !suppressClick)) {
          fx.cast(name === 'contextmenu' ? 'context' : 'double', point, 'cast')
          api.send('cue', 'tap')
        }
        break
      case 'wheel':
        clearPath()
        cancelHold()
        press = undefined
        if (settings.wheel && !buttons && (event.dx || event.dy) && time - lastWheel > 190) {
          lastWheel = time
          fx.cast('wheel', point, 'wheel', { angle: Math.sign(event.dy || event.dx) })
          api.send('cue', 'wheel')
        }
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'event':
        handle(value)
        break
      case 'layout':
        headings = value.headings
        break
      case 'active':
        active = value === true
        if (!active) reset()
        break
      case 'blur':
        composing = false
        reset()
        break
      case 'selection':
        selected = !value.collapsed && value.rows.length > 0
        caret = value.collapsed ? value.rows[0] : undefined
        if (selected) {
          cancelHold()
          clearPath()
          if (settings.selection && ready()) fx.selection(value.rows)
        } else fx.clear('selection')
        break
      case 'scroll':
        clearPath()
        fx.clear('selection')
        break
      case 'document':
        reset()
        mutedUntil = 0
        composing = false
        if (!available()) return
        if (value.previous) boundary('departure', innerWidth * 0.68, innerHeight * 0.53)
        boundary('arrival', innerWidth * 0.37, innerHeight * 0.46, value.previous && settings.departure ? 680 : 0)
        break
      case 'focus':
        if (ready()) boundary('arrival', innerWidth * 0.5, innerHeight * 0.52)
        break
      case 'celebrate':
        if (settings.writing && available()) {
          fx.cast(value === 'save' ? 'save' : 'reward', { x: innerWidth * 0.76, y: 104 })
          api.send('cue', value)
        }
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
}
