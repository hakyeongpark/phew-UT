/* phew 2차 UT · 개선안(B)
   ?seg=1~5  실험 구간만 실행(진행 화면의 iframe)   ?shot=<화면>  결과 화면의 히트맵 배경   없으면 처음부터 끝까지 이어서 체험 */
(() => {
'use strict';
const Q = new URLSearchParams(location.search), SEG = +Q.get('seg') || 0, SHOT = Q.get('shot') || '', AB = SEG > 0;
const SPM = AB ? 6 : 18;                 // 쉼 1분을 몇 초로 줄이나. 실험에서는 A, B 모두 6초(10분 = 60초)
const T_PROP = [25, 100];                // 짧은 쉼이 들어오는 시각(초). 긴 쉼은 T_PROP[0]. A와 같다
const q = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I = h => `img/${h}.svg`, im = (h, a = '') => `<img src="${I(h)}" alt="${a}">`;
const stage = q('#stage');

/* ── 상태 ── */
const KEY = 'ab-state-b';
const WEAR = {top:'top_07', jacket:'', pants:'pants_01', shoes:'shoes_01', acc:''};   // 처음 입고 있는 옷
const base = () => ({name:'', photo:false, manual:false, tab:'hair', hair:'hair_01', eyes:'eyes_03', glasses:'glasses_01', ...WEAR, first:null,
  data:[1,1,1,0], noti:0, day:-1, per:0, longOn:true, hide:true, mute:false,
  todo:[['상세페이지 최종 파일 납품',1],['11월 작업 세금계산서 발행',1],['포트폴리오 작업 마무리',2],['피드백 메일 답장',0]]});
let S = base();
try { if (!SHOT) S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
if (SEG === 1) S = base();
/* 바뀐 부분만 고친다: 통째로 다시 그리면 고를 때마다 화면이 번쩍인다 */
function morph(a, b){
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName){ a.replaceWith(b); return; }
  if (a.nodeType !== 1){ if (a.data !== b.data) a.data = b.data; return; }
  for (const t of [...a.attributes]) if (!b.hasAttribute(t.name)) a.removeAttribute(t.name);
  for (const t of b.attributes) if (a.getAttribute(t.name) !== t.value) a.setAttribute(t.name, t.value);
  if (a.nodeName === 'INPUT' && b.hasAttribute('value') && a.value !== b.value) a.value = b.value;
  const p = [...a.childNodes], n = [...b.childNodes]; n.forEach((c, i) => p[i] ? morph(p[i], c) : a.appendChild(c)); p.slice(n.length).forEach(c => c.remove());
}
const paint = (el, h) => { const t = el.cloneNode(false); t.innerHTML = h; morph(el, t); };
['run','exhausted','pray','eyesclosed','stretch','doorout','door','strechside','sit','diary','meditate','homeme','window','day1','day2','day3','day4','day5'].forEach(n => { new Image().src = `img/${n}.png`; });
const save = () => { if (!SHOT) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const per = () => S.per === 4 ? '필요할 때마다' : `1시간에 ${PER[S.per]}`;
const nm = () => S.name || '작은 나';

/* ── 기록: 1차 원본과 같은 종류 이름을 쓴다 ── */
const t0 = Date.now(); let cur = '', lastState = '', ended = false;
const U = {i:0, done:[], ans:{}, draft:'', chip:null, lastKey:0, propAt:0, firstAt:0, kind:'', resumeAt:0, resumeFrom:''};
function log(type, detail = ''){ if (SHOT) return;
  const row = {t: Date.now() - t0, screen: stateId(), type, detail: String(detail)};
  if (parent !== window) parent.postMessage({ab:1, v:'b', seg:SEG, row}, location.origin); else (window.__log = window.__log || []).push(row); }
const VIEW = {stage:1, tab:'track', prop:'', ov:'', ddm:'', col:{chat:true, todo:false}};
function stateId(){ if (cur !== 'work') return cur + (cur === 'customize' ? ':' + S.tab : cur === 'home' && q('.detx') ? ':detail' : '');
  if (VIEW.ov) return 'work:' + VIEW.ov; if (VIEW.prop) return 'work:' + VIEW.prop;
  return VIEW.stage === 2 ? 'work:w2-' + VIEW.tab : 'work:w' + VIEW.stage; }
function mark(){ const s = stateId(); if (s !== lastState){ lastState = s; log('state', s); } }
function finish(why){ if (ended) return; ended = true; log('segment_done', why); if (parent !== window) parent.postMessage({ab:1, v:'b', seg:SEG, done:true}, location.origin); }
function propose(kind, why){ U.propAt = Date.now(); U.firstAt = 0; U.kind = kind; log('proposal', kind + ' · ' + why); }
function choose(out, alt = ''){ if (!U.propAt) return; log('choice', `${out} · ${U.kind} · ${((Date.now() - U.propAt)/1000).toFixed(1)}s${alt ? ' · ' + alt : ''}`); U.propAt = 0; }
function toast(m){ const o = q('.toast'); if (o) o.remove(); stage.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${esc(m)}</div>`); const n = q('.toast'); setTimeout(() => n.remove(), 2200); }
const resumed = f => { U.resumeAt = Date.now(); U.resumeFrom = f; };

/* ── 온보딩 ── */
const warm = `<div class="warm"><div style="left:388.85px;top:81.51px;width:411.15px;height:411.9px"><img src="${I('12fe8170c16b5e25')}" width="894.9" height="895.8" alt=""></div><div style="left:30.47px;top:-.49px;width:549.8px;height:550.56px"><img src="${I('94ee00e44ac01cc1')}" width="1018" height="1019" alt=""></div></div>`;
const dots = n => `<div class="dots">${[1,2,3].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;
const L = {body:'body.svg'};
const layers = a => a.map(k => k ? `<img src="char/${L[k] || k + '.png'}" alt="">` : '<i></i>').join('');   // 빈 자리도 남겨서, 하나를 바꿀 때 다른 파츠가 다시 그려지지 않게
const chr = (w, h, a) => `<div class="ch" style="width:${w}px;height:${h}px">${layers(a)}</div>`;
const me = () => { const bag = S.acc === 'acc_08'; return ['body', S.shoes, S.pants, S.top, S.jacket, bag && S.acc, S.eyes, S.glasses, S.hair, !bag && S.acc]; };   // 가방은 머리 아래, 모자·리본은 머리 위
const two = (n) => `<div class="two"><button class="b L gray f1" data-a="splash:${n-1}">이전</button><button class="b L sec f1" data-a="splash:${n+1}">다음으로</button></div>`;
const SP = {
  1: () => [`<div class="row">${[
      '<img src="img/sp1a.png" alt="" style="height:200px;width:137px;object-fit:contain">',
      chr(137.165, 200, ['body','eyes_02','pants_05','shoes_03','top_01','jacket_02','hair_10']),
      '<img src="img/sp1b.png" alt="" style="height:200px;width:137px;object-fit:contain">',
      '<img src="img/sp1c.png" alt="" style="height:200px;width:137px;object-fit:contain">',
      chr(137.165, 200, ['body','shoes_05','pants_06','top_06','eyes_03','hair_09'])].join('')}</div>`,
    dots(1), '우리 모두는 내면에<br>솔직한 나를 데리고 있어요.', `<button class="b L sec w160" data-a="splash:2">다음으로</button>`],
  2: () => [`<img src="img/walk_tired.png" alt="" style="position:absolute;left:50%;top:40px;height:240px;transform:translateX(-50%)">`,
    dots(2), '힘든 업무로 지치고 힘들었던 나의 내면을<br>작은 나를 통해서 직접 만나보세요.', two(2)],
  3: () => [`<div style="position:absolute;left:250px;top:11px;width:282px;height:249px;background:#fff;border-radius:13px;padding:12.6px;filter:drop-shadow(0 5px 20px #ffad463d)"><div style="height:112px;background:#fff7ed;border-radius:11px;position:relative">${[['b8606ec546987b0f',12.66,24.27,5.5],['0bf5a92a003616ef',21.8,17.9,1.6],['0bf5a92a003616ef',69.1,17.9,1.6],['6f024387a5c57920',72.3,24.27,5.5],['689476decbd36891',211.97,9.5,12.66],['05b116d83d2cb3d7',235.7,9.5,12.66]].map(v => `<img src="${I(v[0])}" alt="" style="position:absolute;left:${v[1]}px;top:${v[2]}px;width:${v[3]}px">`).join('')}<img src="img/pray.png" alt="" style="position:absolute;left:23px;top:28.6px;width:47px;height:71px;object-fit:contain"><div style="position:absolute;left:98.8px;top:34px;background:#fff;border-radius:11px;padding:8.7px 12px 9.5px 11px;box-shadow:0 1.6px 6.3px #994d0d14;white-space:nowrap"><b style="font-size:14.85px;line-height:1.5;display:block">같이 기지개 켤래?</b><span style="font-size:11.55px;color:#4c5561;line-height:1.6">내가 먼저 할게, 따라해줘!</span></div></div>
      <p style="font-size:13.2px;line-height:1.6;color:#4c5561;margin-top:11px">워치 기록으로 앉은 지 <b style="color:#b65317;font-weight:600">52분째</b>예요.</p><p style="font-size:10.3px;line-height:1.6;color:#4c5561;text-decoration:underline;margin:11px 0">왜 제안했나요?</p>
      <div style="display:flex;gap:3.3px"><span class="b" style="flex:1;height:39.6px;border:.8px solid #cdd2d9;border-radius:9.9px;font-size:13.2px">지금은 안 돼</span><span class="b pt" style="flex:1;height:39.6px;border-radius:9.9px;font-size:13.2px">같이 할래</span></div></div>
      <div style="position:absolute;left:107px;top:90px;width:230px;height:110px;border-radius:26.6px;background:linear-gradient(270deg,#fff 45%,#fffaf2);box-shadow:0 5px 20px #ffad4640;display:flex;align-items:center"><img src="img/pray.png" alt="" style="width:69px;height:87px;object-fit:contain;margin:0 24.75px 0 27.5px"><div style="line-height:1.55;white-space:nowrap"><span style="font-size:16.6px;color:#646d79">작업중</span><br><b style="font-size:27.5px;font-weight:600;color:#ff640a">52분째</b></div></div>`,
    dots(3), '일하는 내 곁을 지켜주고,<br>휴식이 필요할 때는 조심스럽게 제안해요.', two(3)],
  4: () => [`<img src="${I('cc96ec5d2a142fcc')}" alt="" style="position:absolute;left:55.5px;bottom:-117px;width:529px;height:218px;mix-blend-mode:multiply"><img src="img/pray.png" alt="" style="position:absolute;left:217px;top:21px;width:206px;height:258px;object-fit:contain">`,
    '', '일만 하느라 지쳐버린 나,<br>오늘부터는 일뿐만 아니라<br>나의 내면까지 소중히 대해보세요.', `<button class="b L pt" style="width:320px" data-a="go:photo">시작하기</button>`]};
function splash(n){ const [g, d, t, b] = SP[n](); return `<section class="card sp">${warm}<div class="spb"><div class="spg">${g}</div><div style="display:flex;flex-direction:column;align-items:center;gap:40px"><div>${d}<div class="spt">${t}</div></div>${b}</div></div></section>`; }
const stepper = (a, sub) => `<div class="step"><span class="${a === 1 ? 'on' : ''}">작은 나 만들기</span><span class="${a === 2 ? 'on' : 'off'}">휴식 제안 설정</span></div><div class="sub">${(a === 1 ? ['캐릭터 만들기','이름 짓기'] : ['휴식 데이터','알림 받을 곳']).map((s, i) => `<span class="${i === sub ? 'on' : i > sub ? 'off' : ''}">${s}</span>`).join('')}</div>`;

const HAIR = [['hair_10','긴 생머리',56.46,65.85,8.1],['hair_03','긴 웨이브',60.74,54.37,9.5],['hair_02','프렌치 단발',54.92,60.19,7],['hair_09','반묶음',54.1,40.87,17],['hair_04','높은 포니테일',57.98,41.58,16.1],['hair_05','양갈래 땋은 머리',50.04,37.8,18],['hair_01','가운데 가르마',50.04,37.8,18],['hair_08','웨이브 숏컷',56.46,65.85,8.1],['hair_07','사이드 픽시',56.46,65.85,8.1],['hair_06','탑 번'],['hair_11','양쪽 번'],['hair_12','몽글 컬'],['','없음']];
const OPT = {hair:HAIR, eyes:[['eyes_03','반쯤 뜬 눈'],['eyes_02','감은 눈']], glasses:[['glasses_01','동그란 안경'],['','없음']],
  top:[['top_07','차콜 맨투맨'],['top_01','크림 티셔츠'],['top_02','애시 블루 맨투맨'],['top_03','클레이 래글런'],['top_04','세이지 카라 셔츠'],['top_05','라벤더 후드'],['top_06','캐러멜 조끼']],
  jacket:[['jacket_01','네이비 셔츠 재킷'],['jacket_02','모브 가디건'],['jacket_03','올리브 숏 코트'],['jacket_04','오트 롱 코트'],['jacket_05','세이지 바람막이'],['jacket_06','라일락 점퍼'],['','없음']],
  pants:[['pants_01','오트 치노'],['pants_02','슬레이트 데님'],['pants_03','올리브 일자바지'],['pants_04','스톰 조거'],['pants_05','로즈 반바지'],['pants_06','아이보리 와이드']],
  shoes:[['shoes_01','크림 스니커즈'],['shoes_02','네이비 캔버스화'],['shoes_03','로즈 스트랩'],['shoes_04','월넛 로퍼'],['shoes_05','허니 첼시 부츠'],['shoes_06','세이지 러닝화']],
  acc:[['acc_02','라일락 머리띠'],['acc_04','로즈 리본'],['acc_05','네이비 비니'],['acc_06','세이지 버킷햇'],['acc_07','캐러멜 캡'],['acc_08','크로스백'],['','없음']]};
const TABS = [['hair','머리'],['eyes','눈'],['glasses','안경'],['top','상의'],['jacket','겉옷'],['pants','하의'],['shoes','신발'],['acc','소품']];
if (!SEG || SEG === 1) Object.values(OPT).flat().forEach(o => { if (o[0]) new Image().src = `char/${o[0]}.png`; });   // 고를 때 늦게 뜨지 않게 미리 받아 둔다
/* 617×900 그림에서 실제로 그려진 자리 [왼쪽, 위, 너비, 높이]: 썸네일을 이 부분만 잘라 보여준다 */
const BOX = {acc_02:[116,59,385,255],acc_04:[379,102,139,120],acc_05:[98,14,421,258],acc_06:[84,14,448,240],acc_07:[99,13,419,263],acc_08:[217,440,208,190],hair_06:[114,5,390,355],hair_11:[68,26,482,317],hair_12:[81,36,454,325],jacket_01:[107,407,403,269],jacket_02:[115,408,387,266],jacket_03:[114,409,389,274],jacket_04:[97,405,423,316],jacket_05:[115,409,387,283],jacket_06:[109,411,399,254],pants_01:[165,618,287,173],pants_02:[164,619,289,174],pants_03:[165,618,288,175],pants_04:[164,618,289,175],pants_05:[168,618,282,126],pants_06:[162,618,293,175],shoes_01:[160,756,298,85],shoes_02:[160,756,298,86],shoes_03:[161,758,296,83],shoes_04:[160,755,297,87],shoes_05:[162,728,293,115],shoes_06:[160,754,297,88],top_01:[135,408,347,252],top_02:[122,407,373,253],top_03:[121,409,375,251],top_04:[135,411,348,249],top_05:[121,408,374,252],top_06:[120,410,376,250],top_07:[122,407,373,253]};
function thumb(tab, o){ if (!o[0]) return `<img src="${I('b9c250de05b48d05')}" alt="" style="width:36px;left:22px;top:20px">`;
  const c = BOX[o[0]]; if (c){ const k = Math.min(72/c[2], 60/c[3], .42); return `<span style="position:absolute;left:${40 - c[2]*k/2}px;top:${38 - c[3]*k/2}px;width:${c[2]*k}px;height:${c[3]*k}px;overflow:hidden"><img src="char/${o[0]}.png" alt="" style="width:${617*k}px;left:${-c[0]*k}px;top:${-c[1]*k}px"></span>`; }
  if (tab !== 'hair') return `<img src="char/${o[0]}.png" alt="" style="width:150px;left:-35px;top:${tab === 'eyes' ? -42 : -42}px">`;
  const pony = o[0] === 'hair_04', [, , w, h, t] = o;
  return `<span style="position:absolute;left:${40 - w/2}px;top:${t - 6}px;width:${w}px;height:${h}px;overflow:hidden"><img src="char/${o[0]}.png" alt="" style="left:${pony ? -11.63 : -17.57}%;top:0;width:${pony ? 116.28 : 135.14}%;height:${pony ? 161.29 : 181.82}%"></span>`; }
const READ = ['hair','eyes','glasses'];   // 사진에서 읽는 부분
const photoPick = {...WEAR, hair:'hair_01', eyes:'eyes_03', glasses:'glasses_01'};
function customize(){ const p = !S.manual;
  return `<section class="card lg"><div class="lp"><div style="position:absolute;left:96px;top:174px">${chr(288.047, 420, me())}</div><button class="reset" data-a="reset">${im('916e9f07e8202282')}${p ? '처음 모습으로' : '처음부터 다시'}</button></div>
  <div class="rp">${stepper(1, 0)}<h1 class="t32">${p ? '짠! 닮지 않은 부분은 직접 수정해주세요.' : '나를 닮은 모습으로 직접 만들어 보세요.'}</h1>
  <div class="seg" role="tablist">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${S.tab === k}" class="${S.tab === k ? 'on' : ''}" data-a="tab:${k}">${l}</button>`).join('')}</div>
  <div class="opts ${OPT[S.tab].length > 10 ? 'tight' : ''}">${OPT[S.tab].map(o => `<button class="opt ${S[S.tab] === o[0] ? 'on' : ''}" aria-pressed="${S[S.tab] === o[0]}" data-a="pick:${o[0]}"><span class="th">${thumb(S.tab, o)}</span>${p && READ.includes(S.tab) && photoPick[S.tab] === o[0] ? '<span class="ph">사진</span>' : ''}${S[S.tab] === o[0] ? `<span class="ck">${im('0a4fc413ba9df3d1')}</span>` : ''}${o[1]}</button>`).join('')}</div>
  <div class="foot"><button class="b M txt" data-a="go:photo">${p ? '다른 사진으로 하기' : '사진으로 만들기'}</button><button class="b M pri w160" data-a="go:name">이대로 하기</button></div></div></section>`; }
const DATA = [['c0dd52ffb95375af','장시간 연속 작업','너무 오래 쉬지 않고 일하면 알려드려요.'],['2304e9e19d602067','햇빛 보기','햇빛을 오래 못 봤다면 산책을 추천해요.'],['47d69c92c8855542','신체적인 부담','심박수나 혈압에 큰 변화가 있으면 알려드려요.'],['c76f2d3fb5599e20','과도한 무수면','수면과 일정을 보고 쉬어야 할 때를 알려드려요.']];
const tg = (on, c = '') => `<span class="tg ${c} ${on ? 'on' : ''}"></span>`;
const SCR = {
  photo: () => `<section class="card lg"><div class="inner"><div class="phc"><div><h1 class="t32">사진 한 장으로<br>나를 닮은 작은 나를 만들어요</h1><p>사진 속 머리 모양·눈매·안경을 읽어서 처음 모습을 정해 드려요.<br>닮지 않은 부분은 다음 단계에서 그 부분만 고치면 돼요.</p></div><div class="btns"><button class="b L pri" data-a="photo">파일 가져오기</button><button class="b L txt" data-a="manual">직접 만들기</button></div></div></div></section>`,
  making: () => { const o = (h, x, y, w) => `<img class="orb" src="${I(h)}" alt="" style="left:${240+x}px;top:${384+y}px;width:${w}px">`, k = (h, x, y, w, d) => `<img class="spk" src="${I(h)}" alt="" style="left:${240+x}px;top:${384+y}px;width:${w}px;animation-delay:${d}s">`;
    return `<section class="card lg"><div class="lp">${o('315942b98a212690',36,-58,520)}${o('c028feb36d8f41ad',-55,75,440)}${o('d2a9c06ee4826655',59,46,360)}<img src="${I('92dc7dc2c922c11e')}" alt="" style="position:absolute;left:120px;top:209px;width:240px;height:350px">${k('dee7b71b7b768c3f',94,110,32,0)}${k('4c36ac7b691c0c67',-95,41,36,.4)}${k('853296db8c607291',130,-85,40,.8)}</div>
    <div class="rp">${stepper(1, 0)}<p class="t32 ell" style="margin:auto 0;color:#646d79" role="status">작은 나가<br>만들어지고 있어요<i>.</i><i>.</i><i>.</i></p></div></section>`; },
  customize,
  name: () => `<section class="card lg"><div class="lp"><div style="position:absolute;left:96px;top:174px">${chr(288.047, 420, me())}</div></div><div class="rp">${stepper(1, 1)}<h1 class="t32">앞으로 뭐라고 부를까요?</h1><input class="inp" id="nm" style="margin-top:40px" maxlength="12" aria-label="작은 나의 이름" placeholder="이름을 입력해 주세요" value="${esc(S.name)}" autocomplete="off"><div class="foot"><button class="b L quat w160" data-a="go:customize">이전</button><button class="b L pri w160" id="nmGo" data-a="named" ${S.name.trim() ? '' : 'disabled'}>다음</button></div></div></section>`,
  settings: () => `<section class="card lg"><div class="rp full">${stepper(2, 0)}<h1 class="t32">어떤 데이터로 휴식을 제안할까요?</h1><p class="lead">데이터를 찾지 못하면 일부 휴식 제안을 드릴 수 없어요.<br>처음에는 모든 데이터를 허용하는 것을 추천해요.</p><div class="g2">${DATA.map((d, i) => `<button class="sc ${S.data[i] ? '' : 'off'}" role="switch" aria-checked="${!!S.data[i]}" data-a="data:${i}"><span class="ic">${im(d[0])}</span><span class="tx"><span class="h18">${d[1]}</span><span class="c14" style="display:block">${d[2]}</span></span>${tg(S.data[i])}</button>`).join('')}</div><div class="foot"><button class="b L pri w160" data-a="go:notify">다음</button></div></div></section>`,
  notify: () => `<section class="card lg"><div class="rp full">${stepper(2, 1)}<h1 class="t32">자리를 비우고 쉴 때,<br>돌아올 시간은 어디로 알려드릴까요?</h1><div class="g3">${[['지금 사용중인 화면','noti_desk',0,-19,373,'기기 연결 없이 데스크탑에서 알려드려요.'],['iPhone','noti_phone',-23,-21,421,'핸드폰 잠금화면의 알림으로 알려드려요.'],['Apple Watch','noti_watch',13,0,346,'워치의 햅틱과 알림으로 알려드려요.']].map((c, i) => `<button class="nc" role="radio" aria-checked="${S.noti === i}" data-a="noti:${i}"><span class="top"><span style="flex:1"><span class="h18" style="display:block">${c[0]}</span><span class="c14" style="display:block">${c[5]}</span></span>${tg(S.noti === i)}</span><span class="pic"><img src="img/${c[1]}.png" alt="" style="left:${c[2]}px;top:${c[3]}px;width:${c[4]}px"></span></button>`).join('')}</div><div class="foot"><button class="b L sec w160" data-a="go:settings">이전</button><button class="b L pri w160" data-a="go:home">다음</button></div></div></section>`,
  home, work};

/* ── 하루 시작 ── */
const PER = ['1번','2번','3번','5번','필요할 때마다'];
const DAYS = [   // 이름, 색, 그림 높이, 시간당 횟수 기본값, 긴 휴식 기본값, 하는 말, 긴 휴식 안내
  ['전력질주하는 하루','255,84,62',64,0,false,'많이 바쁜 날이구나! 오늘은 한 번씩 스트레칭만 같이 해보자.','오늘은 많이 바쁜 날이니 꺼두는 걸 추천해요'],
  ['뛰어다니는 하루','255,113,62',74,0,false,'바쁜 날이네. 짧게라도 꼭 쉬어 가자.','오늘은 바쁜 날이니 꺼두는 걸 추천해요'],
  ['바쁘게 걷는 하루','255,172,62',72,0,false,'적당히 바쁜 날이네. 틈 날 때마다 잠깐씩 쉬어 가자.','오늘은 바쁜 날이니 꺼두는 걸 추천해요'],
  ['천천히 걷는 하루','255,213,62',73,1,true,'여유가 조금 있네. 길게도 한 번 쉬어 보자.','오늘은 여유가 있으니 켜두는 걸 추천해요'],
  ['여유로운 하루','255,245,62',77,2,true,'여유로운 날이네. 쉬고 싶을 때 마음껏 쉬자.','오늘은 여유로운 날이니 켜두는 걸 추천해요']];
function home(){ const d = S.day, pk = d >= 0, x = VIEW.det;
  return `<section class="card lg home ${pk ? 'picked' : ''}"><div class="bg1"></div><div class="bg2"></div><img class="win" src="img/window.png" alt=""><p class="date">12월 1일 (화)</p>
  <div class="hi"><img class="pic" src="img/homeme.png" alt=""><div><b>${esc(nm())}</b><p>${pk ? DAYS[d][5] : '좋아! 오늘도 잘 쉬고,<br>열심히 일하자!'}</p></div></div>
  <div class="hc"><h1>오늘은 어떤 하루가 될 것 같나요?</h1><p class="s">휴식을 권하는 횟수를 조정할게요</p><div class="days" role="radiogroup">${DAYS.map((v, i) => `<button class="day ${i === d ? 'on' : ''}" role="radio" aria-checked="${i === d}" style="--g:rgb(${v[1]})" data-a="day:${i}"><span class="im"><img src="img/day${i+1}.png" alt="" style="height:${v[2]}px"></span><span>${v[0]}</span></button>`).join('')}</div>
  <div class="sl">${DAYS.map((v, i) => `<i class="${i === d ? 'on' : ''}" style="left:${72.5 + i*161}px"></i>`).join('')}</div>
  ${pk ? `<button class="det" data-a="det"><b>세부 설정 ${im('c3ddb65997d0d81f')}</b><span>${per()} 권해요 · 10분 이상의 휴식을 ${S.longOn ? '제안해요' : '제안하지 않아요'}</span></button>` : '<div class="det none">하루를 고르면 휴식을 얼마나 권할지 여기에 보여요</div>'}
  <button class="go" data-a="start">할 일 시작하기 <img src="${I('677ef82c311d5325')}" width="20" alt=""></button></div>
  ${pk && x ? `<div class="detx"><b data-a="det">세부 설정 ${im('fed8a93b2a526b20')}</b><div class="it"><div class="r"><div><p class="m16">1시간에 권하는 횟수</p><p class="m13">‘${DAYS[d][0]}’는 ${PER[DAYS[d][3]]}이 기본이에요</p></div><div class="pills">${PER.map((t, i) => `<button class="${S.per === i ? 'on' : ''}" data-a="per:${i}">${t}</button>`).join('')}</div></div><hr><div class="r"><div><p class="m16">10분 이상의 긴 휴식 제안</p><p class="m13">${DAYS[d][6]}</p></div><button data-a="longOn" role="switch" aria-checked="${S.longOn}" aria-label="긴 휴식 제안">${tg(S.longOn)}</button></div></div></div>` : ''}
  <aside class="todo"><h2>오늘 할 일</h2><ul>${S.todo.map((t, i) => `<li><input data-t="${i}" aria-label="할 일" value="${esc(t[0])}" placeholder="할 일을 적어주세요"><button data-a="tdel:${i}" aria-label="할 일 삭제">${im('3d28e09449121a50')}</button></li>`).join('')}</ul><button class="add" data-a="tadd" aria-label="할 일 추가">${im('0f5d0fd28a179a12')}</button></aside></section>`; }

/* ── 업무 과제 창: 1차 원본과 같은 문항과 모양 ── */
const TW = window.TW, TWP = window.TWP, TWH = window.TWH;
function twHTML(){ const it = TW[U.i];
  const side = TWP.map((p, k) => { const tot = TW.filter(x => x.part === k).length, dn = U.done.filter(j => TW[j].part === k).length; return `<div class="twp ${it && it.part === k ? 'on' : ''} ${dn === tot ? 'fin' : ''}"><span>${p}</span><span>${dn}/${tot}</span></div>`; }).join('');
  const back = `<button class="twback" data-a="twBack" ${U.done.length ? '' : 'disabled'}>이전으로</button>`;
  const body = !it ? `<div class="twkind">모든 업무 완료</div><div class="twq">준비한 업무를 모두 끝냈어요.</div><div class="twfoot">${back}</div>` :
   `<div class="twkind">${TWP[it.part]} · ${U.done.filter(j => TW[j].part === it.part).length + 1}번째</div><div class="twq">${it.q}</div><div class="twsrc">${esc(it.src)}</div>
    ${it.chips ? `<div class="twstep"><i>1</i>분류를 하나 골라 주세요</div><div class="twchips">${it.chips.map(c => `<button data-a="twChip:${c}" class="${U.chip === c ? 'on' : ''}"><b>${c}</b><small>${TWH[c]}</small></button>`).join('')}</div><div class="twstep"><i>2</i>새 파일 이름을 써 주세요<span>‘분류_사진 내용’ 순서로 짧게 · 예: 디테일_자개단추</span></div>` : ''}
    ${it.area ? `<textarea class="twans" id="twIn" placeholder="여기에 써 주세요">${esc(U.draft)}</textarea>` : `<input class="twans" id="twIn" value="${esc(U.draft)}" placeholder="${it.ph || '여기에 써 주세요'}" autocomplete="off" spellcheck="false">`}
    <div class="twfoot">${back}<span class="twnote"></span><button class="twgo" id="twDone" data-a="twDone" disabled>항목 완료</button></div>`;
  return `<div class="tw" id="tw"><div class="twh"><b>쇼핑몰 상세페이지 납품 준비</b><span class="twcnt">${U.done.length} / ${TW.length} 완료</span><span class="twtm" id="twTm"></span></div><div class="twbody"><div class="twside">${side}<div class="twmemo">클라이언트에게 오늘 안에 넘겨야 하는 작업이에요.</div></div><div class="twmain">${body}</div></div></div>`; }
function twReady(){ const it = TW[U.i], b = q('#twDone'), n = q('#tw .twnote'); if (!it || !b) return; const len = U.draft.trim().length; b.disabled = !(len >= it.min && (!it.chips || U.chip));
  n.textContent = it.chips && !U.chip ? '① 분류를 먼저 골라 주세요' : len < it.min ? `${it.chips ? '② 파일 이름을 ' : ''}${it.min}자 이상 써 주세요 · 지금 ${len}자` : '다 됐어요. ‘항목 완료’를 눌러 주세요'; n.classList.toggle('ok', !b.disabled); }
function twBind(focus){ const el = q('#twIn'); if (!el) return; let wait = false;
  el.addEventListener('input', () => { const now = Date.now(); U.draft = el.value; if (!U.lastKey || now - U.lastKey > 20000) log('typing_start', `${TWP[TW[U.i].part]} #${U.i+1}`); U.lastKey = now;
    if (U.resumeAt){ log('resume_first_input', `${U.resumeFrom} ${((now - U.resumeAt)/1000).toFixed(1)}s`); U.resumeAt = 0; } twReady(); });
  const fin = () => { U.draft = el.value; twReady(); const b = q('#twDone'); if (b && !b.disabled) b.click(); };
  el.addEventListener('keydown', e => { if (e.key !== 'Enter' || TW[U.i].area) return; if (e.isComposing || e.keyCode === 229){ wait = true; return; } e.preventDefault(); fin(); });
  el.addEventListener('compositionend', () => { if (wait){ wait = false; setTimeout(fin, 0); } });
  twReady(); if (focus) el.focus(); }
const twRefresh = f => { const w = q('#tw'); if (w){ w.outerHTML = twHTML(); twBind(f); clock(); } };
const mm = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function clock(){ const e = q('#twTm'); if (e){ const l = 1320 - (Date.now() - t0)/1000; e.textContent = l > 0 ? '납품까지 ' + mm(l) : '납품 시간이 지났어요 · 진행자 안내를 기다려 주세요'; } }

/* ── 업무 화면과 위젯 ── */
const bar = () => `<div class="mb"><div><svg width="15" height="18" viewBox="0 0 15 18" fill="#111" aria-hidden="true"><path d="M12.2 9.5c0-2 1.6-2.9 1.7-3-1-1.400-2.400-1.600-2.900-1.600-1.300-.1-2.400.7-3 .7s-1.600-.7-2.600-.7C4 5 2.700 5.800 2 7c-1.500 2.500-.4 6.300 1 8.300.7 1 1.500 2.100 2.600 2.100s1.400-.7 2.700-.7 1.600.7 2.700.6c1.100 0 1.800-1 2.500-2 .8-1.200 1.100-2.300 1.100-2.300s-2.400-.9-2.400-3.500zM10.200 3.500c.5-.7.9-1.600.8-2.500-.8 0-1.800.5-2.300 1.200-.5.6-1 1.500-.8 2.400.8.100 1.700-.4 2.300-1.100z"/></svg><b>작업 프로그램</b><span>파일</span><span>편집</span><span>보기</span><span>윈도우</span><span>도움말</span></div><div><button class="pill red" data-a="pill" aria-label="작은 나 열기">${im('87e8e2cd912ea4ff').replace('<img', '<img style="width:28px;height:22px"')}</button><span>12월 1일 (화) 오후 2:41</span></div></div>`;
function work(){ return `<div class="work">${bar()}${twHTML()}<div id="wg"></div><div id="ovl"></div></div>`; }
const face = () => `<span><img src="img/pray.png" alt=""></span>`;
const exh = '<img class="exh bob" src="img/exhausted.png" alt="지친 작은 나">';
const WORKED = `<span class="wk">${im('a1dd089468ea810f')}연속 작업 3시간째</span>`;
const ASKED = [['', `잠깐 쉬고 오는 건 어때?<br>더 능률이 오를 수도 있어.${WORKED}`], ['me', '나중에 쉴게'], ['', '언제 쉴까?']];
const LOG = [];                           // 작은 나와 나눈 말
const bubbles = () => LOG.map(m => `<p class="${m[0]}">${m[1]}</p>`).join('');
const quick = () => `<div class="qk"><button data-a="say:이거만 끝나고">이거만 끝나고</button><button data-a="say:30분 뒤에">30분 뒤에</button></div>`;
const chatIn = () => `<div class="ia">${LOG.length && LOG[LOG.length-1][1].includes('언제 쉴까') ? quick() : ''}<div class="ib"><input id="ci" aria-label="작은 나에게 말하기" placeholder="작은 나에게 말하기" autocomplete="off"><button data-a="send" aria-label="보내기">${im('4931f3c481f36aee')}</button></div></div>`;
const NAV = [['me','작은 나','b1277b8babe3dc8c','4f73657697da12d5'],['track','트래킹','9553ef30cae1e49b','8cd8dc737ed61656'],['rest','휴식','1170226758622368','767cd415f1d94cee'],['todo','할 일','511ac8ea4bfd9fac','36096247f14e824c']];
const KINDS = [['breath','심호흡하기','30초','pray'],['eye','눈 감기','20초','eyesclosed'],['stretch','기지개','30초','stretch'],['long','10분 쉬기','10분','doorout']];
const kcards = () => KINDS.map(k => `<button class="rk" data-a="rest:${k[0]}"><b>${k[1]}</b><small>${k[2]}</small>${k[0] === 'stretch' ? '<em>추천</em>' : ''}<img src="img/${k[3]}.png" alt=""></button>`).join('');
const ddPer = () => `<button class="dd ${VIEW.ddm === 'per' ? 'op' : ''}" data-a="dd:per">${PER[S.per]} ${im('c3ddb65997d0d81f')}</button>${VIEW.ddm === 'per' ? `<div class="ddm">${PER.map((t, i) => `<button class="${S.per === i ? 'on' : ''}" data-a="per:${i}">${t}${S.per === i ? im('d2c96d0b169141c1') : ''}</button>`).join('')}</div>` : ''}`;
const ST = ['시작 전','진행 중','완료'];
const todoRows = () => S.todo.map((t, i) => `<div class="tk ${t[1] === 2 ? 'done' : ''}"><input data-t="${i}" aria-label="할 일" value="${esc(t[0])}" placeholder="할 일을 적어주세요"><button class="dd ${t[1] === 1 ? 'ing' : ''} ${VIEW.ddm === 't'+i ? 'op' : ''}" data-a="dd:t${i}">${ST[t[1]]} ${im(t[1] === 1 ? 'db1b6534d6c576ca' : 'c3ddb65997d0d81f')}</button>${VIEW.ddm === 't'+i ? `<div class="ddm">${ST.map((s, k) => `<button class="${t[1] === k ? 'on' : ''}" data-a="st:${i}:${k}">${s}${t[1] === k ? im('d2c96d0b169141c1') : ''}</button>`).join('')}</div>` : ''}</div>`).join('');
const range = (id, v, a, b) => `<input type="range" id="${id}" min="${a}" max="${b}" value="${v}" style="--p:${(v-a)/(b-a)*100}%" aria-label="쉴 시간">`;
let restMin = 10, moreMin = 5, kind = '', lastWhat = '';
const x = a => `<button class="rx" data-a="${a}" aria-label="닫기">${im('a532da8ae9b42f4e')}</button>`;
const hd = () => `<span class="hd" data-hd title="끌어서 크기 바꾸기">${im('f0ed004b1ee5ba9b')}</span>`;
const chh = () => `<div class="chh"><div class="l"><button class="rb" data-a="chatBig" aria-label="크게 보기">${im('0ca378dd52b69c6b')}</button><span class="nm">${face()}${esc(nm())}</span></div><button class="rb" data-a="wx" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></div>`;
const chat0 = () => chh().replace(/<button class="rb" data-a="chatBig".*?<\/button>/, '');   // 이미 큰 채팅에는 크게 보기가 없다
const nav = tab => `<nav class="nav"><div>${NAV.map(v => `<button class="${tab === v[0] ? 'on' : ''}" data-a="nav:${v[0]}"><span>${im(tab === v[0] ? v[3] : v[2])}</span>${v[1]}</button>`).join('')}</div><button class="${tab === 'end' ? 'on' : ''}" data-a="nav:end"><span>${im('a971d94ade17bab1')}</span>일과 끝</button></nav>`;
const PANEL = {
  me: () => `<div class="pn chat">${chat0()}<div class="log">${bubbles() || '<p>안녕! 오늘은 어때?<br>쉬고 싶으면 언제든 말해줘.</p>'}</div>${chatIn()}</div>`,
  track: () => `<div class="pn g"><div class="ph1"><b class="h18">오늘의 트래킹</b><button class="rb" data-a="wx" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></div><div class="sum"><div class="p"><img src="img/run.png" alt=""></div><div><h4>건강한 달리기</h4><dl><div><dt>작업중</dt><dd>52분째</dd></div><div><dt>마지막 쉼</dt><dd>36분 전</dd></div></dl></div></div><div class="flh">최근 흐름<button class="more" data-a="more">더보기${im('c3ddb65997d0d81f')}</button></div>${[['7a7d5c7b19604ba6','작업 속도','20분 전보다 느려졌어요','−18%'],['bfc17af98adf1356','몸 신호','심박 변이가 평소보다 낮아요','낮음'],['71b35ca3cdf513c6','연속 작업','평소보다 길게 이어지는 중','1시간 52분']].map(f => `<div class="fi">${im(f[0])}<div><b>${f[1]}</b><small>${f[2]}</small></div><em>${f[3]}</em></div>`).join('')}</div>`,
  rest: () => `<div class="pn"><div class="ph1"><b class="h18">휴식</b><button class="rb" data-a="wx" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></div><div class="rw" style="margin-top:8px"><div><p class="l14">시간당 제안 횟수</p><p class="s12">1시간동안 권하는 횟수에요</p></div><span>${ddPer()}</span></div><div class="rw"><div><p class="l14">긴 휴식 제안</p><p class="s12">10분 이상의 긴 휴식을 제안해요</p></div><button data-a="longOn" role="switch" aria-checked="${S.longOn}" aria-label="긴 휴식 제안">${tg(S.longOn, 's')}</button></div><div class="hr"></div><b class="l14" style="font-size:16px">우리 어떻게 쉴까?</b><div class="rg">${kcards()}</div><div class="hr"></div><div class="lab">시간 정해서 쉬기<span id="rv">${restMin}분</span></div>${range('rr', restMin, 1, 30)}<div class="mm"><span>1분</span><span>30분</span></div><button class="b S sec" style="width:100%;margin-top:auto" data-a="free">쉬러 가기</button></div>`,
  todo: () => `<div class="pn g"><div class="ph1" style="margin-bottom:8px"><b class="h18">오늘의 할 일</b><button class="rb" data-a="wx" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></div>${todoRows()}<button class="fab" data-a="tadd" aria-label="할 일 추가">${im('6978c9160c942ff4')}</button></div>`,
  end: () => `<div class="pn g"><div class="ph1"><b class="h18">일과 끝</b><button class="rb" data-a="wx" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></div><div style="margin:auto;text-align:center"><img src="img/diary.png" alt="" style="height:150px;margin:0 auto 16px"><p class="h18">오늘도 수고했어!</p><p class="c14">마치기 전에 남은 일을 한번 볼까?</p><button class="b S sec" style="margin-top:20px" data-a="stage:2:todo">남은 일 보기</button></div></div>`};
function stage3(){ const c = VIEW.col, last = LOG.length ? LOG[LOG.length-1][1].replace(/<br>/g, ' ') : '쉬고 싶으면 언제든 말해줘.', chev = im('824ff3e5455d1f29');
  return `<div class="w3"><div class="L"><div class="s3"><div class="p"><img src="img/run.png" alt=""></div><div><h3>건강한 달리기</h3><dl><div><dt>작업중</dt><dd>52분째</dd></div><div><dt>마지막 쉼</dt><dd>36분 전</dd></div></dl></div></div>
  <div class="box"><div class="hh"><b class="h18">최근 흐름</b><button class="more" data-a="more">더보기${im('c3ddb65997d0d81f')}</button></div><div class="f3">${[['7a7d5c7b19604ba6','작업 속도','20분 전보다 느려요','−18%'],['bfc17af98adf1356','몸 신호','심박수가 낮아요','낮음'],['71b35ca3cdf513c6','연속 작업','평소보다 길어요','1시간 52분']].map(f => `<div>${im(f[0])}<b>${f[1]}</b><small>${f[2]}</small><em>${f[3]}</em></div>`).join('')}</div></div>
  <div class="box"><div class="hh"><b class="h18">오늘의 휴식</b><div class="opt2"><div>시간당 제안 횟수 ${ddPer()}</div><div>긴 휴식 제안 <button data-a="longOn" role="switch" aria-checked="${S.longOn}" aria-label="긴 휴식 제안">${tg(S.longOn, 's')}</button></div></div></div><div class="rg">${kcards()}</div></div></div>
  <div class="R"><div class="box" style="${c.chat ? 'flex:1;min-height:0;padding:24px 12px 12px;display:flex;flex-direction:column' : ''}"><button class="ac ${c.chat ? '' : ''}" style="${c.chat ? 'padding:0 12px' : ''}" data-a="col:chat" aria-expanded="${c.chat}"><b class="h18">작은 나와 채팅</b>${chev}</button>${c.chat ? `<div class="log" style="padding:12px 8px">${bubbles() || '<p>안녕! 오늘은 어때?<br>쉬고 싶으면 언제든 말해줘.</p>'}</div>${chatIn()}` : `<div class="pv"><span>${last}</span><small>방금</small></div>`}</div>
  <div class="box" style="${c.todo ? 'flex:1;min-height:0;overflow:auto;padding-bottom:56px' : ''}"><button class="ac ${c.todo ? '' : 'up'}" data-a="col:todo" aria-expanded="${c.todo}"><b class="h18">오늘의 할 일</b>${chev}</button>${c.todo ? `<div style="margin-top:12px">${todoRows()}</div><div class="acts"><button data-a="tadd" aria-label="할 일 추가">${im('1de8d242c7a2125c')}</button></div>` : ''}</div></div>${hd()}</div>`; }
function card(){ const P = VIEW.prop;
  if (P === 'near') return `<div class="ty glass"><i></i><i></i><i></i></div>`;
  if (P === 'ask') return `<div class="cta glass"><p class="m">잠깐 쉬고 오는 건 어때?<br>더 능률이 오를 수도 있어.${WORKED}</p><div class="bs"><button class="b S" style="background:#f9fafb" data-a="later">나중에 쉴게</button><button class="b S pt f1" data-a="accept">10분 쉬자</button></div></div>`;
  if (P === 'later') return VIEW.big ? `<div class="cta chb">${nav('me')}<div class="chs">${chat0()}<div class="log">${bubbles()}</div>${chatIn()}</div>${hd()}</div>` : `<div class="cta" style="top:0"><div class="chs">${chh()}<div class="log">${bubbles()}</div>${chatIn()}</div>${hd()}</div>`;
  if (P === 'dim') return `<div class="cta glass"><div class="m"><h3>지금은 쉬는 중이야<button data-a="dimX" aria-label="닫기">${im('43bf1324dbcb6e4c')}</button></h3><div class="rp9"><i style="width:${slSec ? rested()/slSec*100 : 0}%"></i></div><div class="rt"><span id="rt">${restTxt()}</span><button data-a="eye" aria-pressed="${!!VIEW.noT}" aria-label="시간 숨기기" class="${VIEW.noT ? 'off' : ''}">${im('4e4b3bd85c05951d')}</button></div></div><div class="bs"><button class="b S f1" style="background:#f9fafb" data-a="wake">일하러 가기</button><button class="b S sec f1" data-a="sleep">화면 어둡게 하기</button></div></div>`;
  if (P === 'back') return `<div class="cta glass"><div class="m"><h3>${VIEW.early ? '잘 쉬고 왔어?' : lastWhat + ' 다 됐어!'}</h3>${MEMO ? `다음 할일<br><b class="ell1">${esc(MEMO)}</b>` : '이어서 천천히 시작해 볼까?'}</div><div class="bs"><button class="b S f1" style="background:#fff" data-a="moreAsk">조금 더 쉬기</button><button class="b S pt f1" data-a="resume">시작하기</button></div></div>`;
  if (P === 'more') return `<div class="cta glass"><div class="m mo"><h3>얼마나 더 쉴 거야?</h3><span class="tip" id="mt" style="left:${tipX(moreMin)}px">${moreMin}분</span>${range('mr', moreMin, 1, 15)}</div><div class="bs"><button class="b S f1" style="background:#fff" data-a="moreBack">뒤로 가기</button><button class="b S pt f1" id="mg" data-a="moreGo">${moreMin}분 쉬기</button></div></div>`;
  return ''; }
const tipX = v => 29.5 + (v-1)/14*211;
function widget(){ const w = q('#wg'); if (!w) return; const n = VIEW.stage, keep = document.activeElement && document.activeElement.id === 'ci' ? q('#ci').value : null;
  w.className = (n === 3 ? 'c3' : '') + (VIEW.closed ? ' hide' : '') ; w.style.transform = VIEW.pos && n !== 3 ? `translate(${VIEW.pos[0]}px,${VIEW.pos[1]}px)` : '';
  const P = VIEW.prop, tired = ['near','ask'].includes(P);
  const h = P ? `<div class="w1 ${P === 'ask' ? 'prop' : ''}"><div class="bg"></div><div class="glow"></div>${tired ? exh : P === 'later' ? '' : '<img class="run" src="img/run.png" alt="작은 나">'}${P === 'ask' || P === 'near' ? x('px') : ''}${card()}</div>`
    : n === 1 ? `<div class="w1" data-w1><div class="bg"></div><div class="glow"></div><img class="run bob" src="img/run.png" alt="작은 나">${x('wx')}${hd()}</div>`
    : n === 2 ? `<div class="w2">${nav(VIEW.tab)}${PANEL[VIEW.tab]()}${hd()}</div>`
    : stage3();
  paint(w, h);
  const lg = w.querySelector('.log'); if (lg) lg.scrollTop = 9e9; if (keep !== null && q('#ci')){ q('#ci').value = keep; q('#ci').focus(); } mark(); }
const setProp = p => { VIEW.prop = p; VIEW.big = false; VIEW.closed = false; widget(); };
function setStage(n, tab, how){ const from = VIEW.stage; VIEW.stage = n; if (tab) VIEW.tab = tab; VIEW.prop = ''; VIEW.ddm = ''; VIEW.closed = false; if (from !== n) log('widget_stage', `${from}→${n} · ${how}`); widget(); }
const chatSize = (big, how) => { VIEW.big = big; log('widget_stage', `채팅 ${big ? '크게' : '작게'} · ${how}`); widget(); };
const busy = () => !!(VIEW.rest || VIEW.prop || VIEW.ov);

/* ── 짧은 쉼: 묻지 않고 화면에 바로 들어오고, 더블 클릭하면 꺼진다. 쉬는 동안에도 뒤 화면을 그대로 누르고 쓸 수 있다 ── */
const SH = {breath:[30,'화면을 따라서 심호흡해봐!'], eye:[20,'같이 눈 감아보자!'], stretch:[30,'쭉~ 같이 기지개 피자!']}, KO = {breath:'심호흡', eye:'눈 감기', stretch:'기지개'};
let shT = 0, shEnd = null;   // shEnd: 지금 나오는 짧은 쉼을 끝내는 함수
const shStop = () => { if (shEnd) shEnd(false, '다른 쉼 고름'); };
function short(k, why){ if (cur !== 'work' || busy()) return false; const [sec, say] = SH[k]; let left = sec;
  propose(KO[k], why); VIEW.ov = k; const started = Date.now();
  const rays = k === 'stretch' ? [[180,90,170],[420,40,120],[690,14,220],[900,70,150],[1180,30,190]].map(([l, w, h], i) => `<i class="ray" style="left:${l/14.4}%;width:${w}px;height:${h}px;--a:rgba(255,246,232,${.5 - i*.05});animation-delay:${i*.4}s"></i>`).join('') : '';
  q('#ovl').innerHTML = `<div class="ov ${k}" data-ov><div class="ed"></div>${rays}<div class="sbk"><div class="cnt"><span>${'<i></i>'.repeat(5)}</span><span id="shn">${sec}초</span></div>${k === 'breath' ? `<div class="br"><img class="cr" src="${I('5a0f129c6613b208')}" alt=""><img class="me" src="img/pray.png" alt=""></div>` : `<img class="pose" src="img/${k === 'eye' ? 'eyesclosed' : 'stretch'}.png" alt="">`}<div class="say" role="status">${say}<small>더블 클릭해서 끄기</small></div></div></div>`;
  mark();   // 위젯은 쉬는 동안에도 그대로 둔다
  const paint = () => { q('#shn').textContent = left + '초'; document.querySelectorAll('.cnt i').forEach((d, i) => d.classList.toggle('on', i <= Math.min(4, Math.floor((sec-left)/sec*5)))); }; paint();
  const end = (full, how = '더블 클릭') => { if (shEnd !== end) return; shEnd = null; document.removeEventListener('dblclick', dbl); clearInterval(shT); const s = ((Date.now() - started)/1000).toFixed(1); if (full && k === 'eye') birdSong(); if (full) choose('끝까지 함'); else choose('중간에 끔', s + '초 만에'); log('rest_end', `${KO[k]} · ${s}s · ${full ? '완료' : how}`); VIEW.ov = ''; q('#ovl').innerHTML = ''; resumed(KO[k]); widget(); const n = q('#twIn'), f = document.activeElement; if (n && (!f || f === document.body)) n.focus(); };
  const dbl = e => { if (!e.target.closest('button,input,textarea,a,#wg')) end(false); };   // 글자 고르기나 버튼 연달아 누르기로는 꺼지지 않는다
  shEnd = end; if (!SHOT) shT = setInterval(() => { if (--left <= 0) end(true); else paint(); }, 1000);
  document.addEventListener('dblclick', dbl); return true; }

/* ── 긴 쉼 ── */
function long(why){ if (cur !== 'work' || busy()) return false; VIEW.stage = 1; propose('긴 쉼', why); setProp('near'); if (!SHOT) setTimeout(() => { if (VIEW.prop === 'near') setProp('ask'); }, 2200); return true; }
const RK = [['산책하기','strechside'],['스트레칭하기','stretch'],['누워 있기','sit'],['일기 쓰기','diary'],['명상하기','meditate']];
let modMin = 10, MEMO = '';
const modX = v => 9.5 + (v-1)/14*645;
function modal(){ shStop(); kind = ''; modMin = 10; VIEW.prop = ''; VIEW.ov = 'door'; q('#wg').classList.add('hide');
  q('#ovl').innerHTML = `<div class="scrim"><div class="rm" role="dialog" aria-label="휴식 시작하기"><button class="x" data-a="mx" aria-label="닫기">${im('43bf1324dbcb6e4c').replace('<img', '<img width="32"')}</button><div class="who">${im('3c686d615a4aa32a')}<img class="in" src="${I('49248cc567cb3e99')}" alt=""><img class="c" src="img/diary.png" alt="작은 나"></div><h2>어떻게 휴식할까요?</h2><div class="mo"><span class="tip" id="dt" style="left:${modX(modMin)}px">${modMin}분</span>${range('dr', modMin, 1, 15)}</div><div class="kinds">${RK.map((k, i) => `<button data-a="kind:${i}"><img src="img/${k[1]}.png" alt="">${k[0]}</button>`).join('')}</div><input class="inp" id="memo" maxlength="80" aria-label="하고 있던 업무" placeholder="하고 있던 업무를 알려주세요 (선택)" autocomplete="off"></div></div>`; mark(); }
/* 쉬는 동안 나는 소리: A와 같은 빗소리 파일, 같은 새소리 */
let rain = null, AUD = null;
const rainOn = () => { if (SHOT) return; if (!rain){ rain = new Audio('../a/assets/sound/rain_window.mp3'); rain.loop = true; rain.volume = .5; } if (!S.mute) rain.play().catch(() => {}); };
const rainOff = () => { if (rain){ rain.pause(); rain.currentTime = 0; } };
const audOpen = () => { try { if (!AUD) AUD = new AudioContext(); if (AUD.state === 'suspended') AUD.resume(); } catch {} };
document.addEventListener('pointerdown', audOpen, true);
function birdSong(){ audOpen(); if (!AUD) return; try {
  const t0 = AUD.currentTime + 0.05, out = AUD.createGain(); out.gain.value = 0.2; out.connect(AUD.destination);
  const chirp = (t, f1, f2, d) => { const o = AUD.createOscillator(), g = AUD.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.03); };
  [[0,2600,4200,.09],[.13,2800,4400,.08],[.25,3000,4600,.07],[.7,3600,2500,.12],[.86,3400,2300,.12],[1.4,2600,4200,.09],[1.53,2800,4500,.08],[1.65,3100,4700,.07],[1.78,3300,4800,.06]].forEach(([dt,a,b,d]) => chirp(t0 + dt, a, b, d));
  log('eye_sound', '눈 감기 20초 끝 · 새소리'); } catch(e){} }
