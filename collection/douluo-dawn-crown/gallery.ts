import { api, reduced, resize, surface } from './api'
import { chapters, duration, paint, type Art } from './arts'
import { clamp, tau } from './jewels'
import { selection, silk } from './threads'

type Demo = Art | 'silk' | 'stroke' | 'selection'
const entries: [string, Demo, string, string, string, string][] = [
  ['clockwise', 'domain', '死亡领域', '顺时针画圈', 'Death Domain', 'Circle clockwise'],
  [
    'counterclockwise',
    'abyss',
    '空间撕裂之深渊斩',
    '逆时针画圈',
    'Abyssal Rift',
    'Circle counterclockwise'
  ],
  ['click', 'moon', '半月', '单击左键', 'Crescent Moon', 'Left click'],
  ['context', 'bind', '死亡蛛网束缚', '单击右键', 'Death Web', 'Right click'],
  ['middle', 'wings', '六翅紫光翼', '单击中键', 'Six Violet Wings', 'Middle click'],
  ['charge', 'gather', '双螯聚势', '按住左键', 'Jade Pincers', 'Hold the left button'],
  ['release', 'wound', '永恒之创', '蓄力后松开', 'Eternal Wound', 'Release after charging'],
  ['hover', 'silk', '金露牵丝', '移动鼠标', 'Dew on Silk', 'Move the pointer'],
  ['stroke', 'stroke', '双生丝路', '在空白处拖动', 'Twin Threads', 'Drag across empty space'],
  ['arrival', 'reign', '九曲紫金冠', '进入文档', 'Coronation', 'Enter a document'],
  ['departure', 'dissolve', '八镰归寂', '离开文档', 'Scythes Recalled', 'Leave a document'],
  ['double', 'twins', '蛛皇分身', '双击左键', 'Imperial Double', 'Double click'],
  ['combo', 'spears', '八矛齐扬', '连续点击三次', 'Eight Lances', 'Triple click'],
  ['wheel', 'spiral', '魂环升降', '滚动滚轮', 'Rising Rings', 'Scroll'],
  ['flick', 'dart', '飞掠蛛刺', '快速甩动鼠标', 'Spider Dart', 'Flick the pointer'],
  ['dwell', 'sight', '真实世界', '停留片刻', 'True Sight', 'Rest the pointer'],
  ['selection', 'selection', '蛛丝缀玉', '选择文字', 'Jeweled Silk', 'Select text'],
  ['all', 'oath', '双生武魂', '全选文档', 'Twin Martial Souls', 'Select all'],
  ['writing', 'fleck', '晶砂落笔', '关闭输入暂停后书写', 'Crystal Ink', 'Type with pause disabled'],
  ['save', 'seal', '教皇御印', '保存文档或完成任务', 'Imperial Seal', 'Save or complete a task'],
  ['scene', chapters[0], '教皇权杖', '点击第一幅题图', 'Pontiff’s Scepter', 'Click cover 1'],
  ['scene', chapters[1], '吸血蛛刺', '点击第二幅题图', 'Blood Spikes', 'Click cover 2'],
  ['scene', chapters[2], '魔蛛召唤', '点击第三幅题图', 'Venomous Brood', 'Click cover 3'],
  ['scene', chapters[3], '九环同辉', '点击第四幅题图', 'Nine Soul Rings', 'Click cover 4'],
  [
    'scene',
    chapters[4],
    '罗刹魔镰',
    '点击第五幅题图或连点五次',
    'Rakshasa Scythe',
    'Click cover 5 or click five times'
  ]
]

