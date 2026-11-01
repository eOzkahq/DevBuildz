import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { githubApiPlugin } from './vitePluginGithub.ts';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), githubApiPlugin()],
  base: './', // Relative base path for GitHub Pages compatibility
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
