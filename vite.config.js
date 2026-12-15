import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? './' : '/',
  build: {
    outDir: mode === 'pages' ? 'docs' : 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'app.html',
    },
  },
}))
