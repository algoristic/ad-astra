// Serves the production build under the GitHub Pages base path for the smoke test.
// Usage: node tools/static-server.mjs [port]
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const BASE = '/ad-astra/';
const ROOT = resolve('packages/app/dist/browser');
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function send(response, status, file) {
  response.writeHead(status, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
}

createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  if (!url.pathname.startsWith(BASE)) {
    response.writeHead(302, { location: BASE });
    response.end();
    return;
  }
  const requested = decodeURIComponent(url.pathname.slice(BASE.length));
  const file = join(
    ROOT,
    normalize(requested === '' || requested.endsWith('/') ? `${requested}index.html` : requested),
  );
  if (file.startsWith(ROOT) && existsSync(file) && statSync(file).isFile()) {
    send(response, 200, file);
    return;
  }
  // Like GitHub Pages: unknown paths get 404.html (a copy of index.html in CI) or index.html.
  const fallback = existsSync(join(ROOT, '404.html')) ? '404.html' : 'index.html';
  send(response, 404, join(ROOT, fallback));
}).listen(PORT, () => console.log(`serving ${ROOT} at http://localhost:${PORT}${BASE}`));
