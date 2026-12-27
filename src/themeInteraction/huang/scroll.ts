import type { Point } from '../canvas'

export function watchHuangScroll(host: HTMLElement, signal: AbortSignal, onTravel: (blade: Point, delta: number) => void) {
  // The sandbox has no editor scrollbar. The first progress reading locates the blade without casting a wave.
  let previous: number | undefined
  return (ratio: number) => {
    const prior = previous
    previous = ratio
    if (signal.aborted || prior === undefined || ratio === prior) return
    const { right, top, height } = host.getBoundingClientRect()
    const blade = { x: right - 6, y: top + 17 + ratio * (height - 58) }
    onTravel(blade, (ratio - prior) * height)
  }
}
