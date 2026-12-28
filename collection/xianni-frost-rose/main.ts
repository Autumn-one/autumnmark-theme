import { api } from './api'
import { atmosphere } from './atmosphere'
import { interaction } from './interaction'
import { gallery } from './gallery'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'gallery') gallery()
else if (api.layer === 'interaction') interaction()
else atmosphere(api.layer)
