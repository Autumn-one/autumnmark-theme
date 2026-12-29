import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import type { Point } from '../../src/themeInteraction/canvas'
import { api, clamp, reduced, type Heading, type Input } from './api'
import { Stage } from './stage'
import { chapters, chargeTime, effects } from './techniques'
import { wineTrail } from './trail'

const center = () => ({ x: innerWidth / 2, y: innerHeight * .46 })
const fit = (size: number) => Math.min(size, innerWidth * .39, innerHeight * .38)
const holdDelay = 360

export function bindGestures() {
  const flags = api.settings
  const full = flags.level === 'full'
  const stage = new Stage(full)
  const trail = wineTrail(full)
  const path: Sample[] = []
  let covers: Heading[] = []
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let caret: Point | undefined
  let anchor: Sample | undefined
  let active = true
  let composing = false
  let selected = false
  let dragged = false
  let held = false
  let middlePressed = false
  let rightAt = -Infinity
  let holdTimer = 0
  let idleTimer = 0
  let entryTimer = 0
  let ignoreClick = 0
  let quietUntil = 0
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastSelection = -Infinity
  let lastInput = -Infinity
  let lastLoop = -Infinity

  const enabled = () => active && flags.level !== 'off' && !document.hidden && !(flags.reduce && reduced.matches)
  const ready = () => enabled() && !composing && performance.now() >= quietUntil

  function cancelCharge() {
    clearTimeout(holdTimer)
    held = false
    stage.stop('charge')
  }

  function clearPath() {
    clearTimeout(idleTimer)
    anchor = undefined
    trail.clear()
    path.length = 0
  }

  function cancelPress() {
    press = undefined
    dragged = false
    cancelCharge()
    clearPath()
  }

  function clear() {
    cancelPress()
    combo = undefined
    middlePressed = false
    rightAt = -Infinity
    clearTimeout(entryTimer)
    stage.clear()
  }

  function enter(previous: boolean) {
    clear()
    caret = undefined
    selected = composing = false
    ignoreClick = quietUntil = 0
    lastLoop = lastInput = lastWheel = lastSelection = lastFlick = -Infinity
    if (!enabled()) return
    const departing = previous && flags.departure
    if (departing) stage.show('departure', { ...center(), radius: fit(177) })
    if (flags.arrival) {
      entryTimer = window.setTimeout(() => {
        if (ready()) stage.show('arrival', { ...center(), radius: fit(213) })
      }, departing ? effects.departure[0] - 155 : 85)
    }
  }

  function travel(p: Sample) {
    const prev = path.at(-1)
    if (prev && p.time - prev.time > 370) clearPath()
    else if (prev && distance(p, prev) < 2) return
    path.push(p)
    if (path.length > 220) path.shift()
    if (flags.hover && p.time - lastLoop > 270) trail.add(p)
    if (flags.dwell && (!anchor || distance(p, anchor) > 8)) {
      clearTimeout(idleTimer)
      anchor = p
      idleTimer = window.setTimeout(() => {
        if (ready() && !press && !selected && performance.now() - lastLoop > 1550) {
          stage.show('dwell', { ...p, radius: 70 })
        }
      }, 1050)
    }
    const loop = flags.circle ? circleIn(path) : undefined
    if (loop) {
      clearTimeout(entryTimer)
      combo = undefined
      lastLoop = p.time
      clearPath()
      stage.show(loop.spin > 0 ? 'clockwise' : 'counterclockwise', {
        x: loop.x, y: loop.y, angle: loop.origin, radius: fit(Math.max(202, Math.min(298, loop.radius * 2.06)))
      })
      api.send('cue', 'circle')
    } else if (flags.flick && p.time - lastFlick > 540 && p.time - lastLoop > 880) {
      const start = flickFrom(path)
      if (start) {
        lastFlick = p.time
        sweep('flick', start, p)
      }
    }
  }

  function sweep(kind: 'flick' | 'stroke', start: Sample, p: Sample) {
    stage.show(kind, {
      x: (p.x + start.x) / 2, y: (p.y + start.y) / 2, angle: Math.atan2(p.y - start.y, p.x - start.x),
      radius: Math.min(242, distance(start, p) / 2)
    })
  }

  function tap(e: Input, p: Sample) {
    if (p.time < ignoreClick || e.button !== 0 || e.kind === 'INPUT') return
    const cover = flags.scene ? covers.find(({ art: [x, y, w, h] }) =>
      p.x > x + .48 * w && p.x <= x + w && p.y >= y && p.y <= y + h) : undefined
    if (cover) {
      stage.show(chapters[cover.slot - 1] ?? chapters[0], { ...p, radius: fit(Math.min(155, cover.art[2] * .23)) })
      api.send('cue', 'scene')
      return
    }
    combo = nextCombo(combo, p)
    if (flags.combo && (combo.count === 3 || combo.count === 5)) {
      stage.stop('double', 'click', 'combo')
      stage.show(combo.count === 3 ? 'combo' : 'cascade', { ...p, radius: fit(combo.count === 3 ? 118 : 154) })
    } else if (flags.click && !selected && (e.detail ?? 1) <= 1) {
      stage.show('click', { ...p, radius: fit(66) })
      api.send('cue', 'tap')
    }
  }

  function startPress(p: Sample) {
    press = p
    ignoreClick = 0
    if (!flags.charge) return
    holdTimer = window.setTimeout(() => {
      if (ready() && press === p && !dragged && !selected) {
        held = true
        stage.stop('click', 'dwell')
        stage.show('charge', { ...p, radius: fit(132) })
      }
    }, holdDelay)
  }

  function release(p: Sample) {
    const start = press
    const charged = held
    const moved = dragged
    cancelPress()
    if (!start) return
    const span = distance(start, p)
    if (moved || span > 7) {
      ignoreClick = p.time + 330
      if (flags.stroke && !selected && span > 54) sweep('stroke', start, p)
    } else if (charged && !selected) {
      combo = undefined
      ignoreClick = p.time + 360
      const power = clamp((p.time - start.time - holdDelay) / chargeTime)
      stage.show('release', { ...p, power, radius: fit(142 + 158 * power) })
      api.send('cue', 'scene')
    }
  }

  function handle(e: Input) {
    const now = performance.now()
    const p = { x: e.x, y: e.y, time: now }
    if (['beforeinput', 'input', 'compositionstart', 'compositionend'].includes(e.name)) {
      if (e.name === 'compositionstart') composing = true
      if (e.name === 'compositionend') composing = false
      if (composing || flags.pause) {
        clear()
        quietUntil = flags.pause ? now + 1500 : 0
      } else if (e.active && ready() && flags.writing && e.name !== 'beforeinput' && now - lastInput > 110) {
        lastInput = now
        if (caret) stage.show('input', { ...caret, radius: 36 })
      }
      return
    }
    if (e.name === 'pointercancel' || e.name === 'dragstart') {
      clear()
      return
    }
    if (e.name === 'pointerleave' || e.name === 'pointerenter') {
      cancelPress()
      combo = undefined
      const kind = e.name === 'pointerleave' ? 'departure' : 'arrival'
      if (ready() && flags[kind] && !e.buttons && e.device !== 'touch') {
        const x = Math.min(innerWidth - 38, Math.max(38, e.x))
        const y = Math.min(innerHeight - 40, Math.max(40, e.y))
        clearTimeout(entryTimer)
        stage.stop('departure', 'arrival')
        stage.show(kind, { x, y, radius: fit(106) })
      }
      return
    }
    if (!e.active || !ready() || e.modified || e.shift) {
      cancelPress()
      return
    }
    if (e.name === 'pointerdown') {
      clearTimeout(entryTimer)
      stage.stop('departure', 'arrival', 'dwell')
    }
    switch (e.name) {
      case 'pointermove':
        if (press && !e.buttons) cancelPress()
        if (press) {
          if (!dragged && distance(press, p) > 7) {
            dragged = true
            cancelCharge()
          }
        } else if (!e.buttons && e.device !== 'touch') travel(p)
        break
      case 'pointerdown':
      case 'auxclick':
        cancelPress()
        if (e.button === 2 && flags.click && e.name === 'pointerdown') {
          rightAt = now
          stage.show('context', { ...p, radius: fit(150) })
          api.send('cue', 'tap')
        } else if (e.button === 1 && flags.middle) {
          const pressed = e.name === 'pointerdown'
          if (pressed || !middlePressed) {
            stage.show('middle', { ...p, radius: fit(216) })
            api.send('cue', 'middle')
          }
          middlePressed = pressed
        } else if (e.name === 'pointerdown' && e.button === 0 && e.kind !== 'INPUT') startPress(p)
        break
      case 'mouseup':
      case 'pointerup':
        if (!press) break
        if (e.button === 0) release(p)
        else cancelPress()
        break
      case 'click':
        tap(e, p)
        break
      case 'contextmenu':
        if (flags.click && e.button === 2 && now - rightAt > 650) {
          stage.show('context', { ...p, radius: fit(150) })
        }
        rightAt = -Infinity
        break
      case 'dblclick':
        if (flags.click && now > ignoreClick) {
          stage.stop('click')
          stage.show('double', { ...p, radius: fit(92) })
        }
        break
      case 'wheel':
        if (flags.wheel && now - lastWheel > 300) {
          lastWheel = now
          stage.show('wheel', { ...p, angle: (e.dy ?? 0) > 0 ? 0 : Math.PI, radius: 84 })
          api.send('cue', 'wheel')
        }
        break
      case 'change':
        if (flags.writing && e.checked && e.box) {
          const [x, y, w, h] = e.box
          stage.show('task', { x: x + w / 2, y: y + h / 2, radius: 74 })
          api.send('cue', 'task')
        }
        break
      case 'autumnmark:document-selected':
        if (flags.selection) stage.show('all', { ...center(), radius: fit(184) })
    }
  }

  reduced.addEventListener('change', clear)
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('resize', cancelPress)
  api.listen(message => {
    switch (message.type) {
      case 'layout':
        covers = message.value.headings
        break
      case 'event':
        handle(message.value)
        break
      case 'selection': {
        const { collapsed, rows } = message.value
        selected = !collapsed
        const row = rows.at(-1)
        if (row) caret = { x: row[0] + row[2], y: row[1] + row[3] }
        if (selected) cancelCharge()
        else stage.stop('selection')
        const now = performance.now()
        if (selected && row && flags.selection && ready() && now - lastSelection > 140) {
          lastSelection = now
          stage.show('selection', { ...center(), radius: 0, rows: rows.slice(-48) })
        }
        break
      }
      case 'scroll':
        caret = undefined
        cancelPress()
        stage.stop('selection')
        break
      case 'document':
        enter(message.value.previous)
        break
      case 'active':
        active = message.value === true
        if (!active) {
          clear()
          composing = false
        }
        break
      case 'blur':
        clear()
        composing = false
        break
      case 'focus':
        if (flags.scene && ready()) stage.show('focus', { ...center(), radius: fit(162) })
        break
      case 'celebrate':
        if (flags.writing && enabled() && !composing) {
          const saved = message.value === 'save'
          const place = saved ? { x: innerWidth - 82, y: innerHeight - 98 } : center()
          stage.show(message.value, { ...place, radius: fit(saved ? 79 : 179) })
          api.send('cue', message.value)
        }
    }
  })
}