let slT = 0, slFrom = 0, slSec = 0, slMin = 10;
function startRest(min, how){ shStop(); slMin = min; slSec = min * SPM; slFrom = Date.now(); log('rest_start', `${min}분 · ${how}${kind ? ' · ' + kind : ''}`); q('#ovl').innerHTML = ''; VIEW.ov = ''; VIEW.stage = 1; VIEW.rest = true; lastWhat = min + '분이'; setProp('dim');
  clearInterval(slT); if (!SHOT) slT = setInterval(tick, 250); }
const rested = () => Math.min((Date.now() - slFrom)/1000, slSec || 0), restTxt = () => VIEW.noT ? '쉬는 중' : `${rested() >= 60 ? Math.floor(rested()/60) + '분 ' : ''}${Math.floor(rested()%60)}초동안 쉬는 중`;
function tick(){ const el = (Date.now() - slFrom)/1000; const n = q('.slp .n'), c = q('#rt'); if (c){ c.textContent = restTxt(); q('.rp9 i').style.width = Math.min(100, el/slSec*100) + '%'; } if (n){ n.textContent = mm(Math.min(el, slSec)); q('.pb i').style.width = Math.min(100, el/slSec*100) + '%'; }
  if (el >= slSec) endRest('시간 다 됨'); }
