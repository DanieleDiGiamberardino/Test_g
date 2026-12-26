// HTTP: `/health` per il risveglio su Render e i file statici di `dist/`
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

async function fileFor(root, url) {
  let path;
  try {
    path = decodeURIComponent(new URL(url, 'http://local').pathname);
  } catch {
    return null;
  }
  const wanted = resolve(join(root, path === '/' ? 'index.html' : path));
  // Mai fuori dalla cartella servita
  if (!wanted.startsWith(root + sep)) return null;
  try {
    return (await stat(wanted)).isFile() ? wanted : null;
  } catch {
    return null;
  }
}

export function createHttp({ dist, health }) {
  const root = resolve(dist);
  return createServer(async (req, res) => {
    if (req.url.split('?')[0] === '/health') {
      // Aperto a ogni origine: il gioco in sviluppo interroga un server altrove
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
      res.end(JSON.stringify(health()));
      return;
    }
    const file = ['GET', 'HEAD'].includes(req.method) ? await fileFor(root, req.url) : null;
    if (!file) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Non trovato');
      return;
    }
    const hashed = file.includes(`${sep}assets${sep}`);
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] || 'application/octet-stream',
      'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  });
}
