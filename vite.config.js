import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  envDir: false,
  publicDir: false,
  base: './',
  build: { sourcemap: false }
})
