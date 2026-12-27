import type { Plugin } from './main'
import { draw, duration, type Effect } from './effects'

const spells: [Effect, string, string, string, string][] = [
  ['clockwise', '血盘封界', '顺时针画圈', 'Compass seal', 'Circle clockwise'],
  ['counterclockwise', '血魂还生', '逆时针画圈', 'Soul rebirth', 'Circle counterclockwise'],
  ['charge', '七符破禁', '长按左键再松开', 'Shatter the seal', 'Hold and release'],
  ['middle', '血晶崩裂', '中键单击', 'Crystal burst', 'Middle-click'],
  ['click', '血蝶点印', '单击', 'Butterfly imprint', 'Click'],
  ['context', '玉符结界', '右键', 'Jade ward', 'Right-click'],
  ['double', '真假血魂', '双击', 'Twin elixirs', 'Double-click'],
  ['combo', '群蝶出殿', '连续点击三次或五次', 'Butterfly swarm', 'Triple or quintuple click'],
  ['arrival', '启殿迎蝶', '进入文档', 'The gates open', 'Enter document'],
  ['departure', '合门归丹', '离开文档', 'Return to the pill', 'Leave document'],
  ['hover', '绯绡引蝶', '移动鼠标', 'Scarlet silk', 'Move pointer'],
  ['wheel', '符雨逆流', '滚动滚轮', 'Talisman rain', 'Scroll'],
  ['flick', '飞符穿云', '快速甩动鼠标', 'Flying jade', 'Flick pointer'],
  ['stroke', '朱砂符迹', '在空白处拖动', 'Cinnabar ink', 'Drag on blank space'],
  ['dwell', '蝶栖丹上', '悬停片刻', 'A resting butterfly', 'Dwell'],
  ['scene', '画中术法', '单击不同封面', 'Cover spells', 'Click a cover'],
  ['selection', '金缕封行', '选中文字', 'Gilded thread', 'Select text'],
  ['writing', '落笔生蝶', '输入文字', 'Ink wings', 'Type'],
  ['save', '玉印入册', '保存文档', 'Jade stamp', 'Save'],
  ['reward', '破茧成蝶', '完成任务或写满千字', 'Metamorphosis', 'Finish task or reach 1,000 characters']
]

export function gallery(api: Plugin) {
  const zh = api.locale.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = `
    *{box-sizing:border-box}
    dialog{width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;
      background:#160f19;color:#ffe5c4;border:1px solid #824051;border-radius:14px;
      font:14px system-ui,sans-serif;color-scheme:dark}
    dialog[open]{display:grid;grid-template-columns:clamp(188px,26%,306px) 1fr}
    aside{padding:22px 12px;overflow:auto;scrollbar-width:thin;background:#241521;scrollbar-color:#825260 transparent}
    h1,h2{font:600 24px 'Noto Serif SC','Songti SC',serif;letter-spacing:.05em;margin:0}
    h1{font-size:19px;margin:4px 8px 18px}
    button{background:none;color:inherit;padding:10px 13px;border:1px solid #80404c;border-radius:6px;cursor:pointer;font:inherit}
    aside button{border-color:transparent;text-align:left;width:100%;display:grid;gap:4px}
    button:hover{background:#64253566}
    button[aria-pressed=true]{background:#5e2034;color:#ffe1ae;border-color:#bb5c64}
    small,p{color:#d5aeb9;letter-spacing:.04em}
    main{min-width:0;min-height:0;display:grid;grid-template-rows:auto 1fr auto;text-align:center;
      background:radial-gradient(ellipse closest-side,#48152a80,transparent)}
    header{padding:32px 30px 0}p{margin:8px 0 0}
    section{position:relative;min-height:0}canvas{position:absolute;inset:0;width:100%;height:100%}
    footer{display:flex;justify-content:center;gap:12px;padding:10px 0 22px}
    @media(max-width:560px){dialog[open]{grid-template-columns:1fr;grid-template-rows:1fr 104px}
      aside{grid-row:2;display:flex;gap:4px;padding:8px}aside button{flex:none;width:auto}h1{display:none}}
  `
  document.head.append(style)
  function make<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text = '') {
    const el = document.createElement(tag)
    el.textContent = text
    parent.append(el)
    return el
  }
  const dialog = make('dialog', document.body)
  const list = make('aside', dialog)
  make('h1', list, zh ? '姚惜雪 · 术法录' : 'Yao Xixue')
  const stage = make('main', dialog)
  const header = make('header', stage)
  const title = make('h2', header)
  const caption = make('p', header)
  const viewport = make('section', stage)
  const canvas = make('canvas', viewport)
  const footer = make('footer', stage)
  const replay = make('button', footer, zh ? '重放' : 'Replay')
  const cycle = make('button', footer)
  let frame = 0
  let current = 0
  let playing = false
  const buttons = spells.map(([kind, cn, input, en, gesture], i) => {
    const button = make('button', list, zh ? cn : en)
    button.dataset.effect = kind
    make('small', button, zh ? input : gesture)
    button.onclick = () => play(i, false)
    return button
  })

  function play(index: number, all: boolean) {
    cancelAnimationFrame(frame)
    current = index
    playing = all
    cycle.textContent = playing ? (zh ? '停止' : 'Stop') : zh ? '依次播放' : 'Play all'
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    buttons[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const [kind, cn, input, en, gesture] = spells[index]
    title.textContent = zh ? cn : en
    caption.textContent = zh ? input : gesture
    const w = viewport.clientWidth
    const h = viewport.clientHeight
    const scale = Math.min(2, devicePixelRatio)
    canvas.width = w * scale
    canvas.height = h * scale
    const p = canvas.getContext('2d')
    if (!p) return
    p.scale(scale, scale)
    p.translate(w / 2, h / 2)
    const start = performance.now()
    const end = duration[kind] + (kind === 'charge' ? duration.release : 0)
    const r = Math.min(w, h) * 0.36
    const render = (now: number) => {
      const elapsed = Math.max(0, now - start)
      if (elapsed < end) {
        p.clearRect(-w / 2, -h / 2, w, h)
        if (kind === 'charge' && elapsed >= duration.charge) {
          draw(p, 'release', (elapsed - duration.charge) / duration.release, r)
        } else {
          draw(p, kind, elapsed / duration[kind], r, { slot: api.slot, power: 1 })
        }
      }
      if (elapsed >= end + 330) {
        if (playing) play((index + 1) % spells.length, true)
        else draw(p, kind, kind === 'counterclockwise' ? 0.71 : 0.56, r, { slot: api.slot })
      } else frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)
  }
  replay.onclick = () => play(current, false)
  cycle.onclick = () => {
    if (playing) {
      playing = false
      cycle.textContent = zh ? '依次播放' : 'Play all'
      cancelAnimationFrame(frame)
    } else play(0, true)
  }
  dialog.onclose = () => api.send('close')
  dialog.showModal()
  window.addEventListener('resize', () => play(current, playing))
  play(0, false)
}
