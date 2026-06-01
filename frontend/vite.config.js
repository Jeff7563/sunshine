import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, '..'), '')
  const backendURL = env.VITE_BACKEND_URL || 'http://localhost:3008'
  const intraBaseURL = env.VITE_INTRA_BASE_URL || 'https://intra.ungkuiheng.com'
  const thaiIdLocalProxyURL = env.VITE_THAI_ID_LOCAL_PROXY_URL || 'http://127.0.0.1:18080'

  return {
    plugins: [react()],
    envDir: path.resolve(__dirname, '..'),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        'react': path.resolve(__dirname, './node_modules/react'),
        'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
      },
    },
    server: {
      port: 3009,
      host: true,
      proxy: {
        '/api/report': {
          target: backendURL,
          changeOrigin: true,
        },
        '/api/report-builder': {
          target: backendURL,
          changeOrigin: true,
        },
        '/api': {
          target: backendURL,
          changeOrigin: true
        },
        '/intra-api': {
          target: intraBaseURL,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/intra-api/, '')
        },
        '/thai-id-local': {
          target: thaiIdLocalProxyURL,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/thai-id-local/, '')
        }
      }
    },
    css: {
      postcss: './postcss.config.js',
    }
  }
})