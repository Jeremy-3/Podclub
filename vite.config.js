import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const apiProxyTarget = (env.VITE_API_PROXY_TARGET || 'http://localhost:8000').trim()
  const wsProxyTarget = (env.VITE_WS_PROXY_TARGET || 'ws://localhost:8000').trim()

  return {
    server: {
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/ws': {
          target: wsProxyTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
    plugins: [react()],
  }
})
