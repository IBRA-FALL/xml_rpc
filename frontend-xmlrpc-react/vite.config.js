import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Redirige /xmlrpc vers le serveur Java XML-RPC sur le port 8081
      '/xmlrpc': {
        target: 'http://127.0.0.1:8081',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/xmlrpc/, '')
      }
    }
  }
})
