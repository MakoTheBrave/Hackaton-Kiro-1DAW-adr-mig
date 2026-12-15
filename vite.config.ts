/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Nombre del repositorio en GitHub Pages: la aplicación se sirve en /<repositorio>/.
// En desarrollo la base es "/" para que `npm run dev` funcione en la raíz.
const REPOSITORIO = 'Hackaton-Kiro-1DAW-adr-mig';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? `/${REPOSITORIO}/` : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/setupTests.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    passWithNoTests: true,
  },
}));