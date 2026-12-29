import { loadDragon } from '../../src/themeInteraction/ten-crowns/dragon'
import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interaction } from './interaction'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'interaction' || api.layer === 'gallery') {
  loadDragon(api.media['wyrm.webp'])
  if (api.layer === 'interaction') interaction()
  else gallery()
} else atmosphere()
