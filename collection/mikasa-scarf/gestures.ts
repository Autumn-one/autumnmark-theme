import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input, type Point, type Rect } from './api'
import { stage } from './stage'
import { covers } from './techniques'

const center = () => ({ x: innerWidth * .5, y: innerHeight * .47 })
const angle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x)
const position = ([x, y, w, h]: Rect) => ({ x: x + w * .5, y: y + h * .5 })
const middleSequence = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick']

export function gestures() {
  const fx = stage()
  const opt = api.settings
  let active: boolean | 'hidden' = true
  let composing = false
  let mutedUntil = 0
  let lastKey = -Infinity
  let lastWheel = -Infinity
  let lastMiddle = { step: 5, time: -Infinity }
  let combo: ReturnType<typeof nextCombo> | undefined
  let headings: Heading[] = []
  let press: Sample | undefined
  let dragging = false
  let selected = false
  let caret: Rect | undefined
  let ignoreClick = false
  let path: Sample[] = []
  let rest = 0
  let flick = 0
  let charge = 0
  let idleAt: Point | undefined
  let lastLoop: (Point & { spin: number; time: number }) | undefined

  const enabled = () => opt.level !== 'off' && active === true && !document.hidden && !composing && !(opt.reduce && reduced.matches)
  const ready = () => enabled() && performance.now() >= mutedUntil

  function cancelPress() {
    clearTimeout(charge)
    fx.cancel('charge')
    press = undefined
    dragging = false
  }

  function clearPath() {
    clearTimeout(rest)
    clearTimeout(flick)
    path = []
    idleAt = undefined
  }

  function interrupt() {
    cancelPress()
    clearPath()
    combo = undefined
    ignoreClick = false
    lastLoop = undefined
    fx.clearTrail()
  }

  function reset() {
    interrupt()
    fx.clear()
    selected = false
    caret = undefined
    composing = false
    mutedUntil = 0
    lastMiddle = { step: 5, time: -Infinity }
  }

  function trace(p: Sample) {
    if (opt.hover) fx.move(p, false)
    if (opt.dwell && (!idleAt || distance(p, idleAt) > 7)) {
      clearTimeout(rest)
      idleAt = p
      rest = window.setTimeout(() => {
        if (ready() && !fx.has('circle') && !fx.has('middle')) {
          fx.play({ kind: 'dwell', art: 'watch', at: p, size: .74 })
        }
      }, 1030)
    }
    if (!opt.circle && !opt.flick) return
    const prev = path.at(-1)
    if (prev && p.time - prev.time > 280) path = []
    else if (prev && distance(p, prev) < 3) return
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path = path.filter((_, i) => i % 2 === 0)
    path.push(p)
    const loop = opt.circle ? circleIn(path) : undefined
    if (loop) {
      clearPath()
      if (lastLoop && lastLoop.spin === loop.spin && p.time - lastLoop.time < 940 &&
        distance(loop, lastLoop) < 1.6 * loop.radius && fx.has('circle')) return
      lastLoop = { ...loop, time: p.time }
      fx.clearTrail()
      const clockwise = loop.spin > 0
      fx.play({
        kind: 'circle', at: loop, art: clockwise ? 'cyclone' : 'barrage', cue: 'circle',
        size: Math.min(1.28, .82 + loop.radius / 400),
        direction: clockwise ? 'clockwise' : 'counterclockwise'
      })
      return
    }
    if (!opt.flick || fx.has('circle') || fx.has('middle')) return
    clearTimeout(flick)
    const from = flickFrom(path)
    if (from) {
      flick = window.setTimeout(() => {
        if (ready()) fx.play({ kind: 'flick', at: p, art: 'draw', angle: angle(from, p) })
      }, 80)
    }
  }

  function down(p: Sample) {
    clearPath()
    cancelPress()
    fx.clearTrail()
    ignoreClick = false
    fx.cancel('selection')
    fx.cancel('select-all')
    press = p
    if (opt.charge) {
      charge = window.setTimeout(() => {
        if (press && !dragging && ready() && !selected) {
          fx.play({ kind: 'charge', art: 'windup', at: p })
        }
      }, 340)
    }
  }

  function up(p: Sample) {
    if (!press) return
    const start = press
    const charging = fx.has('charge')
    const span = distance(start, p)
    ignoreClick = dragging || charging || span > 7
    cancelPress()
    if (charging && !selected && span <= 7) {
      fx.play({ kind: 'release', art: 'thunder', at: p, size: .89 + Math.min(.4, (p.time - start.time) / 3300), cue: 'circle' })
    } else if (span > 38 && opt.stroke && !selected) {
      fx.play({ kind: 'stroke', art: 'zip', angle: angle(start, p), at: p })
    }
  }

  function click(p: Sample, kind?: string) {
    const suppressed = ignoreClick
    ignoreClick = false
    if (suppressed || selected) return
    const hit = headings.find(({ art: [x, y, w, h] }) =>
      p.x >= x + w * .46 && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (hit && opt.scene) {
      fx.play({ kind: 'scene', art: covers[hit.slot - 1] ?? 'dawn', at: p, cue: 'scene' })
      return
    }
    if (opt.click && kind && /^H[1-6]$/.test(kind)) {
      fx.play({ kind: 'heading', art: 'horizon', at: p, size: .88, cue: 'heading' })
      return
    }
    combo = nextCombo(combo, p)
    if (opt.combo && combo.count >= 2) fx.play({ kind: 'combo', art: 'flurry', at: p, cue: 'tap' })
    else if (opt.click) fx.play({ kind: 'click', art: 'cross', size: .67, at: p, cue: 'tap' })
  }

  function type(event: Input, now: number) {
    if (event.name === 'compositionstart') composing = true
    if (event.name === 'compositionend') composing = false
    interrupt()
    if (opt.pause) {
      mutedUntil = now + 1500
      fx.clear()
    }
    if (event.name === 'input' && opt.writing && enabled() && now - lastKey > 165) {
      lastKey = now
      const at = caret ? position(caret) : { x: innerWidth - 38, y: innerHeight - 38 }
      fx.play({ kind: 'writing', art: 'stitch', at, size: .66 })
    }
  }

  function handle(event: Input) {
    const { name, button, buttons, x, y } = event
    const time = performance.now()
    if (name === 'pointercancel' || name === 'dragstart') {
      interrupt()
      return
    }
    if (!event.active) {
      if (name === 'pointerup' || name === 'pointerleave') interrupt()
      return
    }
    if (['beforeinput', 'input', 'compositionstart', 'compositionend'].includes(name)) {
      type(event, time)
      return
    }
    if (name === 'autumnmark:document-selected') {
      if (enabled() && opt.selection && !fx.has('select-all')) {
        interrupt()
        fx.play({ kind: 'select-all', art: 'perimeter', at: center() })
      }
      return
    }
    if (name === 'change' && event.checked && event.box && opt.writing && enabled()) {
      fx.play({ kind: 'task', art: 'salute', at: position(event.box), size: .51, cue: 'task' })
      return
    }
    if (!ready() || event.modified || event.shift || event.device === 'touch') {
      if (press || path.length || idleAt) interrupt()
      return
    }
    const p = { x, y, time }
    const step = middleSequence.indexOf(name)
    if (step >= 0 && (button === 1 || buttons === 4)) {
      if (!opt.middle) return
      const duplicate = step > lastMiddle.step && (time - lastMiddle.time < 420 || step === 2 || step === 3)
      lastMiddle = { step, time }
      if (duplicate) return
      interrupt()
      fx.play({ kind: 'middle', art: 'wings', at: p, cue: 'middle' })
      return
    }
    switch (name) {
      case 'pointerdown':
        if (button === 0) down(p)
        else interrupt()
        break
      case 'pointerup':
        if (button === 0) up(p)
        break
      case 'pointermove':
        if (buttons) {
          if (press && distance(press, p) > 7) {
            dragging = true
            fx.cancel('charge')
            if (opt.stroke && !selected) fx.move(p, true)
          }
        } else {
          if (press) cancelPress()
          trace(p)
        }
        break
      case 'contextmenu':
        interrupt()
        if (opt.click) fx.play({ kind: 'context', art: 'hooks', at: p, cue: 'tap' })
        break
      case 'click':
        if (button === 0) click(p, event.kind)
        break
      case 'wheel':
        interrupt()
        if (opt.wheel && time - lastWheel > 220 && (event.dx || event.dy)) {
          lastWheel = time
          fx.play({ kind: 'wheel', art: 'vents', at: p, size: .72,
            angle: Math.atan2(-event.dx, event.dy), cue: 'wheel' })
        }
        break
      case 'pointerenter':
      case 'pointerleave': {
        const enter = name === 'pointerenter'
        if (!enter) interrupt()
        const kind = enter ? 'arrival' : 'departure'
        if (opt[kind] && !buttons && !fx.has('middle')) {
          fx.play({ kind, art: enter ? 'land' : 'lift', at: p, size: .78 })
        }
      }
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'event':
        handle(message.value)
        break
      case 'layout':
        headings = message.value.headings
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        caret = rows.at(-1)
        selected = !collapsed
        if (selected) {
          clearTimeout(charge)
          fx.cancel('charge')
        }
        if (collapsed) {
          fx.cancel('select-all')
          fx.cancel('selection')
        } else if (caret && opt.selection && ready() && !fx.has('select-all')) {
          const [x, y, w, h] = caret
          // Native Select All can reach the sandbox as a selection spanning the viewport.
          if (!press && rows.length > 4 && y + h - rows[0][1] > innerHeight * .6) {
            fx.play({ kind: 'select-all', art: 'perimeter', at: center() })
          } else {
            fx.play({ kind: 'selection', art: 'tether', at: { x: x + w * .5, y: y + h }, size: Math.min(1.5, Math.max(.22, w / 315)) })
          }
        }
        break
      }
      case 'document':
        reset()
        if (!enabled()) break
        if (message.value.previous && opt.departure) {
          fx.play({ kind: 'document-leave', art: 'return', at: center(), angle: -.1 })
        }
        if (opt.arrival) {
          fx.play({ kind: 'document-enter', art: 'sortie', at: center(), delay: message.value.previous && opt.departure ? 610 : 0 })
        }
        break
      case 'celebrate':
        if (opt.writing && enabled()) {
          const cue = message.value
          const art = { save: 'crest', heading: 'horizon', milestone: 'flock' } as const
          const at = cue === 'save' ? { x: innerWidth - 79, y: 73 } : center()
          fx.play({ kind: cue, art: art[cue], size: cue === 'save' ? .61 : 1, at, cue })
        }
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'blur':
        reset()
        break
      case 'focus':
        if (opt.scene && ready()) fx.play({ kind: 'focus', art: 'still', at: center() })
        break
      case 'scroll':
        clearPath()
        cancelPress()
        fx.clearTrail()
        fx.cancel('selection')
        fx.cancel('scene')
        break
    }
  })
  if (opt.reduce) reduced.addEventListener('change', reset)
  addEventListener('resize', interrupt)
  document.addEventListener('visibilitychange', reset)
}
