import { defineConfig } from '@playwright/test'

const server = (port, api) => ({
  command: 'npm run dev -- --host 127.0.0.1 --strictPort --port ' + port,
  url: 'http://127.0.0.1:' + port,
  env: { VITE_API_URL: api, TEST_PORT: String(port) }
})

export default defineConfig({
  testDir: './tests',
  timeout: 90000,
  use: {
    baseURL: 'http://127.0.0.1:5178',
    channel: process.platform === 'win32' ? 'msedge' : 'chromium'
  },
  webServer: [server(5178, ''), server(5179, '/api')]
})
