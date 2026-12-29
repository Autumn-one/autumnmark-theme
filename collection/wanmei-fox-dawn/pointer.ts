import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, type Heading, type Input, reduced } from './api'
import { clamp } from './ink'
import { chapters, duration } from './spells'
import { stage } from './stage'

const holdMs = 420

export function interaction() {
  const s = api.settings
  const fx = stage()
  const path: Sample[] = []
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let charging = false
  let selecting = false
  let composing = false
  let holdTimer = 0
  let dwellTimer = 0
  let flickTimer = 0
  let lastWheel = -Infinity
  let lastMiddle = -Infinity
  let lastFlick = -Infinity
  let lastInk = -Infinity
  let quietUntil = 0
  let skipClick = 0
  let caret = { x: 0, y: 0 }

  const visible = () => active !== 'hidden' && !document.hidden && !(s.reduce && reduced.matches) && s.level !== 'off'
  const ready = () => visible() && !composing && performance.now() >= quietUntil
  const center = () => ({ x: innerWidth / 2, y: innerHeight * .47 })

  function cancelHold() {
    clearTimeout(holdTimer)
    press = undefined
    charging = false
    fx.stop('charge')
  }

  function resetPath() {
    clearTimeout(dwellTimer)
    clearTimeout(flickTimer)
    path.length = 0
  }

  function reset() {
    cancelHold()
    resetPath()
    fx.clearTrail()
    combo = undefined
  }

  function clear() {
    reset()
    fx.clear()
  }

  function move(p: Sample, dragging: boolean) {
    if (press) {
      if (dragging && distance(press, p) < 7) return
      cancelHold()
      skipClick = p.time + 400
    }
    if (dragging && selecting) return
    const last = path.at(-1)
    if (last && distance(p, last) < 2) return
    if (dragging ? s.stroke : s.hover) fx.follow(p, dragging)
    clearTimeout(dwellTimer)
    if (!dragging && s.dwell) {
      dwellTimer = window.setTimeout(() => {
        if (ready() && active === true && !selecting) fx.cast('dwell', 'wink', p, 112)
      }, 2160)
    }
    if (!s.circle && !s.flick) return
    while (path.length && (p.time - path[0].time > loopWindowMs || path.length >= 420)) path.shift()
    path.push(p)
    const circle = s.circle ? circleIn(path) : undefined
    if (circle) {
      resetPath()
      fx.stop('flick')
      fx.stop('middle')
      const clockwise = circle.spin > 0
      fx.cast('circle', clockwise ? 'cut' : 'nineTails', circle, Math.max(253, circle.radius * 2.85), {
        direction: clockwise ? 'clockwise' : 'counterclockwise',
        cue: clockwise ? 'circle' : 'story'
      })
      return
    }
    if (dragging || !s.flick || p.time - lastFlick < 535) return
    const from = flickFrom(path)
    if (!from) return
    lastFlick = p.time
    const angle = Math.atan2(p.y - from.y, p.x - from.x)
    const mid = { x: (p.x + from.x) / 2, y: (p.y + from.y) / 2 }
    flickTimer = window.setTimeout(() => {
      if (ready()) fx.cast('flick', 'drift', mid, 188, { angle })
    }, 80)
  }

  function tap(e: Input, p: Sample) {
    if (p.time < skipClick || e.button !== 0 || e.kind === 'INPUT') return
    const title = headings.find(({ art: [x, y, w, h] }) =>
      p.x >= x + .46 * w && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (title && s.scene) {
      const [x, y, w, h] = title.art
      fx.cast('scene', chapters[title.slot - 1], { x: x + w * .48, y: y + h * .55 }, Math.min(w * .2, h * .62), { cue: 'scene' })
      return
    }
    combo = nextCombo(combo, p)
    const count = combo.count
    if (s.combo && (count === 3 || count === 5)) {
      fx.cast('combo', count === 3 ? 'mirrors' : 'release', p, count * 44, { cue: 'story' })
    } else if (s.click) {
      fx.cast('click', 'touch', p, 77, { cue: 'tap' })
    }
  }

  function cross(p: Sample, entering: boolean) {
    reset()
    if (!entering) fx.stop('flick')
    if (fx.switching() || !(entering ? s.arrival : s.departure)) return
    const pos = {
      x: Math.max(48, Math.min(p.x, innerWidth - 48)),
      y: Math.max(48, Math.min(p.y, innerHeight - 48))
    }
    fx.stop(entering ? 'departure' : 'arrival')
    fx.cast(entering ? 'arrival' : 'departure', entering ? 'wink' : 'returnToPearl', pos, 130)
  }

  function input(e: Input) {
    const { name, x, y } = e
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'compositionstart') {
      composing = true
      clear()
      return
    }
    if (name === 'compositionend') composing = false
    if (['compositionend', 'beforeinput', 'input'].includes(name)) {
      if (s.pause) {
        clear()
        quietUntil = time + 1500
      } else if (name !== 'beforeinput' && s.writing && ready() && caret.y && time - lastInk > 140) {
        lastInk = time
        fx.cast('writing', 'touch', caret, 29)
      }
      return
    }
    if (!e.active || e.shift || e.modified || !ready() || name === 'dragstart' || name === 'pointercancel') {
      reset()
      return
    }
    if (name === 'autumnmark:document-selected') {
      if (s.selection) fx.cast('all', 'nineTails', center(), 289, { cue: 'story' })
      return
    }
    if (e.device === 'touch' || name === 'pointerover') return
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (!e.buttons) cross(p, name === 'pointerenter')
      else reset()
      return
    }
    if (name === 'contextmenu') {
      reset()
      if (s.click) fx.cast('context', 'mirrors', p, 208, { cue: 'tap' })
      return
    }
    if (name === 'wheel') {
      cancelHold()
      resetPath()
      fx.stop('all')
      if (s.wheel && e.dy && time - lastWheel > 175) {
        lastWheel = time
        fx.cast('wheel', 'drift', p, 177, { angle: Math.sign(e.dy) * Math.PI / 2, cue: 'wheel' })
      }
      return
    }
    if (e.button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      reset()
      if (s.middle && (name === 'pointerdown' || time - lastMiddle > 700)) {
        lastMiddle = time
        fx.stop('circle')
        fx.cast('middle', 'realm', p, 254, { cue: 'middle' })
      }
      return
    }
    switch (name) {
      case 'pointerdown':
        fx.stop('document-enter')
        fx.stop('document-leave')
        fx.stop('all')
        cancelHold()
        resetPath()
        if (e.button !== 0) return
        skipClick = 0
        press = p
        if (s.charge) {
          holdTimer = window.setTimeout(() => {
            if (press !== p || selecting || !ready()) return
            charging = true
            fx.stop('click')
            fx.cast('charge', 'gather', p, 158)
          }, holdMs)
        }
        break
      case 'pointermove':
        if (e.buttons === 0 || e.buttons === 1) move(p, e.buttons === 1)
        break
      case 'pointerup':
        if (press && charging && distance(p, press) < 8) {
          const power = clamp((time - press.time - holdMs) / duration.gather)
          skipClick = time + 550
          combo = undefined
          fx.cast('release', 'release', press, 182 + 179 * power, { cue: 'story' })
        }
        cancelHold()
        resetPath()
        break
      case 'click':
        tap(e, p)
        break
      case 'dblclick':
        if (s.click && time >= skipClick) fx.cast('double', 'wink', p, 139)
        break
      case 'change':
        if (e.checked && s.writing && e.box) {
          const [x, y, w, h] = e.box
          fx.cast('task', 'brand', { x: x + w / 2, y: y + h / 2 }, 67, { cue: 'task' })
        }
    }
  }

  addEventListener('resize', reset)
  reduced.addEventListener('change', clear)
  document.addEventListener('visibilitychange', clear)
  api.listen(({ type, value }) => {
    if (type === 'event') input(value)
    if (type === 'layout') headings = value.headings
    if (type === 'selection') {
      selecting = !value.collapsed
      const last = value.rows.at(-1)
      if (last) caret = { x: last[0] + last[2], y: last[1] + last[3] }
      if (selecting) {
        cancelHold()
        resetPath()
      }
      fx.select(selecting && s.selection && ready() ? value.rows : [])
    }
    if (type === 'active') {
      active = value
      if (active !== true) reset()
      if (active === 'hidden') fx.clear()
    }
    if (type === 'blur') {
      reset()
      composing = false
      fx.stop('all')
      fx.select([])
    }
    if (type === 'scroll') {
      reset()
      fx.select([])
      fx.stop('scene')
    }
    if (type === 'document') {
      clear()
      selecting = composing = false
      quietUntil = skipClick = 0
      caret = { x: 0, y: 0 }
      if (!visible()) return
      const leave = value.previous && s.departure
      if (leave) fx.cast('document-leave', 'returnToPearl', center(), 242)
      if (s.arrival) fx.cast('document-enter', 'awaken', center(), 263, { delay: leave ? 680 : 0 })
    }
    if (type === 'focus' && s.dwell && ready()) fx.cast('focus', 'brand', { x: innerWidth * .5, y: 78 }, 83)
    if (type === 'celebrate' && s.writing && ready()) {
      fx.cast(value, value === 'save' ? 'brand' : 'release', { x: innerWidth * .78, y: 94 }, value === 'save' ? 83 : 143, { cue: value })
    }
  })
}
