import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// Multi-page build: setiap laluan ada index.html sendiri supaya
// /izzan-math/ dan /leaderboard/ boleh dibuka terus (tanpa SPA fallback nginx).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        izzan: resolve(__dirname, 'izzan-math/index.html'),
        leaderboard: resolve(__dirname, 'leaderboard/index.html'),
      },
    },
  },
})
