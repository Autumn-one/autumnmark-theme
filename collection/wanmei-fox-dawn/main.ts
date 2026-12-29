import { api } from './api'
import { atmosphere } from './sky'
import { gallery } from './gallery'
import { interaction } from './pointer'

document.documentElement.style.colorScheme = 'light'
switch (api.layer) {
  case 'interaction':
    interaction()
    break
  case 'gallery':
    gallery()
    break
  default: atmosphere()
}
