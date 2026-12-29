import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interaction } from './interaction'

document.documentElement.style.colorScheme = 'light'
switch (api.layer) {
  case 'interaction':
    interaction()
    break
  case 'gallery':
    gallery()
    break
  default:
    atmosphere()
}
