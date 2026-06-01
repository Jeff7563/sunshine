import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(process.cwd(), '..'), '')
  const backendURL = env.VITE_BACKEND_URL || 'http://10.10.10.70:8099'
  const intraBaseURL = env.VITE_INTRA_BASE_URL || 'https://intra.ungkuiheng.com'

  return {
    plugins: [react()],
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
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/intra-api': {
          target: intraBaseURL,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/intra-api/, '')
        }
      }
    },
    css: {
      postcss: './postcss.config.js',
    }
  }
})