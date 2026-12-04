import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const inlineAppConfig = {
  name: 'inline-app-config',
  apply: 'build' as const,
  transformIndexHtml: {
    order: 'pre' as const,
    handler(html: string) {
      const scriptTag = '<script src="./config.js"></script>';
      if (!html.includes(scriptTag)) {
        throw new Error('Expected classic config.js script tag in index.html');
      }

      const configScript = readFileSync(
        new URL('./public/config.js', import.meta.url),
        'utf8',
      ).trim();
      return html.replace(scriptTag, `<script>${configScript}</script>`);
    },
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), inlineAppConfig, viteSingleFile()],
  build: {
    copyPublicDir: false,
    assetsInlineLimit: 100_000_000,
  },
});