const css = `
  * { box-sizing:border-box }
  dialog { inset:0; margin:0; padding:0; border:0; width:100%; height:100%; max-width:none; max-height:none;
    border-radius:12px; color:#492558; background:#fffcff; font:14px/1.55 system-ui,sans-serif;
    display:grid; grid-template-columns:clamp(204px,25vw,298px) 1fr; grid-template-rows:auto 1fr auto; overflow:hidden }
  header { grid-column:1/-1; display:flex; align-items:center; gap:12px; padding:12px 46px 12px 20px;
    background:linear-gradient(113deg,#eedff6,#fff7ea); border-bottom:1px solid #d9b580 }
  header img { width:50px }
  header, h1, nav b { font-family:STKaiti,KaiTi,'Songti SC',serif; font-weight:600; letter-spacing:.04em }
  header { font-size:21px }
  button { background:transparent; font:inherit; color:inherit; cursor:pointer; border:1px solid transparent; padding:7px 12px }
  button:hover { background:#f5ebff }
  button:focus-visible { outline:2px solid #673592; outline-offset:-2px }
  nav { grid-row:2/4; overflow:auto; min-height:0; scrollbar-width:thin; scrollbar-color:#cbb0db transparent; border-right:1px solid #e9d9f3 }
  nav button { display:grid; grid-template-columns:2.3em 1fr; width:100%; text-align:left; padding:10px 14px }
  nav span { align-self:center; grid-row:1/3; font:15px Georgia,serif; color:#8b5821 }
  nav b { font-size:17px }
  nav small { color:#765a81; font-size:12px }
  nav button[aria-pressed=true] { color:#602175; background:linear-gradient(100deg,#ecdcfb,#fff9ed); box-shadow:inset 3px 0 #70329a }
  section { position:relative; min-height:0; min-width:0; text-align:center; background:radial-gradient(ellipse at 50% 57%,#fffdff,#f3eaff 78%,#fff5df) }
  section::before { content:''; position:absolute; inset:0; background:var(--web) right top / 48% auto no-repeat; opacity:.54 }
  h1 { font-size:clamp(22px,3.6vw,44px); margin:3.4vh 0 .1em; line-height:1.18 }
  p { margin:7px 0; color:#6b4b73 }
  footer { border-top:1px solid #e2ccf1; display:flex; gap:8px; flex-wrap:wrap; align-items:center; padding:13px 16px }
  footer button { border-color:#d2bce1; border-radius:6px }
  footer button:first-child { background:#643082; color:#fff; min-width:68px }
  input { accent-color:#733a9f; min-width:55px; flex:1 }
  output { font:13px ui-monospace,monospace; min-width:4em }
  @media (max-width:700px) {
    dialog { grid-template-columns:minmax(0,1fr); grid-template-rows:auto auto 1fr auto }
    header { padding:6px 44px 6px 12px; font-size:18px }
    nav { grid-row:2; display:flex; border-bottom:1px solid #dfcdec }
    nav button { padding:7px; min-width:175px }
    h1 { margin-top:12px }
    footer { padding:7px; gap:4px }
    input { order:-1; flex:auto; width:100% }
  }
`

