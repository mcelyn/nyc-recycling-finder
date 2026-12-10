import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function GET() {
  const workerPath = join(
    process.cwd(),
    'node_modules',
    'maplibre-gl',
    'dist',
    'maplibre-gl-worker.mjs'
  );
  const code = await readFile(workerPath, 'utf8');

  return new Response(code, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
