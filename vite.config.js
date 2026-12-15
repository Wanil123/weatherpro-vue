import process from 'node:process'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // Servi sous https://wanil123.github.io/weatherpro-vue/
  base: process.env.VITE_PUBLIC_BASE || '/',
  plugins: [vue()],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  build: {
    // Optimisation du bundle
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['vue', 'pinia', 'vue-router'],
          'utils': ['axios', 'dayjs']
        }
      }
    },
    // Taille limite avant warning
    chunkSizeWarningLimit: 500,
    // Minification avec esbuild (inclus par défaut)
    minify: 'esbuild'
  },

  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    open: false
  },

  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.js']
  },

  // Preview server
  preview: {
    port: 4173
  }
})
