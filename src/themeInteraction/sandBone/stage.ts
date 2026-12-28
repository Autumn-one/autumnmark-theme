export const sandTiming = {
  circle: 2120,
  reverseCircle: 2220,
  arrival: 1510,
  departure: 1510
}

export function horizonBounds(box: DOMRect, full: boolean) {
  const left = Math.max(0, box.left)
  const bottom = Math.min(window.innerHeight, box.bottom)
  const width = Math.min(window.innerWidth, box.right) - left
  const height = bottom - Math.max(0, box.top)
  const depth = Math.min(width * 0.36, height * 0.42, 365) * (full ? 1 : 0.72)
  return new DOMRect(left, bottom - depth, width, depth)
}
