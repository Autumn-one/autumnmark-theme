import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Point } from '../canvas'
import type { Api, Heading, Input } from './api'
import { clamp } from './blade'
import { chapters, duration, type Cast, type Move } from './effects'
import { stage } from './stage'

const holdDelay = 420
const jitter = 6
const loopWindow = 2450
const finishes = new Set<Move>(['tornado', 'asura', 'middle', 'release', 'combo'])

export function interaction(api: Api) {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const opt = api.settings
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const art = stage(pane, opt.level === 'full')
  const boundary = stage(pane, opt.level === 'full')
  let active = true
  let composing = false
  let quietUntil = 0
  let headings: Heading[] = []
  let press: Sample | undefined
  let dragging = false
  let suppress = false
  let selected = false
  let resting: Point | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  const path: Sample[] = []
  let lastLoop = 0
  let spin = 0
  let lastMiddle = -Infinity
  let lastWheel = -Infinity
  let holdTimer = 0
  let restTimer = 0
  let flickTimer = 0
  let entryTimer = 0
  const available = () => active && !document.hidden && !composing && !(opt.reduce && reduced.matches)
  const ready = () => available() && performance.now() >= quietUntil
  const busy = () => {
    const move = art.current()
    return move && finishes.has(move)
  }

  function cancelPress() {
    clearTimeout(holdTimer)
    art.cancelHold()
    if (press) suppress = true
    press = undefined
    dragging = false
  }

  function resetPath() {
    clearTimeout(flickTimer)
    clearTimeout(restTimer)
    path.length = 0
    resting = undefined
  }

  function interrupt() {
    cancelPress()
    resetPath()
    combo = undefined
    art.endTrail()
  }

  function reset() {
    interrupt()
    clearTimeout(entryTimer)
    art.clear()
    boundary.clear()
    selected = false
  }

  function play(cast: Cast, cue?: string) {
    art.play(cast)
    if (cue) api.send('cue', cue)
  }

  function edge(move: 'arrival' | 'departure', point?: Point) {
    if (!opt[move] || !ready()) return
    const x = point ? Math.max(innerWidth * 0.18, Math.min(innerWidth * 0.82, point.x)) : innerWidth * 0.5
    const y = point ? Math.max(67, Math.min(innerHeight - 67, point.y)) : innerHeight * 0.43
    boundary.play({ move, x, y })
  }

  function down(point: Sample) {
    resetPath()
    cancelPress()
    art.endTrail()
    suppress = false
    press = point
    if (!opt.charge) return
    holdTimer = window.setTimeout(() => {
      if (press !== point || dragging || selected || !ready()) return
      suppress = true
      art.play({ move: 'charge', ...point }, point.time + holdDelay)
    }, holdDelay)
  }

  function up(end: Sample) {
    const start = press
    if (!start) return
    clearTimeout(holdTimer)
    press = undefined
    const moved = distance(start, end)
    if (dragging || moved > jitter || selected) {
      dragging = false
      suppress = true
      combo = undefined
      art.cancelHold()
      if (!selected && opt.stroke && moved > 25 && !busy()) {
        play({ move: 'stroke', x: (start.x + end.x) / 2, y: (start.y + end.y) / 2,
          angle: Math.atan2(end.y - start.y, end.x - start.x), radius: moved * 0.68 }, 'tap')
      }
      return
    }
    const elapsed = end.time - start.time
    if (opt.charge && elapsed >= holdDelay) {
      suppress = true
      combo = undefined
      play({ move: 'release', ...start, power: clamp((elapsed - holdDelay) / duration.charge) }, 'scene')
    } else if (opt.combo) {
      combo = nextCombo(combo, end)
      if (combo.count === 3 || combo.count === 5) {
        suppress = true
        play({ move: combo.count === 3 ? 'combo' : 'asura', ...end }, 'scene')
      }
    }
  }

  function follow(e: Input, point: Sample) {
    if (e.buttons > 1) return
    if (!e.buttons && press) cancelPress()
    if (e.buttons && selected) return
    if (press && distance(press, point) > jitter) {
      dragging = true
      suppress = true
      clearTimeout(holdTimer)
      art.cancelHold()
    }
    if (press && !dragging) return
    if (!press && opt.dwell && (!resting || distance(resting, point) > jitter)) {
      resting = point
      clearTimeout(restTimer)
      restTimer = window.setTimeout(() => {
        if (ready() && !press && !selected && !art.current()) play({ move: 'dwell', ...point })
      }, 930)
    }
    if ((e.buttons ? opt.stroke : opt.hover) && !busy()) art.follow(point, !!e.buttons)
    if (!opt.circle && !opt.flick) return
    const last = path.at(-1)
    if (last && point.time - last.time > 360) path.length = 0
    else if (last && distance(last, point) < 3) return
    while (path.length && point.time - path[0].time > loopWindow) path.shift()
    if (path.length >= 200) path.splice(0, 100, ...path.slice(0, 100).filter((_, i) => i % 2 === 0))
    path.push(point)
    const loop = opt.circle ? circleIn(path, false, loopWindow) : undefined
    if (loop) {
      interrupt()
      suppress = true
      if (spin === loop.spin && point.time - lastLoop < 1000) return
      lastLoop = point.time
      spin = loop.spin
      // Screen Y increases downward, so positive signed area means clockwise.
      play({ move: loop.spin > 0 ? 'tornado' : 'asura', ...loop }, 'circle')
      return
    }
    if (!opt.flick || e.buttons || busy()) return
    clearTimeout(flickTimer)
    const start = flickFrom(path, 1.65)
    if (!start) return
    flickTimer = window.setTimeout(() => {
      if (!ready() || busy() || press) return
      play({ move: 'flick', ...point, angle: Math.atan2(point.y - start.y, point.x - start.x) })
    }, 65)
  }

  function click(e: Input, point: Sample) {
    if (suppress || e.detail > 1 || e.button !== 0) return
    if (e.kind === 'INPUT') {
      if (opt.writing && e.checked) play({ move: 'reward', ...point }, 'task')
      return
    }
    const cover = headings.find(({ art: [x, y, width, height] }) =>
      point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height)
    if (cover && opt.scene) {
      play({ move: chapters[cover.slot - 1], ...point }, 'scene')
      api.send('cue', 'story')
    } else if (opt.click) play({ move: 'click', ...point }, 'tap')
  }

  function input(e: Input) {
    const { name, x, y, button, buttons, device } = e
    const time = performance.now()
    if (name === 'compositionstart' || name === 'compositionend' || name === 'beforeinput' || name === 'input') {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (opt.pause) quietUntil = time + 1500
      if (opt.pause || composing) reset()
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift || !e.active || device === 'touch') {
      interrupt()
      return
    }
    if (!ready()) return
    const point = { x, y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (name === 'pointerleave') {
        interrupt()
        art.cancelFlick()
      }
      if (!buttons) edge(name === 'pointerenter' ? 'arrival' : 'departure', point)
      return
    }
    if (name === 'wheel') {
      interrupt()
      if (opt.wheel && !buttons && (e.dx || e.dy) && time - lastWheel > 108) {
        lastWheel = time
        play({ move: 'wheel', ...point, angle: Math.atan2(e.dy, e.dx) }, 'wheel')
      }
      return
    }
    if ((button === 1 || buttons === 4) && ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].includes(name)) {
      if (!opt.middle) return
      if (name === 'pointerdown' || time - lastMiddle > 450 && art.current() !== 'middle') {
        interrupt()
        lastMiddle = time
        play({ move: 'middle', ...point }, 'middle')
      }
      return
    }
    if (name === 'pointerdown') {
      if (button === 0) down(point)
      else interrupt()
    } else if (name === 'pointermove') follow(e, point)
    else if (name === 'pointerup' && button === 0) up(point)
    else if (name === 'click') click(e, point)
    else if (name === 'contextmenu' && opt.click) play({ move: 'context', ...point }, 'tap')
    else if (name === 'dblclick' && opt.click && !suppress) play({ move: 'double', ...point }, 'tap')
  }

  api.listen(message => {
    switch (message.type) {
      case 'event': input(message.value); break
      case 'layout':
        headings = message.value.headings
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'selection': {
        const { collapsed, rows } = message.value
        selected = !collapsed && !!rows.length
        if (!selected) break
        interrupt()
        if (opt.selection && ready() && !busy() && art.current() !== 'double') {
          play({ move: 'selection', x: 0, y: 0, rows: rows.slice(0, 36) })
        }
        break
      }
      case 'document':
        reset()
        if (message.value.previous && opt.departure) {
          edge('departure')
          entryTimer = window.setTimeout(() => edge('arrival'), 790)
        } else edge('arrival')
        break
      case 'focus':
        if (opt.dwell && ready()) play({ move: 'dwell', x: innerWidth / 2, y: innerHeight / 2 })
        break
      case 'celebrate': {
        if (!opt.writing || !available()) break
        const cue = message.value
        const move = cue === 'save' ? 'save' : cue === 'heading' ? 'oath' : 'reward'
        play({ move, x: innerWidth * 0.68, y: 80 }, cue)
        break
      }
      case 'blur': interrupt(); break
      case 'scroll': resetPath(); break
    }
  })
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
}
