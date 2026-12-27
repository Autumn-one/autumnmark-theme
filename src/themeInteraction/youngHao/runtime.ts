import labels from '../../../collection/young-hao/strings.json'
import { circleIn, distance, flickFrom, loopWindowMs, nextCombo, type Sample } from '../pointerPath'
import { atmosphere, type Layout } from './atmosphere'
import { clamp } from './ink'
import { loadRelics } from './rituals'
import { stagePlayer } from './stage'
import { covers, duration } from './techniques'

interface Input {
  x: number
  y: number
  name: string
  device: string
  button: number
  buttons: number
  kind?: string
  shift: boolean
  modified: boolean
  checked?: boolean
  detail: number
  dx: number
  dy: number
  active: boolean
}

type Message = { type: 'layout'; value: Layout } | { type: 'event'; value: Input } |
  { type: 'selection'; value: { rows: number[][]; collapsed: boolean } } |
  { type: 'active'; value: boolean | 'hidden' } | { type: 'document'; value: { previous: boolean } } |
  { type: 'celebrate'; value: string } | { type: 'focus' | 'blur' | 'scroll' }

type Flag = 'hover' | 'click' | 'scene' | 'charge' | 'middle' | 'circle' | 'combo' | 'selection' |
  'stroke' | 'flick' | 'dwell' | 'arrival' | 'departure' | 'wheel' | 'writing' | 'reduce' | 'pause'

interface Plugin {
  layer: 'motion' | 'background' | 'interaction' | 'gallery'
  locale?: string
  settings: Record<Flag, boolean> & { level: string; themeMotion: string }
  media: Record<string, string>
  translate?: (key: string) => string
  listen: (handler: (message: Message) => void) => void
  send: (type: 'cue', name: string) => void
}

declare const window: Window & { themePlugin: Plugin }
const api = window.themePlugin
const options = api.settings
// Chromium can give a cross-origin frame an opaque backdrop when its scheme differs from the editor's.
document.documentElement.style.colorScheme = 'dark'
const gallery = api.layer === 'gallery'
if (gallery || api.layer === 'interaction') void loadRelics(api.media)
if (gallery) {
  const locale = api.locale ?? 'en'
  const messages = labels[locale as keyof typeof labels] ?? (locale.startsWith('zh') ? labels['zh-CN'] : labels.en)
  api.translate = key => {
    let value: unknown = messages
    for (const part of key.split('.')) value = (value as Record<string, unknown>)?.[part]
    return typeof value === 'string' ? value : key
  }
} else if (api.layer === 'interaction') {
  attach()
} else {
  const sky = atmosphere(api.layer === 'background', options.themeMotion === 'full')
  api.listen(message => {
    if (message.type === 'active') sky.active(message.value === true)
    if (message.type === 'layout') sky.layout(message.value)
  })
}

