import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/onest'
import '@fontsource-variable/golos-text'
import App from './App.jsx'
import './style.css'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
