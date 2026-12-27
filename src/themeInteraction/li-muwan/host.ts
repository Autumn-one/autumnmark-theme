import type { Point } from '../canvas'

export type Box = [number, number, number, number]
export interface Heading {
  box: Box
  slot: number
}

export function activeSlot(headings: Heading[]) {
  return headings.findLast((h) => h.box[1] <= 48)?.slot ?? headings[0]?.slot ?? 1
}

export interface Input extends Point {
  name: string
  active: boolean
  modified: boolean
  shift: boolean
  button: number
  buttons: number
  device: string
  detail: number
  dx: number
  dy: number
  kind?: string
  checked?: boolean
  box?: Box
}

type Notice =
  | { type: 'layout'; value: { headings: Heading[]; editorWidth: string } }
  | { type: 'selection'; value: { rows: Box[]; collapsed: boolean } }
  | { type: 'event'; value: Input }
  | { type: 'active'; value: boolean | 'hidden' }
  | { type: 'document'; value: { previous: boolean; slot: number } }
  | { type: 'celebrate'; value: 'save' | 'milestone' }
  | { type: 'focus' | 'scroll' | 'blur'; value?: undefined }

export interface Plugin {
  layer: 'motion' | 'background' | 'gallery' | 'interaction'
  locale: string
  slot?: number
  media: Record<string, string>
  settings: Record<string, boolean | string>
  listen: (handle: (message: Notice) => void) => void
  send: (type: 'cue' | 'close', value?: string) => void
}
