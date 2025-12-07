import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/api/make': {
            target: 'https://us1.make.com',
            changeOrigin: true,
            secure: true,
            rewrite: (path) => path.replace(/^\/api\/make/, '/api/v2'),
            configure: (proxy, _options) => {
              proxy.on('proxyReq', (proxyReq) => {
                proxyReq.setHeader('Authorization', `Token ${env.MAKE_API_KEY}`);
              });
            }
          }
        }
      },
      plugins: [react()],
      define: {
        'process.env.CLAUDE_API_KEY': JSON.stringify(env.CLAUDE_API_KEY),
        'process.env.OPENAI_API_KEY': JSON.stringify(env.OPENAI_API_KEY),
        'process.env.MAKE_API_KEY': JSON.stringify(env.MAKE_API_KEY),
        'process.env.MAKE_BASE_URL': JSON.stringify(env.MAKE_BASE_URL)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
