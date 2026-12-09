import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    proxy: {
      // Mismo origen que el backend (flotalogBackend): la cookie SameSite=Strict viaja sin CORS
      '/api': { target: 'http://localhost:3000', changeOrigin: true }
    }
  }
})
