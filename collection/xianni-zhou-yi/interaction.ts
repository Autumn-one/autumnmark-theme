import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input } from './api'
import { clamp } from './art'
import { chapters, durations, type Effect } from './effects'
import { createStage } from './stage'

export function interact() {
  const stage = createStage()
  const options = api.settings
  const full = options.level === 'full'
  const available = () => active && !document.hidden && !(options.reduce && reduced.matches) && !composing
  const ready = () => available() && performance.now() >= mutedUntil
  const cue = (name: string) => api.send('cue', name)
  const path: Sample[] = []
  let active = true
  let composing = false
  let mutedUntil = 0
  let selected = false
  let headings: Heading[] = []
  let press: Sample | undefined
  let rest: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let suppressClick = false
  let holdTimer = 0
  let restTimer = 0
  let charging = false
  let previousMiddle = -Infinity
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastCircle: { kind: Effect; time: number } | undefined
  let castUntil = 0
  const holdDelay = 340

  function cancelPress() {
    clearTimeout(holdTimer)
    press = undefined
    if (charging) stage.clear('cast')
    charging = false
  }
  function cancelPath() {
    clearTimeout(restTimer)
    rest = undefined
    path.length = 0
    stage.clear('trail')
  }
  function reset() {
    cancelPress()
    cancelPath()
    stage.reset()
    castUntil = 0
    lastCircle = undefined
    combo = undefined
    selected = false
    suppressClick = false
  }
  function boundary(kind: 'arrival' | 'departure', x: number, y: number, delay = 0, transition = false) {
    if (!options[kind]) return
    const margin = Math.min(140, innerWidth * .2, innerHeight * .23)
    const point = {
      x: Math.max(margin, Math.min(innerWidth - margin, x)),
      y: Math.max(margin, Math.min(innerHeight - margin, y)),
    }
    stage.cast(kind, point, { channel: transition ? 'transition' : 'edge', delay })
  }
  function move(point: Sample, buttons: number) {
    if (buttons) {
      if (buttons !== 1 || !press || selected || distance(point, press) < 7) return
      suppressClick = true
      combo = undefined
      clearTimeout(holdTimer)
      if (charging) stage.clear('cast')
      charging = false
      if (options.stroke) stage.follow(point, true)
      return
    }
    if (press) cancelPress()
    if (options.dwell && (!rest || distance(point, rest) > 7)) {
      clearTimeout(restTimer)
      rest = point
      restTimer = window.setTimeout(() => {
        if (ready() && !selected && performance.now() > castUntil) stage.cast('dwell', point)
      }, 840)
    }
    const last = path.at(-1)
    if (last && distance(last, point) < 3) return
    if (options.hover) stage.follow(point, false)
    if (!options.circle && !options.flick) return
    if (last && point.time - last.time > 320) path.length = 0
    while (path.length && point.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(point)
    const loop = options.circle ? circleIn(path, true) : undefined
    if (loop) {
      cancelPath()
      const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      if (lastCircle?.kind === kind && point.time - lastCircle.time < 1050) return
      lastCircle = { kind, time: point.time }
      castUntil = point.time + durations[kind]
      stage.clear('attack')
      stage.cast(kind, loop, {
        channel: 'cast', angle: loop.origin, trace: loop.trace,
        radius: Math.max(full ? 255 : 189, loop.radius * 1.78),
      })
      cue('circle')
      return
    }
    if (!options.flick || point.time - lastFlick < 420 || point.time < castUntil) return
    const from = flickFrom(path)
    if (from) {
      lastFlick = point.time
      stage.cast('flick', point, { angle: Math.atan2(point.y - from.y, point.x - from.x) })
    }
  }
  function click(event: Input, point: Sample) {
    if (suppressClick) {
      suppressClick = false
      return
    }
    if (event.kind === 'INPUT') {
      if (options.writing && event.checked) {
        stage.cast('reward', point)
        cue('task')
      }
      return
    }
    if (selected) return
    const heading = headings.find(({ art: [x, y, w, h] }) =>
      point.x >= x + w * .46 && point.x <= x + w && point.y >= y && point.y <= y + h)
    if (options.scene && heading) {
      stage.cast(chapters[heading.slot - 1] ?? 'arrival', point, { name: 'scene', channel: 'cast' })
      cue('scene')
      cue('story')
      return
    }
    if (options.combo) combo = nextCombo(combo, point)
    if (combo && combo.count >= 3) {
      stage.cast('combo', point)
      combo = undefined
      cue('tap')
    } else if (options.click) {
      stage.cast('click', point)
      cue('tap')
    }
  }
  function handle(event: Input) {
    const { name, x, y, buttons, button } = event
    const time = performance.now()
    const point = { x, y, time }
    if (['input', 'beforeinput', 'compositionstart', 'compositionend'].includes(name)) {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (options.pause) mutedUntil = time + 1500
      if (options.pause || composing) reset()
      return
    }
    if (!ready() || event.modified || event.shift || event.device === 'touch' ||
        name === 'pointercancel' || name === 'dragstart') {
      cancelPress()
      cancelPath()
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (name === 'pointerleave') {
        cancelPress()
        cancelPath()
        combo = undefined
        stage.clear('attack', 'flick')
      }
      if (event.active && !buttons) boundary(name === 'pointerenter' ? 'arrival' : 'departure', x, y)
      return
    }
    if (button === 1 && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)) {
      if (!options.middle || (name !== 'pointerdown' && time - previousMiddle < 450)) return
      cancelPress()
      cancelPath()
      previousMiddle = time
      castUntil = time + durations.middle
      stage.cast('middle', point, { channel: 'cast' })
      cue('middle')
      return
    }
    switch (name) {
      case 'pointermove':
        move(point, buttons)
        break
      case 'pointerdown':
        cancelPath()
        cancelPress()
        suppressClick = false
        if (button !== 0) break
        press = point
        if (options.charge && event.kind !== 'INPUT') {
          holdTimer = window.setTimeout(() => {
            if (!press || !ready() || selected) return
            suppressClick = true
            charging = true
            stage.cast('charge', point, { channel: 'cast' })
          }, holdDelay)
        }
        break
      case 'pointerup': {
        const release = charging && press && distance(press, point) < 7 && !selected
        const power = press ? clamp((time - press.time - holdDelay) / durations.charge) : 0
        cancelPress()
        if (release) {
          castUntil = time + durations.release
          stage.cast('release', point, { channel: 'cast', radius: (full ? 245 : 165) * (1 + power * .66), power })
          cue('scene')
        }
        break
      }
      case 'click':
        if (button === 0) click(event, point)
        break
      case 'contextmenu':
      case 'dblclick':
        if (options.click && (name === 'contextmenu' || !suppressClick)) {
          stage.cast(name === 'contextmenu' ? 'context' : 'double', point)
          cue('tap')
        }
        break
      case 'wheel':
        cancelPress()
        cancelPath()
        if (!options.wheel || buttons || !(event.dy || event.dx) || time - lastWheel < 220) break
        lastWheel = time
        stage.cast('wheel', point, { channel: 'scroll', angle: Math.sign(event.dy || event.dx) })
        cue('wheel')
        break
    }
  }

  api.listen(({type, value}) => {
    switch (type) {
      case 'event':
        handle(value)
        break
      case 'layout':
        headings = value.headings
        break
      case 'selection':
        selected = !value.collapsed && value.rows.length > 0
        if (selected) {
          cancelPress()
          stage.clear('trail')
          if (options.selection && ready()) stage.selection(value.rows)
        } else stage.clear('selection')
        break
      case 'active':
        active = value === true
        if (!active) reset()
        break
      case 'blur':
        reset()
        break
      case 'scroll':
        stage.clear('selection')
        cancelPath()
        break
      case 'document':
        reset()
        composing = false
        mutedUntil = 0
        if (!available()) return
        if (value.previous) boundary('departure', innerWidth * .68, innerHeight * .48)
        boundary('arrival', innerWidth * .41, innerHeight * .44, value.previous && options.departure ? 560 : 0, true)
        break
      case 'focus':
        if (ready()) boundary('arrival', innerWidth / 2, innerHeight / 2)
        break
      case 'celebrate':
        if (!options.writing || !available()) return
        stage.cast(value === 'save' ? 'save' : 'reward', { x: innerWidth * .77, y: 104 })
        cue(value)
        break
    }
  })
  window.addEventListener('resize', reset)
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
}
