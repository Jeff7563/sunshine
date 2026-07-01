import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
<<<<<<<<< Temporary merge branch 1
// import './bypass'
=========
>>>>>>>>> Temporary merge branch 2

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
)