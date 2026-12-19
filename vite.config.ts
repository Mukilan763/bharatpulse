import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const apiProxies = {
  '/proxy/pincode': {
    target: 'https://api.postalpincode.in',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/proxy\/pincode/, ''),
  },
  '/proxy/ifsc': {
    target: 'https://ifsc.razorpay.com',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/proxy\/ifsc/, ''),
  },
  '/proxy/mfapi': {
    target: 'https://api.mfapi.in',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/proxy\/mfapi/, ''),
  },
  '/proxy/isro': {
    target: 'https://isro.vercel.app',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/proxy\/isro/, ''),
  },
  '/proxy/fx': {
    target: 'https://api.frankfurter.dev',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/proxy\/fx/, ''),
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    proxy: apiProxies,
  },
  preview: {
    host: true,
    proxy: apiProxies,
  },
})
