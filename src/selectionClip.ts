type Rect = [number, number, number, number]
type Message = { type: string, value?: unknown }
type Listener = (message: Message) => void

// The interaction iframe sits above the editor. Cut the text out of its final
// composite so glows and multiple overlapping canvases cannot obscure the ink.
function selectionClip(rows: Rect[]) {
  const bands: { left: number, right: number, top: number, bottom: number }[] = []
  for (const [x, y, w, h] of [...rows].sort((a, b) => a[1] - b[1])) {
    if (w <= 0 || h <= 0) continue
    const top = Math.floor(y)
    const bottom = Math.ceil(y + h)
    const left = Math.floor(x)
    const right = Math.ceil(x + w)
    const last = bands.at(-1)
    // Nested formatting can report the same line several times. Overlapping
    // holes would cancel each other under the even-odd fill rule.
    if (last && top < last.bottom) {
      last.left = Math.min(last.left, left)
      last.right = Math.max(last.right, right)
      last.bottom = Math.max(last.bottom, bottom)
    } else bands.push({ left, right, top, bottom })
  }
  if (!bands.length) return ''
  let path = `M0 0H${innerWidth}V${innerHeight}H0Z`
  for (const { left, top, right, bottom } of bands) {
    path += `M${left} ${top}H${right}V${bottom}H${left}Z`
  }
  return `path(evenodd, "${path}")`
}

const api = (window as Window & typeof globalThis & {
  themePlugin: { layer: string, settings: { selection: boolean }, listen: (fn: Listener) => void }
}).themePlugin

if (api.layer === 'interaction' && api.settings.selection) {
  const { listen } = api
  const style = document.documentElement.style
  api.listen = receive => {
    // API 1 reports viewport changes without replacement text rectangles.
    // Retire the old drawing as well as its clip until the next selection update.
    function invalidate() {
      if (!style.clipPath) return
      style.clipPath = ''
      receive({ type: 'selection', value: { collapsed: true, rows: [] } })
    }
    window.addEventListener('resize', invalidate)
    listen(message => {
      if (message.type === 'selection') {
        const { collapsed, rows } = message.value as { collapsed: boolean, rows: Rect[] }
        style.clipPath = collapsed ? '' : selectionClip(rows)
      } else if (message.type === 'document' || message.type === 'scroll') {
        invalidate()
      }
      receive(message)
    })
  }
}
