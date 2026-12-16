import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serverer under /onskeliste/, Cloudflare Pages/Netlify/Vercel i roten
const base = (globalThis as Record<string, any>).process?.env?.GITHUB_PAGES ? '/onskeliste/' : '/'

export default defineConfig({
  base,
  plugins: [react()],
  // Lokal utvikling: /api proxyes til produksjon (samme data)
  server: { proxy: { '/api': 'https://gaveliste.pages.dev' } },
})
