/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react()],
    build: {
      target: 'es2020',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            if (normalized.includes('/src/admin/')) {
              return 'admin';
            }
            if (normalized.includes('node_modules')) {
              if (normalized.includes('framer-motion')) return 'motion';
              if (normalized.includes('react-router-dom') || normalized.includes('react-router')) {
                return 'router';
              }
              if (normalized.includes('lucide-react')) return 'icons';
            }
            return undefined;
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    },
  };
});
