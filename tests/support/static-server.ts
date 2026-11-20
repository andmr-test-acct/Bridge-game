// Minimal static file server for tests. Serves `root` under URL `prefix`
// (e.g. '/Bridge-game/' to imitate GitHub Pages) and returns 404 elsewhere.
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

export interface StaticServer {
  /** Base URL including the prefix, e.g. http://127.0.0.1:12345/Bridge-game/ */
  url: string;
  close(): Promise<void>;
}

export async function startStaticServer(root: string, prefix = '/'): Promise<StaticServer> {
  const normPrefix = prefix.endsWith('/') ? prefix : `${prefix}/`;
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
    if (!urlPath.startsWith(normPrefix) && urlPath !== normPrefix.slice(0, -1)) {
      res.writeHead(404).end('Not found (outside prefix)');
      return;
    }
    let rel = urlPath.slice(normPrefix.length);
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(path.resolve(root)) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}${normPrefix}`,
    // Close every socket first: browsers may open a spare (pre-connected) socket that
    // never sends a request, and server.close() alone would wait for Node's 60 s
    // header timeout before giving up on it (seen as an intermittent CI timeout).
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
