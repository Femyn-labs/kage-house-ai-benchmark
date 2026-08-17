import './style.css'
import { createExperience } from './app/experience.js'
import { mountUI } from './app/ui.js'

const viewport = document.querySelector('#viewport')
const ui = document.querySelector('#ui')

const exp = createExperience(viewport)
mountUI(ui, exp)
