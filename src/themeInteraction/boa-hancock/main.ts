import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import { clamp } from './jewels'
import { decorate, type Gesture, type Plugin } from './layers'
import { gallery } from './gallery'
import { stage } from './stage'

function interaction(api: Plugin) {
  const settings = api.settings
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  const art = stage(pane, settings.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const samples: Sample[] = []
  const delay = 420
  let active = true
  let composing = false
  let quietUntil = 0
  let selection = false
  let hold = 0
  let rest = 0
  let gate = 0
  let dash = 0
  let start: Sample | undefined
  let resting: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let lastCircle: { spin: number; time: number } | undefined
  let lastWheel = -Infinity
  let middleStep = -1
  let lastMiddle = -Infinity
  let suppress = false
  let initial = true
  let caret = { x: 0, y: 0 }

  const allowed = () => active && !document.hidden && !composing && !(settings.reduce && reduced.matches)
  const available = () => allowed() && performance.now() >= quietUntil
  const middleEvents = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick']

  function endPress() {
    clearTimeout(hold)
    start = undefined
    art.stop('charge')
  }

  function endPath() {
    samples.length = 0
    clearTimeout(dash)
    clearTimeout(rest)
    resting = undefined
    art.stop('dwell')
    art.stop('flick')
    art.clearTrail()
  }

  function reset() {
    clearTimeout(gate)
    endPress()
    endPath()
    combo = undefined
    lastCircle = undefined
    suppress = false
    art.clear()
  }

  function enterDocument(previous: boolean) {
    initial = false
    reset()
    quietUntil = 0
    selection = false
    if (!allowed()) return
    const at = { x: innerWidth / 2, y: innerHeight * 0.42 }
    const leave = previous && settings.departure
    if (leave) art.play({ kind: 'departure', move: 'departure', at, scale: 1.35 })
    if (settings.arrival) {
      gate = window.setTimeout(() => {
        if (available()) art.play({ kind: 'arrival', move: 'arrival', at, scale: 1.24 })
      }, leave ? 775 : 30)
    }
  }

  function crossing(point: Sample, entering: boolean, event: Gesture) {
    endPath()
    endPress()
    const kind = entering ? 'arrival' : 'departure'
    if (!settings[kind] || event.buttons || event.device !== 'mouse' || !event.active || !available()) return
    const inset = (v: number, max: number) => Math.max(Math.min(max / 2, 78), Math.min(max - 78, v))
    const at = { x: inset(point.x, innerWidth), y: inset(point.y, innerHeight) }
    art.play({ kind, move: kind, at, scale: 0.76 })
  }

  function track(point: Sample) {
    if (settings.dwell && (!resting || distance(point, resting) > 6)) {
      clearTimeout(rest)
      art.stop('dwell')
      resting = point
      rest = window.setTimeout(() => {
        if (available() && !selection) art.play({ kind: 'dwell', move: 'dwell', at: point })
      }, 2100)
    }
    const last = samples.at(-1)
    if (last && point.time - last.time > 260) samples.length = 0
    else if (last && distance(last, point) < 3) return
    if (settings.hover) art.trace(point, false)
    if (!settings.circle && !settings.flick) return
    while (samples.length && point.time - samples[0].time > loopWindowMs) samples.shift()
    if (samples.length >= 256) samples.splice(0, 128, ...samples.slice(0, 128).filter((_, i) => i % 2 === 0))
    samples.push(point)
    const loop = settings.circle ? circleIn(samples) : undefined
    if (loop) {
      endPath()
      if (lastCircle?.spin === loop.spin && point.time - lastCircle.time < 880) return
      lastCircle = { time: point.time, spin: loop.spin }
      const scale = Math.max(0.74, Math.min(loop.radius / 88, 1.32, innerWidth / 385))
      // Positive signed area is clockwise in the viewport's downward Y axis.
      art.play({ kind: 'circle', move: loop.spin > 0 ? 'volley' : 'fracture', at: loop, scale })
      api.send('cue', 'circle')
      return
    }
    if (!settings.flick || art.has('circle')) return
    const from = flickFrom(samples)
    if (from) {
      clearTimeout(dash)
      const angle = Math.atan2(point.y - from.y, point.x - from.x)
      dash = window.setTimeout(() => {
        if (available()) art.play({ kind: 'flick', move: 'flick', at: point, angle })
      }, 56)
    }
  }

  function middle(event: Gesture, point: Sample) {
    const step = middleEvents.indexOf(event.name)
    if (step < 0 || !settings.middle) return
    const duplicate = middleStep >= 0 && step > middleStep && (step >= 2 || point.time - lastMiddle < 350)
    middleStep = step
    lastMiddle = point.time
    if (duplicate) return
    endPress()
    endPath()
    art.play({ kind: 'middle', move: 'haki', at: point })
    api.send('cue', 'middle')
  }

  function down(point: Sample) {
    endPress()
    endPath()
    start = point
    suppress = false
    if (!settings.charge) return
    hold = window.setTimeout(() => {
      if (available() && !selection && start === point) {
        suppress = true
        art.play({ kind: 'charge', move: 'charge', at: point })
      }
    }, delay)
  }

  function up(point: Sample) {
    const origin = start
    endPress()
    if (!origin || distance(origin, point) > 6) return
    const elapsed = point.time - origin.time
    if (settings.charge && elapsed >= delay && !selection) {
      suppress = true
      combo = undefined
      art.play({ kind: 'release', move: 'mellow', at: origin, power: clamp((elapsed - delay) / 1000) })
      api.send('cue', 'scene')
    } else if (settings.combo) {
      combo = nextCombo(combo, point)
      if (combo.count === 3 || combo.count === 5) {
        suppress = true
        art.play({ kind: 'combo', move: combo.count === 5 ? 'haki' : 'bloom', at: point })
      }
    }
  }

  function pointer(event: Gesture) {
    const { name, button, buttons, kind, x, y } = event
    const at = { x, y, time: performance.now() }
    if (name === 'pointercancel' || name === 'dragstart' || event.modified || event.shift) {
      endPath()
      endPress()
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      crossing(at, name === 'pointerenter', event)
      return
    }
    if (!available() || event.device === 'touch') return
    if (button === 1 || (name === 'pointerdown' && buttons === 4)) {
      middle(event, at)
      return
    }
    switch (name) {
      case 'pointerdown':
        if (button === 0) down(at)
        else {
          endPress()
          endPath()
        }
        break
      case 'pointerup':
        if (button === 0) up(at)
        break
      case 'pointermove':
        if (buttons) {
          if (start && distance(start, at) > 6) {
            endPress()
            suppress = true
          }
          if (buttons === 1 && suppress && !selection && settings.stroke && !start) art.trace(at, true)
        } else if (event.active) {
          endPress()
          track(at)
        }
        break
      case 'click':
        if (button !== 0 || suppress) return
        if (kind === 'H1' && settings.scene) {
          art.play({ kind: 'scene', move: 'arrival', at })
          api.send('cue', 'scene')
        } else if (settings.click) {
          art.play({ kind: 'click', move: 'kiss', at })
          api.send('cue', 'tap')
        }
        break
      case 'dblclick':
        if (settings.click) art.play({ kind: 'double', move: 'bloom', at })
        break
      case 'contextmenu':
        if (settings.click) {
          art.play({ kind: 'context', move: 'kick', at })
          api.send('cue', 'tap')
        }
        break
      case 'wheel':
        endPress()
        endPath()
        if (!settings.wheel || buttons || (!event.dx && !event.dy) || at.time - lastWheel < 155) return
        lastWheel = at.time
        art.play({ kind: 'wheel', move: 'wheel', at, angle: Math.atan2(-event.dy, -event.dx) })
        api.send('cue', 'wheel')
        break
      case 'change':
        if (kind === 'INPUT' && settings.writing) {
          const box = event.box
          const position = box ? { x: box[0] + 8, y: box[1] + 8 } : at
          art.play({ kind: 'task', move: 'bloom', at: position })
          api.send('cue', 'task')
        }
        break
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'event':
        if (value.name === 'compositionstart') {
          composing = true
          reset()
        } else if (['compositionend', 'beforeinput', 'input'].includes(value.name)) {
          if (value.name === 'compositionend') composing = false
          if (settings.pause) {
            reset()
            quietUntil = performance.now() + 1500
          } else if (settings.writing && value.name === 'input' && allowed()) {
            art.play({ kind: 'writing', move: 'sparkle', at: caret })
          }
        } else pointer(value)
        break
      case 'selection': {
        selection = !value.collapsed
        const row = value.rows.at(-1)
        if (row) caret = { x: row[0] + row[2], y: row[1] + row[3] / 2 }
        if (selection) {
          endPress()
          endPath()
          if (row && settings.selection && available()) art.play({ kind: 'selection', move: 'sparkle', at: caret })
        }
        break
      }
      case 'active':
        active = value === true
        if (!active) reset()
        break
      case 'layout':
        if (initial && allowed()) enterDocument(false)
        break
      case 'document':
        enterDocument(value.previous)
        break
      case 'celebrate':
        if (settings.writing && available()) {
          art.play({ kind: value, move: 'bloom', at: { x: innerWidth / 2, y: innerHeight / 3 } })
          api.send('cue', value)
        }
        break
      case 'scroll':
        endPath()
        break
      case 'blur':
        reset()
        break
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  window.addEventListener('resize', reset)
}

export function mount(api: Plugin) {
  // Match the editor so Chromium keeps the sandbox background transparent.
  document.documentElement.style.colorScheme = 'dark'
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') interaction(api)
  else decorate(api)
}
