import type { Point } from '../canvas'
import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import type { Plugin, Input, Layout } from './api'
import { effects } from './effects'
import { stage } from './stage'

const holdDelay = 420
const center = () => ({ x: innerWidth / 2, y: innerHeight * 0.46 })

function inset(point: Point, padding: number) {
  const x = Math.min(innerWidth / 2, padding)
  const y = Math.min(innerHeight / 2, padding)
  return { x: Math.max(x, Math.min(innerWidth - x, point.x)), y: Math.max(y, Math.min(innerHeight - y, point.y)) }
}

export function interact(api: Plugin) {
  const settings = api.settings
  const art = stage(settings.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  let active = true
  let composing = false
  let mutedUntil = 0
  let press: Sample | undefined
  let moved = false
  let charging = false
  let hold = 0
  let dwell = 0
  let gate = 0
  let combo: ReturnType<typeof nextCombo> | undefined
  let layout: Layout['headings'] = []
  let caret: Point | undefined
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastLoop = -Infinity
  let lastMiddle = -Infinity
  let lastContext = -Infinity
  let lastStroke = -Infinity
  let lastKey = -Infinity
  let lastSelection = -Infinity
  let lastProgress: number | undefined
  let suppressClick = false
  const path: Sample[] = []

  const available = () => active && !document.hidden && !(settings.reduce && reduced.matches)
  const allowed = () => available() && !composing && performance.now() >= mutedUntil
  const cue = (value: string) => api.send('cue', value)

  function cancelPress() {
    clearTimeout(hold)
    art.stop('charge')
    press = undefined
    charging = false
    moved = false
  }

  function clearPath() {
    clearTimeout(dwell)
    path.length = 0
    art.stopTrail()
  }

  function reset() {
    cancelPress()
    clearPath()
    clearTimeout(gate)
    combo = undefined
    suppressClick = false
    art.reset()
  }

  function crossing(incoming: boolean, point: Point) {
    if (!allowed()) return
    art.stop('flick')
    art.stop(incoming ? 'departure' : 'arrival')
    if (incoming ? settings.arrival : settings.departure) {
      art.play({ kind: incoming ? 'arrival' : 'departure' }, inset(point, 145))
    }
  }

  function trace(point: Sample) {
    const { time } = point
    const last = path.at(-1)
    if (last && distance(last, point) < 2) return
    clearTimeout(dwell)
    if (settings.dwell) {
      dwell = window.setTimeout(() => {
        if (allowed() && !press) art.play({ kind: 'dwell' }, point)
      }, Math.max(1500, effects.counterclockwise[0] - (time - lastLoop)))
    }
    art.stop('dwell')
    if (settings.hover) art.move(point)
    if (!settings.circle && !settings.flick) return
    while (path.length && (time - path[0].time > loopWindowMs || path.length >= 320)) path.shift()
    path.push(point)
    const loop = settings.circle ? circleIn(path) : undefined
    if (loop && time - lastLoop > 600) {
      lastLoop = time
      clearPath()
      art.stop('flick')
      art.stop('clockwise')
      art.stop('counterclockwise')
      // In CSS coordinates, positive winding turns from right to down.
      const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      art.play({ kind, angle: loop.origin }, loop, Math.max(250, Math.min(405, loop.radius * 2.7 + 92)))
      cue('circle')
      return
    }
    if (!settings.flick || time - lastFlick < 530 || time - lastLoop < 820) return
    const start = flickFrom(path)
    if (!start) return
    lastFlick = time
    const angle = Math.atan2(point.y - start.y, point.x - start.x)
    art.play({ kind: 'flick', angle }, { x: (point.x + start.x) / 2, y: (point.y + start.y) / 2 })
  }

  function wheel(point: Point, delta: number) {
    const now = performance.now()
    if (!settings.wheel || !delta || now - lastWheel < 185 || !allowed()) return
    lastWheel = now
    art.play({ kind: 'wheel', direction: Math.sign(delta) }, inset(point, 100))
    cue('wheel')
  }

  function startPress(point: Sample) {
    cancelPress()
    suppressClick = false
    press = point
    if (!settings.charge) return
    hold = window.setTimeout(() => {
      if (press !== point || moved || !allowed()) return
      charging = true
      art.play({ kind: 'charge' }, point)
    }, holdDelay)
  }

  function endPress(point: Sample) {
    if (!press) return
    const drag = distance(press, point)
    const release = !moved && drag <= 8 && (charging || (settings.charge && point.time - press.time >= holdDelay))
    suppressClick = release || moved || drag > 8
    if (release) {
      art.play({ kind: 'release' }, point)
      cue('scene')
    } else if (drag > 20 && settings.stroke) {
      const angle = Math.atan2(point.y - press.y, point.x - press.x)
      art.play({ kind: 'stroke', angle }, { x: (press.x + point.x) / 2, y: (press.y + point.y) / 2 }, Math.min(360, drag / 2 + 82))
      lastStroke = point.time
    }
    cancelPress()
  }

  function click(event: Input, point: Sample) {
    if (suppressClick || point.time - lastStroke < 100) return
    if (event.kind === 'INPUT') return
    if (event.kind === 'H1' && settings.scene && event.box) {
      const top = event.box[1]
      const item = layout.find(heading => Math.abs(heading.box[1] - top) < 3)
      art.play({ kind: 'scene', slot: item?.slot }, point)
      cue('scene')
      return
    }
    combo = nextCombo(combo, point)
    if (settings.combo && combo.count >= 3) {
      art.play({ kind: 'combo' }, point)
      cue('milestone')
    } else if (settings.click && event.detail <= 1) {
      art.play({ kind: 'click' }, point)
      cue('tap')
    }
  }

  function input(event: Input) {
    const { name, button, buttons, kind, box } = event
    const time = performance.now()
    const point = { x: event.x, y: event.y, time }
    if (name === 'pointercancel' || name === 'dragstart') {
      cancelPress()
      clearPath()
      return
    }
    if (name === 'compositionstart' || name === 'beforeinput') {
      if (name === 'compositionstart') composing = true
      cancelPress()
      clearPath()
      return
    }
    if (name === 'input' || name === 'compositionend') {
      if (name === 'compositionend') composing = false
      if (settings.pause) mutedUntil = time + 1500
      if (available() && event.active && !composing && settings.writing && caret && time - lastKey >= 96) {
        art.play({ kind: 'writing' }, caret)
        lastKey = time
      }
      return
    }
    if (name === 'pointerleave' || name === 'pointerenter') {
      cancelPress()
      clearPath()
      if (event.device !== 'touch') crossing(name === 'pointerenter', point)
      return
    }
    if (!allowed() || event.modified || event.shift) {
      cancelPress()
      clearPath()
      return
    }
    if (name === 'wheel') {
      wheel(point, event.dy || event.dx)
      return
    }
    if (name === 'change' && kind === 'INPUT' && event.checked && box && settings.click) {
      art.play({ kind: 'reward' }, { x: box[0] + box[2] / 2, y: box[1] + box[3] / 2 })
      cue('task')
      return
    }
    if (name === 'pointermove') {
      if (press && distance(point, press) > 8) {
        moved = true
        clearTimeout(hold)
        art.stop('charge')
        charging = false
      }
      if (!buttons && !press && event.device !== 'touch') trace(point)
      return
    }
    if (name === 'pointerdown') {
      clearPath()
      if (button === 0 && kind !== 'INPUT') startPress(point)
    }
    if ((name === 'pointerdown' && button === 2) || name === 'contextmenu') {
      if (settings.click && time - lastContext > 300) {
        lastContext = time
        art.play({ kind: 'context' }, inset({ x: point.x - 56, y: point.y - 55 }, 102))
        cue('scene')
      }
    } else if ((name === 'pointerdown' || name === 'auxclick') && button === 1) {
      if (settings.middle && time - lastMiddle > 275) {
        lastMiddle = time
        art.play({ kind: 'middle' }, point)
        cue('middle')
      }
    } else if (name === 'pointerup' && button === 0) {
      endPress(point)
    } else if (name === 'click' && button === 0) {
      click(event, point)
    } else if (name === 'dblclick' && !suppressClick && settings.click) {
      art.stop('click')
      art.play({ kind: 'double' }, point)
      cue('tap')
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'event':
        input(message.value)
        break
      case 'layout':
        layout = message.value.headings
        break
      case 'selection': {
        const { collapsed, rows } = message.value
        const row = rows.at(-1)
        caret = row ? { x: row[0] + row[2], y: row[1] + row[3] / 2 } : undefined
        const time = performance.now()
        if (!collapsed && row && settings.selection && allowed() && time - lastSelection >= 155) {
          lastSelection = time
          art.play({ kind: 'selection' }, { x: row[0] + row[2] / 2, y: row[1] + row[3] }, Math.min(362, row[2] / 2 + 40))
        }
        break
      }
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'blur':
        reset()
        composing = false
        break
      case 'scroll':
        clearPath()
        cancelPress()
        break
      case 'progress': {
        const delta = message.value - (lastProgress ?? message.value)
        lastProgress = message.value
        if (Math.abs(delta) > 0.0001) wheel({ x: innerWidth * 0.82, y: innerHeight / 2 }, delta)
        break
      }
      case 'document': {
        reset()
        mutedUntil = 0
        lastProgress = undefined
        caret = undefined
        composing = false
        const leave = message.value.previous && settings.departure
        if (leave) crossing(false, center())
        if (settings.arrival) gate = window.setTimeout(() => crossing(true, center()), leave ? 1050 : 0)
        break
      }
      case 'celebrate':
        if (settings.writing && available()) {
          art.play({ kind: message.value === 'save' ? 'save' : 'reward' }, { x: innerWidth * 0.77, y: innerHeight * 0.27 })
        }
        break
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
}
