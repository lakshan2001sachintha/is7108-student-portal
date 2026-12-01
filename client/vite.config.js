import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Forward REST API calls to the Express server (avoids CORS in development)
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
