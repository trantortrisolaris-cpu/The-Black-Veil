import { rmSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base relativa: el mismo build sirve para GitHub Pages, un servidor local y el APK de Capacitor.
// Las voces (decenas de MB) no van en el APK: las pide a la web publicada y las guarda (src/services/clips.ts).
const VOICES_ONLINE = 'https://trantortrisolaris-cpu.github.io/The-Black-Veil/voice/';

export default defineConfig(({ mode }) => ({
  base: './',
  define: { __VOICE_URL__: JSON.stringify(mode === 'apk' ? (process.env.VOICE_URL ?? VOICES_ONLINE) : '') },
  plugins: [
    react(),
    mode === 'apk' && { name: 'sin-voces', closeBundle: () => rmSync('dist/voice', { recursive: true, force: true }) },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'The Black Veil',
        short_name: 'Black Veil',
        description: 'Misterio y horror victoriano. Un tablero, un móvil por jugador y un máster con el guion.',
        lang: 'es',
        theme_color: '#141311',
        background_color: '#141311',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 3_000_000,
        // Imágenes y música no se descargan
        // de golpe en cada móvil: se guardan en caché la primera vez que se usan.
        // De las voces se encarga src/services/clips.ts.
        runtimeCaching: [
          {
            urlPattern: /\/assets\/.*\.(webp|jpg|avif)$/,
            handler: 'CacheFirst',
            options: { cacheName: 'laminas', expiration: { maxEntries: 500 } },
          },
          {
            urlPattern: /\/music\/.*\.mp3$/,
            handler: 'CacheFirst',
            options: { cacheName: 'musica', rangeRequests: true, expiration: { maxEntries: 12 } },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    // Las partidas simuladas enteras tardan, sobre todo en una máquina cargada.
    testTimeout: 60_000,
  },
}));
