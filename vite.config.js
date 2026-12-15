import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/nosotros/' : '/',
  build: {
    outDir: mode === 'pages' ? 'docs' : 'dist',
    emptyOutDir: true,
  },
}))
