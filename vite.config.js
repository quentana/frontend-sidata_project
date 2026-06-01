import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth':         { target: 'http://localhost:3000', changeOrigin: true },
      '/jurusan':      { target: 'http://localhost:3000', changeOrigin: true },
      '/rayon':        { target: 'http://localhost:3000', changeOrigin: true },
      '/romble':       { target: 'http://localhost:3000', changeOrigin: true },
      '/siswa':        { target: 'http://localhost:3000', changeOrigin: true },
      '/keluarga':     { target: 'http://localhost:3000', changeOrigin: true },
      '/dokumen':      { target: 'http://localhost:3000', changeOrigin: true },
      '/approved':     { target: 'http://localhost:3000', changeOrigin: true },
      '/dashboard':    { target: 'http://localhost:3000', changeOrigin: true },
      '/uploads':      { target: 'http://localhost:3000', changeOrigin: true },
      '/tahunajaran':  { target: 'http://localhost:3000', changeOrigin: true },
      '/semester':     { target: 'http://localhost:3000', changeOrigin: true },
    }
  }
})
