// 1차 원본(a/index.html)의 업무 과제를 그대로 뽑아 개선안(b)도 같은 과제를 쓰게 한다.
// 실행: node tools/extract-task.mjs   (a/index.html의 과제를 바꿨을 때만)
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../a/index.html', import.meta.url), 'utf8');
const cut = (from, to) => { const i = src.indexOf(from); const j = src.indexOf(to, i); if (i < 0 || j < 0) throw new Error('못 찾음: ' + from); return src.slice(i, j); };
const data = cut('const TWP = [', 'function twHTML(){') + cut("const TWH = {", 'function twReady()');
writeFileSync(new URL('../b/task-data.js', import.meta.url), '/* 자동 생성: tools/extract-task.mjs · 1차 원본과 같은 과제 */\n' + data.replace(/const (TWP|TW|TWH) =/g, 'window.$1 ='));
const css = src.slice(0, src.indexOf('\n</style>')).split('\n').filter(l => /^\.tw[.{ ]/.test(l) || /^body:not\(\.utapp\) \.tw\{/.test(l)).join('\n').replace('body:not(.utapp) .tw{', '.tw{');
writeFileSync(new URL('../b/task.css', import.meta.url), '/* 자동 생성: tools/extract-task.mjs · 1차 원본과 같은 과제 창 */\n' + css + '\n');