function sleep(){ VIEW.prop = ''; VIEW.ov = 'sleep'; widget(); q('#wg').classList.add('hide'); log('sleep_on', '화면 재우기'); rainOn();
  q('#ovl').innerHTML = `<div class="slp ${S.hide ? 'hid' : ''}"><img class="ps" src="img/meditate.png" alt=""><p class="a">쉬는 중</p><p class="n">0:00</p><button class="snd ${S.mute ? 'off' : ''}" data-a="mute" aria-label="소리">${im('f1b1d03cddfba133')}</button><div class="pb"><i style="width:0"></i></div><button class="hb" data-a="hide" role="switch" aria-checked="${S.hide}"><span>쉬는 동안 시간 숨기기 ${tg(S.hide)}</span><small>쉬는 시간이 끝나면 워치로 알려드려요.</small></button><button class="b M" style="background:#fff" data-a="wake">일하러 가기</button></div>`; if (!SHOT) tick(); mark(); }
function endRest(why){ clearInterval(slT); VIEW.rest = false; VIEW.early = why === '일하러 가기'; rainOff(); shStop(); VIEW.closed = false; log('rest_end', `긴 쉼 · ${((Date.now() - slFrom)/1000).toFixed(1)}s · ${why}`); VIEW.ov = ''; q('#ovl').innerHTML = ''; setProp('back'); }

