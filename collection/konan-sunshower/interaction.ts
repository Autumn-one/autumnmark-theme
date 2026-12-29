import {
  circleIn,
  distance,
  flickFrom,
  loopWindowMs,
  nextCombo,
  type Sample
} from '../../src/themeInteraction/pointerPath'
import type { Point } from '../../src/themeInteraction/canvas'
import type { Box, Heading, Input, Plugin } from './api'
import { clamp } from './origami'
import { stage } from './stage'

const holdDelay = 420
const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
const inside = (p: Point, [x, y, w, h]: Box) => p.x >= x && p.y >= y && p.x <= x + w && p.y <= y + h

export function interaction(api: Plugin) {
  const pane = document.createElement('div')
  pane.id = 'pane'
  pane.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none'
  document.body.append(pane)
  const flags = api.settings
  const { play, stop } = stage(pane, flags.level === 'full')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const path: Sample[] = []
  let headings: Heading[] = []
  let active: boolean | 'hidden' = true
  let composing = false
  let typingUntil = 0
  let headingCheck: { until: number; count: number } | undefined
  let selection: Box[] = []
  let press: { start: Sample; charging: boolean; trail: Point[] } | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let suppressed = false
  let lastHover: Sample | undefined
  let resting: Sample | undefined
  let middleStep = -1
  let lastContext = -Infinity
  let lastWheel = -Infinity
  let lastSpin = 0
  let lastLoop = -Infinity
  let hold = 0
  let dwell = 0
  let flick = 0
  let enter = 0
  let highlight = 0
  const visible = () =>
    flags.level !== 'off' && !document.hidden && active !== 'hidden' && !(flags.reduce && reduced.matches)
  const ready = () => visible() && !composing && performance.now() >= typingUntil
  const cue = (name: string) => api.send('cue', name)

  function cancelPress() {
    clearTimeout(hold)
    if (press) suppressed = true
    press = undefined
    stop('charge')
  }

  function cancelPath() {
    clearTimeout(flick)
    clearTimeout(dwell)
    resting = undefined
    lastHover = undefined
    path.length = 0
    stop('dwell', 'flick')
  }

  function reset() {
    cancelPress()
    cancelPath()
    clearTimeout(enter)
    clearTimeout(highlight)
    headingCheck = undefined
    middleStep = -1
    lastContext = lastWheel = lastLoop = -Infinity
    combo = undefined
    selection = []
    stop()
  }

  function documentChange(previous: boolean, slot: number) {
    reset()
    composing = false
    typingUntil = 0
    if (!ready()) return
    const exit = previous && flags.departure
    if (exit) play('departure', center(), { slot })
    if (flags.arrival) {
      enter = window.setTimeout(
        () => {
          if (active === true && ready()) play('arrival', center(), { slot: headings[0]?.slot })
        },
        exit ? 675 : 60
      )
    }
  }

  function crossing(p: Sample, entering: boolean) {
    cancelPath()
    cancelPress()
    clearTimeout(enter)
    stop('arrival', 'departure', 'hover')
    const kind = entering ? 'arrival' : 'departure'
    if (!flags[kind] || active !== true || !ready()) return
    const point = { x: innerWidth * 0.31 + p.x * 0.38, y: innerHeight * 0.31 + p.y * 0.38 }
    const chapter = headings.findLast(({ art }) => art[1] <= p.y)
    play(kind, point, { slot: chapter?.slot })
  }

  function down(p: Sample) {
    cancelPath()
    cancelPress()
    suppressed = false
    press = { start: p, charging: false, trail: [p] }
    if (!flags.charge) return
    hold = window.setTimeout(() => {
      if (!press || !ready() || selection.length) return
      press.charging = true
      suppressed = true
      play('charge', p)
    }, holdDelay)
  }

  function drag(p: Sample) {
    if (!press) return
    const { start, trail } = press
    if (trail.length === 1 && distance(start, p) < 6) return
    clearTimeout(hold)
    suppressed = true
    combo = undefined
    if (press.charging || !flags.stroke || selection.length) {
      cancelPress()
      return
    }
    if (distance(trail[trail.length - 1], p) < 12) return
    if (trail.length >= 96) trail.shift()
    trail.push(p)
  }

  function release(p: Sample) {
    clearTimeout(hold)
    if (!press) return
    const { start, trail, charging } = press
    press = undefined
    stop('charge')
    if (trail.length > 1 || distance(start, p) > 6 || selection.length) {
      suppressed = true
      if (trail.length > 1 && !selection.length) play('stroke', { x: 0, y: 0 }, { path: trail })
      return
    }
    if (charging || (flags.charge && p.time - start.time >= holdDelay)) {
      suppressed = true
      combo = undefined
      play('release', start, { power: clamp((p.time - start.time - holdDelay) / 1200) })
      cue('circle')
    }
  }

  function click(p: Sample) {
    if (suppressed) {
      suppressed = false
      return
    }
    const chapter = headings.find(({ art }) => inside(p, art))
    if (flags.scene && chapter) {
      const [x, y, w, h] = chapter.art
      play(
        'scene',
        { x: x + w * 0.5, y: Math.max(innerHeight * 0.27, Math.min(innerHeight * 0.73, y + h / 2)) },
        { slot: chapter.slot }
      )
      cue('scene')
      return
    }
    if (flags.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        stop('click', 'double')
        play('combo', p)
        cue('story')
        return
      }
    }
    if (flags.click) {
      play('click', p)
      cue('tap')
    }
  }

  function follow(p: Sample) {
    if (flags.hover && (!lastHover || (p.time - lastHover.time > 54 && distance(p, lastHover) > 13))) {
      const angle = lastHover ? Math.atan2(p.y - lastHover.y, p.x - lastHover.x) : -0.55
      play('hover', p, { angle })
      lastHover = p
    }
    if (flags.dwell && (!resting || distance(resting, p) > 5)) {
      clearTimeout(dwell)
      stop('dwell')
      resting = p
      dwell = window.setTimeout(() => {
        if (ready() && !selection.length) play('dwell', p)
      }, 2300)
    }
    if (!flags.circle && !flags.flick) return
    const prev = path.at(-1)
    if (prev && p.time - prev.time > 260) path.length = 0
    else if (prev && distance(p, prev) < 4) return
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = flags.circle ? circleIn(path) : undefined
    if (loop) {
      cancelPath()
      if (lastSpin === loop.spin && p.time - lastLoop < 900) return
      lastSpin = loop.spin
      lastLoop = p.time
      play(loop.spin > 0 ? 'clockwise' : 'counterclockwise', loop)
      cue('circle')
      return
    }
    if (!flags.flick || p.time - lastLoop < 400) return
    const from = flickFrom(path)
    if (!from) return
    clearTimeout(flick)
    flick = window.setTimeout(() => {
      if (ready()) play('flick', p, { angle: Math.atan2(p.y - from.y, p.x - from.x) })
    }, 65)
  }

  function input(e: Input) {
    const name = e.name
    if (e.kind === 'INPUT') {
      if (name === 'change' && flags.writing && e.checked && e.box && ready()) {
        const [x, y, w, h] = e.box
        play('task', { x: x + w / 2, y: y + h / 2 })
        cue('task')
      }
      return
    }
    if (name === 'compositionstart' || name === 'compositionend' || name === 'beforeinput' || name === 'input') {
      if (name.startsWith('composition')) composing = name === 'compositionstart'
      if (flags.pause || composing) {
        typingUntil = performance.now() + 850
        reset()
      }
      if ((name === 'beforeinput' || name === 'input') && flags.writing && !composing) {
        headingCheck = { until: performance.now() + 350, count: headings.length }
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || e.modified || e.shift || e.device === 'touch') {
      cancelPress()
      cancelPath()
      return
    }
    if (e.active === false || !ready()) return
    if (name === 'pointerdown' || name === 'wheel') headingCheck = undefined
    const p = { x: e.x, y: e.y, time: performance.now() }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (!e.buttons) crossing(p, name === 'pointerenter')
      else if (name === 'pointerleave') cancelPress()
      return
    }
    if (name === 'pointerdown' || name === 'wheel') {
      clearTimeout(enter)
      cancelPath()
      cancelPress()
    }
    if (e.button === 1 || e.buttons === 4) {
      const step = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'auxclick'].indexOf(name)
      if (step < 0 || !flags.middle) return
      const fresh = middleStep < 0 || step <= middleStep
      middleStep = step
      if (fresh) {
        play('middle', p)
        cue('middle')
      }
      return
    }
    if (name === 'pointerdown') middleStep = -1
    if (name === 'contextmenu' || (name === 'pointerdown' && e.button === 2)) {
      if (flags.click && (name === 'pointerdown' || p.time - lastContext > 750)) {
        lastContext = p.time
        play('context', p)
        cue('tap')
      }
    } else if (name === 'pointerdown' && e.button === 0) down(p)
    else if (name === 'pointerup' && e.button === 0) release(p)
    else if (name === 'pointermove') {
      if (e.buttons === 1) drag(p)
      else if (!e.buttons) {
        if (press) cancelPress()
        follow(p)
      }
    } else if (name === 'click' && !e.button) click(p)
    else if (name === 'dblclick' && flags.click && !suppressed) {
      stop('click')
      play('double', p)
    } else if (name === 'wheel' && flags.wheel && (e.dx || e.dy) && p.time - lastWheel > 210) {
      lastWheel = p.time
      play('wheel', p, { angle: Math.atan2(e.dy, e.dx) })
      cue('wheel')
    } else if (name === 'autumnmark:document-selected' && flags.selection) {
      clearTimeout(highlight)
      stop('selection')
      play('all', center())
    }
  }

  function select(rows: Box[]) {
    selection = rows
    clearTimeout(highlight)
    stop('selection')
    if (!rows.length || !ready()) return
    cancelPress()
    if (!flags.selection) return
    highlight = window.setTimeout(() => {
      const [x, y, w, h] = rows[rows.length - 1]
      const count = Math.max(1, Math.min(25, Math.floor(w / 19)))
      const line = Array.from({ length: count + 1 }, (_, i) => ({ x: x + (w * i) / count, y: y + h }))
      play('selection', { x: 0, y: 0 }, { path: line })
    }, 110)
  }

  api.listen((message) => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        if (
          headingCheck &&
          performance.now() <= headingCheck.until &&
          headings.length > headingCheck.count &&
          visible()
        ) {
          play('heading', center())
          cue('heading')
          headingCheck = undefined
        }
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'document':
        documentChange(message.value.previous, message.value.slot)
        break
      case 'event':
        input(message.value)
        break
      case 'selection':
        select(message.value.collapsed ? [] : message.value.rows)
        break
      case 'scroll':
        headingCheck = undefined
        cancelPath()
        cancelPress()
        clearTimeout(highlight)
        stop('selection', 'stroke', 'scene')
        break
      case 'blur':
        reset()
        break
      case 'celebrate':
        if (flags.writing && visible() && !composing) {
          play(message.value, message.value === 'save' ? { x: innerWidth * 0.78, y: 95 } : center())
          cue(message.value)
        }
        break
      case 'focus':
        if (flags.writing && ready()) play('focus', center())
        break
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  // Opening a second tab changes the height of the pane while its exit and entry are playing.
  window.addEventListener('resize', () => {
    cancelPath()
    cancelPress()
    clearTimeout(highlight)
    stop('selection', 'stroke', 'hover')
  })
}
