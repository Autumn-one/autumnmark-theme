import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, clamp, type Heading, type Input, type Rect, reduced } from './api'
import { arts, covers, stage } from './arts'
import { trails } from './trails'

export function interaction() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const s = api.settings
  const fx = stage(host, s.level === 'full')
  const ink = trails(host)
  const visible = () => s.level !== 'off' && active !== 'hidden' && !document.hidden && !(s.reduce && reduced.matches)
  const available = () => active === true && visible()
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let pendingCover = 0
  let caret: Rect | undefined
  let selecting = false
  let composing = false
  let charging = false
  const holdMs = 380
  let hold = 0
  let dwell = 0
  let pressed: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let path: Sample[] = []
  let suppressTap = 0
  let quiet = 0
  let lastFlick = -Infinity
  let lastContext = -Infinity
  let lastMiddle = -Infinity
  let lastWheel = -Infinity
  let lastWrite = -Infinity
  let lastLoop = -Infinity

  function cancelPress() {
    clearTimeout(hold)
    charging = false
    pressed = undefined
    fx.stop('charge')
  }

  function reset() {
    cancelPress()
    cancelAnimationFrame(pendingCover)
    clearTimeout(dwell)
    path = []
    combo = undefined
    ink.reset()
  }

  function clear(keepTransition = false) {
    reset()
    if (keepTransition) fx.clearGestures()
    else fx.clear()
    caret = undefined
    selecting = composing = false
    lastContext = lastMiddle = lastWheel = lastLoop = lastFlick = -Infinity
    quiet = suppressTap = 0
  }

  function move(p: Sample, drag: boolean) {
    if (pressed && distance(pressed, p) > 7) {
      cancelPress()
      suppressTap = Infinity
    }
    if (pressed || (drag && selecting)) return
    const before = path.at(-1)
    if (before && distance(before, p) < 2) return
    clearTimeout(dwell)
    if (s.dwell && !drag) {
      dwell = window.setTimeout(() => {
        if (!selecting && available() && !composing && performance.now() - lastLoop > arts.counterclockwise.ms) {
          fx.play('dwell', 'dwell', p)
        }
      }, 1450)
    }
    if (drag ? s.stroke : s.hover) ink.follow(p, drag)
    if (drag || !(s.circle || s.flick)) return
    path.push(p)
    while (path.length > 260 || p.time - path[0].time > loopWindowMs) path.shift()
    const loop = s.circle ? circleIn(path) : undefined
    if (loop) {
      lastLoop = p.time
      reset()
      const key = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      fx.play('circle', key, loop, { radius: Math.min(355, Math.max(227, loop.radius * 2.45)) })
      api.send('cue', 'circle')
      return
    }
    if (!s.flick || p.time - lastFlick < 550 || p.time - lastLoop < 900) return
    const start = flickFrom(path)
    if (start) {
      lastFlick = p.time
      const point = { x: (start.x + p.x) / 2, y: (start.y + p.y) / 2 }
      fx.play('flick', 'flick', point, { angle: Math.atan2(p.y - start.y, p.x - start.x) })
    }
  }

  function click(p: Sample, e: Input) {
    if (p.time < suppressTap || selecting && (e.detail ?? 1) === 1) return
    if (e.kind === 'H1' && e.box && p.x >= e.box[0] + e.box[2] * .5) {
      if (!s.scene) return
      // Scroll layout is batched in the host. A click may reach this frame before its new title slots.
      cancelAnimationFrame(pendingCover)
      pendingCover = requestAnimationFrame(() => {
        pendingCover = requestAnimationFrame(() => {
          const heading = headings.find(({ art: [x, y, w, h] }) =>
            p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h)
          if (!heading || !available()) return
          const key = covers[heading.slot - 1] ?? 'guard'
          fx.play('scene', key, p)
          if (key === 'guard' || key === 'strike') api.send('cue', 'scene')
          else api.send('cue', key === 'yard' ? 'circle' : key === 'victory' ? 'middle' : 'task')
        })
      })
      return
    }
    if (s.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        fx.play('combo', combo.count === 5 ? 'five' : 'combo', p)
        api.send('cue', 'tap')
        return
      }
    }
    if (s.click && (e.detail ?? 1) < 2 && (!s.combo || combo?.count === 1)) {
      fx.play('click', 'click', p)
      api.send('cue', 'tap')
    }
  }

  function input(e: Input) {
    const time = performance.now()
    const name = e.name
    if (name === 'compositionend') composing = false
    if (name === 'compositionstart' || name === 'beforeinput' || name === 'input') {
      if (name === 'compositionstart') composing = true
      reset()
      if (s.pause) {
        quiet = time + 850
        fx.clear()
      } else if (name === 'input' && !composing && s.writing && available() && e.active && caret && time - lastWrite > 140) {
        lastWrite = time
        fx.play('writing', 'writing', { x: caret[0], y: caret[1] })
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift || !e.active || !available() || composing) {
      reset()
      return
    }
    if (name === 'autumnmark:document-selected') {
      if (s.selection) {
        reset()
        fx.play('selection', 'selection', center())
      }
      return
    }
    if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) return
    const p = { x: e.x, y: e.y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      reset()
      fx.stop('flick')
      fx.stop('dwell')
      fx.stop(name === 'pointerenter' ? 'departure' : 'arrival')
      lastFlick = -Infinity
      if (time < quiet || e.buttons || e.device === 'touch') return
      if (name === 'pointerenter' && s.arrival) fx.play('arrival', 'arrival', p)
      if (name === 'pointerleave' && s.departure) fx.play('departure', 'departure', p)
      return
    }
    if (name === 'pointermove') {
      if (pressed && !e.buttons) cancelPress()
      if (time >= quiet && e.device !== 'touch' && !(e.buttons && e.buttons !== 1)) move(p, e.buttons === 1)
      return
    }
    if (name === 'wheel') {
      reset()
      if (s.wheel && e.dy && time - lastWheel > 160) {
        lastWheel = time
        fx.play('wheel', e.dy > 0 ? 'down' : 'up', p)
        api.send('cue', 'wheel')
      }
      return
    }
    if (name === 'contextmenu' || (name === 'pointerdown' && e.button === 2)) {
      reset()
      if (s.click && (name === 'pointerdown' || time - lastContext > 520)) {
        lastContext = time
        fx.play('context', 'context', p)
        api.send('cue', 'tap')
      }
    } else if (e.button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      reset()
      if (s.middle && time - lastMiddle > 380) {
        lastMiddle = time
        fx.play('middle', 'middle', p)
        api.send('cue', 'middle')
      }
    } else if (name === 'pointerdown' && e.button === 0) {
      clearTimeout(dwell)
      cancelPress()
      path = []
      quiet = suppressTap = 0
      pressed = p
      if (s.charge && e.device !== 'touch') {
        hold = window.setTimeout(() => {
          if (available() && pressed && !selecting) {
            charging = true
            fx.play('charge', 'charge', pressed)
          }
        }, holdMs)
      }
    } else if (name === 'pointerup') {
      if (pressed && charging && !selecting && distance(pressed, p) < 9) {
        const power = clamp((time - pressed.time - holdMs) / arts.charge.ms)
        fx.play('release', 'release', pressed, { radius: 123 + 204 * power })
        api.send('cue', 'tap')
        api.send('cue', 'story')
        suppressTap = time + 370
        combo = undefined
      }
      if (suppressTap === Infinity) suppressTap = time + 160
      cancelPress()
      path = []
    } else if (name === 'click' && !e.button) {
      click(p, e)
    } else if (name === 'dblclick' && s.click && time >= suppressTap) {
      fx.stop('click')
      fx.play('double', 'double', p)
      api.send('cue', 'tap')
    } else if (name === 'change' && e.checked && s.writing) {
      const [x, y, w, h] = e.box ?? [p.x, p.y, 0, 0]
      fx.play('task', 'task', { x: x + w / 2, y: y + h / 2 })
      api.send('cue', 'task')
    }
  }

  window.addEventListener('resize', () => {
    reset()
    fx.clearGestures()
  })
  document.addEventListener('visibilitychange', () => clear())
  reduced.addEventListener('change', () => clear())
  api.listen(({ type, value }) => {
    if (type === 'layout') headings = value.headings
    if (type === 'active') {
      active = value
      // Windows can briefly deactivate a visible pane between a tab swap and the editor regaining focus.
      if (value !== true) clear(value === false)
    }
    if (type === 'blur') clear(true)
    if (type === 'scroll') {
      cancelPress()
      clearTimeout(dwell)
      ink.reset()
      path = []
    }
    if (type === 'event') input(value)
    if (type === 'document') {
      clear()
      if (!visible()) return
      const depart = value.previous && s.departure
      if (depart) fx.play('document-leave', 'leave', center())
      if (s.arrival) fx.play('document-enter', 'enter', center(), { delay: depart ? arts.leave.ms * .87 : 0 })
    }
    if (!available()) return
    if (type === 'selection') {
      selecting = !value.collapsed && !!value.rows.length
      caret = value.collapsed ? value.rows.at(-1) : undefined
      if (selecting) {
        cancelPress()
        clearTimeout(dwell)
      }
      if (s.selection) ink.select(selecting ? value.rows : [])
    }
    if (type === 'celebrate' && s.writing && !composing) {
      if (value === 'save') fx.play('save', 'save', { x: innerWidth - 68, y: 64 })
      else fx.play(value, value, { x: innerWidth / 2, y: 112 })
    }
  })
}
