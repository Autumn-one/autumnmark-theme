import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interact } from './interaction'

// Chromium paints an opaque canvas if the iframe and the editor use different color schemes.
document.documentElement.style.colorScheme = 'dark'

switch (api.layer) {
  case 'gallery':
    gallery()
    break
  case 'interaction':
    interact()
    break
  case 'background':
  case 'motion':
    atmosphere()
    break
}
