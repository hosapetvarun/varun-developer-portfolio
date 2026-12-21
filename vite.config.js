import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/varun-developer-portfolio/',

  devtools: {
    apply: 'serve',
  },

  plugins: [react()],
})