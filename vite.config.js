import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const publicFiles = [
  'manifest.webmanifest',
  'brand/logo.png',
  'brand/wordmark.png',
  'brand/apple-touch-icon.png',
  'brand/icon-192.png',
  'brand/icon-512.png',
  'brand/icon-maskable.png'
];

export default defineConfig({
  plugins: [{
    name: 'be-techie-service-worker',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const worker = readFileSync(new URL('./src/service-worker.js', import.meta.url), 'utf8');
        const files = Object.keys(bundle).filter(file => !file.endsWith('.map')).sort();
        const revision = createHash('sha256').update(worker).update(JSON.stringify(files));

        for (const file of files) {
          const output = bundle[file];
          revision.update(output.type === 'chunk' ? output.code : output.source);
        }
        for (const file of publicFiles) {
          revision.update(readFileSync(new URL(`./public/${file}`, import.meta.url)));
        }

        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const BUILD_REVISION = ${JSON.stringify(revision.digest('hex'))};\n` +
            `const BUILD_FILES = ${JSON.stringify([...files, ...publicFiles])};\n\n` + worker
        });
      }
    }
  }]
});
