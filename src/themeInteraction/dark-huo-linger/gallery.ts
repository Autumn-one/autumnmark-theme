import { draw, duration, type Cast, type Kind } from './effects'
import { feather, glow, noise } from './ornaments'
import type { Plugin } from './main'

type Entry = [Kind, string, string, string, string, number?]
const entries: Entry[] = [
  ['circle', '朱雀破夜', '顺时针画圈', 'Vermilion Bird', 'Circle clockwise', 1],
  ['circle', '锁界归墟', '逆时针画圈', 'Seal the Rift', 'Circle counterclockwise', -1],
  ['charge', '焚印', '长按左键后松开', 'Break the Seal', 'Hold and release'],
  ['middle', '千羽劫', '中键点击', 'Quill Storm', 'Middle-click'],
  ['context', '双生咒', '右键点击', 'Twin Curse', 'Right-click'],
  ['click', '火桑初燃', '左键点击', 'First Bloom', 'Click'],
  ['double', '并蒂', '双击', 'Twin Blooms', 'Double-click'],
  ['combo', '凰羽阵', '连续点击三次或五次', 'Plume Array', 'Click three or five times'],
  ['arrival', '临渊展翼', '进入文档', 'Unfurl', 'Enter the page'],
  ['departure', '余烬飘零', '离开文档', 'Ashfall', 'Leave the page'],
  ['wheel', '逆风翎', '上下滚动', 'Updraft', 'Scroll up or down'],
  ['flick', '掠火', '快速甩动鼠标', 'Searing Cut', 'Flick the mouse'],
  ['dwell', '金翎印', '停留两秒', 'Gilded Seal', 'Rest for two seconds'],
  ['scene', '玄羽', '开启专注模式', 'Obsidian Wings', 'Enter focus mode', -1],
  ['task', '幽火', '勾选任务', 'Ghost Flame', 'Check a task'],
  ['save', '留翎', '保存文档', 'Keepsake', 'Save the document']
]

const css = `
  *{box-sizing:border-box}
  dialog{padding:0;border:1px solid #b890575e;border-radius:12px;color:#ffe4b7;
    background:#0d0e14;width:100%;height:100%;max-width:none;max-height:none;
    font:14px/1.5 system-ui,'Microsoft YaHei',sans-serif}
  dialog[open]{display:grid;grid-template-columns:clamp(152px,24vw,250px) 1fr}
  nav{overflow:auto;scrollbar-width:thin;scrollbar-color:#885031 transparent;
    padding:20px 10px;background:#16141b;border-right:1px solid #ffdc8820}
  h1,h2{font-family:Georgia,'Songti SC',SimSun,serif;letter-spacing:.08em;margin:0}
  h1{font-size:clamp(17px,2.1vw,23px);margin:0 8px 18px}
  h2{font-size:clamp(22px,3vw,34px)}
  button{display:block;font:inherit;color:#cfbdad;cursor:pointer;border:1px solid transparent;
    width:100%;text-align:left;background:none;border-radius:6px;padding:9px 11px}
  button:hover{color:#fff1d9;background:#fff1d90a}
  button[aria-pressed=true]{color:#ffcc84;border-color:#e98a4545;background:linear-gradient(110deg,#a3432547,#52201713)}
  button:focus-visible{outline:2px solid #ffbc63;outline-offset:-2px}
  button small{display:block;color:#bea99e;font-size:11px;margin-top:2px}
  section{position:relative;display:grid;grid-template-rows:auto 1fr auto;min-width:0;min-height:0;
    text-align:center;background:radial-gradient(ellipse at 44% 44%,#29181c 0%,transparent 62%),
    radial-gradient(ellipse at top right,#0e282f,transparent 56%)}
  header{padding:22px 20px 0}
  p{margin:6px 0 0;font-size:13px;color:#cdb8a8}
  canvas{display:block;min-width:0;min-height:0;width:100%;height:100%;position:absolute;inset:0}
  main{position:relative;min-height:0}
  footer{display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 0 20px}
  footer button{max-width:120px;width:auto;border-color:#dfa66666;color:#ffe2b4;text-align:center;padding:6px 18px}
  @media(max-width:540px){
    dialog[open]{grid-template-columns:1fr;grid-template-rows:1fr auto}
    section{grid-row:1} nav{display:flex;padding:6px;overflow-x:auto}
    nav button{width:auto;white-space:nowrap} h1{display:none}
  }
`