/* ── 업무 화면이 아닐 때 뒤에 보이는 바탕 화면의 메뉴 막대 ── */
const DESK = `<div class="mb ob"><div><svg width="15" height="18" viewBox="0 0 15 18" fill="#111" aria-hidden="true"><path d="M12.2 9.5c0-2 1.6-2.9 1.7-3-1-1.400-2.400-1.600-2.900-1.600-1.300-.1-2.400.7-3 .7s-1.600-.7-2.600-.7C4 5 2.700 5.800 2 7c-1.500 2.500-.4 6.300 1 8.300.7 1 1.500 2.100 2.600 2.100s1.400-.7 2.700-.7 1.600.7 2.700.6c1.100 0 1.800-1 2.500-2 .8-1.200 1.100-2.300 1.100-2.300s-2.400-.9-2.400-3.500zM10.200 3.500c.5-.7.9-1.600.8-2.500-.8 0-1.800.5-2.300 1.200-.5.6-1 1.500-.8 2.400.8.100 1.700-.4 2.300-1.100z"/></svg><b>phew</b><span>Rest</span><span>To-do</span><span>Tracking</span><span>Mini Me</span><span>Window</span><span>Help</span></div><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0M5.5 12.4a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.4a7 7 0 0 1 11.6 0"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="7" rx="3.5"/><rect x="3" y="13" width="18" height="7" rx="3.5"/><circle cx="16.5" cy="7.5" r="1.8" fill="currentColor"/><circle cx="7.5" cy="16.5" r="1.8" fill="currentColor"/></svg><span>Mon Jun 10&nbsp; 9:41 AM</span></div></div>`;

