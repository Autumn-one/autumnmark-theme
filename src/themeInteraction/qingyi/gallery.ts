import { draw, duration, type Cast, type Kind } from './draw'
import { surface, type Plugin } from './main'

const items: [Kind, string, string, string, string][] = [
  ['circle', '顺时针画圈', '青月焰', 'Clockwise', 'Azure Moon Flame'],
  ['reverseCircle', '逆时针画圈', '补天术', 'Counterclockwise', 'Mend the Sky'],
  ['middle', '中键', '识海金门', 'Middle click', 'The Golden Gate'],
  ['charge', '长按左键', '月华蓄势', 'Hold left', 'Gather Moonlight'],
  ['release', '蓄力松手', '神识成刃', 'Release', 'Spirit Blade'],
  ['click', '单击', '眉间月印', 'Click', 'Crescent Seal'],
  ['context', '右键', '天蝉衣', 'Right click', 'Cicada Mantle'],
  ['double', '双击', '元神镜像', 'Double click', 'Mirror Soul'],
  ['combo', '连击三次', '玉剑列阵', 'Triple click', 'Jade Blade Array'],
  ['arrival', '进入文档', '海上生月', 'Enter', 'Moonrise'],
  ['departure', '离开文档', '月隐花归', 'Leave', 'Returning Petals'],
  ['hover', '鼠标移动', '月华流苏', 'Move', 'Moonlit Silk'],
  ['wheel', '滚动', '笛音花雨', 'Scroll', 'Petal Rain'],
  ['dwell', '悬停', '横笛涤魂', 'Dwell', 'Jade Flute'],
  ['flick', '快速甩动', '一剑分霖', 'Flick', 'Part the Rain'],
  ['stroke', '按住拖动', '青焰留痕', 'Drag', 'Flame Trail'],
  ['selection', '选中文字', '水镜生纹', 'Select', 'Silver Ripples'],
  ['type', '输入', '月墨', 'Type', 'Moon Ink'],
  ['scene', '点按封面', '净莲初绽', 'Click cover', 'Lotus Bloom'],
  ['reward', '完成任务或保存', '仙种生辉', 'Task or save', 'Immortal Seed']
]

const css = `
  * { box-sizing:border-box }
  dialog { color:#e0f5fa;background:#0c1a2a;border:1px solid #56737d;padding:0;border-radius:16px;
    width:min(1060px,95vw);height:min(680px,92vh);font:14px "Microsoft YaHei",sans-serif;overflow:hidden }
  dialog::backdrop { background:#010916a6 }
  header,footer { display:flex;align-items:center;gap:12px;height:64px;padding:0 20px }
  header { border-bottom:1px solid #2a4153;font:22px "KaiTi",serif;letter-spacing:.06em }
  header span,footer span { margin-right:auto }
  header i { font-style:normal;color:#ffdc9c }
  button { font:inherit;cursor:pointer;color:inherit;border:0;background:transparent;border-radius:7px;padding:8px 12px }
  header button { font:24px/1 sans-serif }
  button:hover { background:#1c3446 }
  button:focus-visible { outline:1px solid #9bffef;outline-offset:-2px }
  main { display:grid;grid-template-columns:minmax(0,1fr) min(36%,282px);height:calc(100% - 64px) }
  section { display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0 }
  article { position:relative;background:radial-gradient(ellipse at 50% 46%,#183550,#091929 56%,#05101b) }
  nav { overflow:auto;padding:9px;border-left:1px solid #264357;scrollbar-width:thin;scrollbar-color:#375567 transparent }
  nav button { display:flex;align-items:center;width:100%;justify-content:space-between;text-align:left;gap:9px;min-height:45px }
  nav small { color:#adc3d5;font-size:12px;text-align:right }
  button[aria-pressed=true] { background:#183e4a;color:#9bffef;box-shadow:inset 2px 0 #83f1e6 }
  footer { border-top:1px solid #254154;gap:8px;color:#f5daa6 }
  footer button { background:#153743;color:#aaf7ef }
  @media(max-width:680px) {
    main { grid-template-columns:1fr;grid-template-rows:60% 40% }
    nav { display:grid;grid-template-columns:1fr 1fr }
    header,footer { padding:0 10px }
    footer { height:50px }
    nav button {flex-wrap:wrap}
  }`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  dialog.innerHTML = `<header><i>☾</i><span>${zh ? '清漪 · 术法图鉴' : 'Qing Yi · Techniques'}</span>
    <button aria-label="${zh ? '关闭' : 'Close'}">×</button></header>
    <main><section><article></article><footer><span></span><button>${zh ? '重播' : 'Replay'}</button><button></button></footer></section><nav></nav></main>`
  document.body.append(dialog)
  dialog.showModal()
  function element(selector: string) {
    const el = dialog.querySelector<HTMLElement>(selector)
    if (!el) throw new Error('Missing gallery element ' + selector)
    return el
  }
  const stage = element('article')
  const title = element('footer span')
  const nav = element('nav')
  const pen = surface(stage, 'preview')
  const [close, replay, all] = dialog.querySelectorAll('button')
  let current = 0
  let playing = false
  let frame = 0
  let timer = 0
  const buttons = items.map(([, gesture, name, action, label], i) => {
    const button = document.createElement('button')
    button.textContent = zh ? name : label
    const key = document.createElement('small')
    key.textContent = zh ? gesture : action
    button.append(key)
    button.onclick = () => play(i)
    nav.append(button)
    return button
  })
  const playAll = zh ? '依次播放' : 'Play all'
  function play(index: number, cycle = false) {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    current = index
    playing = cycle
    const [kind, , name, , label] = items[current]
    title.textContent = zh ? name : label
    all.textContent = playing ? (zh ? '停止' : 'Stop') : playAll
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    buttons[index].scrollIntoView({ block: 'nearest' })
    const start = performance.now()
    const ms = duration[kind]
    function render(time: number) {
      const w = stage.clientWidth
      const h = stage.clientHeight
      const cast: Cast = {
        kind, x: w / 2, y: h / 2, start,
        rows: [0, 1, 2].map(i => [w * 0.19, h / 2 - 49 + 31 * i, w * (i === 2 ? 0.38 : 0.62), 18])
      }
      pen.clearRect(0, 0, w, h)
      draw(pen, cast, time, w, h, true)
      if (time < start + ms) frame = requestAnimationFrame(render)
      else if (cycle && index === items.length - 1) {
        playing = false
        all.textContent = playAll
      } else {
        timer = window.setTimeout(() => play(cycle ? index + 1 : index, cycle), cycle ? 245 : 620)
      }
    }
    frame = requestAnimationFrame(render)
  }
  replay.onclick = () => play(current)
  all.onclick = () => play(playing ? current : 0, !playing)
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    api.send('close')
  }
  play(0)
}