export function gallery(api: Plugin) {
  const zh = api.locale?.startsWith('zh')
  const sheet = document.createElement('style')
  sheet.textContent = css
  document.head.append(sheet)
  const dialog = document.createElement('dialog')
  const nav = document.createElement('nav')
  const title = document.createElement('h1')
  title.textContent = zh ? '双生劫' : 'Twin Embers'
  nav.append(title)
  const section = document.createElement('section')
  const header = document.createElement('header')
  const name = document.createElement('h2')
  const trigger = document.createElement('p')
  header.append(name, trigger)
  const area = document.createElement('main')
  const canvas = document.createElement('canvas')
  area.append(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const footer = document.createElement('footer')
  const pause = document.createElement('button')
  const replay = document.createElement('button')
  replay.textContent = zh ? '重播' : 'Replay'
  footer.append(pause, replay)
  section.append(header, area, footer)
  dialog.append(nav, section)
  document.body.append(dialog)
  let current: Cast = { kind: 'circle' }
  let start = 0
  let paused = 0
  let frame = 0
  const buttons = entries.map(([kind, cn, action, en, gesture, spin], index) => {
    const button = document.createElement('button')
    const hint = document.createElement('small')
    button.textContent = zh ? cn : en
    hint.textContent = zh ? action : gesture
    button.append(hint)
    button.addEventListener('click', () => {
      current = { kind, spin }
      name.textContent = zh ? cn : en
      trigger.textContent = hint.textContent
      buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(index === i)))
      restart()
    })
    nav.append(button)
    return button
  })

  function paint(now: number) {
    if (!ctx) return
    const w = area.clientWidth
    const h = area.clientHeight
    if (!w || !h) return
    const ratio = Math.min(1.6, devicePixelRatio)
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    const charge = current.kind === 'charge'
    const length = charge ? 1460 + duration.release : duration[current.kind]
    const age = Math.max(0, now - start) % (length + 460)
    const small = ['click', 'task', 'double', 'context', 'save', 'dwell'].includes(current.kind)
    const scale = Math.min(w / 602, h / 490) * (small ? 1.88 : 1)
    for (let i = 0; i < 48; i++) {
      const x = (noise(i) - 0.5) * w
      const y = h * (0.5 - ((noise(201 + i) + now / 21000) % 1))
      glow(ctx, x, y, 3, '#ff9f40', 0.63)
    }
    ctx.scale(scale, scale)
    if (age <= length) {
      if (charge && age > 1460) draw(ctx, { kind: 'release' }, age - 1460)
      else draw(ctx, current, age)
    } else {
      ctx.globalAlpha = 0.35
      feather(ctx, -24, 15, -0.4, 55)
    }
    ctx.restore()
    if (!paused) frame = requestAnimationFrame(paint)
  }

  function restart() {
    cancelAnimationFrame(frame)
    paused = 0
    start = performance.now()
    pause.textContent = zh ? '暂停' : 'Pause'
    frame = requestAnimationFrame(paint)
  }
  pause.onclick = () => {
    if (paused) {
      start += performance.now() - paused
      paused = 0
      frame = requestAnimationFrame(paint)
    } else {
      paused = performance.now()
      cancelAnimationFrame(frame)
    }
    pause.textContent = paused ? (zh ? '继续' : 'Resume') : zh ? '暂停' : 'Pause'
  }
  replay.onclick = restart
  dialog.onclose = () => {
    cancelAnimationFrame(frame)
    api.send('close')
  }
  dialog.showModal()
  buttons[api.slot === 3 ? 1 : 0].click()
}