/* ── 화면 전환 ── */
function show(n, arg){ const same = cur === n, h = (n === 'work' ? '' : DESK) + (n.startsWith('splash') ? splash(+n.slice(6)) : SCR[n]()); cur = n; if (same && n !== 'work') paint(stage, h); else stage.innerHTML = h; if (n === 'work'){ twBind(!SHOT); widget(); clock(); }
  if (n === 'making' && !SHOT) setTimeout(() => { if (cur === 'making') show('customize'); }, 2600);
  if (n === 'name' && !SHOT) q('#nm').focus(); save(); mark(); }
const redraw = () => cur === 'work' ? widget() : show(cur);
function say(t){ t = t.trim(); if (!t) return; const ci = q('#ci'); if (ci){ ci.value = ''; ci.parentNode.querySelector('button').classList.remove('on'); } LOG.push(['me', esc(t)]); log('chat', t.slice(0, 60));
  const when = /끝나|뒤|나중|이따/.test(t), rest = /쉬|힘들|피곤|지쳐|휴식/.test(t);
  if (when && VIEW.prop === 'later') choose('나중에', t.slice(0, 20));
  LOG.push(['', when ? '알겠어! 그때 다시 말 걸게.' : rest ? '고생했어. 잠깐 쉬어 갈까?<br>휴식 탭에서 골라줘.' : '응, 듣고 있어.<br>쉬고 싶으면 말해줘.']);
  const was = VIEW.prop; widget(); const c = q('#ci'); if (c) c.focus(); if (when && was === 'later') setTimeout(() => { if (VIEW.prop === 'later') setStage(1, '', '대화 끝'); }, 2200); }
