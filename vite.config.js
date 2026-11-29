import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' — работает на GitHub Pages при любом названии репозитория
export default defineConfig({ plugins: [react()], base: './' })
