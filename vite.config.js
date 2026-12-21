import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Gives every production build its own service-worker cache name, so a new
// deploy never serves files from an older build's cache, and tells the worker
// which hashed script and style files to save (fonts are left out on purpose).
function serviceWorkerBuildId() {
  return {
    name: 'service-worker-build-id',
    apply: 'build',
    closeBundle() {
      const file = path.resolve('dist/sw.js');
      if (!fs.existsSync(file)) return;
      const id = Date.now().toString(36);
      const assetsDir = path.resolve('dist/assets');
      const precache = fs.existsSync(assetsDir)
        ? fs.readdirSync(assetsDir).filter((f) => /\.(js|css)$/.test(f)).map((f) => `/assets/${f}`)
        : [];
      fs.writeFileSync(
        file,
        fs
          .readFileSync(file, 'utf8')
          .replace('__BUILD_ID__', id)
          .replace('__PRECACHE__', JSON.stringify(precache))
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerBuildId()],
});
