import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the static build works under any sub-path.
  base: './',
  // The licenses of the bundled libraries require shipping their notices.
  // One file holds the whole app (questions and words included), so saving it is enough for offline use.
  build: { license: { fileName: 'licenses.md' }, chunkSizeWarningLimit: 1500 },
  plugins: [react()],
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
});
