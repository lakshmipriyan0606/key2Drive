import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    fileParallelism: false,
    globalSetup: ['./tests/globalSetup.ts'],
    setupFiles: ['./tests/setup.ts'],
    globalTeardown: ['./tests/globalTeardown.ts'],
    env: {
      DATABASE_URL: 'file:./test.db',
    },
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