export function gallery() {
  const zh = api.locale?.startsWith('zh')
  const text = (cn: string, en: string) => (zh ? cn : en)
  const dialog = document.createElement('dialog')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  dialog.setAttribute('aria-label', text('魂技图鉴', 'Spirit Arts'))
  dialog.style.setProperty('--web', 'url("' + api.media['tracery.svg'] + '")')
  dialog.innerHTML = `
    <header><img alt="">${text('紫金晨冕 · 魂技图鉴', 'Crown at Dawn · Spirit Arts')}</header>
    <nav></nav>
    <section><h1></h1><p></p></section>
    <footer>
      <button></button><button>${text('重播', 'Replay')}</button>
      <input type="range" min="0" max="1000" value="0" aria-label="${text('播放进度', 'Progress')}">
      <output></output><button>1×</button><button>${text('关闭', 'Close')}</button>
    </footer>`
  document.body.append(dialog)
  function element<K extends keyof HTMLElementTagNameMap>(tag: K) {
    const el = dialog.querySelector(tag)
    if (!el) throw new Error('Missing gallery control ' + tag)
    return el
  }
  element('img').src = api.media['diadem.svg']
  const nav = element('nav')
  const panel = element('section')
  const c = surface(panel, 'preview')
  const [play, replay, speed, close] = dialog.querySelectorAll<HTMLButtonElement>('footer button')
  const slider = element('input')
  const clock = element('output')
  let art: Demo = 'domain'
  let length = duration.domain
  let elapsed = 0,
    previous = 0,
    rate = 1,
    frame = 0

  function draw() {
    const w = panel.clientWidth,
      h = panel.clientHeight
    const size = Math.min(w * 0.89, h * 0.76)
    const t = clamp(elapsed / length)
    c.clearRect(0, 0, w, h)
    c.save()
    c.translate(w * 0.5, h * 0.59)
    if (art === 'selection') {
      c.fillStyle = '#5b2376'
      c.font = '21px KaiTi,serif'
      const line = text('晨光落在紫金冠上。', 'Dawn on the crown.')
      const width = c.measureText(line).width
      c.fillText(line, -width * 0.5, 0)
      selection(c, [[-width / 2, -19, width, 27]], clamp(t * 1.5))
    } else if (art === 'silk' || art === 'stroke') {
      const points = Array.from({ length: 61 }, (_, i) => {
        const u = t - (60 - i) * 0.004
        return { x: (u - 0.44) * size, y: Math.sin(u * tau) * size * 0.24, time: u * length }
      })
      silk(c, points, elapsed, art === 'stroke')
    } else paint(c, art, elapsed, size * 0.411)
    c.restore()
    slider.value = String(Math.round(t * 1000))
    clock.textContent = (elapsed / 1000).toFixed(2) + ' s'
  }
  function tick(now: number) {
    elapsed = (elapsed + Math.max(0, now - previous) * rate) % length
    previous = now
    draw()
    frame = requestAnimationFrame(tick)
  }
  function run(on: boolean) {
    cancelAnimationFrame(frame)
    frame = 0
    play.textContent = on ? text('暂停', 'Pause') : text('播放', 'Play')
    if (on) {
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
    draw()
  }
  function choose(index: number) {
    const [key, design, cn, trigger, en, gesture] = entries[index]
    art = design
    c.canvas.dataset.response = key
    c.canvas.dataset.technique = design
    length =
      design === 'silk' || design === 'stroke' || design === 'selection' ? 1780 : duration[design]
    elapsed = reduced.matches ? length * 0.45 : 0
    element('h1').textContent = text(cn, en)
    element('p').textContent = text(trigger, gesture)
    for (const [i, b] of Array.from(nav.children).entries())
      b.setAttribute('aria-pressed', String(i === index))
    nav.children[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    run(!reduced.matches)
  }
  entries.forEach(([key, , cn, trigger, en, gesture], index) => {
    const btn = document.createElement('button')
    btn.dataset.effect = key
    btn.innerHTML =
      '<span>' +
      String(index + 1).padStart(2, '0') +
      '</span><b>' +
      text(cn, en) +
      '</b><small>' +
      text(trigger, gesture) +
      '</small>'
    btn.onclick = () => choose(index)
    nav.append(btn)
  })
  slider.oninput = () => {
    elapsed = (Number(slider.value) / 1000) * length
    run(false)
  }
  play.onclick = () => run(!frame)
  replay.onclick = () => {
    elapsed = 0
    run(true)
  }
  speed.onclick = () => {
    rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1
    speed.textContent = rate + '×'
  }
  close.onclick = () => dialog.close()
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  dialog.showModal()
  new ResizeObserver(() => {
    resize(c, panel.clientWidth, panel.clientHeight)
    draw()
  }).observe(panel)
  const slot = api.slot ?? 1
  choose(slot > 1 && slot <= chapters.length ? entries.length - chapters.length + slot - 1 : 0)
}
