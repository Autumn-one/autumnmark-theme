import { api } from './api'
import { atmosphere } from './atmosphere'
import { gallery } from './gallery'
import { interaction } from './interaction'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'interaction') interaction()
else if (api.layer === 'gallery') gallery()
else atmosphere()
