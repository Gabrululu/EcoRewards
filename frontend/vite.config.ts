import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5174 },
  // Una entrada por idioma: así cada una comparte su propio título e imagen
  build: { rolldownOptions: { input: { es: 'index.html', en: 'en/index.html' } } },
})
