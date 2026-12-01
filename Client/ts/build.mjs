import { build } from 'esbuild';

// IIFE with global name `urlist`, loaded by Client/wwwroot/index.html and called from C# via JS interop.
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