function attach() {
  const host = document.createElement('div')
  host.id = 'pane'
  document.body.append(host)
  const player = stagePlayer(host, options.level === 'full')
  const { cast, stop } = player
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const holdDelay = 420
  const path: Sample[] = []
  const center = () => ({ x: innerWidth / 2, y: innerHeight / 2 })
  let active = true
  let composing = false
  let selected = false
  let lastInput = -Infinity
  let lastMiddle = -Infinity
  let lastWheel = -Infinity
  let lastCircle: { spin: number; time: number } | undefined
  let press: Sample | undefined
  let combo: ReturnType<typeof nextCombo> | undefined
  let rest: Sample | undefined
  let suppressClick = false
  let headings: Layout['headings'] = []
  let caret: number[] | undefined
  let holdTimer = 0
  let restTimer = 0
  let flickTimer = 0
  let openTimer = 0

  const ready = () => active && !document.hidden && options.level !== 'off' && !(options.reduce && reduced.matches)
  const allowed = () => ready() && !composing && (!options.pause || performance.now() - lastInput >= 1500)
  const circling = () => player.has('circle') || player.has('reverseCircle')

  function cancelHold() {
    window.clearTimeout(holdTimer)
    stop('charge')
    press = undefined
  }
  function cancelDwell() {
    window.clearTimeout(restTimer)
    rest = undefined
    stop('dwell')
  }
  function breakPath() {
    path.length = 0
    window.clearTimeout(flickTimer)
  }
  function interrupt() {
    cancelDwell()
    cancelHold()
    breakPath()
    combo = undefined
    suppressClick = true
  }
  function reset() {
    interrupt()
    window.clearTimeout(openTimer)
    player.reset()
    lastCircle = undefined
    selected = false
    composing = false
    caret = undefined
  }

  function move(p: Sample, drag: boolean) {
    if (press && (!drag || distance(press, p) > 5)) {
      cancelHold()
      suppressClick = true
    }
    if (!drag && options.dwell && (!rest || distance(rest, p) > 6)) {
      cancelDwell()
      rest = p
      restTimer = window.setTimeout(() => {
        if (allowed() && !circling() && !player.has('release') && !player.has('middle')) cast('dwell', p)
      }, 1040)
    }
    const previous = path.at(-1)
    if (previous && distance(previous, p) < 3) return
    if (previous && p.time - previous.time > 290) breakPath()
    while (path.length && p.time - path[0].time > loopWindowMs) path.shift()
    if (path.length >= 220) path.splice(0, 130, ...path.slice(0, 130).filter((_, i) => i % 2 === 0))
    path.push(p)
    const loop = options.circle ? circleIn(path) : undefined
    if (loop) {
      interrupt()
      if (lastCircle?.spin === loop.spin && p.time - lastCircle.time < 900) return
      lastCircle = { spin: loop.spin, time: p.time }
      cast(loop.spin > 0 ? 'circle' : 'reverseCircle', loop, { angle: loop.origin, radius: loop.radius })
      api.send('cue', 'circle')
      return
    }
    if (circling() || player.has('middle') || player.has('release') || player.has('charge')) return
    if (drag ? options.stroke && !selected : options.hover) {
      cast(drag ? 'stroke' : 'hover', p, { path: path.slice(-32) })
    }
    if (!drag && options.flick) {
      const from = flickFrom(path)
      if (from) {
        window.clearTimeout(flickTimer)
        flickTimer = window.setTimeout(() => {
          if (allowed() && !circling()) cast('flick', p, { angle: Math.atan2(p.y - from.y, p.x - from.x) })
        }, 56)
      }
    }
  }

  function down(p: Sample) {
    cancelHold()
    cancelDwell()
    breakPath()
    path.push(p)
    press = p
    suppressClick = false
    if (options.charge) {
      holdTimer = window.setTimeout(() => {
        if (allowed() && press && !selected) {
          suppressClick = true
          cast('charge', p)
        }
      }, holdDelay)
    }
  }

  function up(p: Sample) {
    const start = press
    cancelHold()
    breakPath()
    if (!start || distance(start, p) > 5) {
      suppressClick = true
      return
    }
    const elapsed = p.time - start.time
    if (options.charge && elapsed >= holdDelay && !selected) {
      suppressClick = true
      combo = undefined
      cast('release', start, { power: clamp((elapsed - holdDelay) / duration.charge) })
      api.send('cue', 'story')
    } else if (options.combo) {
      combo = nextCombo(combo, p)
      if (combo.count === 3) {
        suppressClick = true
        stop('double')
        cast('combo', p)
        api.send('cue', 'milestone')
      }
    }
  }

  function click(event: Input, p: Sample) {
    if (event.kind === 'INPUT' && event.checked && options.writing) {
      cast('reward', p)
      api.send('cue', 'task')
      return
    }
    if (suppressClick || event.detail > 1 || selected) return
    const heading = headings.find(({ art: [x, y, w, h] }) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h)
    if (heading && options.scene) {
      const [x, y, w, h] = heading.art
      cast(covers[heading.slot - 1] ?? 'click', { x: x + w / 2, y: y + h / 2 })
      api.send('cue', 'scene')
    } else if (options.click) {
      cast('click', p)
      api.send('cue', 'tap')
    }
  }

  function onInput(event: Input) {
    const { name, button, buttons, device } = event
    const p = { x: event.x, y: event.y, time: performance.now() }
    if (name === 'compositionstart' || name === 'beforeinput' || name === 'input' || name === 'compositionend') {
      if (name === 'compositionstart') composing = true
      if (name === 'compositionend') composing = false
      lastInput = p.time
      interrupt()
      if (options.pause) player.reset()
      if (options.writing && ready() && !composing && caret && (name === 'input' || name === 'compositionend')) {
        cast('type', { x: caret[0], y: caret[1] + caret[3] })
      }
      return
    }
    if (name === 'pointercancel' || name === 'dragstart' || event.modified || event.shift || !allowed()) {
      interrupt()
      return
    }
    if (name === 'pointerenter' || name === 'pointerleave') {
      const entering = name === 'pointerenter'
      const kind = entering ? 'arrival' : 'departure'
      if (!entering) {
        interrupt()
        stop('flick')
      }
      if (options[kind] && event.active && !buttons && device === 'mouse') {
        stop(entering ? 'departure' : 'arrival')
        cast(kind, p)
      }
      return
    }
    if (button === 1 && ['pointerdown', 'mousedown', 'auxclick'].includes(name)) {
      // Chromium can send all three events for one press, or start autoscrolling after pointerdown.
      if (options.middle && (name === 'pointerdown' || p.time - lastMiddle > 550)) {
        interrupt()
        cast('middle', p)
        api.send('cue', 'middle')
        lastMiddle = p.time
      }
      return
    }
    switch (name) {
      case 'pointerdown':
        if (button === 0) down(p)
        else interrupt()
        break
      case 'pointermove':
        if (device === 'mouse' && buttons <= 1 && event.active) move(p, buttons === 1)
        break
      case 'pointerup':
        if (button === 0) up(p)
        break
      case 'click':
        if (button === 0) click(event, p)
        break
      case 'dblclick':
        if (options.click && button === 0 && !suppressClick) cast('double', p)
        break
      case 'contextmenu':
        if (options.click) {
          cast('context', p)
          api.send('cue', 'tap')
        }
        break
      case 'wheel':
        interrupt()
        if (options.wheel && (event.dy || event.dx)) {
          cast('wheel', p, { flow: (event.dy || event.dx) / 32 })
          if (p.time - lastWheel > 360) api.send('cue', 'wheel')
          lastWheel = p.time
        }
        break
    }
  }

  function changeDocument(previous: boolean) {
    reset()
    lastInput = -Infinity
    if (!ready()) return
    if (previous && options.departure) cast('leave', center())
    if (options.arrival) {
      openTimer = window.setTimeout(() => {
        if (allowed()) cast('open', center())
      }, previous && options.departure ? 680 : 20)
    }
  }

  window.addEventListener('resize', reset)
  reduced.addEventListener('change', reset)
  document.addEventListener('visibilitychange', reset)
  api.listen(message => {
    switch (message.type) {
      case 'layout':
        headings = message.value.headings
        break
      case 'active':
        active = message.value === true
        if (!active) reset()
        break
      case 'blur':
        reset()
        break
      case 'document':
        changeDocument(message.value.previous)
        break
      case 'event':
        onInput(message.value)
        break
      case 'scroll':
        stop('selection')
        breakPath()
        break
      case 'selection': {
        const { collapsed, rows } = message.value
        selected = !collapsed
        caret = rows[0]
        if (selected) {
          cancelHold()
          stop('stroke')
          if (options.selection && allowed() && !circling()) cast('selection', center(), { rows: rows.slice(0, 48) })
        } else stop('selection')
        break
      }
      case 'celebrate':
        if (options.writing && ready()) {
          cast(message.value === 'save' ? 'save' : 'reward', center())
          api.send('cue', message.value)
        }
        break
      case 'focus':
        if (options.arrival && allowed()) cast('arrival', center())
        break
    }
  })
}
