import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// GitHub Pages project site: https://mins967.github.io/SumVector/
export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/SumVector/' : '/',
  plugins: [react(), tailwindcss()],
})
