import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Input, type Box, type Cover } from './api'
import { clamp, out } from './art'
import { chapters, effects } from './effects'
import { stage } from './stage'

const windup = 400
const aim = (x: number) => x > innerWidth * .5 ? Math.PI : 0

export function interaction() {
  const settings = api.settings
  const scene = stage()
  const path: Sample[] = []
  let enabled = true
  let composing = false
  let pausedUntil = 0
  let covers: Cover[] = []
  let caret: Box | undefined
  let selected = false
  let down: Sample | undefined
  let dragging = false
  let skipClick = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let hold = 0
  let dwell = 0
  let middleTime = -Infinity
  let wheelTime = -Infinity
  let flickTime = -Infinity
  let writeTime = -Infinity

  const active = () => enabled && !document.hidden && settings.level !== 'off' &&
    !composing && !(settings.reduce && reduced.matches)
  const ready = () => active() && performance.now() >= pausedUntil

  function cancelHold() {
    clearTimeout(hold)
    scene.stop('charge')
    down = undefined
    dragging = false
  }

  function cancelMotion() {
    path.length = 0
    clearTimeout(dwell)
    scene.stop('dwell')
  }

  function reset() {
    cancelMotion()
    cancelHold()
    scene.clear()
    combo = undefined
    skipClick = false
  }

  function boundary(kind: 'arrival' | 'departure', y: number, delay = 0) {
    if (!settings[kind] || !ready()) return
    const inset = Math.min(150, innerHeight * .2)
    const center = { x: innerWidth / 2, y: Math.max(inset, Math.min(y, innerHeight - inset)) }
    scene.stop('arrival')
    if (!delay) scene.stop('departure')
    scene.play(kind, center, {}, 1, delay ? 'arrival' : 'boundary', delay)
  }

  function motion(p: Sample, buttons: number) {
    if (buttons) {
      if (buttons !== 1 || selected || !down) return
      if (!dragging && distance(down, p) <= 7) return
      dragging = true
      skipClick = true
      clearTimeout(hold)
      scene.stop('charge')
      if (settings.stroke) scene.trace(p, 'stroke')
      return
    }
    if (down) cancelHold()
    if (settings.hover) scene.trace(p, 'hover')
    clearTimeout(dwell)
    scene.stop('dwell')
    if (settings.dwell && !selected) {
      dwell = window.setTimeout(() => {
        if (!selected && !down && ready() && !scene.action()) scene.play('dwell', p)
      }, 2000)
    }
    if (!settings.circle && !settings.flick) return
    const last = path.at(-1)
    if (last && p.time - last.time > 280) path.length = 0
    else if (last && distance(p, last) < 3) return
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = settings.circle ? circleIn(path) : undefined
    if (loop) {
      path.length = 0
      const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      const scale = Math.max(.76, Math.min(1.24, loop.radius / 91))
      scene.play(kind, loop, { angle: loop.origin }, scale)
      api.send('cue', 'circle')
    } else if (settings.flick && (!scene.action() || scene.action() === 'click') && p.time - flickTime > 450) {
      const start = flickFrom(path)
      if (!start) return
      flickTime = p.time
      scene.play('flick', p, { angle: Math.atan2(p.y - start.y, p.x - start.x) }, .78)
    }
  }

  function press(p: Sample) {
    cancelMotion()
    cancelHold()
    down = p
    skipClick = false
    if (!settings.charge) return
    hold = window.setTimeout(() => {
      if (!down || !ready() || dragging || selected) return
      skipClick = true
      scene.play('charge', p, { angle: aim(p.x) })
    }, windup)
  }

  function release(p: Sample) {
    const origin = down
    if (!origin) return
    const elapsed = p.time - origin.time
    const moved = dragging || distance(origin, p) > 7
    const charged = settings.charge && (scene.action() === 'charge' || elapsed >= windup)
    cancelHold()
    if (moved || selected || charged) {
      combo = undefined
      skipClick = true
    }
    if (!moved && !selected && charged) {
      const power = out(clamp((elapsed - windup) / effects.charge[0]))
      scene.play('release', origin, { power, angle: aim(origin.x) })
      api.send('cue', 'scene')
    }
  }

  function click(p: Sample, e: Input) {
    if (skipClick) {
      skipClick = false
      return
    }
    if (e.kind === 'INPUT') return
    const cover = covers.find(({ art: [x, y, w, h] }) =>
      p.x >= x + w / 2 && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (settings.scene && cover) {
      const height = cover.art[3]
      scene.play(chapters[cover.slot - 1] ?? 'dawn', p, {}, Math.min(1, Math.max(.54, height / 342)))
      api.send('cue', 'story')
      return
    }
    if (settings.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3 || combo.count === 5) {
        scene.play('combo', p)
        api.send('cue', 'scene')
        return
      }
    }
    if (settings.click && (e.detail ?? 1) <= 1) {
      scene.play('click', p, { angle: aim(p.x) }, .64)
      api.send('cue', 'tap')
    }
  }

  function typing(name: string) {
    cancelMotion()
    cancelHold()
    if (name === 'compositionstart') composing = true
    if (name === 'compositionend') composing = false
    const now = performance.now()
    if (settings.pause || composing) {
      if (settings.pause) pausedUntil = now + 1500
      scene.clear()
    } else if (settings.writing && active() && caret && name !== 'beforeinput' && now - writeTime > 80) {
      writeTime = now
      scene.play('writing', { x: caret[0], y: caret[1] }, {}, 1, 'text')
    }
  }

  function selection(rows: Box[], collapsed: boolean) {
    selected = !collapsed
    const row = rows.at(-1)
    caret = collapsed ? row : undefined
    if (collapsed) {
      scene.stop('selection')
      return
    }
    if (down) skipClick = true
    cancelMotion()
    cancelHold()
    if (!settings.selection || !ready() || !row) return
    const [x, y, w, h] = row
    scene.play('selection', { x: x + w / 2, y: y + h }, { span: w }, 1, 'text')
  }

  function input(e: Input) {
    const { name, x, y, button, buttons } = e
    if (['input', 'beforeinput', 'compositionstart', 'compositionend'].includes(name)) {
      typing(name)
      return
    }
    if (['pointercancel', 'pointerleave', 'dragstart', 'wheel', 'contextmenu'].includes(name)) {
      cancelHold()
      cancelMotion()
      combo = undefined
    }
    if (!ready() || !e.active || e.modified || e.shift || e.device === 'touch') {
      cancelHold()
      cancelMotion()
      return
    }
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (name === 'pointerleave') scene.stop('flick')
      if (!buttons) boundary(name === 'pointerenter' ? 'arrival' : 'departure', y)
    } else if (name === 'pointermove') {
      motion(p, buttons)
    } else if (name === 'wheel') {
      if (!settings.wheel || buttons || time - wheelTime < 230 || (!e.dy && !e.dx)) return
      wheelTime = time
      scene.play('wheel', p, { angle: (e.dy || e.dx) < 0 ? Math.PI : 0 }, .78, 'wheel')
      api.send('cue', 'wheel')
    } else if (button === 1 || buttons === 4) {
      if (!settings.middle || !['pointerdown', 'mousedown', 'auxclick'].includes(name)) return
      // Autoscroll can cancel the pointer sequence before auxclick arrives.
      if (name !== 'pointerdown' && time - middleTime < 700) return
      middleTime = time
      cancelHold()
      cancelMotion()
      scene.play('middle', p)
      api.send('cue', 'middle')
    } else if (name === 'contextmenu' && settings.click) {
      scene.play('context', p)
      api.send('cue', 'scene')
    } else if (name === 'change' && settings.writing && e.checked && e.box) {
      const [left, top, w, h] = e.box
      scene.play('task', { x: left + w / 2, y: top + h / 2 }, {}, 1, 'reward')
      api.send('cue', 'task')
    } else if (button === 0) {
      if (name === 'pointerdown' && e.kind !== 'INPUT') press(p)
      if (name === 'pointerup') release(p)
      if (name === 'click') click(p, e)
    }
  }

  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(message => {
    switch (message.type) {
      case 'layout':
        covers = message.value.headings
        break
      case 'event':
        input(message.value)
        break
      case 'active':
        enabled = message.value === true
        if (!enabled) reset()
        break
      case 'blur':
        composing = false
        reset()
        break
      case 'scroll':
        cancelMotion()
        scene.stop('selection')
        break
      case 'selection':
        selection(message.value.rows, message.value.collapsed)
        break
      case 'document': {
        reset()
        pausedUntil = 0
        selected = composing = false
        caret = undefined
        const leaving = message.value.previous && settings.departure
        if (leaving) boundary('departure', innerHeight * .46)
        boundary('arrival', innerHeight * .39, leaving ? effects.departure[0] - 150 : 0)
        break
      }
      case 'celebrate': {
        if (!settings.writing || !active()) return
        const cue = message.value
        const x = innerWidth * (cue === 'save' ? .75 : .5)
        scene.play(cue === 'heading' ? 'dawn' : cue, { x, y: Math.min(145, innerHeight / 3) }, {}, .87, 'reward')
        api.send('cue', cue)
        break
      }
    }
  })
}
