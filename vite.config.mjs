import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import autoprefixer from 'autoprefixer'
import { visualizer } from 'rollup-plugin-visualizer'
import { VitePWA } from 'vite-plugin-pwa'

const isProduction = process.env.NODE_ENV === 'production'

export default defineConfig(({ command }) => {
  return {
    base: './',
    build: {
      outDir: 'dist',
      target: isProduction ? 'es2020' : 'es2018',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info', 'console.debug']
        },
        mangle: {
          safari10: true,
        },
      },
      rollupOptions: {
        output: {
          manualChunks: {
            // Keep React together - CRITICAL for preventing multiple React instances
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-coreui': ['@coreui/react', '@coreui/coreui', '@coreui/icons'],
            'vendor-charts': ['chart.js', 'react-chartjs-2'],
            'vendor-maps': ['leaflet', 'react-leaflet', 'react-leaflet-cluster', 'leaflet.markercluster'],
            'vendor-utils': ['axios', 'date-fns', 'lodash-es'],
            'vendor-forms': ['react-select'],
            'vendor-pdf': ['jspdf', 'html2pdf.js', 'html2canvas', 'pdfjs-dist'],
            'vendor-heavy': ['lottie-web', 'papaparse', 'core-js'],
            'vendor-redux': ['react-redux', 'redux'],
          },
        },
      },
      chunkSizeWarningLimit: 1000,
      copyPublicDir: true,
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api'],
        },
      },
      postcss: {
        plugins: [
          autoprefixer({}),
        ],
      },
    },
    esbuild: {
      loader: 'jsx',
      include: /src\/.*\.jsx?$/,
      exclude: [],
    },
    optimizeDeps: {
      force: false,
      include: [
        'react', 'react-dom', 'react-router-dom', 'react-redux', 'redux',
        '@coreui/react', '@coreui/coreui', 'axios', 'lodash-es',
        'leaflet', 'leaflet.markercluster', 'leaflet.heat', 'react-leaflet', 'react-leaflet-cluster'
      ],
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
    plugins: [
      react({
        jsxRuntime: 'automatic',
        jsxImportSource: 'react'
      }),
      visualizer({
        filename: 'dist/bundle-analysis.html',
        open: true,
        gzipSize: true,
        brotliSize: true,
      }),
      VitePWA({
        registerType: 'autoUpdate',
        devOptions: {
          enabled: false,
          suppressWarnings: true
        },
        workbox: {
          skipWaiting: false,  // Disable auto-update in dev to prevent reload loops
          clientsClaim: false, // Disable auto-claim in dev
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          globIgnores: [
            '**/assets/*.jpg', '**/assets/*.png', '**/assets/*.webp',
            '**/lottie-web-*.js', '**/jspdf-*.js', '**/html2canvas-*.js'
          ],
          navigateFallback: null,
          navigateFallbackDenylist: [/^\/_/, /\/[^/?]+\.[^/]+$/],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }
              }
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|webp)$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'images-cache',
                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 }
              }
            },
            {
              urlPattern: /\.(?:js|css)$/,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'static-resources',
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 1 },
                networkTimeoutSeconds: 3
              }
            },
            {
              urlPattern: /^https?:\/\/.*\/index\.html$/,
              handler: 'NetworkOnly',
              options: {
                cacheName: 'html-cache'
              }
            }
          ]
        },
        includeAssets: ['favicon.ico', 'manifest-icon.png', 'manifest.json'],
        manifest: {
          name: 'DhyafaTech Sales Dashboard',
          short_name: 'Sales Dashboard',
          description: 'Advanced Sales Dashboard with Route Optimization',
          theme_color: '#ffffff',
          background_color: '#ffffff',
          display: 'standalone',
          icons: [
            {
              src: 'manifest-icon.png',
              sizes: '192x192',
              type: 'image/png'
            }
          ]
        }
      })
    ],
    resolve: {
      alias: [
        {
          find: 'src/',
          replacement: `${path.resolve(__dirname, 'src')}/`,
        },
        {
          find: 'react',
          replacement: path.resolve(__dirname, 'node_modules/react'),
        },
        {
          find: 'react-dom',
          replacement: path.resolve(__dirname, 'node_modules/react-dom'),
        },
      ],
      dedupe: ['react', 'react-dom', 'react-router-dom', 'react-redux', 'redux'],
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
    server: {
      port: 3009,
      https: false,
      host: 'localhost',
      strictPort: false,
      proxy: {
        '/gas': {
          target: 'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/gas/, ''),
          headers: {},
        },
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
          sw: false   
        },
      },
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/.git/**',
          '**/.venv/**',
          '**/dist/**',
          '**/build/**',
          '**/*.log',
          '**/.env.local'
        ]
      },
      hmr: {
        protocol: 'ws',
        host: 'localhost',
        port: 3009,
        timeout: 30000
      },
    },
  }
})
