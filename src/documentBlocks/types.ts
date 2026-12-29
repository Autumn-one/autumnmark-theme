import type { borders, tabs } from './borders'

export interface Ornament {
  ink: string
  accent: string
  paper: string
  resetFern?: boolean
  motion:
    | 'sway'
    | 'fly'
    | 'drift'
    | 'ripple'
    | 'focus'
    | 'turn'
    | 'open'
    | 'sink'
    | 'appear'
    | 'tick'
    | 'rise'
    | 'jump'
    | 'flash'
    | 'close'
    | 'cut'
    | 'charge'
    | 'bounce'
    | 'fall'
  duration: number
  rule:
    | 'ink'
    | 'crease'
    | 'dash'
    | 'twin'
    | 'wave'
    | 'ticks'
    | 'orbit'
    | 'split'
    | 'stars'
    | 'blade'
    | 'storm'
  // The two divider layers share a centred 72 × 28 viewport. Only the detail moves.
  base: string
  detail: string
  border: keyof typeof borders
  corner: string
  tab: keyof typeof tabs
  mark: string
  end: string
  seal: string
  scene: string
}

export type DocumentArt = Ornament | (Pick<Ornament, 'ink' | 'accent' | 'paper' | 'motion' | 'duration' | 'detail'> & {
  width: number
  band: string
  extra: string
})