const ACT = {
  splash: n => show('splash' + n), go: n => show(n),
  photo: () => { Object.assign(S, {manual:false, photo:true, tab:'hair'}, photoPick); show('making'); },   // 파일 고르는 창 없이 바로 다음 화면
  manual: () => { Object.assign(S, {manual:true, photo:false, hair:'hair_01', eyes:'eyes_03', glasses:'glasses_01', ...WEAR, tab:'hair'}); show('customize'); },
  tab: k => { S.tab = k; show('customize'); }, pick: k => { S[S.tab] = k || ''; show('customize'); },
  reset: () => { Object.assign(S, S.manual ? {hair:'', eyes:'eyes_03', glasses:'', ...WEAR} : photoPick); show('customize'); },
  named: () => { S.name = q('#nm').value.trim(); save(); if (SEG === 1){ finish('이름까지 지음'); return; } show('settings'); },
  data: i => { S.data[i] = S.data[i] ? 0 : 1; show('settings'); }, noti: i => { S.noti = +i; show('notify'); },
  day: i => { S.day = +i; S.per = DAYS[i][3]; S.longOn = DAYS[i][4]; show('home'); }, det: () => { VIEW.det = !VIEW.det; show('home'); },
  per: i => { S.per = +i; VIEW.ddm = ''; save(); redraw(); }, longOn: () => { S.longOn = !S.longOn; save(); redraw(); },
  tadd: () => { S.todo.push(['', 0]); save(); redraw(); const l = document.querySelectorAll('[data-t]'); l[l.length-1].focus(); }, tdel: i => { S.todo.splice(i, 1); show('home'); },
  start: () => { if (S.day < 0){ toast('오늘이 어떤 하루일지 먼저 골라주세요'); log('blocked', '하루를 고르지 않고 시작'); return; } save(); if (SEG === 2){ finish('할 일 시작하기'); return; } show('work'); schedule(); },
  twChip: c => { U.chip = c; const i = q('#twIn'); if (!i.value.trim() || /^(대표|착용|디테일|색상)_?$/.test(i.value.trim())) U.draft = c + '_'; else U.draft = i.value; twRefresh(true); },
  twDone: () => { const it = TW[U.i]; if (!it) return; log('item_done', `${TWP[it.part]} #${U.i+1}${U.chip ? ' [' + U.chip + ']' : ''} · ${U.draft.trim()}`); U.ans[U.i] = {text:U.draft, chip:U.chip}; U.done.push(U.i); let j = 0; while (j < TW.length && U.done.includes(j)) j++; U.i = j; const a = U.ans[j] || {}; U.draft = a.text || ''; U.chip = a.chip || null; twRefresh(true); },
  twBack: () => { if (TW[U.i]) U.ans[U.i] = {text:U.draft, chip:U.chip}; const j = U.done.pop(), a = U.ans[j] || {}; log('item_back', '#' + (j+1)); U.i = j; U.draft = a.text || ''; U.chip = a.chip || null; twRefresh(true); },
  pill: () => { if (VIEW.ov && !shEnd) return; if (VIEW.rest && !shEnd){ VIEW.stage = 1; setProp('dim'); return; } if (VIEW.closed){ VIEW.closed = false; widget(); log('widget_open', '상단바'); } else if (!VIEW.prop && VIEW.stage === 1) setStage(2, 'track', '상단바'); },
  wx: () => { if (VIEW.prop){ choose('닫기'); setStage(1, '', '닫기'); } else if (VIEW.stage > 1) setStage(1, '', '닫기'); else { VIEW.closed = true; widget(); log('widget_close', '위젯 숨김'); toast('상단바의 작은 나를 누르면 다시 나와요'); } },
  px: () => { choose('닫기'); setStage(1, '', '제안 닫기'); },
  stage: (n, t) => setStage(+n, t, '버튼'), nav: t => { if (VIEW.prop){ if (t !== 'me') setStage(2, t, '채팅에서 메뉴'); return; } VIEW.tab = t; VIEW.ddm = ''; widget(); }, chatBig: () => chatSize(true, '버튼'), restOpen: () => setProp('dim'), eye: () => { VIEW.noT = !VIEW.noT; log('time_hide', VIEW.noT ? '시간 숨김' : '시간 보임'); widget(); }, dimX: () => { log('rest_card_close', '쉬는 중 카드 닫음'); setProp(''); toast('위젯을 누르면 쉬는 시간을 다시 볼 수 있어요'); }, more: () => VIEW.stage === 3 ? toast('최근 흐름을 모두 보고 있어요') : setStage(3, '', '더보기'),
  dd: k => { VIEW.ddm = VIEW.ddm === k ? '' : k; widget(); }, st: (i, k) => { S.todo[i][1] = +k; VIEW.ddm = ''; save(); widget(); }, col: k => { VIEW.col[k] = !VIEW.col[k]; widget(); },
  later: () => { choose('거절', '나중에 쉴게'); LOG.push(...ASKED); setProp('later'); },
  accept: () => { choose('수락'); modal(); }, say: t => say(t), send: () => say(q('#ci').value),
  mx: () => { log('rest_cancel', '쉴 방법 고르다 닫음'); VIEW.ov = ''; q('#ovl').innerHTML = ''; setStage(1, '', '닫기'); },
  kind: i => { kind = RK[i][0]; MEMO = q('#memo').value.trim(); if (MEMO) log('rest_memo', MEMO); startRest(modMin, '쉴 방법 고름'); },
  rest: k => { shStop(); log('self_rest', k); VIEW.stage = 1; widget(); if (k === 'long') modal(); else short(k, '직접 고름'); },
  free: () => { kind = ''; MEMO = ''; log('self_rest', restMin + '분'); startRest(restMin, '시간 정해서 쉬기'); },
  sleep, wake: () => endRest('일하러 가기'), mute: () => { S.mute = !S.mute; S.mute ? rainOff() : rainOn(); q('.snd').classList.toggle('off', S.mute); },
  hide: () => { S.hide = !S.hide; save(); q('.slp').classList.toggle('hid', S.hide); q('.hb .tg').classList.toggle('on', S.hide); },
  moreAsk: () => setProp('more'), moreBack: () => setProp('back'), moreGo: () => startRest(moreMin, '조금 더 쉬기'),
  resume: () => { setStage(1, '', '시작하기'); resumed('긴 쉼'); log('resume', '시작하기'); const i = q('#twIn'); if (i) i.focus(); }};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]');
  if (!el){ if (VIEW.ddm && !e.target.closest('.ddm')){ VIEW.ddm = ''; widget(); } return; } if (el.disabled) return;
  const [a, ...r] = el.dataset.a.split(':'), tx = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  log('click', a + (r.length ? '→' + r.join(':') : '') + (tx ? ' · ' + tx : ''));
  if (U.propAt && !U.firstAt && !a.startsWith('tw')){ U.firstAt = Date.now(); log('first_response', ((U.firstAt - U.propAt)/1000).toFixed(1) + 's · ' + a); }
  ACT[a](...r); });
