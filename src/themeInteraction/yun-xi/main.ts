import { prepareLayer, type Plugin } from './api'
import { gallery } from './gallery'
import { interact } from './interaction'
import { motion } from './motion'

export function mount(api: Plugin) {
  prepareLayer(api.layer)
  if (api.layer === 'gallery') gallery(api)
  else if (api.layer === 'interaction') {
    if (api.settings.level !== 'off') interact(api)
  } else motion(api)
}
