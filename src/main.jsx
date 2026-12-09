import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// Apply the saved color mode before the first React render to avoid a dark flash.
try {
  const savedSettings = JSON.parse(localStorage.getItem('jobscribe-settings'))
  document.documentElement.dataset.theme = savedSettings?.theme === 'Light' ? 'light' : 'dark'
} catch {
  document.documentElement.dataset.theme = 'dark'
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
