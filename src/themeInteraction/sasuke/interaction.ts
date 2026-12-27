import type { Point } from '../canvas'
import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Box, Heading, Input, Plugin } from './api'
import { clamp } from './ink'
import { stage } from './stage'
import { durations, type Cast } from './techniques'

const holdDelay = 420
const loopMs = 3000

export function interaction(api: Plugin, host: HTMLElement) {
  const settings = api.settings
  const art = stage(host, settings.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let selected = false
  let caret: Point | undefined
  let composing = false
  let quietUntil = 0
  let hold = 0
  let rest = 0
  let open = 0
  let press: Sample | undefined
  let dragged = false
  let consumed = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastMiddle: { step: number; at: number } | undefined
  let lastContext = -Infinity
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastLoop: { spin: number; time: number } | undefined
  let lastType = -Infinity
  const path: Sample[] = []
  const center = () => ({ x: innerWidth / 2, y: innerHeight * 0.46 })
  const allowed = () => active === true && !document.hidden && !(settings.reduce && reduced.matches)
  const busy = () => art.playing('circle') || art.playing('middle') || art.playing('release')

  function play(cast: Cast, cue?: string) {
    art.play(cast)
    if (cue) api.send('cue', cue)
  }

  function stopHold() {
    clearTimeout(hold)
    art.stop('charge')
  }

  function cancelRest() {
    clearTimeout(rest)
    art.stop('dwell')
  }

  function resetPointer() {
    stopHold()
    cancelRest()
    press = undefined
    combo = undefined
    path.length = 0
    art.stop('hover')
    art.stop('stroke')
    art.stop('flick')
  }

  function reset() {
    clearTimeout(open)
    resetPointer()
    lastLoop = undefined
    lastMiddle = undefined
    selected = false
    caret = undefined
    consumed = false
    composing = false
    quietUntil = 0
    art.clear()
  }

  function changeDocument(previous: boolean) {
    reset()
    if (!allowed()) return
    const leave = previous && settings.departure
    if (leave) play({ ...center(), kind: 'leave' })
    if (settings.arrival) {
      open = window.setTimeout(() => {
        if (allowed() && performance.now() >= quietUntil) play({ ...center(), kind: 'open' }, 'story')
      }, leave ? 650 : 0)
    }
  }

  function boundary(inside: boolean) {
    resetPointer()
    const kind = inside ? 'arrival' : 'departure'
    art.stop(inside ? 'departure' : 'arrival')
    if (settings[kind]) play({ kind, x: innerWidth / 2, y: innerHeight * (inside ? 0.24 : 0.79) })
  }

  function down(p: Sample) {
    cancelRest()
    stopHold()
    art.stop('hover')
    art.stop('flick')
    path.length = 0
    path.push(p)
    press = p
    consumed = false
    dragged = false
    if (settings.charge) {
      hold = window.setTimeout(() => {
        if (!press || dragged || selected || !allowed()) return
        consumed = true
        play({ ...p, kind: 'charge' })
      }, holdDelay)
    }
  }

  function up(p: Sample) {
    const start = press
    stopHold()
    press = undefined
    path.length = 0
    if (!start) return
    if (dragged || selected || distance(p, start) > 6) {
      consumed = true
      combo = undefined
      return
    }
    if (settings.charge && p.time - start.time >= holdDelay) {
      consumed = true
      combo = undefined
      const power = clamp((p.time - start.time - holdDelay) / durations.charge)
      const angle = p.x > innerWidth / 2 ? Math.PI + 0.18 : -0.18
      play({ ...start, kind: power >= 0.98 ? 'release' : 'spear', power, angle }, 'scene')
    } else if (settings.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        consumed = true
        art.stop('double')
        art.stop('click')
        play({ ...p, kind: 'combo' }, 'scene')
      }
    }
  }

  function move(p: Sample, buttons: number) {
    const dragging = buttons === 1
    if (buttons > 1) return
    if (press && !dragging) resetPointer()
    if (press && !dragged) {
      if (distance(press, p) <= 5) return
      dragged = true
      consumed = true
      stopHold()
    }
    const last = path.at(-1)
    if (last && distance(last, p) < 2) return
    if (!dragging && last && p.time - last.time > 380) path.length = 0
    while (path.length && p.time - path[0].time > loopMs) path.shift()
    if (path.length >= 224) path.splice(0, 112, ...path.slice(0, 112).filter((_, i) => i % 2 === 0))
    path.push(p)
    cancelRest()
    if (settings.circle) {
      const loop = circleIn(path, true, loopMs)
      if (loop) {
        resetPointer()
        consumed = true
        if (lastLoop?.spin === loop.spin && art.playing('circle') && p.time - lastLoop.time < 1500) return
        lastLoop = { spin: loop.spin, time: p.time }
        play({ kind: 'circle', x: loop.x, y: loop.y, spin: loop.spin, points: loop.trace, radius: loop.radius }, 'circle')
        return
      }
    }
    if (busy()) return
    if (dragging) {
      if (settings.stroke && !selected && press) play({ ...p, kind: 'stroke', points: path.slice(-70) })
      return
    }
    if (settings.dwell) {
      rest = window.setTimeout(() => {
        if (allowed() && !busy() && !selected) play({ ...p, kind: 'dwell' })
      }, 1900)
    }
    if (settings.hover) {
      const points = path.slice(-16).filter(q => p.time - q.time < 180)
      play({ ...p, kind: 'hover', points })
    }
    if (settings.flick && p.time - lastFlick > 360) {
      const start = flickFrom(path)
      if (!start) return
      lastFlick = p.time
      const angle = Math.atan2(p.y - start.y, p.x - start.x)
      play({ x: (p.x + start.x) / 2, y: (p.y + start.y) / 2, kind: 'flick', angle })
    }
  }

  function selection(rows: Box[], collapsed: boolean) {
    selected = !collapsed
    const end = rows.at(-1)
    if (!end) return
    caret = { x: end[0] + end[2], y: end[1] + end[3] * 0.5 }
    if (!selected) return
    stopHold()
    art.stop('stroke')
    if (!settings.selection || busy()) return
    const points = rows.slice(-12).flatMap(([x, y, w, h]) => [{ x, y: y + h }, { x: x + w, y: y + h }])
    play({ kind: 'selection', ...caret, points })
  }

  function input(e: Input) {
    const { name, button, buttons } = e
    const now = performance.now()
    const p = { x: e.x, y: e.y, time: now }
    if (name === 'beforeinput' || name === 'input' || name.startsWith('composition')) {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (settings.pause || composing) {
        resetPointer()
        quietUntil = now + 1500
      }
      if (settings.writing && !composing && caret && (name === 'input' || name === 'compositionend') && now - lastType > 110) {
        lastType = now
        play({ ...caret, kind: 'type' })
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift) {
      resetPointer()
      return
    }
    if (composing || now < quietUntil || !e.active || e.device === 'touch') return
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (!buttons) boundary(name === 'pointerenter')
      else if (name === 'pointerleave') resetPointer()
      return
    }
    if (name === 'wheel') {
      resetPointer()
      if (settings.wheel && (e.dy || e.dx)) {
        const spin = Math.sign(e.dy || e.dx)
        if (now - lastWheel > 160) {
          play({ ...p, kind: 'wheel', spin }, 'wheel')
          lastWheel = now
        }
      }
      return
    }
    // On some platforms only a subset of the middle-button sequence reaches the pane.
    const step = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick'].indexOf(name)
    if (step >= 0 && (button === 1 || buttons === 4)) {
      if (!settings.middle) return
      const follow = lastMiddle && step > lastMiddle.step && (step === 2 || now - lastMiddle.at < 400)
      lastMiddle = { step, at: now }
      if (!follow) {
        resetPointer()
        play({ ...p, kind: 'middle' }, 'middle')
      }
      return
    }
    if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      resetPointer()
      if (settings.click && (name === 'pointerdown' || now - lastContext > 400)) {
        lastContext = now
        play({ ...p, kind: 'context' }, 'tap')
      }
    } else if (name === 'pointermove') move(p, buttons)
    else if (name === 'pointerdown' && button === 0) down(p)
    else if (name === 'pointerup' && button === 0) up(p)
    else if (name === 'dblclick' && settings.combo && !consumed) {
      art.stop('click')
      play({ ...p, kind: 'double' }, 'tap')
    } else if (name === 'click' && button === 0 && !consumed) {
      if (e.kind === 'INPUT' && settings.writing) play({ ...p, kind: 'save' }, 'task')
      else if (e.kind === 'H1' && settings.scene) {
        const heading = headings.find(({ box }) => p.y >= box[1] && p.y <= box[1] + box[3])
        play({ ...p, kind: 'scene', slot: heading?.slot ?? 1 }, 'heading')
      } else if (settings.click) play({ ...p, kind: 'click' }, 'tap')
    }
  }

  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(message => {
    if (message.type === 'active') {
      active = message.value
      if (!allowed()) reset()
    } else if (message.type === 'layout') {
      headings = message.value.headings
    } else if (message.type === 'blur') reset()
    else if (message.type === 'document') changeDocument(message.value.previous)
    else if (allowed()) {
      if (message.type === 'event') input(message.value)
      else if (message.type === 'selection') selection(message.value.rows, message.value.collapsed)
      else if (message.type === 'celebrate' && settings.writing) {
        play({ kind: 'save', x: innerWidth / 2, y: innerHeight * 0.78 }, message.value)
      } else if (message.type === 'focus' && settings.scene) play({ ...center(), kind: 'dwell' })
    }
  })
}
