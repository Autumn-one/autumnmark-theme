import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../../src/themeInteraction/pointerPath'
import { api, reduced, type Heading, type Input } from './api'
import { arts, chapters, type Art } from './arts'
import { clamp } from './ink'
import { stage } from './stage'

const holdMs = 380
const middleSequence = ['pointerdown', 'mousedown', 'mouseup', 'auxclick']

export function interact() {
  const fx = stage()
  const prefs = api.settings
  const path: Sample[] = []
  let headings: Heading[] = []
  let active: boolean | 'hidden' = true
  let switchingUntil = 0
  let selected = false
  let composing = false
  let mutedUntil = 0
  let castUntil = 0
  let press: Sample | undefined
  let held = false
  let dragged = false
  let suppress = false
  let holdTimer = 0
  let dwellTimer = 0
  let rest: Sample | undefined
  let lastCircle: (Sample & { spin: number }) | undefined
  let middleStep = -1
  let lastFlick = -Infinity
  let lastWheel = -Infinity
  let combo: ReturnType<typeof nextCombo> | undefined
  const available = () => prefs.level !== 'off' && active !== 'hidden' && !composing && !document.hidden && !(prefs.reduce && reduced.matches)
  const ready = () => active === true && available() && performance.now() >= mutedUntil
  const cue = (name: string) => api.send('cue', name)

  function cancelPress() {
    clearTimeout(holdTimer)
    if (held) fx.clear('cast')
    held = false
    dragged = false
    press = undefined
  }

  function stopPath() {
    path.length = 0
    clearTimeout(dwellTimer)
    rest = undefined
    fx.clear('trail')
  }

  function reset() {
    stopPath()
    cancelPress()
    fx.reset()
    castUntil = 0
    combo = undefined
    middleStep = -1
    lastCircle = undefined
    switchingUntil = 0
    lastFlick = lastWheel = -Infinity
    suppress = false
    selected = false
  }

  function boundary(art: 'arrival' | 'departure', x: number, y: number, delay = 0) {
    if (!prefs[art]) return
    const margin = Math.min(innerWidth * .2, innerHeight * .24, 148)
    fx.cast(art, {
      x: Math.max(margin, Math.min(innerWidth - margin, x)),
      y: Math.max(margin, Math.min(innerHeight - margin, y))
    }, { layer: delay ? 'arrival' : 'edge', delay })
  }

  function move(point: Sample, buttons: number) {
    if (buttons) {
      if (!press || buttons !== 1 || (!dragged && distance(point, press) < 7)) return
      clearTimeout(holdTimer)
      if (held) fx.clear('cast')
      held = false
      dragged = true
      suppress = true
      combo = undefined
      if (prefs.stroke && !selected) fx.follow(point, true)
      return
    }
    if (press) cancelPress()
    if (prefs.dwell && (!rest || distance(rest, point) > 7)) {
      clearTimeout(dwellTimer)
      rest = point
      dwellTimer = window.setTimeout(() => {
        if (!selected && ready() && performance.now() > castUntil) fx.cast('dwell', point)
      }, 1360)
    }
    const last = path.at(-1)
    if (last && distance(point, last) < 2.6) return
    if (prefs.hover && point.time > castUntil) fx.follow(point, false)
    if (!prefs.flick && !prefs.circle) return
    if (last && point.time - last.time > 340) path.length = 0
    while (path.length && point.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 256) path.splice(0, 128, ...path.slice(0, 128).filter((_, i) => i % 2 === 0))
    path.push(point)
    const loop = prefs.circle ? circleIn(path, true) : undefined
    if (loop) {
      stopPath()
      if (lastCircle?.spin === loop.spin && point.time - lastCircle.time < 1200 &&
        distance(loop, lastCircle) < loop.radius * 1.65) return
      const art = loop.spin > 0 ? 'clockwise' : 'counterclockwise'
      lastCircle = { x: loop.x, y: loop.y, spin: loop.spin, time: point.time }
      castUntil = point.time + arts[art].duration
      fx.clear('attack')
      fx.cast(art, loop, { layer: 'cast', loop })
      cue('circle')
      return
    }
    if (!prefs.flick || point.time < castUntil || point.time - lastFlick < 380) return
    const start = flickFrom(path)
    if (start) {
      lastFlick = point.time
      fx.cast('flick', point, { angle: Math.atan2(point.y - start.y, point.x - start.x) })
    }
  }

  function down(point: Sample, event: Input) {
    stopPath()
    cancelPress()
    suppress = false
    middleStep = -1
    if (event.button !== 0 || event.kind === 'INPUT') {
      combo = undefined
      return
    }
    press = point
    if (!prefs.charge) return
    holdTimer = window.setTimeout(() => {
      if (!ready() || selected || !press) return
      held = true
      suppress = true
      fx.clear('attack')
      fx.cast('charge', point, { layer: 'cast' })
    }, holdMs)
  }

  function click(point: Sample, event: Input) {
    if (suppress || event.button !== 0 || event.kind === 'INPUT') return
    const heading = headings.find(({ art: [x, y, w, h] }) =>
      point.x >= x + w * .46 && point.x <= x + w && point.y >= y && point.y <= y + h)
    if (prefs.scene && heading && !selected) {
      const art = chapters[heading.slot - 1] ?? 'dragon'
      const [left, top, w, h] = heading.art
      castUntil = point.time + arts[art].duration
      fx.cast(art, { x: left + w * .5, y: top + h * .54 }, { layer: 'cast' })
      cue('scene')
      cue('story')
      return
    }
    if (prefs.combo) combo = nextCombo(combo, point)
    if (combo && combo.count >= 3) {
      combo = undefined
      fx.cast('combo', point)
      cue('tap')
    } else if (prefs.click && !selected) {
      fx.cast('click', point)
      cue('tap')
    }
  }

  function handle(event: Input) {
    const { name, x, y, button, buttons } = event
    const time = performance.now()
    const point = { x, y, time }
    if (['beforeinput', 'input', 'compositionstart', 'compositionend'].includes(name)) {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      if (prefs.pause) mutedUntil = time + 1500
      if (composing || prefs.pause) reset()
      return
    }
    if (name === 'autumnmark:document-selected') {
      if (prefs.selection && ready()) {
        stopPath()
        cancelPress()
        fx.clear('selection')
        fx.cast('all', { x: innerWidth / 2, y: innerHeight / 2 }, { layer: 'cast' })
        castUntil = time + arts.all.duration
      }
      return
    }
    if (!ready() || event.active === false || event.modified || event.shift || event.device === 'touch' ||
      name === 'dragstart' || name === 'pointercancel') {
      stopPath()
      cancelPress()
      return
    }
    const step = middleSequence.indexOf(name)
    if (prefs.middle && step >= 0 && (button === 1 || buttons === 4)) {
      const continuation = middleStep >= 0 && step > middleStep
      middleStep = name === 'auxclick' ? -1 : step
      if (continuation) return
      stopPath()
      cancelPress()
      combo = undefined
      castUntil = time + arts.middle.duration
      fx.cast('middle', point, { layer: 'cast' })
      cue('middle')
      return
    }
    switch (name) {
      case 'change':
        if (event.kind === 'INPUT' && event.checked && prefs.writing) {
          fx.cast('reward', point)
          cue('task')
        }
        break
      case 'pointerenter':
      case 'pointerleave':
        if (name === 'pointerleave') {
          stopPath()
          cancelPress()
          combo = undefined
          fx.clear('attack')
        }
        if (event.active && !buttons && time >= switchingUntil && time >= castUntil) {
          boundary(name === 'pointerenter' ? 'arrival' : 'departure', x, y)
        }
        break
      case 'pointermove':
        move(point, buttons)
        break
      case 'pointerdown':
        if (selected) fx.clear('cast')
        down(point, event)
        break
      case 'pointerup': {
        const release = press && held && !selected && button === 0 && distance(press, point) < 7
        const power = press ? clamp((time - press.time - holdMs) / arts.charge.duration) : 0
        cancelPress()
        if (release) {
          castUntil = time + arts.release.duration
          fx.cast('release', point, { layer: 'cast', power })
          cue('scene')
        }
        break
      }
      case 'click':
        click(point, event)
        break
      case 'contextmenu':
      case 'dblclick':
        stopPath()
        cancelPress()
        if (prefs.click && (name === 'contextmenu' || !suppress)) {
          fx.cast(name === 'contextmenu' ? 'context' : 'double', point)
          cue('tap')
        }
        break
      case 'wheel':
        if (selected) fx.clear('cast')
        stopPath()
        cancelPress()
        combo = undefined
        if (!prefs.wheel || buttons || !(event.dx || event.dy) || time - lastWheel < 202) return
        lastWheel = time
        fx.cast('wheel', point, { layer: 'wheel', angle: Math.sign(event.dy || event.dx) })
        cue('wheel')
        break
    }
  }

  api.listen(({ type, value }) => {
    switch (type) {
      case 'layout':
        headings = value.headings
        break
      case 'event':
        handle(value)
        break
      case 'selection':
        selected = !value.collapsed && value.rows.length > 0
        if (selected) {
          if (press) suppress = true
          cancelPress()
          stopPath()
          if (prefs.selection && ready()) fx.selection(value.rows)
        } else fx.clear('selection')
        break
      case 'active':
        active = value
        if (active !== true) reset()
        break
      case 'blur':
        composing = false
        reset()
        break
      case 'scroll':
        fx.clear('selection')
        stopPath()
        cancelPress()
        break
      case 'document':
        reset()
        composing = false
        mutedUntil = 0
        if (!available()) break
        // Ignore the synthetic crossing pair beneath the cursor when panes are replaced.
        switchingUntil = performance.now() + 560
        if (value.previous) boundary('departure', innerWidth * .69, innerHeight * .52)
        boundary('arrival', innerWidth * .4, innerHeight * .47, value.previous && prefs.departure ? 610 : 0)
        break
      case 'focus':
        if (ready() && performance.now() >= switchingUntil) boundary('arrival', innerWidth / 2, innerHeight / 2)
        break
      case 'celebrate': {
        if (!prefs.writing || !available()) return
        const art: Art = value === 'save' ? 'save' : value === 'heading' ? 'dragon' : 'reward'
        fx.cast(art, { x: innerWidth * .73, y: Math.min(141, innerHeight * .4) })
        cue(value)
        break
      }
    }
  })
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  // The tab strip and scrollbar can resize the pane during a document transition.
  window.addEventListener('resize', () => {
    stopPath()
    cancelPress()
    fx.clear('selection')
  })
}
