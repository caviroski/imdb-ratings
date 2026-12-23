import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import istanbul from 'vite-plugin-istanbul'

export default defineConfig({
  plugins: [
    react(),
    istanbul({
      include: ['src/**/*'],
      exclude: ['node_modules/**', 'src/**/*.test.{js,jsx}', 'src/tests/**'],
      extension: ['.js', '.jsx'],
      requireEnv: true,
      cypress: true,
      checkProd: true
    })
  ],
  root: '.',
  server: {
    port: 3000,
    open: false
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@mui') || id.includes('@emotion')) {
              return 'vendor-mui'
            }
            if (id.includes('react-router')) {
              return 'vendor-router'
            }
            return 'vendor'
          }
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    isolate: false,
    setupFiles: './jest.setup.js',
    coverage: {
      reportsDirectory: './coverage/unit',
      reporter: ['text', 'json-summary'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/tests/**']
    },
    server: {
        deps: {
            inline: ['@mui/x-data-grid']
        }
    }
  }
})
