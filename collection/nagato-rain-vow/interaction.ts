import type { Point } from '../../src/themeInteraction/canvas'
import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, art, reduced, type Heading, type Input, type Rect } from './api'
import { arts } from './arts'
import { clamp } from './ink'
import { stage } from './stage'

const holdDelay = 320
const loopWindow = 2450

export function interact() {
  const { play, clear, stop, refit } = stage()
  const settings = api.settings
  let headings: Heading[] = []
  let active = true
  let composing = false
  let mutedUntil = 0
  let previous: ReturnType<typeof nextCombo> | undefined
  let down: Sample | undefined
  let dragging = false
  let hold = 0
  let dwell = 0
  let pendingEntry = 0
  let suppressUntil = 0
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let lastMiddle = -Infinity
  let lastInput = -Infinity
  let lastCircle = -Infinity
  let lastSelection = -Infinity
  let caret: Point | undefined
  const path: Sample[] = []

  const enabled = () => active && !composing && !(settings.reduce && reduced.matches)
  const middle = () => ({ x: innerWidth * .5, y: innerHeight * .5 })
  const edge = ({ x, y }: Point) => ({
    x: innerWidth * .24 + clamp(x / innerWidth) * innerWidth * .52,
    y: innerHeight * .27 + clamp(y / innerHeight) * innerHeight * .46
  })

  function resetPointer() {
    window.clearTimeout(hold)
    window.clearTimeout(dwell)
    down = undefined
    dragging = false
    path.length = 0
    stop('charge', 'dwell', 'hover', 'stroke', 'flick')
  }

  function reset() {
    resetPointer()
    window.clearTimeout(pendingEntry)
    clear()
    previous = undefined
    suppressUntil = 0
    mutedUntil = 0
    composing = false
    caret = undefined
  }

  function arrival(p: Point) {
    if (enabled() && settings.arrival) play('arrival', edge(p))
  }

  function change(previousDocument: boolean) {
    reset()
    if (!enabled()) return
    if (previousDocument && settings.departure) {
      play('departure', middle())
      if (settings.arrival) pendingEntry = window.setTimeout(() => arrival(middle()), 680)
    } else arrival(middle())
  }

  function coverAt(p: Point) {
    return headings.find(({ art: [x, y, w, h] }) =>
      p.x >= x + .43 * w && p.x <= x + w && p.y >= y && p.y <= y + h)
  }

  function click(e: Input, now: number) {
    if (now < suppressUntil || e.button !== 0) return
    const cover = coverAt(e)
    if (cover && settings.scene) {
      play(art[cover.slot - 1] ?? 'rain', { x: e.x, y: e.y, size: .7 })
      return
    }
    if (settings.combo) {
      previous = nextCombo(previous, { x: e.x, y: e.y, time: now })
      if (previous.count >= 3) {
        stop('double', 'click')
        play('combo', e)
        return
      }
    }
    if (settings.click && e.detail <= 1) play('click', e)
  }

  function press(e: Input, now: number) {
    resetPointer()
    suppressUntil = 0
    if (e.button !== 0) return
    const start = { x: e.x, y: e.y, time: now }
    down = start
    path.push(start)
    if (settings.charge) {
      hold = window.setTimeout(() => {
        if (enabled() && down === start && !dragging) play('charge', start)
      }, holdDelay)
    }
  }

  function release(e: Input, now: number) {
    if (e.button === 1 && settings.middle && now - lastMiddle > 260) {
      lastMiddle = now
      play('middle', e)
    }
    if (!down || e.button !== 0) return
    const elapsed = now - down.time
    const moved = dragging || distance(e, down) > 7
    window.clearTimeout(hold)
    stop('charge')
    if (!moved && settings.charge && elapsed >= holdDelay) {
      play('release', { ...down, power: clamp((elapsed - holdDelay) / arts.charge.ms) })
      suppressUntil = now + 450
      previous = undefined
    } else if (moved) {
      suppressUntil = now + 450
    }
    down = undefined
    dragging = false
    path.length = 0
  }

  function move(e: Input, now: number) {
    if (e.device === 'touch' || e.buttons > 1 || (e.buttons === 1 && !down)) {
      resetPointer()
      return
    }
    if (down && !e.buttons) resetPointer()
    if (down && !dragging) {
      if (distance(down, e) <= 7) return
      dragging = true
      window.clearTimeout(hold)
      stop('charge')
    }

    const last = path.at(-1)
    if (last && distance(last, e) < (dragging ? 5 : 3) && now - last.time < 80) return
    const point = { x: e.x, y: e.y, time: now }
    path.push(point)
    while (path.length > 180 || now - path[0].time > loopWindow) path.shift()
    window.clearTimeout(dwell)
    stop('dwell')

    if (settings.circle) {
      const loop = circleIn(path, false, loopWindow)
      if (loop) {
        lastCircle = now
        stop('flick', 'stroke', 'hover', 'clockwise', 'counterclockwise')
        play(loop.spin > 0 ? 'clockwise' : 'counterclockwise', {
          x: loop.x, y: loop.y, size: Math.max(.83, Math.min(1.3, loop.radius / 81))
        })
        path.length = 0
        return
      }
    }
    if (now - lastCircle < 280) return
    if (dragging) {
      if (settings.stroke) play('stroke', { ...point, path: path.slice(-60) })
      return
    }
    if (settings.hover) {
      const recent = path.slice(-19).filter(sample => now - sample.time < 220)
      play('hover', { ...point, path: recent })
    }
    if (settings.flick && now - lastFlick > 420) {
      const from = flickFrom(path)
      if (from) {
        lastFlick = now
        play('flick', { ...point, angle: Math.atan2(e.y - from.y, e.x - from.x) })
      }
    }
    if (settings.dwell) {
      dwell = window.setTimeout(() => {
        if (enabled() && !down) play('dwell', { ...point, size: .66 })
      }, 910)
    }
  }

  function input(e: Input) {
    const now = performance.now()
    if (e.name === 'compositionend') composing = false
    if (!e.active || !enabled()) return
    if (e.name === 'compositionstart' || e.name === 'beforeinput') {
      resetPointer()
      if (e.name === 'compositionstart') composing = true
      if (settings.pause || composing) {
        clear()
        mutedUntil = now + 550
      }
      return
    }
    if (e.name === 'input' || e.name === 'compositionend') {
      if (!settings.pause && settings.writing && caret && now - lastInput > 105) {
        lastInput = now
        play('input', caret)
      }
      return
    }
    if (e.name === 'autumnmark:document-selected') {
      if (settings.selection) {
        stop('selection')
        play('all', middle())
      }
      return
    }
    if (e.name === 'pointercancel' || e.name === 'dragstart' || e.modified || e.shift) {
      resetPointer()
      return
    }
    if (e.name === 'pointerleave') {
      resetPointer()
      if (settings.departure && e.device !== 'touch') play('departure', edge(e))
      return
    }
    if (e.name === 'pointerenter') {
      if (e.device !== 'touch') arrival(e)
      return
    }
    if (now < mutedUntil && e.name === 'pointermove') return
    switch (e.name) {
      case 'pointerdown':
        press(e, now)
        break
      case 'pointerup':
      case 'auxclick':
        release(e, now)
        break
      case 'click':
        if (e.kind === 'INPUT') {
          if (settings.writing && e.checked) play('task', { x: e.x, y: e.y, size: .6 })
        } else click(e, now)
        break
      case 'dblclick':
        if (settings.click && now > suppressUntil) {
          stop('click')
          play('double', e)
        }
        break
      case 'contextmenu':
        resetPointer()
        if (settings.click) {
          // Menu requests from the keyboard have no pointer position.
          const anchor = e.button === 2 || e.x || e.y ? e : caret ?? middle()
          play('context', anchor)
        }
        break
      case 'pointermove':
        move(e, now)
        break
      case 'wheel':
        if (settings.wheel && now - lastWheel > 200) {
          lastWheel = now
          play('wheel', { x: e.x, y: e.y, angle: Math.atan2(-e.dx, e.dy), size: .85 })
        }
        break
    }
  }

  function select(rows: Rect[], collapsed: boolean) {
    const last = rows.at(-1)
    if (last) caret = { x: last[0] + last[2], y: last[1] + last[3] }
    if (collapsed || !last) {
      stop('selection', 'all')
      return
    }
    const now = performance.now()
    if (!enabled() || !settings.selection || now - lastSelection < 65) return
    lastSelection = now
    play('selection', { ...middle(), rows: rows.filter(row => row[2] > 2).slice(0, 32) })
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'document':
        change(message.value.previous)
        break
      case 'event':
        input(message.value)
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'blur':
        reset()
        break
      case 'scroll':
        resetPointer()
        stop('selection')
        break
      case 'selection':
        select(message.value.rows, message.value.collapsed)
        break
      case 'celebrate':
        if (settings.writing && enabled()) {
          if (message.value === 'heading') {
            const first = headings[0]
            play(art[(first?.slot ?? 1) - 1], middle(), 'heading')
          } else if (message.value === 'save') {
            play('save', { x: innerWidth - 78, y: 75 })
          } else play('milestone', middle())
        }
        break
    }
  })
  if (settings.reduce) reduced.addEventListener('change', reset)
  window.addEventListener('resize', () => {
    resetPointer()
    refit()
  })
  window.addEventListener('pagehide', reset)
}
