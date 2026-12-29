import { api } from './api'
import { gallery } from './gallery'
import { gestures } from './gestures'
import { weather } from './weather'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'interaction') gestures()
else if (api.layer === 'gallery') gallery()
else weather()
