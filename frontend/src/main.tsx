import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { isDevFullAccessEnabled } from './shared/devAccess'

if (isDevFullAccessEnabled()) {
  void import('./bypass')
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)