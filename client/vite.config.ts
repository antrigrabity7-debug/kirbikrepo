import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        timeout: 120000,        // 2-minute timeout for large uploads
        ws: false,              // disable WebSocket for API proxy
        configure: (proxy) => {
          // Increase proxy timeout for large file uploads (PDF ~50MB)
          proxy.on('proxyReq', (proxyReq) => {
            // Remove any default content-length limit on the proxy request
            proxyReq.setSocketKeepAlive(true);
          });
          proxy.on('error', (err, _req, res) => {
            console.error('Proxy error:', err.message);
            if (res && 'writeHead' in res && !res.headersSent) {
              (res as any).writeHead(502, { 'Content-Type': 'application/json' });
              (res as any).end(JSON.stringify({ error: 'Proxy error', message: err.message }));
            }
          });
        },
      },
    },
  },
});