document.addEventListener('input', e => { const t = e.target;
  if (t.id === 'nm') q('#nmGo').disabled = !t.value.trim();
  else if (t.dataset.t){ S.todo[t.dataset.t][0] = t.value; save(); }
  else if (t.id === 'rr'){ restMin = +t.value; t.style.setProperty('--p', (restMin-1)/29*100 + '%'); q('#rv').textContent = restMin + '분'; }
  else if (t.id === 'dr'){ modMin = +t.value; t.style.setProperty('--p', (modMin-1)/14*100 + '%'); q('#dt').textContent = modMin + '분'; q('#dt').style.left = modX(modMin) + 'px'; }
  else if (t.id === 'mr'){ moreMin = +t.value; t.style.setProperty('--p', (moreMin-1)/14*100 + '%'); q('#mt').textContent = moreMin + '분'; q('#mt').style.left = tipX(moreMin) + 'px'; q('#mg').textContent = moreMin + '분 쉬기'; }
  else if (t.id === 'ci') t.parentNode.querySelector('button').classList.toggle('on', !!t.value.trim()); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return; if (e.target.id === 'ci') say(e.target.value); else if (e.target.id === 'nm' && e.target.value.trim()) q('#nmGo').click(); });

/* ── 탭 좌표 · 붙여넣기 막기 ── */
let sc = 1;
let W = 1440, H = 900;   // 실제 크기(1배)로 두고 남는 만큼 넓힌다. 1440×900보다 작은 창에서만 줄인다
function fit(){ sc = Math.min(innerWidth/1440, innerHeight/900, 1); W = innerWidth/sc; H = innerHeight/sc; stage.style.width = W + 'px'; stage.style.height = H + 'px'; stage.style.transform = `scale(${sc})`; }
addEventListener('resize', fit); fit();
const pt = e => [Math.round(e.clientX/sc), Math.round(e.clientY/sc)];
document.addEventListener('pointerdown', e => { const [px, py] = pt(e), el = e.target.closest('[data-a],input,textarea,[data-hd]'); const label = el ? (el.getAttribute('aria-label') || el.textContent || el.title || '').replace(/[\s|]+/g, ' ').trim().slice(0, 24) : '';
  log('tap', `${px},${py}|${stateId()}|${el ? el.dataset.a || (el.dataset.hd !== undefined ? 'resize' : 'input') : e.target.closest('[data-w1]') ? 'widget-body' : e.target.closest('[data-ov]') ? 'rest-dismiss' : ''}|${label}|${Math.round(W)}x${Math.round(H)}`); }, true);
