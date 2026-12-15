import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  cacheDir: process.env.TEST_PORT ? 'node_modules/.vite-' + process.env.TEST_PORT : undefined,
  // Dev only: forward /api to the Express server (src/jobs.js uses VITE_API_URL=/api).
  // Playwright runs mock its own responses and never depend on this proxy.
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
})
