import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import { clamp } from './art'
import { gallery } from './gallery'
import { player, silkTrail, snow, type Api, type Input } from './stage'

export function mount(api: Api) {
  // Chromium paints a solid canvas behind transparent frames with a different color scheme from their host.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interaction(api)
  else snow(api)
}

function interaction(api: Api) {
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none'
  document.body.append(pane)
  const opts = api.settings
  const full = opts.level === 'full'
  const spell = player(pane, full)
  const edge = player(pane, full)
  const trail = silkTrail(pane, full)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const origin = { x: 0, y: 0 }
  const holdMs = 420
  let active = true
  let composing = false
  let selected = false
  let dragging = false
  let quietUntil = 0
  let suppressClick = false
  let down: Sample | undefined
  let resting: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let holdTimer = 0
  let dwellTimer = 0
  let flickTimer = 0
  let entryTimer = 0
  let path: Sample[] = []
  let lastMiddle = -Infinity
  let lastRight = -Infinity
  let exitAt = -Infinity

  const available = () => active && !document.hidden && !composing && !(opts.reduce && reduced.matches) &&
    performance.now() >= quietUntil
  const cue = (sound: string) => api.send('cue', sound)

  function cancelPress() {
    window.clearTimeout(holdTimer)
    if (spell.current() === 'charge') spell.stop()
    down = undefined
  }

  function cancelPath() {
    window.clearTimeout(dwellTimer)
    window.clearTimeout(flickTimer)
    path = []
    resting = undefined
    trail.stop()
  }

  function interrupt() {
    cancelPress()
    cancelPath()
    dragging = false
    combo = undefined
  }

  function reset() {
    interrupt()
    window.clearTimeout(entryTimer)
    spell.stop()
    edge.stop()
    suppressClick = false
  }

  function arrive() {
    if (opts.arrival && available() && !(edge.current() === 'arrival' && edge.age() < 600)) {
      edge.play('arrival', origin)
    }
  }

  function depart() {
    if (opts.departure && available()) {
      edge.play('departure', origin)
      exitAt = performance.now()
    }
  }

  function move(e: Input, p: Sample) {
    if (e.buttons) {
      if (down && distance(down, p) > 6) {
        suppressClick = true
        dragging = true
        cancelPress()
        combo = undefined
      }
      if (opts.stroke && dragging && !selected && e.buttons === 1) trail.add(p, true)
      return
    }
    if (down) cancelPress()
    const last = path.at(-1)
    if (last && p.time - last.time > 280) cancelPath()
    else if (last && distance(last, p) < 3) return

    if (opts.dwell && (!resting || distance(resting, p) > 6)) {
      resting = p
      window.clearTimeout(dwellTimer)
      if (spell.current() === 'dwell') spell.stop()
      dwellTimer = window.setTimeout(() => {
        if (available() && !spell.current()) spell.play('dwell', p)
      }, 950)
    }

    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = opts.circle ? circleIn(path) : undefined
    if (loop) {
      cancelPath()
      const name = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      if (spell.current() === name && spell.age() < 1000) return
      spell.play(name, loop, { radius: loop.radius })
      cue('circle')
      return
    }
    const current = spell.current()
    if (current === 'clockwise' || current === 'counterclockwise' || current === 'middle' || current === 'release') return
    if (opts.hover) trail.add(p, false)
    const start = opts.flick ? flickFrom(path) : undefined
    if (start) {
      window.clearTimeout(flickTimer)
      flickTimer = window.setTimeout(() => {
        const current = spell.current()
        if (available() && (!current || current === 'flick' || current === 'click' || current === 'dwell')) {
          spell.play('flick', p, { angle: Math.atan2(p.y - start.y, p.x - start.x) })
        }
      }, 74)
    }
  }

  function handle(e: Input) {
    const { name, x, y, buttons, button } = e
    const time = performance.now()
    const point = { x, y, time }
    if (['compositionstart', 'compositionend', 'input', 'beforeinput'].includes(name)) {
      if (name.startsWith('composition')) composing = name === 'compositionstart'
      if (opts.pause || composing) {
        quietUntil = opts.pause ? time + 1500 : 0
        reset()
      }
      return
    }
    if (name === 'pointerleave' || name === 'pointercancel' || name === 'dragstart') {
      interrupt()
      if (spell.current() === 'flick' || spell.current() === 'dwell') spell.stop()
    }
    if (!e.active || !available() || e.modified || e.shift || e.device === 'touch') {
      interrupt()
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (buttons || spell.current() === 'middle') return
      if (name === 'pointerenter') arrive()
      else depart()
      return
    }
    if (name === 'pointermove') {
      move(e, point)
      return
    }
    if (name === 'wheel') {
      interrupt()
      if (!buttons && opts.wheel && (e.dy || e.dx)) {
        if (spell.current() === 'wheel' && spell.age() < 140) return
        spell.play('wheel', point, { power: Math.sign(e.dy || e.dx) })
        cue('wheel')
      }
      return
    }
    if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      if (!opts.middle || (name !== 'pointerdown' && time - lastMiddle < 650)) return
      interrupt()
      lastMiddle = time
      spell.play('middle', point)
      cue('middle')
      return
    }
    if (name === 'contextmenu' || (name === 'pointerdown' && button === 2)) {
      if (!opts.click || (name === 'contextmenu' && time - lastRight < 600)) return
      interrupt()
      lastRight = time
      spell.play('context', point)
      cue('scene')
      return
    }
    if (name === 'change' && e.kind === 'INPUT' && e.checked && opts.writing && e.box) {
      const [left, top, width, height] = e.box
      spell.play('writing', { x: left + width / 2, y: top + height / 2 })
      cue('task')
    }
    if (button !== 0) return
    if (name === 'pointerup') dragging = false
    if (name === 'pointerdown') {
      cancelPath()
      cancelPress()
      down = point
      dragging = false
      suppressClick = false
      if (opts.charge) {
        holdTimer = window.setTimeout(() => {
          if (!available() || !down || selected) return
          suppressClick = true
          combo = undefined
          spell.play('charge', point)
        }, holdMs)
      }
    } else if (name === 'pointerup' && down) {
      const start = down
      const elapsed = time - start.time
      cancelPress()
      if (distance(start, point) > 6) suppressClick = true
      else if (opts.charge && !selected && elapsed >= holdMs) {
        suppressClick = true
        combo = undefined
        spell.play('release', start, { power: clamp((elapsed - holdMs) / 1100) })
        cue('scene')
      }
    } else if (name === 'click' && !suppressClick && !selected) {
      combo = nextCombo(combo, point)
      if (opts.combo && (combo.count === 3 || combo.count === 5)) {
        spell.play('combo', point)
        cue('story')
      } else if (opts.scene && e.kind === 'H1') {
        spell.play('double', point)
        cue('heading')
      } else if (opts.click) {
        spell.play(e.detail === 2 ? 'double' : 'click', point)
        cue('tap')
      }
    }
  }

  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
  window.addEventListener('resize', reset)
  api.listen(({ type, value }) => {
    if (type === 'active') {
      active = value === true
      if (!active) reset()
    } else if (type === 'blur') {
      reset()
    } else if (type === 'document') {
      reset()
      selected = false
      composing = false
      quietUntil = 0
      if (value.previous) depart()
      if (opts.arrival) entryTimer = window.setTimeout(arrive, performance.now() - exitAt < 120 ? 1080 : 50)
    } else if (type === 'event') handle(value)
    else if (type === 'scroll') {
      interrupt()
      if (spell.current() === 'selection') spell.stop()
    } else if (type === 'selection') {
      selected = !value.collapsed
      if (selected) {
        cancelPress()
        trail.stop()
        const current = spell.current()
        if (opts.selection && available() && value.rows.length && (!current || current === 'selection' || current === 'click')) {
          spell.play('selection', origin, { rows: value.rows })
        }
      } else if (spell.current() === 'selection') spell.stop()
    } else if (type === 'celebrate' && opts.writing && available()) {
      spell.play('writing', { x: innerWidth * 0.72, y: 74 })
      cue(value)
    } else if (type === 'focus') arrive()
  })
}
