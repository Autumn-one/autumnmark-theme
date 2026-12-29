import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Input, type Heading } from './api'
import { chapters, duration } from './arts'
import { clamp } from './brush'
import { stage } from './stage'
import { traces } from './traces'

const holdTime = 420
export function interaction() {
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const s = api.settings
  const fx = stage(pane)
  const ink = traces(pane, s.level === 'gentle')
  const path: Sample[] = []
  let headings: Heading[] = []
  let active: boolean | 'hidden' = true
  let pressed: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let charged = false
  let composing = false
  let selecting = false
  let caret = { x: 0, y: 0 }
  let hold = 0
  let dwell = 0
  let flick = 0
  let skipClick = 0
  let quiet = 0
  let transition = 0
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastWrite = -Infinity
  let lastMiddle = -Infinity
  const enabled = () => s.level !== 'off' && active !== 'hidden' && !document.hidden &&
    !composing && !(s.reduce && reduced.matches)
  const ready = () => enabled() && performance.now() >= quiet

  function cancelHold() {
    clearTimeout(hold)
    pressed = undefined
    charged = false
    fx.stop('charge')
  }

  function endPath() {
    path.length = 0
    clearTimeout(flick)
    clearTimeout(dwell)
  }

  function reset() {
    cancelHold()
    endPath()
    combo = undefined
    selecting = false
    ink.clear()
  }

  function clear() {
    reset()
    fx.clear()
    transition = 0
  }

  function travel(p: Sample, drag: boolean) {
    if (drag && selecting) return
    const last = path.at(-1)
    if (last && distance(last, p) < 2) return
    clearTimeout(dwell)
    if (!drag && s.dwell) {
      dwell = window.setTimeout(() => {
        if (active === true && !selecting && ready()) fx.cast('dwell', 'dew', p, 132)
      }, 2400)
    }
    if (drag ? s.stroke : s.hover) ink.add(p, drag)
    if (!s.flick && !s.circle) return
    while (path.length && (p.time - path[0].time > loopWindowMs || path.length >= 420)) path.shift()
    path.push(p)
    const circle = s.circle ? circleIn(path) : undefined
    if (circle) {
      endPath()
      fx.stop('flick')
      fx.stop('middle')
      const clockwise = circle.spin > 0
      fx.cast('circle', clockwise ? 'worlds' : 'renewal', circle,
        Math.max(238, circle.radius * 2.8), clockwise ? 'circle' : 'middle', circle.origin)
      return
    }
    if (!s.flick || drag || p.time - lastFlick < 550) return
    const first = flickFrom(path)
    if (!first) return
    lastFlick = p.time
    const middle = { x: (p.x + first.x) / 2, y: (p.y + first.y) / 2 }
    flick = window.setTimeout(() => {
      if (ready()) fx.cast('flick', 'blade', middle, 167, undefined, Math.atan2(p.y - first.y, p.x - first.x))
    }, 75)
  }

  function click(p: Sample, e: Input) {
    if (e.button !== 0 || e.kind === 'INPUT' || p.time < skipClick) return
    if (s.scene) {
      const cover = headings.find(({ art: [x, y, w, h] }) =>
        p.x >= x + w * .47 && p.x <= x + w && p.y >= y && p.y <= y + h)
      if (cover) {
        const [x, y, w, h] = cover.art
        fx.cast('scene', chapters[cover.slot - 1], { x: x + .55 * w, y: y + h * .53 }, Math.min(.86 * h, w * .27), 'scene')
        return
      }
    }
    combo = nextCombo(combo, p)
    if (s.combo && (combo.count === 3 || combo.count === 5)) {
      fx.stop('double')
      fx.cast('combo', combo.count === 3 ? 'blessing' : 'canopy', p, 47 * combo.count, 'story')
    } else if (s.click) fx.cast('click', 'bud', p, 91, 'tap')
  }

  function cross(p: Sample, entering: boolean) {
    endPath()
    fx.stop('flick')
    if (!entering) cancelHold()
    if (p.time < transition || !(entering ? s.arrival : s.departure)) return
    fx.stop(entering ? 'departure' : 'arrival')
    const edge = {
      x: Math.max(65, Math.min(innerWidth - 65, p.x)),
      y: Math.max(64, Math.min(innerHeight - 64, p.y))
    }
    fx.cast(entering ? 'arrival' : 'departure', entering ? 'grove' : 'return', edge, 146)
  }

  function write(e: Input, time: number) {
    if (e.name === 'compositionend') composing = false
    if (s.pause) {
      quiet = time + 1350
      clear()
    } else if (e.name !== 'beforeinput' && s.writing && caret.y && enabled() && time - lastWrite > 130) {
      lastWrite = time
      fx.cast('writing', 'line', caret, 32)
    }
  }

  function input(e: Input) {
    const { name, button, buttons, x, y } = e
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'compositionstart') {
      composing = true
      clear()
      return
    }
    if (['input', 'beforeinput', 'compositionend'].includes(name)) {
      write(e, time)
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift || !e.active || !ready()) {
      cancelHold()
      endPath()
      return
    }
    if (name === 'pointerover' || e.device === 'touch') return
    if (name === 'autumnmark:document-selected') {
      if (s.selection) fx.cast('select-all', 'canopy', { x: innerWidth / 2, y: innerHeight / 2 }, 257)
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (!buttons) cross(p, name === 'pointerenter')
      else cancelHold()
      return
    }
    if (name === 'wheel') {
      endPath()
      cancelHold()
      if (s.wheel && e.dy && time - lastWheel > 142) {
        lastWheel = time
        fx.cast('wheel', 'breeze', p, 195, 'wheel', Math.sign(e.dy))
      }
      return
    }
    if (name === 'contextmenu') {
      cancelHold()
      endPath()
      if (s.click) {
        const side = x > 190 ? -1 : 1
        fx.cast('context', 'shelter', { x: x + side * 96, y: Math.max(87, y - 41) }, 178, 'scene')
      }
      return
    }
    if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      cancelHold()
      endPath()
      if (s.middle && (name === 'pointerdown' || time - lastMiddle > 690)) {
        lastMiddle = time
        fx.stop('circle')
        fx.cast('middle', 'chains', p, 248, 'middle')
      }
      return
    }
    if (name === 'pointerdown') {
      cancelHold()
      endPath()
      if (button !== 0) return
      skipClick = 0
      pressed = p
      if (s.charge) {
        hold = window.setTimeout(() => {
          if (pressed !== p || selecting || !ready()) return
          charged = true
          fx.stop('click')
          fx.cast('charge', 'seed', p, 157)
        }, holdTime)
      }
    } else if (name === 'pointermove') {
      if (pressed) {
        if (buttons === 1 && distance(pressed, p) < 7) return
        cancelHold()
        skipClick = time + 520
      }
      if (buttons === 0 || buttons === 1) travel(p, buttons === 1)
    } else if (name === 'pointerup') {
      if (pressed && charged && distance(pressed, p) < 8) {
        const force = clamp((time - pressed.time - holdTime) / duration.seed)
        skipClick = time + 525
        combo = undefined
        fx.cast('release', 'volley', pressed, 151 + 182 * force, 'story')
      }
      endPath()
      cancelHold()
    } else if (name === 'click') click(p, e)
    else if (name === 'dblclick' && s.click && time >= skipClick) fx.cast('double', 'pool', p, 146)
    else if (name === 'change' && e.checked && s.writing) fx.cast('task', 'seal', p, 74, 'task')
  }

  reduced.addEventListener('change', clear)
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('resize', reset)
  api.listen(message => {
    if (message.type === 'layout') headings = message.value.headings
    if (message.type === 'active') {
      active = message.value
      if (active === 'hidden') clear()
      else if (!active) reset()
    }
    if (message.type === 'blur') {
      composing = false
      reset()
      fx.stop('select-all')
    }
    if (message.type === 'scroll') reset()
    if (message.type === 'event') input(message.value)
    if (message.type === 'selection') {
      const { rows, collapsed } = message.value
      selecting = !collapsed
      const last = rows.at(-1)
      if (last) caret = { x: last[0] + last[2], y: last[1] + last[3] }
      if (selecting) {
        endPath()
        cancelHold()
      }
      ink.select(selecting && s.selection && ready() ? rows : [])
    }
    if (message.type === 'document') {
      clear()
      quiet = skipClick = 0
      caret = { x: 0, y: 0 }
      if (!enabled()) return
      const center = { x: innerWidth / 2, y: innerHeight * .46 }
      const leave = message.value.previous && s.departure
      if (leave) fx.cast('document-leave', 'farewell', center, 261)
      if (s.arrival) fx.cast('document-enter', 'sunrise', center, 305, undefined, 0, leave ? 880 : 0)
      if (leave) transition = performance.now() + 1330
    }
    if (message.type === 'focus' && s.dwell && ready()) fx.cast('focus', 'dew', { x: innerWidth * .5, y: 105 }, 107)
    if (message.type === 'celebrate' && s.writing && enabled()) {
      const cue = message.value
      const art = cue === 'save' ? 'seal' : cue === 'heading' ? 'covenant' : 'blessing'
      fx.cast(cue, art, { x: innerWidth * .74, y: 119 }, cue === 'save' ? 98 : 146, cue)
    }
  })
}
