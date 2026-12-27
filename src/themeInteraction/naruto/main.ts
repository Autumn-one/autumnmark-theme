import { circleIn, distance, flickFrom, nextCombo, type Loop, type Sample } from '../pointerPath'
import { atmosphere } from './atmosphere'
import { stage } from './effects'
import { gallery } from './gallery'

export interface Heading { art: number[]; slot: number }
type Gesture = 'click' | 'hover' | 'middle' | 'wheel' | 'scene' | 'selection' | 'charge' |
  'arrival' | 'departure' | 'dwell' | 'flick' | 'combo' | 'circle' | 'stroke' | 'writing'
type Settings = Record<Gesture, boolean> & {
  reduce: boolean; pause: boolean; level: 'gentle' | 'full' | 'off'; themeMotion: 'gentle' | 'full'
}
type Input = {
  name: string; x: number; y: number; dx: number; dy: number; button: number; buttons: number
  modified: boolean; shift: boolean; device: string; active: boolean; checked: boolean; kind?: string
}
type Message =
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'event'; value: Input }
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: number[][]; collapsed: boolean } }
  | { type: 'celebrate'; value: 'heading' | 'milestone' | 'save' }
  | { type: 'scroll' | 'blur' | 'focus'; value?: undefined }
  | { type: 'document'; value: { previous: boolean; slot: number } }

export interface API {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  slot: number
  locale: string
  settings: Settings
  listen: (receive: (msg: Message) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}

export function mount(api: API) {
  // Chromium gives a transparent frame an opaque backdrop if its color scheme differs from the host.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') {
    gallery(api)
    return
  }
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none'
  document.body.append(pane)
  if (api.layer === 'interaction') interaction(api, pane)
  else atmosphere(api, pane)
}

