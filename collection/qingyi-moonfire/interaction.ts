import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Rect, type Input } from './api'
import { covers } from './arts'
import { clamp } from './jade'
import { stage } from './stage'

export function interaction() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const fx = stage(host)
  const s = api.settings
  let active: boolean | 'hidden' = true
  let headings: Heading[] = []
  let caret: Rect | undefined
  let selected = false
  let composing = false
  let typingUntil = 0
  let path: Sample[] = []
  let combo: ReturnType<typeof nextCombo> | undefined
  let press: Sample | undefined
  let holding = false
  let timer = 0
  let dwell = 0
  let coverFrame = 0
  let lastWheel = -Infinity
  let lastFlick = -Infinity
  let lastMiddle = -Infinity
  let lastWrite = -Infinity
  let lastCircle = -Infinity
  let ignoreClick = 0

  const visible = () => active !== 'hidden' && !document.hidden && s.level !== 'off' && !(s.reduce && reduced.matches)
  const ready = () => visible() && active === true && !composing
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })

  function cancelPress() {
    clearTimeout(timer)
    press = undefined
    holding = false
    fx.stop('charge')
  }

  function interrupt() {
    cancelPress()
    cancelAnimationFrame(coverFrame)
    clearTimeout(dwell)
    fx.resetTrail()
    path = []
  }

  function reset() {
    interrupt()
    combo = caret = undefined
    selected = composing = false
    ignoreClick = typingUntil = 0
    lastFlick = lastWheel = lastMiddle = lastWrite = lastCircle = -Infinity
    fx.clear()
  }

  function move(p: Sample, drag: boolean) {
    if (press && distance(press, p) > 7) {
      cancelPress()
      ignoreClick = p.time + 250
    }
    if (press || (drag && selected)) return
    const tail = path.at(-1)
    if (tail && distance(tail, p) < 1.8) return
    clearTimeout(dwell)
    if (s.dwell && !drag) {
      dwell = window.setTimeout(() => {
        if (ready() && !selected && performance.now() - lastCircle > 2200) fx.play('dwell', p)
      }, 930)
    }
    if (drag ? s.stroke : s.hover) fx.trace(p, drag)
    if (drag || !(s.circle || s.flick)) return
    path.push(p)
    while (path.length > 270 || p.time - path[0].time > loopWindowMs) path.shift()
    const loop = s.circle ? circleIn(path) : undefined
    if (loop) {
      interrupt()
      lastCircle = p.time
      const radius = Math.min(352, Math.max(226, loop.radius * 2.8))
      fx.play(loop.spin > 0 ? 'clockwise' : 'counterclockwise', loop, { radius })
      api.send('cue', 'circle')
      return
    }
    if (!s.flick || p.time - lastFlick < 520 || p.time - lastCircle < 960) return
    const from = flickFrom(path)
    if (from) {
      lastFlick = p.time
      fx.play('flick', { x: (p.x + from.x) / 2, y: (p.y + from.y) / 2 },
        { angle: Math.atan2(p.y - from.y, p.x - from.x) })
    }
  }

  function tap(p: Sample, e: Input) {
    if (p.time < ignoreClick || (selected && (e.detail ?? 1) === 1)) return
    if (e.kind === 'H1' && e.box && p.x > e.box[0] + e.box[2] * .46) {
      if (!s.scene) return
      // Host layout messages for a newly scrolled heading arrive on the next frame.
      cancelAnimationFrame(coverFrame)
      coverFrame = requestAnimationFrame(() => {
        coverFrame = requestAnimationFrame(() => {
          const title = headings.find(({ art: [x, y, w, h] }) =>
            p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h)
          if (!title || !ready()) return
          fx.play(covers[title.slot - 1] ?? 'kindling', p)
          api.send('cue', 'scene')
        })
      })
      return
    }
    if (s.combo) {
      combo = nextCombo(combo, p)
      if (combo.count >= 3) {
        fx.play('combo', p)
        api.send('cue', 'story')
        return
      }
    }
    if (s.click && (e.detail ?? 0) <= 1) {
      fx.play('click', p)
      api.send('cue', 'tap')
    }
  }

  function input(e: Input) {
    const { name, x, y } = e
    const time = performance.now()
    if (name === 'compositionend') composing = false
    if (name === 'compositionstart' || name === 'beforeinput' || name === 'input') {
      interrupt()
      if (name === 'compositionstart') composing = true
      if (s.pause || composing) {
        typingUntil = time + 880
        fx.clear()
      } else if (name === 'input' && s.writing && caret && e.active && ready() && time - lastWrite > 130) {
        lastWrite = time
        fx.play('writing', { x: caret[0], y: caret[1] })
      }
      return
    }
    if (!ready() || !e.active || e.shift || e.modified || name === 'pointercancel' || name === 'dragstart') {
      interrupt()
      return
    }
    if (name === 'autumnmark:document-selected') {
      interrupt()
      if (s.selection) fx.play('selection', center())
      return
    }
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    const p = { x, y, time }
    if (name === 'pointerenter' || name === 'pointerleave') {
      interrupt()
      fx.stop('flick')
      lastFlick = -Infinity
      const arriving = name === 'pointerenter'
      const id = arriving ? 'arrival' : 'departure'
      fx.stop(arriving ? 'departure' : 'arrival')
      fx.stop('dwell')
      if (s[id] && !e.buttons && e.device !== 'touch' && time >= typingUntil) {
        fx.play(id, { x: Math.max(0, Math.min(innerWidth, x)), y: Math.max(0, Math.min(innerHeight, y)) })
      }
    } else if (name === 'pointermove' && e.device !== 'touch' && time >= typingUntil) {
      if (!e.buttons || e.buttons === 1) move(p, e.buttons === 1)
    } else if (name === 'wheel' && s.wheel && time - lastWheel > 240) {
      interrupt()
      lastWheel = time
      fx.play('wheel', p, { angle: Math.atan2(-(e.dx ?? 0), e.dy ?? 1) })
      api.send('cue', 'wheel')
    } else if (name === 'contextmenu' && s.click) {
      interrupt()
      fx.play('context', p)
      api.send('cue', 'tap')
    } else if (e.button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      interrupt()
      if (s.middle && time - lastMiddle > 370) {
        lastMiddle = time
        fx.play('middle', p)
        api.send('cue', 'middle')
      }
    } else if (name === 'pointerdown' && !e.button) {
      interrupt()
      typingUntil = ignoreClick = 0
      if (s.charge && e.device !== 'touch') {
        press = p
        timer = window.setTimeout(() => {
          if (!ready() || !press || selected) return
          holding = true
          fx.stop('click')
          fx.play('charge', press)
        }, 360)
      }
    } else if (name === 'pointerup') {
      if (holding && press && !selected && distance(press, p) < 8) {
        const power = clamp((time - press.time - 360) / 1140)
        fx.play('release', press, { power, radius: 185 + 110 * power })
        api.send('cue', 'story')
        ignoreClick = time + 380
        combo = undefined
      }
      cancelPress()
      path = []
    } else if (name === 'click' && !e.button && e.kind !== 'INPUT') {
      tap(p, e)
    } else if (name === 'dblclick' && s.click && time >= ignoreClick) {
      fx.stop('click')
      fx.play('double', p)
    } else if (name === 'change' && e.checked && e.box && s.writing) {
      const [left, top, width, height] = e.box
      fx.play('task', { x: left + width / 2, y: top + height / 2 })
      api.send('cue', 'task')
    }
  }

  api.listen(({ type, value }) => {
    if (type === 'active') {
      active = value
      if (value !== true) reset()
    }
    if (type === 'blur') reset()
    if (type === 'layout') headings = value.headings
    if (type === 'scroll') {
      interrupt()
      fx.stop('underline')
    }
    if (type === 'document') {
      reset()
      if (!visible()) return
      const leave = value.previous && s.departure
      if (leave) fx.play('leave', center())
      if (s.arrival) fx.play('enter', center(), { delay: leave ? 950 : 0 })
    }
    if (type === 'event') input(value)
    if (!ready()) return
    if (type === 'selection') {
      selected = !value.collapsed && value.rows.length > 0
      caret = value.collapsed ? value.rows.at(-1) : undefined
      if (selected) interrupt()
      if (s.selection) fx.underline(selected ? value.rows : [])
    }
    if (type === 'celebrate' && s.writing) {
      const art = value === 'save' ? 'save' : value === 'heading' ? 'dwell' : 'academy'
      fx.play(art, { x: innerWidth * .76, y: 79 })
    }
  })
  window.addEventListener('resize', () => {
    interrupt()
    fx.resize()
  })
  document.addEventListener('visibilitychange', reset)
  reduced.addEventListener('change', reset)
}
