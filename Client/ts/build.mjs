import { build } from 'esbuild';

// Bundle stays in ts/dist (git-ignored) until a piece needs it served from wwwroot.
await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  sourcemap: true,
  logLevel: 'info',
});
