import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  // Relative base so the build works on GitLab Pages under any project path
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@routes': fileURLToPath(new URL('../../routes', import.meta.url)),
    },
  },
})
