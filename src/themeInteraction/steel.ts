type Pen = CanvasRenderingContext2D
type Point = readonly [number, number]

export interface BladeFinish {
  root: Point
  tip: Point
  halfWidth: number
  shadow: string
  tint: string
  light: string
  grain?: boolean
}

const ridge = new Path2D('M4 0L12 -1.25L95 0L12 .36Z')
const fuller = new Path2D('M6 0L13 -2.8L21 -.83L69 0L21 .83L13 2.8Z')
const inlay = new Path2D('M8 0L13 -1.4L18 0L13 1.4ZM23 0L27 -.57L58 0L27 .57Z')
const fibres = new Path2D('M2 -6Q16 -3 32 -5T79 -3Q45 -5 32 -4T2 -6M6 6Q9 7 18 4T32 5Q17 3 16 6T6 6M27 7Q50 4 89 3Q61 3 27 7')

// The outline stays in the weapon's coordinates. Only the reflections use a guard-to-tip axis.
export function polish(c: Pen, outline: Path2D, finish: BladeFinish) {
  const { root: [x, y], tip: [u, v], halfWidth, shadow, tint, light, grain } = finish
  const length = Math.hypot(u - x, v - y)
  if (length < .01 || halfWidth <= 0) return
  c.save()
  c.lineJoin = 'round'
  c.lineWidth = halfWidth * .34
  c.strokeStyle = shadow
  c.stroke(outline)
  c.clip(outline)
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(v - y, u - x))
  c.scale(length / 100, halfWidth / 10)
  const { a, b } = c.getTransform()
  const scale = Math.hypot(a, b)
  const face = c.createLinearGradient(0, -10, 0, 10)
  face.addColorStop(0, light)
  face.addColorStop(.15, tint)
  face.addColorStop(.46, light)
  face.addColorStop(.49, grain ? light : '#ffffff')
  face.addColorStop(.51, shadow)
  face.addColorStop(.84, tint)
  face.addColorStop(1, light)
  c.fillStyle = face
  c.fillRect(-50, -40, 200, 80)
  // A stationary light sweeps along the moving blade, including rotations of its parent formation.
  if (scale > .32) {
    const center = 50 + 27 * b / scale
    const flash = c.createLinearGradient(center - 47, -23, center + 47, 23)
    flash.addColorStop(0, shadow)
    flash.addColorStop(.29, '#10183100')
    flash.addColorStop(.44, '#ffffff24')
    flash.addColorStop(.5, light)
    flash.addColorStop(.56, '#ffffff00')
    flash.addColorStop(.73, shadow)
    flash.addColorStop(1, '#ffffff00')
    c.save()
    c.globalAlpha *= grain ? .35 : .64
    c.fillStyle = flash
    c.fillRect(-50, -40, 200, 80)
    c.restore()
    c.fillStyle = light
    c.fill(ridge)
    if (scale > .62) {
      c.fillStyle = shadow
      c.fill(fuller)
      c.fillStyle = grain ? '#ffdc9e' : light
      c.fill(grain ? fibres : inlay)
    }
  }
  c.restore()
  c.lineWidth = halfWidth * .42
  c.strokeStyle = light
  c.stroke(outline)
  c.restore()
}

export function gilt(c: Pen, x: number, y: number, u: number, v: number) {
  const metal = c.createLinearGradient(x, y, u, v)
  metal.addColorStop(0, '#66311e')
  metal.addColorStop(.18, '#da852e')
  metal.addColorStop(.32, '#ffefa2')
  metal.addColorStop(.4, '#fffde5')
  metal.addColorStop(.52, '#df9b38')
  metal.addColorStop(.63, '#91441f')
  metal.addColorStop(.86, '#ffd970')
  metal.addColorStop(1, '#854022')
  return metal
}

const braid = new Path2D('M1 -2L5 2M5 -2L9 2M9 -2L13 2M13 -2L17 2M17 -2L21 2M1 2L5 -2M5 2L9 -2M9 2L13 -2M13 2L17 -2M17 2L21 -2')

export function wrappedGrip(c: Pen, [x, y]: Point, [u, v]: Point, width: number, leather: string, cord: string) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(v - y, u - x))
  c.scale(Math.hypot(u - x, v - y) / 22, width / 5)
  c.fillStyle = leather
  c.fillRect(0, -2.5, 22, 5)
  const { a, b } = c.getTransform()
  if (Math.hypot(a, b) > .44) {
    c.strokeStyle = cord
    c.lineWidth = .68
    c.stroke(braid)
    c.fillStyle = gilt(c, 0, -2.5, 0, 2.5)
    c.fillRect(0, -2.7, 2, 5.4)
    c.fillRect(19, -2.7, 3, 5.4)
  }
  c.restore()
}
