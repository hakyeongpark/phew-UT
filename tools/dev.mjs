// 로컬 서버: 정적 파일 + /api/ut (캐시는 메모리). 실행: npm run dev
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import path from 'node:path';
const api = createRequire(import.meta.url)('../api/ut.js'), root = path.resolve(import.meta.dirname, '..');
const T = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', svg:'image/svg+xml', png:'image/png', woff2:'font/woff2', json:'application/json', mp3:'audio/mpeg'};
http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.startsWith('/api/ut')){ let b = ''; for await (const c of q) b += c; q.body = b; s.status = c => (s.statusCode = c, s); s.json = o => { s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(o)); }; return api(q, s).catch(e => { console.error(e); s.status(500).json({error:'서버 오류'}); }); }
  const f = path.join(root, decodeURIComponent(u.pathname), u.pathname.endsWith('/') ? 'index.html' : '');
  if (!f.startsWith(root)) return s.writeHead(403).end();
  try { const d = await readFile(f); s.writeHead(200, {'content-type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control':'no-cache'}).end(d); } catch { s.writeHead(404).end(); }
}).listen(+process.env.PORT || 4173, () => console.log('http://localhost:' + (process.env.PORT || 4173)));
