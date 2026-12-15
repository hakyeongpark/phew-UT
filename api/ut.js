/* 참가자 화면 → 진행자 화면 실시간 전달.
   Vercel Runtime Cache에 하루 동안만 담아 둔다. 원본 기록은 참가자 브라우저에 있고, 캐시에서 빠진 묶음은 진행자가 다시 달라고 한다. */
const crypto = require('node:crypto');
const { getCache } = require('@vercel/functions');
const PIN = process.env.HOST_PIN || '1234';   // 진행자 비밀번호
const TTL = 86400, LIM = 400000;
const hash = k => crypto.createHash('sha256').update(String(k)).digest('hex');
const okR = r => typeof r === 'string' && /^[a-z0-9]{12}$/.test(r), okN = n => Number.isInteger(n) && n > 0 && n < 100000, okS = s => typeof s === 'string' && /^[a-z0-9]{4,20}$/.test(s);
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const bad = (c, m) => res.status(c).json({error: m});
  if (req.method !== 'POST') return bad(405, 'POST만 받아요');
  let b = req.body; try { if (typeof b === 'string') b = JSON.parse(b); } catch { return bad(400, '형식 오류'); }
  if (b && b.op === 'pin') return b.pin === PIN ? res.json({ok: true}) : bad(403, '비밀번호가 맞지 않아요');
  if (!b || !okR(b.r)) return bad(400, '세션 코드 오류');
  if (JSON.stringify(b).length > LIM) return bad(413, '너무 커요');
  const c = getCache({namespace: 'ut2'}), put = (k, v) => c.set(k, v, {ttl: TTL}), R = b.r;
  const room = await c.get(R), host = () => room && typeof b.key === 'string' && room.h === hash(b.key);
  if (b.op === 'open'){   // 진행자: 세션 열기. 캐시에서 사라졌으면 같은 코드로 다시 연다
    if (typeof b.key !== 'string' || b.key.length < 16 || !b.conf) return bad(400, '형식 오류');
    if (b.pin !== PIN) return bad(403, '비밀번호가 맞지 않아요');
    if (room && !host()) return bad(403, '이미 있는 코드예요');
    await put(R, {h: hash(b.key), conf: b.conf}); return res.json({ok: true});
  }
  if (!room) return bad(404, '세션이 없어요');
  if (b.op === 'join') return res.json({conf: room.conf});
  if (b.op === 'push'){   // 참가자: 기록 묶음 올리고, 진행자 신호 받기
    if (!okS(b.sid) || !Array.isArray(b.packs) || b.packs.length > 20) return bad(400, '형식 오류');
    for (const p of b.packs) if (!okN(p.b) || !Array.isArray(p.ev)) return bad(400, '형식 오류');
    await Promise.all(b.packs.map(p => put(`${R}:${b.sid}:${p.b}`, {ev: p.ev, rt: Date.now()})));
    if (b.beat) await put(R + ':head', {sid: b.sid, b: b.head | 0, seen: Date.now(), live: b.live && JSON.stringify(b.live).length < 1000 ? b.live : null});
    return res.json({ctl: await c.get(R + ':ctl') || null});
  }
  if (!host()) return bad(403, '진행자 링크가 아니에요');
  if (b.op === 'ctl'){ await put(R + ':ctl', {cmd: b.cmd || null, want: Array.isArray(b.want) ? b.want.filter(okN).slice(0, 20) : []}); return res.json({ok: true}); }
  if (b.op === 'pull'){
    const head = await c.get(R + ':head') || null, packs = [], miss = [];
    if (head){ const from = head.sid === b.sid ? Math.max(0, b.from | 0) : 0, ns = []; for (let n = from + 1; n <= head.b && ns.length < 25; n++) ns.push(n);
      (await Promise.all(ns.map(n => c.get(`${R}:${head.sid}:${n}`)))).forEach((v, i) => v ? packs.push({b: ns[i], ...v}) : miss.push(ns[i])); }
    return res.json({now: Date.now(), head, packs, miss});
  }
  return bad(400, '모르는 요청');
};