for (const ev of ['paste','drop']) document.addEventListener(ev, e => { e.preventDefault(); log('paste_blocked', ev); }, true);

/* ── 끌기: 위젯 크기 · 위젯 위치 ── */
const STEP = [80, 320, 560];   // 손잡이를 끈 거리(가로 + 세로). 넘을 때마다 크기가 한 단계씩 바뀐다
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-hd]'), w = e.target.closest('[data-w1]'), [sx, sy] = pt(e);
  if (e.target.closest('.rx') || !(h || w)) return; e.preventDefault(); let dx = 0, dy = 0; const p0 = VIEW.pos || [0, 0];
  // 크기 조절: 늘어나는 그림 없이, 정해 둔 거리를 넘는 순간 다음 크기로 바로 바뀐다. 손을 떼지 않고 되돌리면 다시 바뀐다
  const LV = VIEW.prop === 'later' ? ['작게','크게',2,3] : [1,2,3], lv0 = h ? LV.indexOf(VIEW.prop === 'later' ? (VIEW.big ? '크게' : '작게') : VIEW.stage) : 0; let lv = lv0;
  const snap = () => { const g = dy - dx, at = k => k > 0 ? STEP[k-1] : -STEP[-k-1]; let n = lv;
    while (n < LV.length-1 && g > (n >= lv0 ? at(n+1-lv0) : at(n-lv0) + 30)) n++;
    while (n > 0 && g < (n <= lv0 ? at(n-1-lv0) : at(n-lv0) - 30)) n--;
    if (n === lv) return; const how = n > lv ? '끌어서 키움' : '끌어서 줄임'; lv = n;
    if (typeof LV[n] === 'string'){ VIEW.prop = 'later'; VIEW.stage = 1; VIEW.pos = p0; chatSize(LV[n] === '크게', how); } else { VIEW.pos = LV[n] === 1 ? p0 : null; setStage(LV[n], VIEW.prop ? 'me' : '', how); } };
  if (h){ try { q('#wg').setPointerCapture(e.pointerId); } catch {} document.body.classList.add('rs'); }
  const mv = ev => { const [a, b] = pt(ev); dx = a - sx; dy = b - sy;
    if (h) snap();
    else q('#wg').style.transform = `translate(${p0[0]+dx}px,${p0[1]+dy}px)`; };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
    if (h){ document.body.classList.remove('rs'); if (lv === lv0) log('resize_miss', Math.round(dy - dx)); }
    else if (Math.abs(dx) + Math.abs(dy) > 6){ VIEW.pos = [Math.max(224 - W, Math.min(0, p0[0]+dx)), Math.max(-10, Math.min(H - 260, p0[1]+dy))]; widget(); log('widget_move', VIEW.pos.map(Math.round).join(',')); } else if (VIEW.rest && VIEW.stage === 1){ log('rest_card_open', '위젯을 누름'); setProp('dim'); } else log('widget_tap', '위젯을 눌렀지만 반응 없음'); };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); });

/* ── 구간별 제안 시각 ── */
function schedule(){ const at = (s, f) => { const go = () => { if (f() === false) setTimeout(go, 1500); }; setTimeout(go, s * 1000); };
  const ks = AB ? SEG : 0;
  if (ks === 3) restPlan([['기지개', T_PROP[0], w => short('stretch', w)], ['눈 감기', T_PROP[1], w => short('eye', w)]]);
  else if (ks === 4) restPlan([['긴 휴식', T_PROP[0], w => long(w)]]);
  else if (ks === 0){ at(25, () => short('stretch', '자동')); at(100, () => long('자동')); } }

/* ── 히트맵 배경용 정지 화면 ── */
function shot(id){ document.body.classList.add('shot'); S = Object.assign(base(), {name:'작은 나', manual:true}); const [s, sub] = id.split(':');
  if (s === 'customize') S.tab = sub || 'hair'; if (s === 'home' && sub){ S.day = 2; S.longOn = false; VIEW.det = true; } if (!SCR[s] && !/^splash[1-4]$/.test(s)) return; show(s); if (s !== 'work' || !sub) return;
  if (SH[sub]) short(sub, ''); else if (sub === 'door') modal(); else if (sub === 'sleep'){ S.hide = false; sleep(); } else if (/^w2-/.test(sub)) setStage(2, sub.slice(3), ''); else if (/^w[13]$/.test(sub)) setStage(+sub[1], '', '');
  else { if (sub === 'later') LOG.push(...ASKED); if (sub === 'back') lastWhat = '10분이'; if (sub === 'dim'){ slSec = 60; slFrom = Date.now() - 43000; } setProp(sub); } }
setInterval(clock, 1000);
if (SHOT) shot(SHOT);
else if (SEG <= 1) show('splash1');
else if (SEG === 2) show('home');
else { show('work'); schedule(); }
})();
