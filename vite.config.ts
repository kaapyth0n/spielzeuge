import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  // Absolute site root: multi-page toys share /sounds and /visitors.
  base: '/',
  build: {
    rollupOptions: {
      input: {
        domik: resolve(__dirname, 'domik/index.html'),
        kvisti: resolve(__dirname, 'kvisti/index.html'),
        onAir: resolve(__dirname, 'on-air/index.html'),
        onAirDeck: resolve(__dirname, 'on-air/deck/index.html'),
        deadAir: resolve(__dirname, 'dead-air/index.html'),
        main: resolve(__dirname, 'index.html'),
        devochka: resolve(__dirname, 'devochka/index.html'),
        prints: resolve(__dirname, 'prints/index.html'),
        kuckuck: resolve(__dirname, 'kuckuck/index.html'),
        chunyashka: resolve(__dirname, 'chunyashka/index.html'),
        sobachka: resolve(__dirname, 'sobachka/index.html'),
        slimeCheck: resolve(__dirname, 'slime-check/index.html'),
        morozhenka: resolve(__dirname, 'morozhenka/index.html'),
        pesenki: resolve(__dirname, 'pesenki/index.html'),
        bolnica: resolve(__dirname, 'bolnica/index.html'),
        puzzles: resolve(__dirname, 'puzzles/index.html'),
        loshadka: resolve(__dirname, 'loshadka/index.html'),
        tamagochi: resolve(__dirname, 'tamagochi/index.html'),
      },
    },
  },
  server: {
    proxy: {
      '/kvisti/wire': { target: 'ws://127.0.0.1:8790', ws: true },
      '/kvisti/health': 'http://127.0.0.1:8790',
      '/dead-air/wire': { target: 'ws://127.0.0.1:8789', ws: true },
      '/dead-air/health': 'http://127.0.0.1:8789',
    },
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
})
