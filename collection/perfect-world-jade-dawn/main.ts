import { api } from './api'
import { gallery } from './gallery'
import { interaction } from './interaction'
import { motion } from './motion'

document.documentElement.style.colorScheme = 'light'
if (api.layer === 'gallery') gallery()
else if (api.layer === 'interaction') interaction()
else motion()
