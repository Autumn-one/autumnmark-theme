import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Point } from '../canvas'
import { times, type Move } from './effects'
import { clamp } from './art'
import { stage } from './stage'
import type { Plugin, PointerData } from './main'

const zero = { x: 0, y: 0 }
const holdDelay = 420
const loopMs = 3100

export function interactions(api: Plugin, pane: HTMLElement) {
  const settings = api.settings
  const { show, clear, cancel } = stage(settings.level === 'full', pane)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cue = (key: string) => api.send('cue', key)
  let active = true
  let composing = false
  let pausedUntil = 0
  let press: Sample | undefined
  let dragged = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let holdTimer = 0
  let restTimer = 0
  let flickTimer = 0
  let entranceTimer = 0
  let lastMove: Sample | undefined
  let resting: Sample | undefined
  let path: Sample[] = []
  let nextFlick = 0
  let lastWheel = -Infinity
  let lastText = -Infinity
  let lastMiddle = -Infinity
  let blockedTap = false
  let selection = false
  let caret: Point = zero
  let headings: { box: number[]; slot: number }[] = []

  const available = () => active && !document.hidden && !composing && !(settings.reduce && reduced.matches)
  const allowed = () => available() && performance.now() >= pausedUntil

  function cancelPress() {
    clearTimeout(holdTimer)
    press = undefined
    cancel('charge')
  }

  function resetPath() {
    clearTimeout(restTimer)
    clearTimeout(flickTimer)
    lastMove = resting = undefined
    path = []
  }

  function reset() {
    resetPath()
    cancelPress()
    combo = undefined
    clearTimeout(entranceTimer)
    clear()
  }

  function cross(kind: 'arrival' | 'departure', x: number, y: number) {
    if (!settings[kind] || !allowed()) return
    const pad = Math.min(innerWidth * .34, 215)
    const center = { x: clamp(x, pad, innerWidth - pad), y: clamp(y, innerHeight * .23, innerHeight * .77) }
    show(kind, center)
  }

  function begin(e: PointerData, p: Sample) {
    resetPath()
    cancelPress()
    cancel('hover', 'stroke', 'dwell', 'flick')
    blockedTap = false
    dragged = false
    if (e.button !== 0 || e.kind === 'INPUT') return
    press = p
    path.push(p)
    if (!settings.charge) return
    holdTimer = window.setTimeout(() => {
      if (press && !dragged && allowed() && !selection) {
        show('charge', press)
        blockedTap = true
      }
    }, holdDelay)
  }

  function finish(e: PointerData, p: Sample) {
    const start = press
    cancelPress()
    resetPath()
    if (!start || e.button !== 0) return
    if (dragged || distance(start, p) > 6) {
      combo = undefined
      blockedTap = true
      return
    }
    const elapsed = p.time - start.time
    if (settings.charge && elapsed >= holdDelay && !selection) {
      blockedTap = true
      combo = undefined
      show('release', start, { power: clamp((elapsed - holdDelay) / times.charge) })
      cue('scene')
    } else if (settings.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        blockedTap = true
        cancel('double', 'click')
        show('combo', p, {}, combo.count === 3 ? .81 : 1.08)
        cue('scene')
      }
    }
  }

  function motion(e: PointerData, p: Sample) {
    if (e.buttons > 1 || (e.buttons && !press)) return
    if (press && !e.buttons) cancelPress()
    if (press) {
      if (!dragged && distance(press, p) <= 6) return
      dragged = blockedTap = true
      clearTimeout(holdTimer)
      cancel('charge')
    }
    if (lastMove && distance(lastMove, p) < 2.5) return
    if (lastMove && p.time - lastMove.time > 440) resetPath()
    lastMove = p
    path.push(p)
    while (path.length && p.time - path[0].time > loopMs) path.shift()
    if (path.length > 200) path = path.filter((_, i) => i % 2 === 0)
    if (settings.circle) {
      const loop = circleIn(path, false, loopMs)
      if (loop) {
        resetPath()
        cancelPress()
        blockedTap = true
        cancel('flick', 'hover', 'stroke', 'dwell', 'circle', 'reverseCircle')
        const kind = loop.spin > 0 ? 'circle' : 'reverseCircle'
        nextFlick = p.time + times[kind]
        show(kind, loop, { direction: loop.origin }, clamp(.81 + loop.radius / 420, .84, 1.39))
        cue('circle')
        return
      }
    }
    if (press) {
      if (settings.stroke) show('stroke', zero, { points: path.slice(-36) })
      return
    }
    if (settings.hover && path.length > 1) show('hover', zero, { points: path.slice(-16) })
    if (settings.flick && p.time >= nextFlick) {
      const from = flickFrom(path)
      if (from) {
        clearTimeout(flickTimer)
        const direction = Math.atan2(p.y - from.y, p.x - from.x)
        flickTimer = window.setTimeout(() => {
          if (!allowed() || !lastMove || distance(lastMove, p) > 30) return
          show('flick', p, { direction }, .73)
          nextFlick = performance.now() + 410
        }, 66)
      }
    }
    if (settings.dwell && p.time >= nextFlick && (!resting || distance(resting, p) > 6)) {
      resting = p
      cancel('dwell')
      clearTimeout(restTimer)
      restTimer = window.setTimeout(() => {
        if (allowed() && !selection) show('dwell', p, {}, .82)
      }, 1150)
    }
  }

  function handle(e: PointerData) {
    const p = { x: e.x, y: e.y, time: performance.now() }
    if (e.name === 'pointercancel' || e.name === 'dragstart' || e.name === 'compositionstart') {
      if (e.name === 'compositionstart') composing = true
      reset()
      return
    }
    if (e.name === 'input' || e.name === 'beforeinput' || e.name === 'compositionend') {
      if (e.name === 'compositionend') composing = false
      if (settings.pause) {
        pausedUntil = p.time + 1500
        reset()
      }
      if (e.name !== 'beforeinput' && available() && settings.writing && caret !== zero && p.time - lastText > 88) {
        lastText = p.time
        show('type', caret)
      }
      return
    }
    if (e.name === 'pointerleave') {
      resetPath()
      cancelPress()
      cancel('flick', 'dwell', 'hover', 'stroke', 'arrival')
      if (e.device === 'mouse' && !e.buttons && p.time - lastMiddle > times.middle) cross('departure', p.x, p.y)
      return
    }
    if (!allowed() || e.modified || e.shift || e.device === 'touch') {
      if (e.name === 'pointerup' || e.name === 'pointermove') {
        resetPath()
        cancelPress()
      }
      return
    }
    if (settings.middle && e.button === 1 && ['pointerdown', 'mousedown', 'pointerup', 'auxclick'].includes(e.name)) {
      // Native auto-scroll can consume the release, or forward all four events for a single press.
      if (e.name === 'pointerdown' || p.time - lastMiddle > times.middle) {
        lastMiddle = p.time
        show('middle', p)
        cue('middle')
      }
    }
    switch (e.name) {
      case 'pointerenter':
        cancel('departure')
        if (!e.buttons && p.time - lastMiddle > times.middle) cross('arrival', p.x, p.y)
        break
      case 'pointerdown': begin(e, p); break
      case 'pointerup': finish(e, p); break
      case 'pointermove': motion(e, p); break
      case 'click': {
        if (blockedTap || e.button !== 0 || e.kind === 'INPUT') break
        const heading = e.kind === 'H1' && headings.find(h => Math.abs(h.box[1] - (e.box?.[1] ?? Infinity)) < 3)
        if (heading && settings.scene) {
          show('scene', p, { slot: heading.slot })
          cue('scene')
        } else if (settings.click && e.detail < 2) {
          show('click', p)
          cue('tap')
        }
        break
      }
      case 'dblclick':
        if (settings.click && !blockedTap) {
          cancel('click')
          show('double', p, {}, .7)
        }
        break
      case 'contextmenu':
        if (settings.click) {
          show('context', p, { direction: p.x < innerWidth / 2 ? -2.62 : -.52 })
          cue('scene')
        }
        break
      case 'wheel':
        if (settings.wheel && p.time - lastWheel > 100) {
          lastWheel = p.time
          show('wheel', p, { direction: Math.sign(e.dy || e.dx) }, .7)
          cue('wheel')
        }
        break
      case 'change':
        if (e.kind === 'INPUT' && e.checked && settings.writing && e.box) {
          const [x, y, w, h] = e.box
          show('task', { x: x + w / 2, y: y + h / 2 }, {}, .6)
          cue('task')
        }
    }
  }

  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
  api.listen(message => {
    switch (message.type) {
      case 'layout': headings = message.value.headings; break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'event': handle(message.value); break
      case 'blur': reset(); break
      case 'scroll':
        resetPath()
        cancelPress()
        cancel('hover', 'selection', 'dwell', 'stroke')
        break
      case 'focus': cross('arrival', innerWidth / 2, innerHeight / 2); break
      case 'document': {
        reset()
        composing = false
        pausedUntil = 0
        selection = false
        caret = zero
        const leave = message.value.previous && settings.departure
        if (leave) cross('departure', innerWidth / 2, innerHeight * .45)
        entranceTimer = window.setTimeout(() => cross('arrival', innerWidth / 2, innerHeight * .45), leave ? 810 : 0)
        break
      }
      case 'celebrate':
        if (settings.writing && allowed()) {
          const move: Move = message.value === 'save' ? 'save' : 'task'
          show(move, { x: innerWidth - 100, y: 105 }, {}, .69)
          cue(message.value)
        }
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        selection = !collapsed
        const first = rows[0]
        const last = rows.at(-1)
        if (first) caret = { x: first[0], y: first[1] + first[3] * .6 }
        if (!selection || !first || !last) {
          cancel('selection')
          break
        }
        if (settings.selection && allowed()) {
          show('selection', zero, { points: [
            { x: first[0] - 4, y: first[1] + first[3] * .5 },
            { x: last[0] + last[2] + 4, y: last[1] + last[3] * .5 }
          ] })
        }
      }
    }
  })
}
