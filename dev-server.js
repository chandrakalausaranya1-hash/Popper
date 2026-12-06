// Local dev server: serves /public and /api/critique like Vercel does.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import critique from './api/critique.js';
import chat from './api/chat.js';
import room from './api/room.js';
import league from './api/league.js';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.vtt': 'text/vtt' };
http.createServer(async (req, res) => {
  const routes = [['/api/league', league], ['/api/room', room], ['/api/chat', chat], ['/api/critique', critique]];
  const api = routes.find(([p]) => req.url.startsWith(p))?.[1] || null;
  if (api) {
    let raw = '';
    for await (const c of req) { raw += c; if (raw.length > 1_000_000) { res.statusCode = 413; return res.end(); } }
    req.body = raw;
    res.status = c => { res.statusCode = c; return res; };
    res.json = o => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    return api(req, res);
  }
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { res.statusCode = 400; return res.end(); }
  if (p === '/') p = '/index.html';
  if (!extname(p)) p += '.html';
  const file = normalize(join('public', p));
  if (!file.startsWith('public' + sep)) { res.statusCode = 403; return res.end(); }
  try { const b = await readFile(file); res.setHeader('content-type', types[extname(file)] || 'application/octet-stream'); res.end(b); }
  catch { res.statusCode = 404; res.end('not found'); }
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
