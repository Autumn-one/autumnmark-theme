import { paint, times, type Move, type Params } from './effects'
import { clamp } from './art'
import type { Plugin } from './main'

const program: [Move, string, string, string, string][] = [
  ['circle', '顺时针画圈', '无双甜甜圈', 'Clockwise', 'Peerless Donuts'],
  ['reverseCircle', '逆时针画圈', '预见未来 · 破镜', 'Counterclockwise', 'Future Sight'],
  ['click', '单击', '角糯团', 'Click', 'Block Mochi'],
  ['context', '右键', '土龙 · 糯突', 'Right-click', 'Mogura'],
  ['charge', '按住再松开', '武装色 · 力糯团', 'Hold and release', 'Power Mochi'],
  ['middle', '中键', '斩切糯团', 'Middle-click', 'Buzz Cut Mochi'],
  ['arrival', '进入文档', '见闻色开眼', 'Enter', 'Awakening'],
  ['departure', '离开文档', '镜门合拢', 'Leave', 'Mirror Gate'],
  ['hover', '鼠标移动', '预判落点', 'Move', 'Foresight'],
  ['flick', '快速划动', '疾刺', 'Flick', 'Flash Thrust'],
  ['stroke', '拖动', '糯丝', 'Drag', 'Mochi Thread'],
  ['wheel', '滚轮', '糯潮翻涌', 'Scroll', 'Mochi Tide'],
  ['double', '双击', '双拳夹击', 'Double-click', 'Pincer'],
  ['combo', '连击', '三重力糯团', 'Combo', 'Triple Strike'],
  ['dwell', '悬停', '午茶时刻', 'Rest', 'Merienda'],
  ['selection', '选中文本', '镜棱', 'Select', 'Mirror Edges'],
  ['type', '输入', '糖霜', 'Type', 'Sugar Dust'],
  ['save', '保存', '糯环封印', 'Save', 'Seal']
]

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = `
    * { box-sizing: border-box }
    dialog { display: grid; grid-template-columns: minmax(0, 1fr) minmax(230px, 30%); width: 98vw; height: 96vh;
      max-width: none; max-height: none; color: #ffe8cd; border: 1px solid #793e51; border-radius: 12px; padding: 0;
      background: #1b101b; font: 14px/1.45 system-ui, sans-serif; overflow: hidden }
    main { min-width: 0; min-height: 0; display: grid; grid-template-rows: auto 1fr auto; place-items: center;
      background: radial-gradient(ellipse, #41192d70, #140c18 72%), repeating-conic-gradient(from 45deg,#271321 0 25%,#190e19 0 50%) center/64px 64px }
    header { padding-top: 4vh; font: bold 11px Georgia,serif; letter-spacing: .23em; color: #ff91a3 }
    canvas { width: 100%; height: 100%; min-height: 0; display: block }
    section { text-align: center; padding-bottom: 3vh }
    h2 { font: bold clamp(18px, 3vw, 30px) Georgia,'Songti SC',SimSun,serif; margin: 0 0 14px }
    nav { padding: 22px 14px 18px; overflow: auto; border-left: 1px solid #623047; scrollbar-color: #70344a transparent }
    button { border: 1px solid #693044; border-radius: 6px; background: #331a2a; color: inherit;
      font: inherit; cursor: pointer; padding: 8px 16px; margin: 0 4px }
    nav button { text-align: left; width: 100%; background: transparent; margin: 0; border-color: transparent;
      padding: 8px 12px; display: grid; gap: 2px; font-weight: 600 }
    small { color: #e79fae; font-size: 12px; font-weight: normal }
    button[aria-pressed=true] { border-color: #d75173; background: #481d31 }
    button:hover { background: #572139 }
    button:focus-visible { outline: 2px solid #ffdcac }
    @media(max-width: 620px) {
      dialog { grid-template-columns: 1fr; grid-template-rows: 1fr 26% }
      nav { display: grid; grid-template-columns: 1fr 1fr; padding: 6px; border: none }
    }
  `
  document.head.append(style)
  const dialog = document.createElement('dialog')
  dialog.innerHTML = '<main><header>MOCHI &nbsp; / &nbsp; MIRROR WORLD</header><canvas></canvas><section><h2></h2><button></button><button></button></section></main><nav></nav>'
  document.body.append(dialog)
  dialog.addEventListener('close', () => api.send('close'))
  dialog.showModal()
  const canvas = dialog.querySelector('canvas')
  const c = canvas?.getContext('2d')
  const nav = dialog.querySelector('nav')
  const heading = dialog.querySelector('h2')
  if (!canvas || !c || !nav || !heading) {
    dialog.close()
    return
  }
  const [replay, all] = Array.from(dialog.querySelectorAll('button'))
  replay.textContent = zh ? '重播' : 'Replay'
  let index = 0
  let start = 0
  let frame = 0
  let timer = 0
  let sequence = false

  const highlights: Partial<Record<Move, number>> = { circle: .41, reverseCircle: .5, middle: .52, charge: .5 }

  const render = (now: number) => {
    const kind = program[index][0]
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      canvas.width = width * ratio
      canvas.height = height * ratio
    }
    c.resetTransform()
    c.clearRect(0, 0, canvas.width, canvas.height)
    c.translate(canvas.width / 2, canvas.height / 2)
    const scale = Math.min(canvas.width, canvas.height) / 510
    c.scale(scale, scale)
    const length = kind === 'charge' ? times.charge + times.release : Math.max(950, times[kind])
    const finished = now - start >= length
    const elapsed = finished && !sequence ? (highlights[kind] ?? .32) * length : Math.max(0, now - start)
    const preview = kind === 'hover' || kind === 'stroke'
    const t = clamp(elapsed / length)
    const options: Params = { direction: kind === 'flick' ? -.37 : 0 }
    if (preview) {
      options.points = Array.from({ length: 26 }, (_, i) => {
        const x = (t - .5) * 310 + (i - 25) * 6
        return { x, y: 54 * Math.sin(x / 46) }
      })
    } else if (kind === 'selection') {
      c.fillStyle = '#fa427238'
      c.fillRect(-80, -18, 160, 36)
      options.points = [{ x: -80, y: 0 }, { x: 80, y: 0 }]
    }
    if (kind === 'charge' && elapsed > times.charge) {
      paint(c, 'release', (elapsed - times.charge) / times.release, options, elapsed / 1000)
    } else {
      const progress = kind === 'charge' ? elapsed / times.charge : preview ? t ** 6 : t
      paint(c, kind, progress, options, elapsed / 1000)
    }
    if (!finished) frame = requestAnimationFrame(render)
    else if (sequence) timer = window.setTimeout(() => play((index + 1) % program.length, true), 280)
  }

  const play = (i: number, loop = false) => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    sequence = loop
    index = i
    start = performance.now()
    const item = program[index]
    heading.textContent = item[zh ? 2 : 4]
    all.textContent = loop ? (zh ? '停止' : 'Stop') : (zh ? '连续播放' : 'Play all')
    for (const [n, el] of Array.from(nav.children).entries()) el.setAttribute('aria-pressed', String(i === n))
    if (loop) nav.children[i].scrollIntoView({ block: 'nearest' })
    frame = requestAnimationFrame(render)
  }

  program.forEach(([code, gesture, title, enGesture, enTitle], i) => {
    const button = document.createElement('button')
    button.dataset.move = code
    const small = document.createElement('small')
    small.textContent = zh ? gesture : enGesture
    button.append(small, zh ? title : enTitle)
    button.onclick = () => play(i)
    nav.append(button)
  })
  replay.onclick = () => play(index)
  all.onclick = () => {
    if (sequence) {
      sequence = false
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      all.textContent = zh ? '连续播放' : 'Play all'
    } else play(0, true)
  }
  window.addEventListener('resize', () => play(index, sequence))
  play(0)
}
