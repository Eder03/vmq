/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // PORT lets the e2e setup run the dev server next to a normal one
  server: { port: Number(process.env.PORT) || 3000 },
  test: { include: ['src/**/*.test.{ts,tsx}'], passWithNoTests: true },
});
