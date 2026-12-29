import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { defineConfig } from 'vite';

const hostinger = process.env.DEPLOY_TARGET === 'hostinger';

export default defineConfig({
  define: {
    'import.meta.env.VITE_PRACTICE_RECORDS': JSON.stringify(hostinger),
  },
  ...(hostinger ? { ssr: { noExternal: true } } : {}),
  plugins: [
    !hostinger && cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart(),
    react(),
  ],
  resolve: {
    alias: {
      ...(hostinger
        ? {
            '../../server/tts.server': fileURLToPath(
              new URL('./src/server/tts-hostinger.server.ts', import.meta.url),
            ),
          }
        : {}),
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    ...(process.env.DISABLE_HMR === 'true'
      ? { watch: { ignored: ['**'] } }
      : {}),
  },
});
