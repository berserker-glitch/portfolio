import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: { preserveSymlinks: true },
  server: { host: true, port: 3000 },
  preview: { host: true, port: 3000 },
  build: { target: 'es2022' },
})
