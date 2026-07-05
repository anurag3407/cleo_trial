import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/env.ts', 'src/eslint.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
});
