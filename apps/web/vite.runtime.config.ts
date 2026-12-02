import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'

import { runtimeConfigEndpoint, runtimeHeaders, withDevEnv } from './vite/dev-servers.ts'
import { goAssetsPlugin } from './vite/go-assets.ts'

withDevEnv()

export default defineConfig({
  root: 'src/runtime-frame',
  base: '/runtime/',
  publicDir: false,
  cacheDir: fileURLToPath(new URL('./node_modules/.vite-runtime', import.meta.url)),
  clearScreen: false,
  server: { host: '127.0.0.1', port: 3001, strictPort: true, hmr: false },
  plugins: [runtimeHeaders(), runtimeConfigEndpoint(), goAssetsPlugin()],
  worker: { format: 'es' },
  optimizeDeps: {
    entries: ['*.html', fileURLToPath(new URL('../../packages/*/src/*-worker/*.worker.ts', import.meta.url))],
  },
  build: {
    outDir: '../../dist/runtime',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        frame: fileURLToPath(new URL('./src/runtime-frame/frame.html', import.meta.url)),
        preview: fileURLToPath(new URL('./src/runtime-frame/preview.html', import.meta.url)),
      },
    },
  },
})
