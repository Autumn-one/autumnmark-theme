import type { Plugin } from './main'
import { draw, duration, type Effect } from './effects'

const spells: [Effect, string, string, string, string, number?][] = [
  ['clockwise', '成对的破坏者', '顺时针画圈', 'Sun and Moon', 'Circle clockwise'],
  ['counterclockwise', '盗贼的极意', '逆时针画圈', 'Skill Hunter', 'Circle counterclockwise'],
  [
    'charge',
    '四约夺取',
    '长按左键，亮起四印后松开',
    'Four conditions',
    'Hold and release after four marks'
  ],
  ['click', '掌印契约', '单击', 'Palm imprint', 'Click'],
  ['context', '天使的自动笔记', '右键', 'Lovely Ghostwriter', 'Right-click'],
  ['middle', '栞之主题', '中键单击', 'Double Face', 'Middle-click'],
  ['double', '神的左手，恶魔的右手', '双击', 'Gallery Fake', 'Double-click'],
  ['combo', '复本列阵', '连续点击三次或五次', 'Replica fan', 'Triple or quintuple click'],
  ['arrival', '开卷', '进入文档', 'Open the book', 'Enter document'],
  ['departure', '封书', '离开文档', 'Close the book', 'Leave document'],
  ['hover', '念流残页', '移动鼠标', 'Nen and loose pages', 'Move pointer'],
  ['wheel', '翻阅能力', '滚动滚轮', 'Leaf through skills', 'Scroll'],
  ['flick', '本氏刀', '快速甩动鼠标', 'Ben’s knife', 'Flick pointer'],
  ['stroke', '绯色书签', '在空白处拖动', 'Crimson bookmark', 'Drag on blank space'],
  ['dwell', '零号蜘蛛', '悬停片刻', 'Spider zero', 'Dwell'],
  ['selection', '金线藏页', '选中文字', 'Gilded edge', 'Select text'],
  [
    'writing',
    '十字落笔',
    '关闭打字时暂停后输入',
    'Cross of ink',
    'Type with Pause while typing off'
  ],
  ['save', '掌印归档', '保存文档', 'Bind the volume', 'Save'],
  [
    'reward',
    '旅团集结',
    '完成任务或写满千字',
    'The Spider gathers',
    'Finish task or reach 1,000 characters'
  ],
  ['scene', '教堂启卷', '点击封面 I', 'Cathedral', 'Click cover I', 1],
  ['scene', '雨夜预言', '点击封面 II', 'Prophecy in the rain', 'Click cover II', 2],
  ['scene', '友克鑫镇魂曲', '点击封面 III', 'Yorknew Requiem', 'Click cover III', 3],
  ['scene', '书签双页', '点击封面 IV', 'Bookmarked skills', 'Click cover IV', 4],
  ['scene', '日月交叠', '点击封面 V', 'Eclipse', 'Click cover V', 5]
]

export function gallery(api: Plugin) {
  const zh = api.locale.startsWith('zh')
  const style = document.createElement('style')
  style.textContent = `
    *{box-sizing:border-box}
    dialog{width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;
      background:#12111c;color:#ffedd0;border:1px solid #68506e;border-radius:14px;
      font:14px system-ui,sans-serif;color-scheme:dark}
    dialog[open]{display:grid;grid-template-columns:clamp(188px,26%,306px) 1fr}
    aside{padding:22px 12px;overflow:auto;scrollbar-width:thin;background:#1d192a;scrollbar-color:#69567c transparent}
    h1,h2{font:600 24px 'Noto Serif SC','Songti SC',serif;letter-spacing:.05em;margin:0}
    h1{font-size:19px;margin:4px 8px 18px}
    button{background:none;color:inherit;padding:10px 13px;border:1px solid #63566f;border-radius:6px;cursor:pointer;font:inherit}
    aside button{border-color:transparent;text-align:left;width:100%;display:grid;gap:4px}
    button:hover{background:#51447066}
    button[aria-pressed=true]{background:#36304c;color:#99fceb;border-color:#75baa9}
    small,p{color:#c4bad6;letter-spacing:.04em}
    main{min-width:0;min-height:0;display:grid;grid-template-rows:auto 1fr auto;text-align:center;
      background:radial-gradient(ellipse closest-side,#43275e90,transparent)}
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
  make('h1', list, zh ? '盗贼的极意 · 念能力' : 'Skill Hunter')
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
    const [kind, cn, input, en, gesture, slot] = spells[index]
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
    const end =
      kind === 'hover' || kind === 'stroke'
        ? 1296
        : duration[kind] + (kind === 'charge' ? duration.release : 0)
    const r = Math.min(w, h) * 0.36
    const render = (now: number) => {
      const elapsed = Math.max(0, now - start)
      if (elapsed < end) {
        p.clearRect(-w / 2, -h / 2, w, h)
        if (kind === 'charge' && elapsed >= duration.charge) {
          draw(p, 'release', (elapsed - duration.charge) / duration.release, r)
        } else {
          draw(p, kind, elapsed / (kind === 'charge' ? duration.charge : end), r, { slot })
        }
      }
      if (elapsed >= end + 330) {
        if (playing) play((index + 1) % spells.length, true)
        else {
          p.clearRect(-w / 2, -h / 2, w, h)
          draw(p, kind, kind === 'charge' ? 1 : 0.37, r, { slot })
        }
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
  const selected = spells.findIndex((item) => item[5] === api.slot)
  play(api.slot && selected >= 0 ? selected : 0, false)
}
