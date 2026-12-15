/* 과제 3·4의 쉼 제안 시각. A안과 B안이 같은 규칙으로 쓴다.
   items = [이름, 시작 뒤 몇 초, 띄우는 함수(못 띄우면 false)]. 진행자는 abRest로 남은 시간을 보고, 시각을 바꾸거나 바로 띄운다 */
window.restPlan = items => {
  const t0 = Date.now(), now = () => (Date.now() - t0)/1000, L = items.map(([name, at, go]) => ({name, at, go, shown:0, n:0, why:'구간 시각', retry:0}));
  setInterval(() => { const t = now(); for (const x of L) if (!x.shown && t >= x.at && t >= x.retry){ if (x.go(x.why) === false) x.retry = t + 1.5; else x.shown = t; } }, 250);
  window.abRest = {
    list: () => ({k:t0, t:now(), l:L.map(x => ({name:x.name, at:x.at, n:x.n, shown:x.shown}))}),
    set: (k, l) => { if (k !== t0) return; l.forEach((r, i) => { const x = L[i]; if (!x) return;
      if (r.n > x.n) Object.assign(x, {n:r.n, at:now(), shown:0, retry:0, why:'진행자가 띄움'});
      else if (!x.n && !x.shown && r.at !== x.at) Object.assign(x, {at:r.at, why:'진행자가 바꾼 시각'}); }); }};
};
