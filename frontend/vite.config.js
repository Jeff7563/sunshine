import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const envDir = path.resolve(__dirname, '..')
  const env = loadEnv(mode, envDir, '')
  const backendURL = env.VITE_BACKEND_URL || 'http://10.10.10.70:8099'
  const intraBaseURL = env.VITE_INTRA_BASE_URL || 'https://intra.ungkuiheng.com'
  const thaiIdLocalProxyURL = env.VITE_THAI_ID_LOCAL_PROXY_URL || 'http://127.0.0.1:18080'

  return {
    envDir,
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        'react': path.resolve(__dirname, './node_modules/react'),
        'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
      },
    },
    optimizeDeps: {
      exclude: ['tesseract.js']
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
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // Extract the library name to create a separate chunk for each heavy library
              return id.toString().split('node_modules/')[1].split('/')[0].toString();
            }
          }
        }
      }
    }
  }
})