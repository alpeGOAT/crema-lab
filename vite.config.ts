import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // Production builds are served from GitHub Pages at https://alpegoat.github.io/crema-lab/,
  // so assets need the /crema-lab/ prefix. The dev server keeps serving from the root.
  base: command === 'build' ? '/crema-lab/' : '/',
}));
