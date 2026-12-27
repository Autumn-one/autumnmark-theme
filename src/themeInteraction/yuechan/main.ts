import { interaction, type Plugin } from './input'
import { gallery } from './gallery'
import { sky } from './sky'
import { prepareLight } from './light'

export function mount(api: Plugin) {
  // Chromium paints an opaque canvas when a sandboxed frame uses a different color scheme from its host.
  document.documentElement.style.colorScheme = 'dark'
  const pane = document.createElement('div')
  pane.id = 'pane'
  document.body.append(pane)
  if (api.layer === 'interaction' || api.layer === 'gallery') {
    const light = prepareLight(api.media['themeInteraction/yuechan/light.webp'])
    if (api.layer === 'gallery') void light.then(() => gallery(api))
    else interaction(api, pane)
  } else sky(api, pane)
}
