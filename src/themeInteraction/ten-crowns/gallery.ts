import type { Plugin } from './main'
import { draw, durations, type Cast, type Kind } from './effects'
import { turn } from './light'

const moves: [Kind, string, string, string, string, number?][] = [
  ['circle', '真龙盘天', '顺时针画圈', 'Coiling Dragon', 'Circle clockwise', 1],
  ['circle', '世界树开界', '逆时针画圈', 'World Tree', 'Circle counterclockwise', -1],
  ['charge', '十冠聚势', '长按左键', 'Ten Seals', 'Hold left button'],
  ['release', '龙拳破空', '蓄力后松开', 'Skybreaker', 'Release after holding'],
  ['middle', '三气化龙', '中键', 'Immortal Qi', 'Middle-click'],
  ['click', '龙拳', '左键', 'Dragon Fist', 'Click'],
  ['context', '万缕道则', '右键', 'Branch Sweep', 'Right-click'],
  ['double', '双龙交锋', '双击', 'Clashing Dragons', 'Double-click'],
  ['combo', '十冠齐鸣', '连续点击三次', 'Tenfold Thunder', 'Triple-click'],
  ['arrival', '天子临台', '进入文档', 'Ascension', 'Enter document'],
  ['departure', '万叶归种', '离开文档', 'Return to Seed', 'Leave document'],
  ['hover', '游龙逐笔', '移动鼠标', 'Dragon Trail', 'Move pointer'],
  ['flick', '银龙掠海', '快速甩动', 'Silver Rush', 'Flick'],
  ['wheel', '死亡之海', '滚动滚轮', 'Sea of Death', 'Scroll'],
  ['dwell', '道种初醒', '静置鼠标', 'Awakening', 'Dwell'],
  ['stroke', '仙气成缕', '按住拖划', 'Silk of Qi', 'Drag'],
  ['selection', '叶脉流光', '选中文字', 'Gilded Veins', 'Select text'],
  ['scene', '仙古异象', '点击封面插画', 'Arena Vision', 'Click cover art'],
  ['task', '一叶生辉', '勾选任务', 'A New Leaf', 'Check a task'],
  ['writing', '笔落生叶', '输入文字', 'Leaf at the Tip', 'Type'],
  ['save', '天子落印', '保存文档', 'Royal Seal', 'Save'],
  ['milestone', '千字成界', '每满千字', 'A Thousand Worlds', '1,000 characters'],
  ['focus', '定心龙印', '进入专注模式', 'Stillness', 'Enter focus mode']
]

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-label', zh ? '龙吟仙古特效回放' : 'Ten Crowns effects')
  dialog.innerHTML = `
    <main>
      <header><span>${zh ? '十冠王　/　龙吟仙古' : 'TEN CROWNS'}</span><h1></h1><p></p></header>
      <canvas></canvas>
      <footer><button type="button" id="replay">${zh ? '重放' : 'Replay'}</button><button type="button" id="pause"></button></footer>
      <i></i>
    </main>
    <aside><div>${zh ? '宝术图录' : 'Techniques'}<small>${moves.length}</small></div><nav></nav></aside>`
  const style = document.createElement('style')
  style.textContent = `
    *{box-sizing:border-box}
    dialog[open]{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;padding:0;margin:0;display:grid;
      grid-template-columns:minmax(0,1fr) clamp(228px,25vw,330px);background:#091521;color:#ffdfac;border:1px solid #997445;
      border-radius:12px;overflow:hidden;font:14px/1.5 "Microsoft YaHei",sans-serif}
    main{position:relative;background:linear-gradient(180deg,#040e1df2,#071120bc 53%,#091421f7),
      url("${api.media['themeCovers/art/ten-crowns-5.webp']}") 83% center/cover;isolation:isolate}
    header,footer{position:absolute;left:0;right:0;text-align:center;z-index:1}
    header{top:4%;pointer-events:none}
    header span{font:600 12px/1.5 Georgia,serif;letter-spacing:.25em}
    h1{letter-spacing:0.06em;font:600 clamp(24px,5.8vh,55px)/1.2 Georgia,"KaiTi","STKaiti","Songti SC",serif;margin:6px 0;color:#fff2d2;text-shadow:0 2px 6px #030914}
    p{margin:0;color:#acd5da;font-size:13px;letter-spacing:.1em}
    footer{bottom:4%;display:flex;justify-content:center;gap:10px}
    button{background:none;border:0;color:#dce6ec;cursor:pointer;font:inherit;text-align:left}
    button:focus-visible{outline:2px solid #87efd5;outline-offset:-3px}
    footer button{min-width:74px;padding:6px 14px;border-radius:24px;border:1px solid #c49b62a1;text-align:center;background:#071323aa}
    button:hover{background:#213648}
    canvas{position:absolute;inset:0;width:100%;height:100%}
    i{position:absolute;bottom:0;left:0;right:0;height:2px;background:#edc37e;transform-origin:left}
    aside{display:flex;flex-direction:column;background:#0b1929;border-left:1px solid #ad854755;min-height:0}
    aside div{padding:20px 16px;font:600 16px/1.4 Georgia,serif;letter-spacing:.12em}
    small{margin-left:12px;font-size:12px;color:#85d8c2}
    nav{overflow-y:auto;scrollbar-width:thin;scrollbar-color:#82694c transparent}
    nav button{display:flex;align-items:center;justify-content:space-between;width:100%;border-left:2px solid transparent;gap:8px;
      padding:13px 14px;border-top:1px solid #8298b118}
    nav span{font-size:12px;color:#94acbd}
    nav [aria-pressed=true]{border-left-color:#ffd392;background:linear-gradient(90deg,#74594466,transparent);color:#ffdf9e}
    nav [aria-pressed=true] span{color:#a8e8d3}
    @media(max-width:680px){
      dialog[open]{grid-template-columns:100%;grid-template-rows:minmax(0,1fr) 108px}
      aside div{display:none}nav{display:grid;grid-template-rows:1fr 1fr;grid-auto-flow:column}
      nav button{width:155px;display:block;padding:4px 10px}nav span{display:block}
    }
    @media(max-height:490px){header span{display:none} h1{font-size:24px}footer button{padding:2px 10px}}
  `
  document.head.append(style)
  document.body.append(dialog)
  function element<K extends keyof HTMLElementTagNameMap>(tag: K, suffix = '') {
    const node = dialog.querySelector<HTMLElementTagNameMap[K]>(tag + suffix)
    if (!node) throw new Error('Missing gallery element ' + tag + suffix)
    return node
  }
  const canvas = element('canvas')
  const brush = canvas.getContext('2d')
  if (!brush) {
    api.send('close')
    return
  }
  const ctx = brush
  const nav = element('nav')
  const title = element('h1')
  const label = element('p')
  const pause = element('button', '#pause')
  const progress = element('i')
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
  let index = 0
  let frame = 0
  let elapsed = 0
  let last = 0
  let cast: Cast

  function prepare() {
    const [kind, , , , , spin] = moves[index]
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / Math.max(1, w * h)))
    canvas.width = w * ratio
    canvas.height = h * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const r = Math.min(w * 0.31, h * 0.223)
    cast = { x: w / 2, y: h * 0.55, kind, radius: r, spin, slot: api.slot }
    if (kind === 'hover' || kind === 'stroke') {
      cast.path = Array.from({ length: 78 }, (_, i) =>
        ({ x: r * (i / 29 - 1.34), y: r * 0.35 * Math.sin(turn * i / 78) }))
    } else if (kind === 'selection') {
      cast.rows = [[-r, -21, 2 * r, 16], [-r, 5, 1.38 * r, 16]]
    }
  }
  function paint(now: number) {
    const duration = durations[cast.kind]
    if (!paused) elapsed = (elapsed + Math.min(60, now - last)) % (duration + 310)
    last = now
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    draw(ctx, cast, Math.min(elapsed, duration))
    progress.style.transform = 'scaleX(' + Math.min(1, elapsed / duration) + ')'
    if (!paused) frame = requestAnimationFrame(paint)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    pause.textContent = paused ? (zh ? '继续' : 'Resume') : (zh ? '暂停' : 'Pause')
    last = performance.now()
    paint(last)
  }
  function choose(i: number) {
    index = i
    for (const [n, button] of buttons.entries()) button.setAttribute('aria-pressed', String(i === n))
    const [kind, cn, how, en, trigger] = moves[i]
    title.textContent = zh ? cn : en
    label.textContent = zh ? how : trigger
    elapsed = paused ? durations[kind] * 0.61 : 0
    prepare()
    refresh()
  }
  const buttons = moves.map(([kind, cn, how, en, trigger], i) => {
    const button = document.createElement('button')
    button.textContent = zh ? cn : en
    button.dataset.move = kind
    const hint = document.createElement('span')
    hint.textContent = zh ? how : trigger
    button.append(hint)
    button.onclick = () => choose(i)
    nav.append(button)
    return button
  })
  pause.onclick = () => {
    paused = !paused
    refresh()
  }
  element('button', '#replay').onclick = () => {
    paused = false
    choose(index)
  }
  dialog.addEventListener('cancel', () => api.send('close'))
  dialog.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    choose((index + (event.key === 'ArrowDown' ? 1 : -1) + moves.length) % moves.length)
    buttons[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
  window.addEventListener('resize', () => {
    prepare()
    refresh()
  })
  dialog.showModal()
  choose(0)
}
