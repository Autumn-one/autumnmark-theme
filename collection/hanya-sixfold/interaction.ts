import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { beginTrailFrame, trailCanvas, type Point } from '../../src/themeInteraction/canvas'
import { chapters, type Gesture, type Heading, type Plugin } from './api'
import { clamp, feather, glow, gold, ruby, star } from './drawing'
import { Stage } from './stage'

function silkTrail(full: boolean) {
  const size = full ? 490 : 330
  const life = full ? 410 : 280
  const points: Sample[] = []
  let frame = 0
  let pen: ReturnType<typeof trailCanvas>
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    points.length = 0
    pen?.canvas.remove()
    pen = undefined
  }
  function trace(now: number) {
    while (points.length && now - points[0].time > life) points.shift()
    const tip = points.at(-1)
    if (!tip || !pen) {
      reset()
      return
    }
    beginTrailFrame(pen, document.body, tip, size)
    pen.lineCap = 'round'
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      const prev = points[i - 1]
      const age = clamp((now - p.time) / life)
      const a = Math.atan2(p.y - prev.y, p.x - prev.x)
      pen.globalAlpha = .89 * (1 - age)
      const loop = Math.sin(age * Math.PI * 3) * 8
      const last = Math.sin(clamp((now - prev.time) / life) * Math.PI * 3) * 8
      for (const side of [-1, 1]) {
        pen.beginPath()
        pen.moveTo(prev.x, prev.y + side * last)
        pen.lineTo(p.x, p.y + side * loop)
        pen.strokeStyle = side > 0 ? ruby : gold
        pen.lineWidth = (side > 0 ? 2.65 : 1.7) * (1 - age)
        pen.stroke()
      }
      if (Math.floor(p.time / 62) !== Math.floor(prev.time / 62)) {
        feather(pen, p.x, p.y + 18 * age, a + 1.3 + age, (full ? 29 : 20) * (1 - age))
      } else star(pen, p.x, p.y + 12 * age, 3, gold)
    }
    pen.globalAlpha = 1 - clamp((now - tip.time) / life)
    glow(pen, tip.x, tip.y, full ? 12 : 9, ruby)
    star(pen, tip.x, tip.y, 6)
    pen.restore()
    frame = requestAnimationFrame(trace)
  }
  function append(p: Sample) {
    if (!pen) pen = trailCanvas(size, 'move')
    if (!pen) return
    points.push(p)
    if (points.length > 50) points.splice(0, 4)
    if (!frame) frame = requestAnimationFrame(trace)
  }
  return { append, reset }
}

function center(y = .45) {
  return { x: innerWidth / 2, y: innerHeight * y }
}

function limit(r: number) {
  return Math.min(r, innerWidth * .32, innerHeight * .36)
}

