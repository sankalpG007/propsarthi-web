import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/PropSarthiProject': {
        target: 'https://api.propsarthi.in',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
