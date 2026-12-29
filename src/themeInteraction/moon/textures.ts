import { reflection } from '../reflection'
import type { Pen } from '../arcs/ink'
import { prepareSprite } from '../sprite'
import { featuredPack } from '../../util/featuredPacks'

const rainBlade = new Path2D('M416 193L332 286L74 557L41 594L89 553L363 287L441 201L422 219Z')

const frames = {
  sword: [0, 8, 6, 624, 620],
  fist: [0, 641, 0, 616, 612],
  cycle: [0, 7, 638, 610, 600],
  pearl: [0, 658, 642, 560, 541],
  eye: [1, 0, 0, 625, 587],
  impact: [1, 632, 0, 635, 595],
  water: [1, 0, 641, 620, 600],
  silk: [1, 628, 644, 643, 595]
} as const

type Sprite = keyof typeof frames
let sprites: Partial<Record<Sprite, HTMLCanvasElement>> = {}
let landscape: HTMLImageElement | undefined
let revision = 0
let pending: Promise<void> | undefined

async function decode(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function unpack() {
  const pack = await featuredPack()
  if (revision === pack.revision) return
  const sheets = await Promise.all(
    ['relics', 'energy'].map((name) =>
      decode(pack.media['themeInteraction/moon/' + name + '.webp'])
    )
  )
  const next: typeof sprites = {}
  for (const key of Object.keys(frames) as Sprite[]) {
    const [index, x, y, w, h] = frames[key]
    const source = sheets[index]
    // Both atlases use a 1280-unit square grid.
    const scale = source.naturalWidth / 1280
    const sprite = prepareSprite(source, {
      crop: [x * scale, y * scale, w * scale, h * scale],
      blackMatte: true,
      feather: index ? 0.065 : 0.022
    })
    if (!sprite) return
    next[key] = sprite
  }
  sprites = next
  landscape = undefined
  revision = pack.revision
}

export function prepareMoon() {
  pending ??= unpack()
    .catch((error) => {
      console.warn('Unable to prepare the Moon Star effects', error)
    })
    .finally(() => {
      pending = undefined
    })
  return pending
}

export async function prepareMoonGallery() {
  await prepareMoon()
  if (landscape) return
  try {
    const pack = await featuredPack()
    const image = await decode(pack.media['themeInteraction/moon/landscape.webp'])
    if (revision === pack.revision) landscape = image
  } catch (error) {
    console.warn('Unable to prepare the Moon Star landscape', error)
  }
}

export function backdrop(c: Pen) {
  if (landscape) c.drawImage(landscape, 0, 0, 1440, 600)
}

export function place(
  c: Pen,
  id: Sprite,
  x: number,
  y: number,
  w: number,
  h: number,
  opacity = 1,
  angle = 0,
  ax = 0.5,
  ay = 0.5
) {
  const sprite = sprites[id]
  if (!sprite || opacity < 0.003 || w < 0.01 || h < 0.01) return
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.globalAlpha = Math.min(1, opacity)
  c.drawImage(sprite, -ax * w, -ay * h, w, h)
  if (id === 'sword') {
    c.translate(-ax * w, -ay * h)
    c.scale(w / 624, h / 620)
    reflection(c, rainBlade, [435, 191], [41, 594], .47 + .31 * Math.sin(8 * angle), '#052e6f99', '#9ffbffb0')
  }
  c.restore()
}
