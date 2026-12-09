import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Обратный прокси сервера фронтенда (решение CORS):
//   /api/...       → веб-сервис NestJS (порт 3000)
//   /dividends/... → бакет dividends в S3 MinIO (порт 9000)
export default defineConfig(({ mode, command }) => {
  const isPages = mode === 'pages'
  const base = isPages ? '/MoneyM-frontend/' : '/'
  const useLocalHttps = command === 'serve' && mode === 'development'
  const certificatePath = fileURLToPath(new URL('./certs/local-server.pfx', import.meta.url))

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        disable: !isPages,
        registerType: 'autoUpdate',
        injectRegister: null,
        manifestFilename: 'manifest.json',
        scope: base,
        manifest: {
          id: base,
          name: 'MoneyM — акционеры',
          short_name: 'MoneyM',
          description: 'Акционеры и доли владения. Демонстрационная версия.',
          lang: 'ru',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#f4f5f7',
          theme_color: '#ffb37c',
          icons: [
            { src: `${base}pwa-192x192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: `${base}pwa-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
          ],
        },
        workbox: {
          cacheId: 'moneym-pages',
          // Только файлы сборки, включая локальные демонстрационные медиа.
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,mp4}'],
          globIgnores: ['404.html'],
          navigateFallback: `${base}index.html`,
          // HTML-подстановка разрешена только для маршрутов интерфейса.
          navigateFallbackAllowlist: [/^\/MoneyM-frontend\/(?:(?:tiles|login|add|feed(?:\/\d+)?)\/?)?(?:\?.*)?$/],
          cleanupOutdatedCaches: true,
          runtimeCaching: [],
        },
      }),
    ],
    server: {
      host: '0.0.0.0',
      port: 5173,
      https: useLocalHttps
        ? { pfx: readFileSync(certificatePath) }
        : undefined,
      proxy: isPages ? undefined : {
        '/api': {
          target: 'http://localhost:3000',
          changeOrigin: true,
        },
        '/dividends': {
          target: 'http://localhost:9000',
          changeOrigin: true,
        },
      },
    },
  }
})
