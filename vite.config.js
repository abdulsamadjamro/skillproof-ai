import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
  base: './',
  server: { port: 5173, strictPort: false, proxy: { "/api": { target: "http://127.0.0.1:5000", changeOrigin: true } } },
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: { main: resolve(process.cwd(), "index.html"), demo: resolve(process.cwd(), "demo.html") },
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          charts: ['recharts'],
          icons: ['lucide-react'],
        },
      },
    },
  },
})
