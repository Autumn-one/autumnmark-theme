import { reflection } from '../reflection'
import { featuredPack } from '../../util/featuredPacks'
import type { Pen } from '../arcs/ink'
import { prepareSprite } from '../sprite'

const goldEdge = new Path2D('M376 141L742 143L805 154L735 149L386 151ZM375 166L745 164L805 154L739 159L384 157Z')

const sheets = ['power', 'blade', 'relic'] as const
const artCuts = {
  hand: [0, 1, 0, 756, 509],
  kun: [0, 775, 0, 761, 506],
  cycle: [0, 8, 512, 740, 506],
  bolt: [0, 771, 514, 765, 510],
  grass: [1, 12, 0, 731, 501],
  dragon: [1, 775, 0, 759, 502],
  slash: [1, 0, 515, 768, 507],
  quill: [1, 778, 516, 751, 504],
  bone: [2, 31, 0, 649, 455],
  sword: [2, 688, 70, 844, 314],
  tail: [2, 0, 461, 756, 558],
  pagoda: [2, 812, 434, 708, 580]
} as const

type Sprite = keyof typeof artCuts
type Sprites = Partial<Record<Sprite, HTMLCanvasElement>>
let plates: Sprites = {}
let revision: number | undefined
let loading: Promise<void> | undefined

async function decode() {
  const pack = await featuredPack()
  if (revision === pack.revision) return
  const images = await Promise.all(
    sheets.map(async(sheet) => {
      const image = new Image()
      image.src = pack.media['themeInteraction/huang/' + sheet + '.webp']
      await image.decode()
      return image
    })
  )
  const next: Sprites = {}
  for (const name of Object.keys(artCuts) as Sprite[]) {
    const [index, x, y, width, height] = artCuts[name]
    next[name] = prepareSprite(images[index], {
      crop: [x, y, width, height],
      feather: name === 'kun' || name === 'bolt' ? 0.09 : 0.042
    })
  }
  plates = next
  revision = pack.revision
}

export function prepareHuang() {
  loading ??= decode()
    .catch((error) => {
      console.warn('Unable to load Huang Tiandi artwork', error)
    })
    .finally(() => {
      loading = undefined
    })
  return loading
}

export function sprite(
  c: Pen,
  name: Sprite,
  x: number,
  y: number,
  width: number,
  opacity = 1,
  angle = 0,
  clip?: [number, number, number, number]
) {
  const image = plates[name]
  if (!image || opacity <= 0) return
  const h = (width * image.height) / image.width
  c.save()
  c.globalCompositeOperation = 'screen'
  c.globalAlpha *= Math.min(1, opacity)
  c.translate(x, y)
  c.rotate(angle)
  if (clip) {
    c.beginPath()
    c.rect((clip[0] - 0.5) * width, (clip[1] - 0.5) * h, clip[2] * width, clip[3] * h)
    c.clip()
  }
  c.drawImage(image, -width / 2, -h / 2, width, h)
  if (name === 'sword') {
    c.translate(-width / 2, -h / 2)
    c.scale(width / 844, h / 314)
    reflection(c, goldEdge, [375, 154], [805, 154], .5 + .26 * Math.sin(x / 170), '#64330aa8', '#ffdc91dc')
  }
  c.restore()
}
