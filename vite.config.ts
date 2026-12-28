import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base relativa: el mismo build sirve para GitHub Pages, un servidor local y el APK de Capacitor.
export default defineConfig({
  base: './',
  plugins: [
    react(),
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
        // Imágenes, música y voces (decenas de MB en toda la campaña) no se descargan
        // de golpe en cada móvil: se guardan en caché la primera vez que se usan.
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
          {
            urlPattern: /\/voice\/.*\.mp3$/,
            handler: 'CacheFirst',
            options: { cacheName: 'voces', rangeRequests: true, expiration: { maxEntries: 2500 } },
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
});
