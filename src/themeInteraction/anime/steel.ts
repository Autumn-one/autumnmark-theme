export function reflectSteel(ctx: CanvasRenderingContext2D, progress: number) {
  const steel = ctx.createLinearGradient(-190, 0, 218, 5)
  steel.addColorStop(0, '#213643')
  steel.addColorStop(.31, '#749fa3')
  steel.addColorStop(.39 + .41 * progress, '#f2ffff')
  steel.addColorStop(.49 + .41 * progress, '#315365')
  steel.addColorStop(1, '#bdeeff')
  ctx.fillStyle = steel
  ctx.fill(new Path2D('M-191 4L193 -8 217 0L128 3Z'))
  ctx.fillStyle = '#1b4657'
  ctx.fill(new Path2D('M-190 4L209 0L126 5Z'))
}
