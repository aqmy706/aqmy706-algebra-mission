import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Tentukan halaman daripada laluan URL (multi-page build).
const path = window.location.pathname.replace(/\/+$/, '')
let page = 'algebra'
if (path.endsWith('/izzan-math')) page = 'izzan'
else if (path.endsWith('/leaderboard')) page = 'leaderboard'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App page={page} />
  </React.StrictMode>,
)
