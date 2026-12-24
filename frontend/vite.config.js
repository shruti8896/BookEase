import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, "/api" requests are forwarded to the Express backend.
    // (The backend is built in a later phase.)
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
