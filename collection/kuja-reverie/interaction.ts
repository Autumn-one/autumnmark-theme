import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input, type Rect } from './api'
import { clamp } from './art'
import { chapters } from './effects'
import { stage } from './stage'

const holdDelay = 420
const pointIn = (x: number, y: number, [left, top, width, height]: Rect) =>
  x >= left + width * .41 && x <= left + width && y >= top && y <= top + height

export function interaction() {
  const settings = api.settings
  const scene = stage()
  const path: Sample[] = []
  let active: boolean | 'hidden' = true
  let composing = false
  let quietUntil = 0
  let headings: Heading[] = []
  let caret: Rect | undefined
  let selected = false
  let press: Sample | undefined
  let dragged = false
  let suppressClick = false
  let combo: ReturnType<typeof nextCombo> | undefined
  let hold = 0
  let dwell = 0
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastLoop = -Infinity
  let lastMiddle = -Infinity
  let lastWrite = -Infinity
  let lastSelection = -Infinity

  const ready = () => active === true && !document.hidden && !composing &&
    settings.level !== 'off' && !(settings.reduce && reduced.matches)
  const allowed = () => ready() && performance.now() >= quietUntil
  const direction = (x: number) => x > innerWidth / 2 ? Math.PI : 0

  function cancelPress() {
    clearTimeout(hold)
    scene.stop('charge')
    press = undefined
    dragged = false
  }
  function stopMoving() {
    path.length = 0
    clearTimeout(dwell)
    scene.stop('dwell')
  }
  function reset() {
    cancelPress()
    stopMoving()
    combo = undefined
    suppressClick = false
    scene.clear()
  }

  function boundary(entering: boolean, y: number) {
    const kind = entering ? 'arrival' : 'departure'
    if (!settings[kind] || !allowed()) return
    const height = .19 * innerHeight
    scene.play(kind, {
      x: innerWidth * .5, y: Math.max(height, Math.min(innerHeight - height, y))
    }, {}, 1, 'boundary')
  }

  function move(e: Input, p: Sample) {
    if (e.buttons) {
      if (e.buttons !== 1 || !press || selected) return
      if (!dragged && distance(press, p) <= 7) return
      clearTimeout(hold)
      dragged = true
      suppressClick = true
      scene.stop('charge')
      if (settings.stroke) scene.trace(p, 'stroke')
      return
    }
    if (press) cancelPress()
    if (settings.hover) scene.trace(p, 'hover')
    clearTimeout(dwell)
    scene.stop('dwell')
    if (settings.dwell && !selected) {
      dwell = window.setTimeout(() => {
        if (allowed() && !press && !selected && !scene.action()) scene.play('dwell', p)
      }, 2400)
    }
    if (!settings.circle && !settings.flick) return
    const previous = path.at(-1)
    if (previous && p.time - previous.time > 280) path.length = 0
    else if (previous && distance(p, previous) < 3) return
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = settings.circle ? circleIn(path) : undefined
    if (loop) {
      path.length = 0
      const kind = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      if (scene.action() === kind && p.time - lastLoop < 1250) return
      lastLoop = p.time
      scene.play(kind, loop, { angle: loop.origin }, Math.max(.78, Math.min(1.22, loop.radius / 98)))
      api.send('cue', 'circle')
      return
    }
    const action = scene.action()
    if (settings.flick && (!action || action === 'click') && p.time - lastFlick > 480) {
      const start = flickFrom(path)
      if (!start) return
      lastFlick = p.time
      scene.play('flick', p, { angle: Math.atan2(p.y - start.y, p.x - start.x) }, .66)
    }
  }

  function down(p: Sample) {
    stopMoving()
    cancelPress()
    suppressClick = false
    press = p
    if (settings.charge) {
      hold = window.setTimeout(() => {
        if (!press || dragged || selected || !allowed()) return
        suppressClick = true
        scene.play('charge', p, { angle: direction(p.x) })
      }, holdDelay)
    }
  }

  function up(p: Sample) {
    if (!press) return
    const start = press
    const moved = dragged || distance(start, p) > 7
    const elapsed = p.time - start.time
    const charged = scene.action() === 'charge' || elapsed >= holdDelay
    cancelPress()
    if (moved || selected) {
      suppressClick = true
      combo = undefined
    } else if (settings.charge && charged) {
      suppressClick = true
      combo = undefined
      scene.play('release', start, {
        angle: direction(start.x), power: clamp((elapsed - holdDelay) / 1100)
      })
      api.send('cue', 'scene')
    }
  }

  function click(e: Input, p: Sample) {
    if (suppressClick) {
      suppressClick = false
      return
    }
    if (e.kind === 'INPUT') return
    const cover = headings.find(h => pointIn(e.x, e.y, h.art))
    if (settings.scene && cover) {
      const [x, y, width, height] = cover.art
      scene.play(chapters[cover.slot - 1] ?? 'throne', { x: x + width * .48, y: y + height * .53 })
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
      scene.play('click', p, {}, .56)
      api.send('cue', 'tap')
    }
  }

  function selection(rows: Rect[], collapsed: boolean) {
    selected = !collapsed
    caret = collapsed ? rows.at(-1) : undefined
    if (collapsed) {
      scene.stop('selection')
      return
    }
    if (press) suppressClick = true
    cancelPress()
    stopMoving()
    const row = rows.at(-1)
    const now = performance.now()
    if (!settings.selection || !allowed() || !row || now - lastSelection < 135) return
    lastSelection = now
    const [left, top, width, height] = row
    scene.play('selection', { x: left + width / 2, y: top + height }, { span: width }, 1, 'text')
  }

  function typing(name: string) {
    composing = name === 'compositionstart' || (composing && name !== 'compositionend')
    cancelPress()
    stopMoving()
    const now = performance.now()
    if (settings.pause || composing) {
      scene.clear()
      if (settings.pause) quietUntil = now + 1500
    } else if (settings.writing && ready() && name !== 'beforeinput' && caret && now - lastWrite > 95) {
      lastWrite = now
      scene.play('writing', { x: caret[0], y: caret[1] }, {}, 1, 'text')
    }
  }

  function handle(e: Input) {
    const { name, x, y } = e
    if (['compositionstart', 'compositionend', 'beforeinput', 'input'].includes(name)) {
      typing(name)
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || name === 'pointerleave' || name === 'wheel') {
      cancelPress()
      stopMoving()
      combo = undefined
    }
    if (!allowed() || !e.active || e.shift || e.modified || e.device === 'touch') {
      cancelPress()
      stopMoving()
      return
    }
    const time = performance.now()
    const p = { x, y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      if (name === 'pointerleave') scene.stop('flick')
      if (!e.buttons) boundary(name === 'pointerenter', y)
    } else if (name === 'wheel') {
      if (!settings.wheel || e.buttons || (!e.dy && !e.dx) || time - lastWheel < 265) return
      lastWheel = time
      scene.play('wheel', p, { angle: (e.dy || e.dx) < 0 ? Math.PI : 0 }, .93, 'wake')
      api.send('cue', 'wheel')
    } else if (name === 'pointermove') {
      move(e, p)
    } else if (e.button === 1 || e.buttons === 4) {
      if (!settings.middle || !['pointerdown', 'mousedown', 'auxclick'].includes(name)) return
      // Native autoscroll can cancel pointerup. Trigger on press and coalesce the mouse fallback.
      if (name !== 'pointerdown' && time - lastMiddle < 650) return
      lastMiddle = time
      cancelPress()
      stopMoving()
      scene.play('middle', p)
      api.send('cue', 'middle')
    } else if (name === 'contextmenu') {
      cancelPress()
      stopMoving()
      if (settings.click) {
        scene.play('context', p)
        api.send('cue', 'scene')
      }
    } else if (name === 'change' && e.checked && e.box && settings.writing) {
      const [left, top, width, height] = e.box
      scene.play('task', { x: left + width / 2, y: top + height / 2 }, {}, 1, 'reward')
      api.send('cue', 'task')
    } else if (e.button === 0) {
      if (name === 'pointerdown') down(p)
      if (name === 'pointerup') up(p)
      if (name === 'click') click(e, p)
    }
  }

  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'event':
        handle(message.value)
        break
      case 'selection':
        selection(message.value.rows, message.value.collapsed)
        break
      case 'active':
        active = message.value
        if (active !== true) reset()
        break
      case 'blur':
        reset()
        break
      case 'scroll':
        stopMoving()
        scene.stop('selection')
        break
      case 'document': {
        reset()
        selected = false
        composing = false
        quietUntil = 0
        const leaving = message.value.previous && settings.departure
        if (leaving) {
          boundary(false, innerHeight * .48)
          if (settings.arrival && allowed()) {
            scene.play('arrival', { x: innerWidth * .5, y: innerHeight * .39 }, {}, 1, 'reward', 990)
          }
        } else boundary(true, innerHeight * .39)
        break
      }
      case 'celebrate': {
        if (!settings.writing || !ready()) return
        const cue = message.value
        const kind = cue === 'heading' ? 'throne' : cue
        const x = cue === 'save' ? innerWidth * .82 : innerWidth * .5
        scene.play(kind, { x, y: Math.min(131, innerHeight / 3) }, {}, .82, 'reward')
        api.send('cue', cue)
        break
      }
    }
  })
}
