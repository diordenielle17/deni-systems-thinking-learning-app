import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { Rescue } from './app/Rescue'
import { install } from './app/update'
import './app/style.css'
createRoot(document.getElementById('root')!).render(<Rescue><App /></Rescue>)
install()
