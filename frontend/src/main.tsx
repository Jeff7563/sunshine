import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
<<<<<<< HEAD
=======
// import './bypass'
>>>>>>> 9ee1c3c69cbfc950b7f5b2567df2d2d9ad16f18b

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
)