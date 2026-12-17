import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    port: 5174,
    strictPort: true,
    allowedHosts: true,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)/ },
            { name: 'vendor-export', test: /node_modules[\\/](jszip|lz-string)/ },
            { name: 'vendor-icons', test: /node_modules[\\/]lucide-react/ },
            { name: 'niches-data', test: /src[\\/]data[\\/]niches[\\/]/ },
          ],
        },
      },
    },
  },
})