export function interaction(api: Plugin) {
  document.body.id = 'pane'
  const flags = api.settings
  const full = flags.level === 'full'
  const scene = new Stage(full)
  const trail = silkTrail(full)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let active: boolean | 'hidden' = true
  let composing = false
  let headings: Heading[] = []
  const samples: Sample[] = []
  let down: Sample | undefined
  let anchor: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let holding = false
  let circled = false
  let moved = false
  let caret: Point | undefined
  let selected = false
  let charging = 0
  let waiting = 0
  let arriving = 0
  let suppressUntil = 0
  let typed = -Infinity
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let middleDown = false
  let lastTurn = -Infinity
  let lastSelection = -Infinity
  let lastCross = -Infinity
  let inside = false

  const enabled = () => active === true && !document.hidden && !composing &&
    flags.level !== 'off' && !(flags.reduce && reduced.matches)
  const available = () => enabled() && (!flags.pause || performance.now() - typed > 1500)

  function releaseHold() {
    clearTimeout(charging)
    holding = false
    scene.stop('charge')
  }
  function clearPath() {
    clearTimeout(waiting)
    samples.length = 0
    anchor = undefined
    trail.reset()
  }
  function reset() {
    clearPath()
    clearTimeout(arriving)
    releaseHold()
    down = combo = undefined
    moved = circled = middleDown = false
    scene.clear()
  }
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  // Opening a second tab reveals the tab bar after the document transition has started.
  window.addEventListener('resize', () => {
    clearPath()
    releaseHold()
    down = undefined
  })

  function enter(previous: boolean) {
    lastCross = performance.now()
    if (previous && flags.departure) scene.show('departure', { ...center(.42), radius: limit(188) })
    if (flags.arrival) {
      arriving = window.setTimeout(() => {
        if (available()) scene.show('arrival', { ...center(.39), radius: limit(211) })
      }, previous && flags.departure ? 710 : 60)
    }
  }

  function travel(p: Sample) {
    const prev = samples.at(-1)
    if (prev && distance(p, prev) < 2) return
    if (prev && p.time - prev.time > 380) clearPath()
    samples.push(p)
    if (samples.length > 120) samples.shift()
    if (flags.hover) trail.append(p)
    if (flags.dwell && !down && (!anchor || distance(p, anchor) > 8)) {
      anchor = p
      clearTimeout(waiting)
      waiting = window.setTimeout(() => {
        if (available() && !down && !selected && performance.now() - lastTurn > 1250) {
          scene.show('dwell', { ...p, radius: 64 })
        }
      }, 1050)
    }
    if (flags.circle) {
      const loop = circleIn(samples)
      if (loop) {
        lastTurn = p.time
        circled = !!down
        clearPath()
        scene.show(loop.spin > 0 ? 'clockwise' : 'counterclockwise', {
          x: loop.x, y: loop.y, angle: loop.origin,
          radius: limit(Math.max(151, Math.min(252, loop.radius * 1.96)))
        })
        api.send('cue', 'circle')
        return
      }
    }
    if (!down && flags.flick && p.time - lastFlick > 500 && p.time - lastTurn > 300) {
      const start = flickFrom(samples)
      if (start) {
        lastFlick = p.time
        scene.show('flick', {
          x: (p.x + start.x) / 2, y: (p.y + start.y) / 2,
          angle: Math.atan2(p.y - start.y, p.x - start.x), radius: Math.min(178, distance(p, start) * .8)
        })
      }
    }
  }

  function tap(e: Gesture, p: Sample) {
    if (p.time < suppressUntil || e.button !== 0 || e.kind === 'INPUT') return
    if (selected && (e.detail ?? 1) === 1) return
    if (flags.scene) {
      const cover = headings.find(({ art: [x, y, w, h] }) =>
        p.x >= x + w * .48 && p.x <= x + w && p.y >= y && p.y <= y + h)
      if (cover) {
        if ((e.detail ?? 1) > 1) return
        scene.show(chapters[cover.slot - 1] ?? chapters[0], { ...p, radius: limit(Math.min(172, cover.art[2] * .21)) })
        api.send('cue', 'scene')
        return
      }
    }
    combo = nextCombo(combo, p)
    if (flags.combo && combo.count >= 3) {
      scene.stop('double')
      scene.show('combo', { ...p, radius: 114 })
    } else if (flags.click && (e.detail ?? 1) <= 1) {
      scene.show('click', { ...p, radius: full ? 68 : 53 })
      api.send('cue', 'tap')
    }
  }

  function handle(e: Gesture) {
    const now = performance.now()
    const p = { x: e.x, y: e.y, time: now }
    if (e.name === 'compositionstart' || e.name === 'beforeinput' || e.name === 'input' || e.name === 'compositionend') {
      if (e.name === 'compositionstart') composing = true
      if (e.name === 'compositionend') composing = false
      if (composing || flags.pause) {
        reset()
        typed = now
      } else if (flags.writing && e.active && enabled() && e.name !== 'beforeinput' && now - typed > 120) {
        typed = now
        scene.show('input', { ...(caret ?? center(.8)), radius: 43 })
      }
      return
    }
    if (e.name === 'pointercancel' || e.name === 'dragstart') {
      reset()
      return
    }
    if (e.name === 'pointerleave' || e.name === 'pointerenter') {
      const leaving = e.name === 'pointerleave'
      clearPath()
      releaseHold()
      down = undefined
      if (leaving) scene.stop('flick')
      if (!available() || (inside !== leaving && now - lastCross < 280) || e.buttons) return
      inside = !leaving
      if (leaving ? flags.departure : flags.arrival) {
        lastCross = now
        const x = Math.max(40, Math.min(innerWidth - 40, p.x))
        const y = Math.max(45, Math.min(innerHeight - 45, p.y))
        scene.show(leaving ? 'departure' : 'arrival', { x, y, radius: limit(105) })
      }
      return
    }
    if (!e.active || !available() || e.modified || e.shift) {
      if (down) {
        releaseHold()
        down = undefined
      }
      return
    }
    switch (e.name) {
      case 'pointermove':
        if (down) {
          if (!(e.buttons & 1)) {
            releaseHold()
            down = undefined
            break
          }
          if (!moved && distance(p, down) > 7) {
            moved = true
            releaseHold()
          }
          if (moved && !selected && e.device !== 'touch') travel(p)
        } else if (!e.buttons && e.device !== 'touch') travel(p)
        break
      case 'pointerdown':
        clearPath()
        releaseHold()
        down = undefined
        if (e.button === 1 && flags.middle) {
          middleDown = true
          scene.show('middle', { ...p, radius: limit(162) })
          api.send('cue', 'middle')
        } else if (e.button === 0 && e.kind !== 'INPUT') {
          down = p
          moved = circled = false
          suppressUntil = 0
          if (flags.charge) {
            charging = window.setTimeout(() => {
              if (down === p && !moved && !selected && available()) {
                holding = true
                scene.stop('click')
                scene.show('charge', { ...p, radius: limit(114) })
              }
            }, 350)
          }
        }
        break
      case 'pointerup': {
        const start = down
        const charged = holding
        releaseHold()
        down = undefined
        if (!start || e.button !== 0) return
        const span = distance(start, p)
        if (moved || span > 7) {
          suppressUntil = now + 320
          clearPath()
          if (flags.stroke && span > 52 && !selected && !circled) {
            scene.show('stroke', {
              x: (p.x + start.x) / 2, y: (p.y + start.y) / 2, radius: Math.min(span / 2, 228),
              angle: Math.atan2(p.y - start.y, p.x - start.x)
            })
          }
        } else if (charged) {
          suppressUntil = now + 360
          combo = undefined
          const power = clamp((now - start.time - 350) / 1450)
          scene.show('release', { ...p, power, radius: limit(110 + power * 148) })
          api.send('cue', 'scene')
        }
        break
      }
      case 'auxclick':
        if (flags.middle && e.button === 1 && !middleDown) {
          scene.show('middle', { ...p, radius: limit(162) })
          api.send('cue', 'middle')
        }
        middleDown = false
        break
      case 'click':
        tap(e, p)
        break
      case 'dblclick':
        if (flags.click && now > suppressUntil) {
          scene.stop('click')
          scene.show('double', { ...p, radius: 97 })
        }
        break
      case 'contextmenu':
        if (flags.click && e.button === 2) {
          scene.show('context', { ...p, radius: limit(147) })
          api.send('cue', 'tap')
        }
        break
      case 'wheel':
        if (flags.wheel && now - lastWheel > 320) {
          lastWheel = now
          scene.show('wheel', { ...p, angle: e.dy > 0 ? 0 : Math.PI, radius: 74 })
          api.send('cue', 'wheel')
        }
        break
      case 'change':
        if (flags.writing && e.checked && e.box) {
          const [x, y, w, h] = e.box
          scene.show('task', { x: x + w / 2, y: y + h / 2, radius: 70 })
          api.send('cue', 'task')
        }
        break
      case 'autumnmark:document-selected':
        if (flags.selection) scene.show('all', { ...center(), radius: limit(158) })
    }
  }

  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'event':
        handle(message.value)
        break
      case 'selection': {
        const { rows, collapsed } = message.value
        selected = !collapsed
        const row = rows.at(-1)
        if (row) caret = { x: row[0] + row[2], y: row[1] + row[3] }
        if (selected) {
          releaseHold()
          clearPath()
        } else scene.stop('selection')
        const now = performance.now()
        if (selected && row && flags.selection && available() && now - lastSelection > 130) {
          lastSelection = now
          scene.show('selection', { ...center(), radius: 0, rows: rows.slice(-48) })
        }
        break
      }
      case 'scroll':
        scene.stop('selection')
        clearPath()
        releaseHold()
        caret = undefined
        down = undefined
        break
      case 'document':
        reset()
        composing = selected = false
        caret = undefined
        typed = lastWheel = lastFlick = lastTurn = lastSelection = -Infinity
        suppressUntil = 0
        if (enabled()) enter(message.value.previous)
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'blur':
        reset()
        composing = false
        break
      case 'focus':
        if (flags.scene && available()) scene.show('focus', { ...center(), radius: limit(149) })
        break
      case 'celebrate':
        if (flags.writing && enabled()) {
          const saved = message.value === 'save'
          scene.show(message.value, { ...(saved ? { x: innerWidth - 80, y: innerHeight - 91 } : center()), radius: limit(saved ? 78 : 168) })
          api.send('cue', message.value)
        }
        break
    }
  })
}
