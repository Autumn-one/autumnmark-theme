import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../pointerPath'
import type { Box, Heading, Plugin, Pointer } from './api'
import { stage } from './stage'
import { clamp } from './ink'
import { durations, type Technique } from './techniques'

const holdDelay = 420
const jitter = 6
const pathLifetime = 2900

export function interaction(api: Plugin, host: HTMLElement) {
  const prefs = api.settings
  const art = stage(host, prefs.level === 'full')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let active: boolean | 'hidden' = true
  let press: Sample | undefined
  let dragging = false
  let selected = false
  let suppress = false
  let composing = false
  let idle = 0
  let hold = 0
  let dwell = 0
  let enter = 0
  let resting: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastFlick = -Infinity
  let lastCircle = -Infinity
  let lastWheel = -Infinity
  let lastType = -Infinity
  let lastRight = -Infinity
  let middleStep = -1
  let middleTime = -Infinity
  let headings: Heading[] = []
  let caret: Box | undefined
  const path: Sample[] = []
  const available = () => active === true && !document.hidden && !(prefs.reduce && reduce.matches)
  const cue = (name: string) => api.send('cue', name)
  const center = () => ({ x: innerWidth * 0.5, y: innerHeight * 0.44 })

  function stopRest() {
    clearTimeout(dwell)
    resting = undefined
    if (art.current('glide') === 'dwell') art.stop('glide')
  }

  function cancelPress() {
    clearTimeout(hold)
    if (press) suppress = true
    press = undefined
    dragging = false
    if (art.current('gesture') === 'charge') art.stop('gesture')
  }

  function interrupt() {
    stopRest()
    cancelPress()
    combo = undefined
    path.length = 0
    art.stop('trail')
    art.stop('glide')
  }

  function reset() {
    interrupt()
    clearTimeout(enter)
    idle = 0
    selected = false
    composing = false
    caret = undefined
    art.reset()
  }

  function threshold(kind: 'arrival' | 'departure', x: number, y: number) {
    if (!prefs[kind] || !available()) return
    const left = Math.min(152, innerWidth / 3)
    const top = Math.min(88, innerHeight / 3)
    const position = {
      x: Math.max(left, Math.min(innerWidth - left, x)),
      y: Math.max(top, Math.min(innerHeight - top, y))
    }
    art.play(kind === 'arrival' ? 'entrance' : 'exit', kind, position, 0.95)
  }

  function documentChange(previous: boolean) {
    reset()
    if (!available()) return
    const point = center()
    if (previous) threshold('departure', point.x, point.y)
    enter = window.setTimeout(() => {
      threshold('arrival', point.x, point.y)
    }, previous && prefs.departure ? 760 : 0)
  }

  function down(p: Sample) {
    stopRest()
    cancelPress()
    suppress = false
    path.length = 0
    path.push(p)
    press = p
    art.stop('trail')
    if (!prefs.charge) return
    hold = window.setTimeout(() => {
      if (press !== p || selected || !available() || dragging) return
      suppress = true
      art.play('gesture', 'charge', p, 0.92)
    }, holdDelay)
  }

  function up(p: Sample) {
    if (!press) return
    const start = press
    clearTimeout(hold)
    press = undefined
    path.length = 0
    const elapsed = p.time - start.time
    if (dragging || selected || distance(start, p) > jitter) {
      dragging = false
      suppress = true
      combo = undefined
      if (art.current('gesture') === 'charge') art.stop('gesture')
      return
    }
    if (prefs.charge && (elapsed >= holdDelay || art.current('gesture') === 'charge')) {
      suppress = true
      combo = undefined
      const power = clamp((elapsed - holdDelay) / durations.charge)
      const angle = start.x > innerWidth / 2 ? Math.PI + 0.24 : -0.24
      art.play('gesture', 'release', start, 0.85 + power * 0.54, { power, angle })
      cue('scene')
    } else if (prefs.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        suppress = true
        art.play('strike', 'combo', p, combo.count === 3 ? 1.2 : 1.6)
        cue('scene')
      }
    }
  }

  function move(p: Sample, buttons: number) {
    if (buttons === 1 && press && !selected) {
      if (!dragging && distance(press, p) < jitter) return
      clearTimeout(hold)
      if (art.current('gesture') === 'charge') art.stop('gesture')
      dragging = true
      suppress = true
      if (prefs.stroke) art.follow(p, true)
    } else if (buttons) {
      cancelPress()
      path.length = 0
      return
    } else {
      if (press) cancelPress()
      if (prefs.hover) art.follow(p, false)
      if (prefs.dwell && (!resting || distance(p, resting) > jitter)) {
        stopRest()
        resting = p
        dwell = window.setTimeout(() => {
          if (available() && !selected && !art.current('gesture')) art.play('glide', 'dwell', p, 0.47)
        }, 2470)
      }
    }
    if (!prefs.circle && !prefs.flick) return
    if (path.length && distance(p, path[path.length - 1]) < 3) return
    if (path.length >= 190) path.splice(0, path.length, ...path.filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = prefs.circle ? circleIn(path, true, pathLifetime) : undefined
    if (loop && p.time - lastCircle > 500) {
      interrupt()
      lastCircle = p.time
      const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      art.play('gesture', kind, loop, Math.min(1.52, 1.05 + loop.radius / 445), { angle: loop.origin }, loop)
      cue('circle')
      return
    }
    if (!buttons && prefs.flick && p.time - lastFlick > 510 && !art.current('gesture')) {
      const start = flickFrom(path)
      if (!start) return
      lastFlick = p.time
      const midpoint = { x: (p.x + start.x) / 2, y: (p.y + start.y) / 2 }
      art.play('glide', 'flick', midpoint, 0.76, { angle: Math.atan2(p.y - start.y, p.x - start.x), power: 0.5 })
    }
  }

  function middle(name: string, p: Sample) {
    if (!prefs.middle) return
    // A single wheel press can reach the bridge as four different mouse events.
    const step = ['pointerdown', 'mousedown', 'mouseup', 'auxclick'].indexOf(name)
    if (step < 0) return
    const continuation = step > middleStep && (p.time - middleTime < 360 || (step === 2 && middleStep >= 0 && middleStep < 2))
    middleStep = step
    middleTime = p.time
    if (continuation) return
    interrupt()
    art.play('gesture', 'middle', p, 1.1)
    cue('middle')
  }

  function click(event: Pointer, p: Sample) {
    if (suppress || event.button !== 0 || selected) return
    if (event.kind === 'INPUT') {
      if (prefs.writing) {
        art.play('note', 'task', p, 0.67)
        cue('task')
      }
      return
    }
    if (event.kind === 'H1' && prefs.scene && event.box) {
      const top = event.box[1]
      const slot = headings.find(item => Math.abs(item.box[1] - top) < 2)?.slot ?? 1
      const techniques: Technique[] = ['combo', 'release', 'context', 'counterclockwise', 'departure', 'middle']
      art.play('gesture', techniques[slot - 1] ?? 'click', p, 0.88, { angle: p.x > innerWidth / 2 ? Math.PI : 0 })
      cue('scene')
      cue('story')
    } else if (prefs.click && event.detail < 2) {
      art.play('strike', 'click', p, 0.69, { angle: p.time / 310 })
      cue('tap')
    }
  }

  function input(event: Pointer, time: number) {
    if (event.name === 'compositionstart') composing = true
    if (event.name === 'compositionend') composing = false
    if (prefs.pause) {
      idle = time + 1200
      interrupt()
    }
    if (event.name !== 'input' || !prefs.writing || composing || !caret || time - lastType < 150) return
    lastType = time
    const [x, y, w] = caret
    art.play('note', 'writing', { x: x + w, y: y - 6 }, 0.23)
  }

  function event(e: Pointer) {
    if (!available()) return
    const { x, y, name, button, buttons } = e
    const p = { x, y, time: performance.now() }
    if (name === 'pointercancel' || name === 'dragstart') {
      interrupt()
      return
    }
    if (name === 'input' || name === 'compositionstart' || name === 'compositionend') {
      input(e, p.time)
      return
    }
    if (name === 'pointerleave') {
      interrupt()
      threshold('departure', x, y)
      return
    }
    if (e.modified || e.shift || e.device === 'touch' || composing) {
      cancelPress()
      path.length = 0
      return
    }
    if (name === 'pointerenter') {
      threshold('arrival', x, y)
      return
    }
    if (name === 'pointermove') {
      if (e.active && p.time > idle) move(p, buttons)
      return
    }
    if (button === 1 || buttons === 4) {
      middle(name, p)
      return
    }
    if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      if (prefs.click && (name === 'pointerdown' || p.time - lastRight > 800)) {
        interrupt()
        lastRight = p.time
        art.play('strike', 'context', p, 0.93)
        cue('tap')
      }
      return
    }
    if (name === 'pointerdown' && button === 0) {
      idle = 0
      down(p)
    } else if (name === 'pointerup' && button === 0) up(p)
    else if (name === 'click') click(e, p)
    else if (name === 'dblclick' && prefs.click && !suppress) art.play('strike', 'double', p, 0.93)
    else if (name === 'wheel' && prefs.wheel && (e.dx || e.dy)) {
      stopRest()
      path.length = 0
      if (p.time - lastWheel < 210) return
      lastWheel = p.time
      art.play('scroll', 'wheel', p, 0.79, { direction: Math.sign(e.dy || e.dx) })
      cue('wheel')
    }
  }

  reduce.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
  api.listen(message => {
    switch (message.type) {
      case 'event': event(message.value); break
      case 'active':
        active = message.value
        if (!available()) reset()
        break
      case 'layout': headings = message.value.headings; break
      case 'document': documentChange(message.value.previous); break
      case 'selection': {
        const { collapsed, rows } = message.value
        selected = !collapsed
        caret = collapsed ? rows.at(-1) : undefined
        if (selected) {
          cancelPress()
          if (prefs.selection && available()) art.select(rows)
        } else art.stop('selection')
        break
      }
      case 'scroll': art.stop('selection'); break
      case 'blur': interrupt(); break
      case 'focus':
        if (prefs.scene && available()) art.play('entrance', 'arrival', center(), 0.82)
        break
      case 'celebrate':
        if (prefs.writing && available()) {
          art.play('note', message.value === 'milestone' ? 'combo' : 'save', { x: innerWidth - 98, y: 99 }, 0.81)
          cue(message.value)
        }
        break
    }
  })
}
