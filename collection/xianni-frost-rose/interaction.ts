import { circleIn, distance, flickFrom, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, resize, surface, type Cue, type Heading, type Input, type Point, type Rect } from './api'
import { clip } from './art'
import { chapters, draw, ribbon, skills, type Cast, type Skill } from './effects'

const sounds: Partial<Record<Skill, Cue>> = {
  click: 'tap', double: 'scene', release: 'story', combo: 'scene', clockwise: 'circle',
  counterclockwise: 'middle', middle: 'middle', context: 'scene', wheel: 'wheel', task: 'task'
}

export function interaction() {
  const c = surface(document.body)
  const opts = api.settings
  const full = opts.level === 'full'
  const strokes: Sample[] = []
  const path: Sample[] = []
  const casts: Cast[] = []
  let headings: Heading[] = []
  let active: boolean | 'hidden' = true
  let composing = false
  let mutedUntil = 0
  let pending = 0
  let charging = 0
  let dwell = 0
  let flick = 0
  let down: Sample | undefined
  let resting: Point | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let suppressed = 0
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastInk = -Infinity
  let caret: Rect | undefined
  let selected = false
  let dragging = false
  let selectionTimer = 0
  let headingTimer = 0

  const ready = () => !document.hidden && active !== 'hidden' && !composing &&
    !(opts.reduce && reduced.matches) && opts.level !== 'off'
  const awake = () => ready() && performance.now() >= mutedUntil
  const middle = () => ({ x: innerWidth * .5, y: innerHeight * .47 })
  const caretPoint = () => caret ? { x: caret[0] + caret[2], y: caret[1] + caret[3] * .72 } : middle()
  const has = (kind: Skill) => casts.some(item => item.kind === kind)

  function cancel(kind: Skill) {
    const i = casts.findIndex(item => item.kind === kind)
    if (i >= 0) casts.splice(i, 1)
  }

  function frame(now: number) {
    pending = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    if (!ready()) {
      reset()
      return
    }
    const current: Skill[] = []
    for (let i = 0; i < casts.length;) {
      const cast = casts[i]
      const t = (now - cast.start) / skills[cast.kind][4]
      if (cast.kind !== 'charge' && t >= 1) {
        casts.splice(i, 1)
        continue
      }
      if (t >= 0) {
        current.push(cast.kind)
        c.save()
        if (!full) c.globalAlpha = .86
        draw(c, cast, t)
        c.restore()
      }
      i++
    }
    const latest = strokes.at(-1)
    if (latest) {
      const age = (now - latest.time) / 390
      if (age >= 1) strokes.length = 0
      else ribbon(c, strokes, dragging, age)
    }
    if (strokes.length) current.push(dragging ? 'stroke' : 'hover')
    const names = current.join(' ')
    if (c.canvas.dataset.skills !== names) c.canvas.dataset.skills = names
    if (casts.length || strokes.length) pending = requestAnimationFrame(frame)
  }

  function schedule() {
    if (!pending) pending = requestAnimationFrame(frame)
  }

  function play(kind: Skill, point: Point, angle = 0, power = 1, delay = 0) {
    if (!ready()) return
    cancel(kind)
    if (casts.length >= 6) casts.shift()
    const max = Math.min(innerWidth, innerHeight) * .44
    const radius = Math.min(max, skills[kind][5] * power * (full ? 1 : .76))
    casts.push({ kind, x: point.x, y: point.y, radius, angle, start: performance.now() + delay })
    const cue = sounds[kind]
    if (cue) api.send('cue', cue)
    schedule()
  }

  function clearPointer() {
    clearTimeout(dwell)
    clearTimeout(charging)
    clearTimeout(flick)
    down = undefined
    resting = undefined
    path.length = 0
    strokes.length = 0
    cancel('charge')
  }

  function reset() {
    clearPointer()
    clearTimeout(selectionTimer)
    clearTimeout(headingTimer)
    combo = undefined
    casts.length = 0
    suppressed = 0
    cancelAnimationFrame(pending)
    pending = 0
    c.clearRect(0, 0, innerWidth, innerHeight)
    c.canvas.dataset.skills = ''
  }

  function size() {
    reset()
    resize(c, innerWidth, innerHeight)
  }
  size()
  window.addEventListener('resize', size)
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)

  function move(e: Input, p: Sample) {
    if (down && (!(e.buttons & 1) || distance(down, p) > 7)) {
      down = undefined
      cancel('charge')
      clearTimeout(charging)
      suppressed = p.time + 320
    }
    if (e.buttons && down) return
    const drag = !!(e.buttons & 1)
    if ((drag ? opts.stroke : !e.buttons && opts.hover) && e.device !== 'touch') {
      const last = strokes.at(-1)
      if (drag !== dragging || (last && (distance(last, p) > 160 || p.time - last.time > 155))) strokes.length = 0
      dragging = drag
      if (!last || !strokes.length || distance(last, p) > 3) {
        strokes.push(p)
        if (strokes.length > 22) strokes.shift()
        schedule()
      }
    }
    if (e.buttons || e.device === 'touch') return
    if (opts.dwell && (!resting || distance(p, resting) > 6)) {
      resting = p
      clearTimeout(dwell)
      dwell = window.setTimeout(() => {
        if (active && awake()) play('dwell', p)
      }, 820)
    }
    if (!opts.circle && !opts.flick) return
    const last = path.at(-1)
    if (last && distance(last, p) < 2.5) return
    path.push(p)
    while (path.length > 225 || p.time - path[0].time > 1900) path.shift()
    const loop = opts.circle ? circleIn(path) : undefined
    if (loop) {
      path.length = 0
      clearTimeout(flick)
      clearTimeout(dwell)
      cancel('flick')
      cancel('dwell')
      cancel('clockwise')
      cancel('counterclockwise')
      lastFlick = p.time
      play(loop.spin > 0 ? 'clockwise' : 'counterclockwise', loop, 0, .85 + .3 * clip(loop.radius / 155))
      return
    }
    const start = opts.flick ? flickFrom(path) : undefined
    if (start && p.time - lastFlick > 440) {
      lastFlick = p.time
      clearTimeout(flick)
      flick = window.setTimeout(() => {
        if (awake()) play('flick', p, Math.atan2(p.y - start.y, p.x - start.x))
      }, 65)
    }
  }

  function headingAt(p: Point, from = 0) {
    return headings.find(({ art: [x, y, w, h] }) =>
      p.x >= x + w * from && p.x <= x + w && p.y >= y && p.y <= y + h)
  }

  function tap(p: Sample) {
    if (p.time < suppressed || selected) return
    const cover = headingAt(p, .45)
    if (opts.scene && cover) {
      play(chapters[cover.slot - 1] ?? 'click', p, 0, .79)
      return
    }
    combo = nextCombo(combo, p)
    if (opts.combo && combo.count >= 3) {
      cancel('double')
      play('combo', p)
    } else if (opts.click && combo.count === 1) play('click', p)
  }

  function ink(e: Input, now: number) {
    if (opts.pause) {
      mutedUntil = now + 1500
      reset()
      return
    }
    if (!opts.writing || !ready() || e.name === 'beforeinput') return
    const point = caretPoint()
    if (now - lastInk > 125) {
      play('writing', point)
      lastInk = now
    }
    clearTimeout(headingTimer)
    if ((e.kind && /^H[1-6]$/.test(e.kind)) || (caret && headingAt(point))) {
      headingTimer = window.setTimeout(() => play('heading', point), 520)
    }
  }

  function input(e: Input) {
    const p = { x: e.x, y: e.y, time: performance.now() }
    if (e.name === 'compositionstart') {
      composing = true
      reset()
      return
    }
    if (e.name === 'compositionend') composing = false
    if (['input', 'beforeinput', 'compositionend'].includes(e.name)) {
      ink(e, p.time)
      return
    }
    if (e.name === 'pointercancel' || e.name === 'dragstart' || e.shift || e.modified) {
      clearPointer()
      return
    }
    if (e.name === 'pointerleave') {
      clearPointer()
      cancel('flick')
      cancel('dwell')
      if (opts.departure && awake() && e.device !== 'touch') {
        const angle = Math.atan2(innerHeight / 2 - p.y, innerWidth / 2 - p.x)
        play('departure', p, angle)
      }
      return
    }
    if (!awake() || !e.active) return
    switch (e.name) {
      case 'pointerenter':
        clearPointer()
        if (opts.arrival && e.device !== 'touch') play('arrival', p)
        break
      case 'pointermove':
        move(e, p)
        break
      case 'pointerdown':
        clearPointer()
        if (opts.middle && e.button === 1) {
          lastMiddle = p.time
          play('middle', p)
        }
        if (e.button === 0 && e.kind !== 'INPUT') {
          down = p
          suppressed = 0
          if (opts.charge) {
            charging = window.setTimeout(() => {
              if (down && !selected && awake()) play('charge', down)
            }, 310)
          }
        }
        break
      case 'pointerup':
        clearTimeout(charging)
        if (down && !selected && has('charge') && distance(down, p) <= 7) {
          suppressed = p.time + 440
          combo = undefined
          play('release', p, 0, .63 + .58 * clip((p.time - down.time - 310) / 1150))
        }
        down = undefined
        cancel('charge')
        break
      case 'auxclick':
        if (e.button === 1 && opts.middle && p.time - lastMiddle > 740 && !has('middle')) play('middle', p)
        break
      case 'contextmenu':
        clearPointer()
        if (opts.click) play('context', p)
        break
      case 'click':
        if (e.button === 0 && e.kind !== 'INPUT') tap(p)
        break
      case 'dblclick':
        if (opts.click && p.time >= suppressed) {
          cancel('click')
          play('double', p)
        }
        break
      case 'wheel':
        if (opts.wheel && p.time - lastWheel > 218 && (e.dx || e.dy)) {
          lastWheel = p.time
          play('wheel', p, Math.atan2(-e.dx, e.dy))
        }
        break
      case 'change':
        if (opts.writing && e.kind === 'INPUT' && e.checked && e.box) {
          const [x, y, w, h] = e.box
          play('task', { x: x + w / 2, y: y + h / 2 })
        }
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'layout':
        headings = value.headings
        break
      case 'event':
        input(value)
        break
      case 'document':
        reset()
        composing = false
        selected = false
        caret = undefined
        mutedUntil = 0
        if (value.previous && opts.departure) play('close', middle())
        if (opts.arrival) play('open', middle(), 0, 1, value.previous && opts.departure ? 780 : 0)
        break
      case 'selection': {
        selected = !value.collapsed
        caret = value.rows.at(-1)
        clearTimeout(selectionTimer)
        if (selected && opts.selection && caret) {
          const [x, y, w, h] = caret
          selectionTimer = window.setTimeout(() => {
            if (awake()) play('selection', { x: x + w / 2, y: y + h }, 0, Math.max(.17, w / (190 * (full ? 1 : .76))))
          }, 115)
        }
        break
      }
      case 'active':
        active = value
        if (active === 'hidden') reset()
        else if (!active) clearPointer()
        break
      case 'scroll':
      case 'blur':
        clearPointer()
        clearTimeout(selectionTimer)
        clearTimeout(headingTimer)
        cancel('selection')
        break
      case 'celebrate':
        if (opts.writing && awake()) play(value, middle())
        break
      case 'focus':
        clearPointer()
        break
    }
  })
}
