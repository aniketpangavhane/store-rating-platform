import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,       // 1. Forces the server to listen on all IPs (0.0.0.0)
    port: 5173,       // 2. Locks the port so it doesn't switch to 5174
    strictPort: true, // 3. Crashes if port 5173 is busy (so you know!)
    watch: {
      usePolling: true // 4. Fixes hot reload on some Windows/WSL setups
    }
  }
})