function interaction(api: API, pane: HTMLElement) {
  const options = api.settings
  const fx = stage(pane, options.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  let active: boolean | 'hidden' = true
  let mutedUntil = 0
  let composing = false
  let selected = false
  let press: Sample | undefined
  let held = false
  let suppress = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let previous: (Loop & { time: number }) | undefined
  let headings: Heading[] = []
  let hold = 0
  let dwell = 0
  let entrance = 0
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastRight = -Infinity
  let lastSelection = -Infinity
  const allowed = () => active !== 'hidden' && !document.hidden && options.level !== 'off' &&
    !(options.reduce && reduced.matches) && !composing && performance.now() >= mutedUntil
  const cue = (sound: string) => api.send('cue', sound)
  function cancelHold() {
    clearTimeout(hold)
    if (press) suppress = true
    press = undefined
    held = false
    fx.stop('charge')
  }
  function cancelMotion(keepCombo = false) {
    cancelHold()
    clearTimeout(dwell)
    fx.stop('dwell')
    path.length = 0
    if (!keepCombo) combo = undefined
  }
  function reset() {
    clearTimeout(entrance)
    cancelMotion()
    previous = undefined
    selected = false
    fx.clear()
  }
  function cross(name: 'arrival' | 'departure', x: number, y: number) {
    if (!options[name] || !allowed() || !active) return
    const inset = (v: number, max: number) => Math.min(max * 0.8, Math.max(max * 0.2, v))
    fx.play(name, { x: inset(x, innerWidth), y: inset(y, innerHeight) })
  }
  function change(previousDoc: boolean) {
    reset()
    composing = false
    mutedUntil = 0
    if (previousDoc) cross('departure', innerWidth * 0.7, innerHeight * 0.6)
    entrance = window.setTimeout(() => cross('arrival', innerWidth * 0.24, innerHeight * 0.29),
      previousDoc && options.departure ? 420 : 0)
  }

  function down(p: Sample) {
    cancelMotion(true)
    suppress = false
    press = p
    if (!options.charge) return
    hold = window.setTimeout(() => {
      if (!press || !allowed() || selected) return
      held = true
      suppress = true
      fx.play('charge', p)
    }, 420)
  }

  function up(p: Sample) {
    if (!press) return
    const start = press
    const valid = distance(p, start) <= 6 && !selected
    if (held && valid) {
      fx.play('release', start, { power: Math.max(0, Math.min(1, (p.time - start.time - 420) / 1190)) })
      cue('tap')
    }
    suppress = held || !valid
    press = undefined
    cancelHold()
    path.length = 0
  }

  function trace(p: Sample, dragging: boolean) {
    const prior = path.at(-1)
    if (prior && p.time - prior.time > 300) path.length = 0
    else if (prior && distance(prior, p) < 3) return
    while (path.length && p.time - path[0].time > 2600) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(p)
    if (dragging ? options.stroke : options.hover) fx.trail(dragging ? 'stroke' : 'hover', p)
    const loop = options.circle ? circleIn(path, false, 2600) : undefined
    if (loop) {
      path.length = 0
      if (previous && loop.spin === previous.spin && p.time - previous.time < 900 &&
        distance(previous, loop) < 1.5 * loop.radius) return
      previous = { ...loop, time: p.time }
      fx.stop('flick')
      fx.stop('stroke')
      fx.stop('hover')
      fx.play('circle', loop, { spin: loop.spin, angle: loop.origin, radius: loop.radius })
      cue('circle')
      return
    }
    if (dragging || !options.flick || p.time - lastFlick < 440 || (previous && p.time - previous.time < 1400)) return
    const start = flickFrom(path)
    if (!start) return
    lastFlick = p.time
    fx.play('flick', p, { angle: Math.atan2(p.y - start.y, p.x - start.x) })
  }

  function move(p: Sample, buttons: number) {
    clearTimeout(dwell)
    fx.stop('dwell')
    if (buttons) {
      if (buttons !== 1 || selected) {
        cancelMotion()
        return
      }
      if (press && distance(p, press) <= 6) return
      cancelHold()
      suppress = true
      trace(p, true)
      return
    }
    if (press) cancelHold()
    if (options.dwell && !selected) {
      dwell = window.setTimeout(() => {
        if (allowed() && active && !selected) fx.play('dwell', p)
      }, 2350)
    }
    trace(p, false)
  }

  function click(p: Sample, e: Input) {
    if (suppress || e.button !== 0) return
    if (e.kind === 'INPUT' && options.writing) {
      if (e.checked) {
        fx.play('reward', p)
        cue('task')
      }
      return
    }
    if (options.combo) {
      combo = nextCombo(combo, p)
      if (combo.count >= 3) {
        fx.stop('double')
        fx.play('combo', p)
        cue('tap')
        return
      }
    }
    if (selected) return
    const heading = headings.find(({ art: [x, y, w, h] }) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (heading && options.scene) {
      fx.play('scene', p, { slot: heading.slot })
      cue('scene')
      cue('story')
    } else if (options.click) {
      fx.play('click', p)
      cue('tap')
    }
  }

  function handle(e: Input) {
    const { name, button, buttons, x, y } = e
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'compositionstart' || name === 'compositionend' || name === 'beforeinput' || name === 'input') {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (options.pause) mutedUntil = time + 1500
      cancelMotion()
      fx.stop('hover')
      fx.stop('selection')
      if (options.writing && !options.pause && name === 'input' && allowed()) fx.play('save', { x: innerWidth - 68, y: 70 })
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift || !allowed()) {
      cancelMotion()
      return
    }
    if (name === 'pointerleave') {
      clearTimeout(entrance)
      cancelMotion()
      fx.stop('flick')
      fx.stop('hover')
      fx.stop('stroke')
      if (!buttons && e.active && e.device === 'mouse' && time - lastMiddle > 350) cross('departure', x, y)
      return
    }
    if (name === 'pointerenter' && e.active && !buttons && e.device === 'mouse') {
      clearTimeout(entrance)
      cross('arrival', x, y)
      return
    }
    if (name === 'wheel') {
      cancelMotion()
      if (!options.wheel || buttons || (!e.dy && !e.dx) || time - lastWheel < 280) return
      lastWheel = time
      fx.play('wheel', p, { spin: Math.sign(e.dy || e.dx) })
      cue('wheel')
      return
    }
    if (e.device === 'touch') return
    if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      cancelMotion()
      if (options.middle && (name === 'pointerdown' || time - lastMiddle > 450)) {
        lastMiddle = time
        fx.play('middle', p)
        cue('middle')
      }
      return
    }
    if (button === 2 && (name === 'pointerdown' || name === 'contextmenu')) {
      cancelMotion()
      if (options.click && (name === 'pointerdown' || time - lastRight > 550)) {
        lastRight = time
        fx.play('context', p)
        cue('tap')
      }
      return
    }
    if (name === 'pointermove' && e.active && active) move(p, buttons)
    if (name === 'pointerdown' && button === 0) down(p)
    if (name === 'pointerup' && button === 0) up(p)
    if (name === 'click') click(p, e)
    if (name === 'dblclick' && button === 0 && options.click && !suppress) {
      fx.stop('click')
      fx.play('double', p)
    }
  }

  reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(({ type, value }) => {
    switch (type) {
      case 'layout': headings = value.headings; break
      case 'active':
        active = value
        if (!active || active === 'hidden') reset()
        break
      case 'document': change(value.previous); break
      case 'event': handle(value); break
      case 'blur':
        cancelMotion()
        clearTimeout(entrance)
        break
      case 'scroll':
        clearTimeout(dwell)
        path.length = 0
        fx.stop('selection')
        break
      case 'selection':
        selected = !value.collapsed
        if (selected) {
          cancelMotion(true)
          const now = performance.now()
          if (options.selection && value.rows.length && allowed() && now - lastSelection > 140) {
            lastSelection = now
            fx.highlight(value.rows)
          }
        } else fx.stop('selection')
        break
      case 'celebrate':
        if (options.writing && allowed()) {
          fx.play(value === 'save' ? 'save' : 'reward', { x: innerWidth * 0.78, y: 83 })
          cue(value)
        }
        break
    }
  })
}
