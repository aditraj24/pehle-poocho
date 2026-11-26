import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Injects the list of locally built files into dist/sw.js at build time
 * so the service worker precaches every local asset without any external URLs.
 */
function swPrecachePlugin() {
  return {
    name: 'pehle-poochho-sw-precache',
    writeBundle(options) {
      const outDir = options.dir || path.resolve('dist');
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const urls = ['/'];
      const walk = (dir, prefix = '') => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (entry.isDirectory()) {
            walk(path.join(dir, entry.name), `${prefix}/${entry.name}`);
          } else if (entry.name !== 'sw.js') {
            urls.push(`${prefix}/${entry.name}`);
          }
        }
      };
      walk(outDir);

      const cacheVersion = `pehle-poochho-${urls.join('|').length}`;
      const raw = fs.readFileSync(swPath, 'utf8');
      const updated = raw
        .replace('\'__CACHE_NAME__\'', JSON.stringify(cacheVersion))
        .replace('__PRECACHE_URLS__', JSON.stringify(urls, null, 2));
      fs.writeFileSync(swPath, updated, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), swPrecachePlugin()],
  test: {
    environment: 'node',
  },
});
