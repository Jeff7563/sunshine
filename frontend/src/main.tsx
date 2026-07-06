<<<<<<< HEAD
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();
=======
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
// import './bypass'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()
>>>>>>> 325268542028388a45bd161dc6366ddb606880b2

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
<<<<<<< HEAD
);
=======
)
>>>>>>> 325268542028388a45bd161dc6366ddb606880b2
