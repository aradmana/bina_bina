import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the static build works under any sub-path.
  base: './',
  // The licenses of the bundled libraries require shipping their notices.
  build: { license: { fileName: 'licenses.md' } },
  plugins: [react()],
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
});
