import {
  circleIn,
  distance,
  flickFrom,
  loopWindowMs,
  nextCombo,
  type Sample
} from '../../src/themeInteraction/pointerPath'
import { api, picture, type Heading, type Input, reduced } from './api'
import { clamp } from './jade'
import { chapters, duration } from './spells'
import { stage } from './stage'
import { trails } from './trails'

export function interaction() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const ink = trails(host)
  const fx = stage(host)
  const s = api.settings
  const path: Sample[] = []
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let charging = false
  let selecting = false
  let composing = false
  let chargeTimer = 0
  let restTimer = 0
  let flickTimer = 0
  let suppressClick = 0
  let quietUntil = 0
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastMiddle = -Infinity
  let lastInput = -Infinity
  let caret = { x: 0, y: 0 }
  const enabled = () =>
    s.level !== 'off' && active !== 'hidden' && !document.hidden && !(s.reduce && reduced.matches) && !composing
  const allowed = () => enabled() && performance.now() >= quietUntil

  const holdMs = 440

  function cancelPress() {
    clearTimeout(chargeTimer)
    fx.stop('charge')
    press = undefined
    charging = false
  }

  function cancelTrace() {
    clearTimeout(restTimer)
    clearTimeout(flickTimer)
    path.length = 0
  }

  function reset() {
    cancelTrace()
    cancelPress()
    combo = undefined
    selecting = false
    ink.clear()
  }

  function drawPath(p: Sample, dragging: boolean) {
    if (dragging && selecting) return
    const previous = path.at(-1)
    if (previous && distance(previous, p) < 2.2) return
    clearTimeout(restTimer)
    if (!dragging && s.dwell) {
      restTimer = window.setTimeout(() => {
        if (allowed() && !selecting && active === true) fx.cast('dwell', 'oracle', p, 122)
      }, 2400)
    }
    if (dragging ? s.stroke : s.hover) ink.follow(p, dragging)
    if (!s.circle && !s.flick) return
    while (path.length && (p.time - path[0].time > loopWindowMs || path.length > 420)) path.shift()
    path.push(p)
    const loop = s.circle ? circleIn(path) : undefined
    if (loop) {
      cancelTrace()
      fx.stop('flick')
      fx.stop('middle')
      fx.cast('circle', loop.spin > 0 ? 'compass' : 'rebirth', loop, Math.max(235, loop.radius * 2.68), {
        angle: loop.spin > 0 ? loop.origin : 0,
        cue: loop.spin > 0 ? 'circle' : 'middle'
      })
      return
    }
    if (dragging || !s.flick || p.time - lastFlick < 600) return
    const start = flickFrom(path)
    if (!start) return
    lastFlick = p.time
    const midpoint = { x: (start.x + p.x) / 2, y: (start.y + p.y) / 2 }
    flickTimer = window.setTimeout(() => {
      if (allowed()) fx.cast('flick', 'slash', midpoint, 175, { angle: Math.atan2(p.y - start.y, p.x - start.x) })
    }, 75)
  }

  function cross(p: Sample, entering: boolean) {
    cancelTrace()
    if (!entering) {
      cancelPress()
      fx.stop('flick')
    }
    // Tab replacement can trigger both boundary events without the mouse moving.
    if (fx.transitioning() || (entering ? !s.arrival : !s.departure)) return
    fx.stop(entering ? 'departure' : 'arrival')
    const point = {
      x: Math.max(60, Math.min(innerWidth - 60, p.x)),
      y: Math.max(60, Math.min(innerHeight - 60, p.y))
    }
    fx.cast(entering ? 'arrival' : 'departure', entering ? 'open' : 'close', point, 144)
  }

  function click(p: Sample, e: Input) {
    if (p.time < suppressClick || e.button !== 0 || e.kind === 'INPUT') return
    if (s.scene) {
      const cover = headings.find(
        ({ art: [x, y, w, h] }) => p.x > x + w * 0.41 && p.x <= x + w && p.y >= y && p.y <= y + h
      )
      if (cover) {
        const [x, y, w, h] = picture(cover.art)
        const index = cover.slot - 1
        const point = {
          x: x + w * [0.52, 0.49, 0.49, 0.46, 0.48][index],
          y: y + h * [0.43, 0.51, 0.4, 0.71, 0.43][index]
        }
        fx.cast('scene', chapters[index], point, Math.min(h * 0.44, w * 0.14), { cue: 'scene' })
        return
      }
    }
    combo = nextCombo(combo, p)
    if (s.combo && (combo.count === 3 || combo.count === 5)) {
      fx.cast('combo', combo.count === 3 ? 'triad' : 'flock', p, combo.count * 47, { cue: 'story' })
    } else if (s.click) {
      fx.cast('click', 'butterfly', p, 82, { cue: 'tap' })
    }
  }

  function input(e: Input) {
    const { name, x, y } = e
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'autumnmark:document-selected') {
      if (e.active && s.selection && enabled()) {
        cancelPress()
        cancelTrace()
        fx.cast('all', 'covenant', { x: innerWidth / 2, y: innerHeight * 0.48 }, 262, { cue: 'story' })
      }
      return
    }
    if (name === 'pointerdown' || name === 'wheel' || name === 'beforeinput') fx.stop('all')
    if (name === 'compositionstart') {
      composing = true
      reset()
      fx.clear()
      return
    }
    if (name === 'compositionend') composing = false
    if (name === 'beforeinput' || name === 'input' || name === 'compositionend') {
      if (s.pause) {
        reset()
        fx.clear()
        quietUntil = time + 1500
      } else if (name !== 'beforeinput' && s.writing && enabled() && caret.y && time - lastInput > 115) {
        lastInput = time
        fx.cast('writing', 'spark', caret, 23)
      }
      return
    }
    if (name === 'dragstart' || name === 'pointercancel' || e.modified || e.shift || !e.active || !allowed()) {
      cancelPress()
      cancelTrace()
      return
    }
    if (name === 'pointerover' || e.device === 'touch') return
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (!e.buttons) cross(p, name === 'pointerenter')
      else {
        cancelPress()
        cancelTrace()
      }
      return
    }
    if (name === 'wheel') {
      cancelTrace()
      cancelPress()
      if (s.wheel && (e.dy || e.dx) && time - lastWheel > 125) {
        lastWheel = time
        fx.cast('wheel', 'surge', p, 185, { angle: Math.atan2(-e.dx, e.dy), cue: 'wheel' })
      }
      return
    }
    if (name === 'contextmenu') {
      cancelPress()
      cancelTrace()
      if (s.click) fx.cast('context', 'bind', p, 164, { cue: 'scene' })
      return
    }
    if (e.button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      cancelPress()
      cancelTrace()
      if (s.middle && (name === 'pointerdown' || time - lastMiddle > 650)) {
        lastMiddle = time
        fx.stop('circle')
        fx.cast('middle', 'throne', p, 239, { cue: 'middle' })
      }
      return
    }
    if (name === 'pointerdown') {
      cancelPress()
      cancelTrace()
      if (e.button !== 0) return
      suppressClick = 0
      press = p
      if (s.charge) {
        chargeTimer = window.setTimeout(() => {
          if (press !== p || !allowed() || selecting) return
          fx.stop('click')
          charging = true
          fx.cast('charge', 'gather', p, 165)
        }, holdMs)
      }
    } else if (name === 'pointermove') {
      if (press) {
        if (e.buttons === 1 && distance(press, p) < 7) return
        cancelPress()
        suppressClick = time + 480
      }
      if (e.buttons === 0 || e.buttons === 1) drawPath(p, e.buttons === 1)
    } else if (name === 'pointerup') {
      if (press && charging && distance(press, p) < 8) {
        suppressClick = time + 550
        combo = undefined
        const power = clamp((time - press.time - holdMs) / duration.gather)
        fx.cast('release', 'volley', press, 164 + 173 * power, { cue: 'story' })
      }
      cancelPress()
      cancelTrace()
    } else if (name === 'click') {
      click(p, e)
    } else if (name === 'dblclick' && s.click && time >= suppressClick) {
      fx.cast('double', 'twins', p, 126)
    } else if (name === 'change' && e.checked && s.writing) {
      fx.cast('task', 'oracle', p, 83, { cue: 'task' })
    }
  }

  function pause() {
    reset()
    fx.clear()
  }
  // Opening a second tab shrinks the pane while its two document effects are playing.
  addEventListener('resize', reset)
  reduced.addEventListener('change', pause)
  document.addEventListener('visibilitychange', pause)
  api.listen(({ type, value }) => {
    if (type === 'layout') headings = value.headings
    if (type === 'active') {
      active = value
      if (active !== true) reset()
      if (active === 'hidden') fx.clear()
    }
    if (type === 'blur') {
      fx.stop('all')
      composing = false
      reset()
    }
    if (type === 'scroll') {
      reset()
      fx.stop('scene')
    }
    if (type === 'event') input(value)
    if (type === 'selection') {
      selecting = !value.collapsed
      const last = value.rows.at(-1)
      if (last) caret = { x: last[0] + last[2], y: last[1] + last[3] }
      if (selecting) {
        cancelTrace()
        cancelPress()
      }
      ink.select(selecting && s.selection && allowed() ? value.rows : [])
    }
    if (type === 'document') {
      pause()
      composing = false
      caret = { x: 0, y: 0 }
      quietUntil = 0
      if (!enabled()) return
      const centre = { x: innerWidth / 2, y: innerHeight * 0.46 }
      const leave = value.previous && s.departure
      if (leave) fx.cast('document-leave', 'close', centre, 274)
      if (s.arrival) fx.cast('document-enter', 'open', centre, 292, { delay: leave ? 690 : 0 })
    }
    if (type === 'focus' && s.dwell && allowed()) fx.cast('focus', 'oracle', { x: innerWidth / 2, y: 110 }, 92)
    if (type === 'celebrate' && s.writing && enabled()) {
      const origin = { x: innerWidth * 0.77, y: 91 }
      fx.cast(value, value === 'save' ? 'stamp' : 'flock', origin, value === 'save' ? 74 : 120, { cue: value })
    }
  })
}
