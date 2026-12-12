import './build.mjs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const mime = new Map([
  ['.html', 'text/html;charset=utf-8'],
  ['.js', 'text/javascript;charset=utf-8'],
  ['.css', 'text/css;charset=utf-8'],
  ['.woff2', 'font/woff2'],
  ['.txt', 'text/plain;charset=utf-8'],
]);

export function listen(port = 0) {
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    const path = (req.url || '/').split('?')[0];
    const name = path === '/' ? 'index.html' : path.slice(1);
    const type = mime.get(extname(name));
    if (!type || !/^[a-zA-Z0-9._-]+$/.test(name) || !['HEAD', 'GET'].includes(req.method)) {
      return res.writeHead(404).end();
    }
    try {
      const file = await readFile('dist/' + name);
      res.setHeader('Content-Type', type);
      res.end(file);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => ok(server));
  });
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = await listen(Number(process.env.PORT ?? 4173));
  console.log('Bellwood · http://127.0.0.1:' + server.address().port);
}
