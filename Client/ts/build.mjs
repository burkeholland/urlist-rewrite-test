import { build } from 'esbuild';

// Bundled as an IIFE with global name `urlist`; Blazor calls it through JS interop.
await build({
  entryPoints: ['src/index.ts'],
  outfile: '../wwwroot/js/app/urlist.js',
  bundle: true,
  format: 'iife',
  globalName: 'urlist',
  target: 'es2022',
  sourcemap: true,
  logLevel: 'info',
});
