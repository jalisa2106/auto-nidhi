import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  base: '/auto-nidhi/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // REMOVE the optimizeDeps block entirely
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const nid = id.replace(/\\/g, '/')
          if (!nid.includes('node_modules')) return undefined
          if (nid.includes('/node_modules/react/') || nid.includes('/node_modules/react-dom/') || nid.includes('/node_modules/react-router') || nid.includes('/node_modules/scheduler/')) return 'vendor-react'
          if (nid.includes('/node_modules/antd/') || nid.includes('/node_modules/@ant-design/')) return 'vendor-antd'
          if (nid.includes('/node_modules/recharts/') || nid.includes('/node_modules/d3') || nid.includes('/node_modules/victory')) return 'vendor-charts'
          if (nid.includes('/node_modules/jspdf') || nid.includes('/node_modules/xlsx') || nid.includes('/node_modules/jszip')) return 'vendor-export'
          if (nid.includes('/node_modules/lucide-react/')) return 'vendor-icons'
          return 'vendor-misc'
        }
      }
    }
  }
})