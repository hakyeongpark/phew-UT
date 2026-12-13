/* 2차 UT 계획: 과제, 시간, 문항. 문구를 바꾸려면 이 파일만 고치면 된다
   min, talk, talkAsk 는 진행자 화면에만 보인다 */
window.PLAN = [
  {id:1, name:'캐릭터 커스터마이징하기', min:3, talk:5,
   scene:'너는 혼자 일하는 프리랜서 디자이너야. 요즘 쉬지 못해서 휴식을 챙겨주는 서비스를 처음 켰어.',
   todo:'나를 닮은 ‘작은 나’를 만들고 이름까지 지어줘.', end:'이름을 짓고 ‘다음’을 누르면 끝나요.',
   ask:['만든 캐릭터가 ‘작은 나’처럼 느껴졌다', '원하는 모습으로 쉽게 만들 수 있었다'],
   talkAsk:['어떤 점에서 나를 닮았다고(또는 아니라고) 느꼈나요?', '두 캐릭터 중 어느 쪽에 더 마음이 갔나요? 왜 그런가요?']},
  {id:2, name:'업무 시작하기', min:2, talk:5,
   scene:'아침 9시, 오늘 안에 넘겨야 할 일이 있어서 꽤 바쁜 날이야.',
   todo:'오늘 하루가 어떨지 정하고, 할 일을 살펴본 뒤 업무를 시작해줘.', end:'‘할 일 시작하기’를 누르면 끝나요.',
   ask:['오늘의 휴식이 어떻게 정해지는지 이해됐다', '업무를 시작하는 과정이 편했다'],
   talkAsk:['하루를 고르면 무엇이 달라진다고 생각했나요?', '업무를 시작하기 전에 꼭 필요하거나 필요 없던 것은?']},
  {id:3, name:'짧은 휴식 경험하기', judge:true, min:3, talk:5,
   scene:'쇼핑몰 상세페이지를 오늘 안에 납품해야 해. 한창 집중해서 일하는 중이야.',
   todo:'평소처럼 업무를 계속해줘. 중간에 휴식을 권하면 하고 싶은 대로 하면 돼.', end:'진행자가 말할 때까지 계속하면 돼요.',
   ask:['휴식을 권하는 방식이 납득됐다', '실제로 쉬는 데 도움이 됐다'],
   talkAsk:['휴식이 나타났을 때 어떤 느낌이었나요?', '하던 일로 돌아가는 건 어땠나요?', '실제 업무 중이라면 따라 했을까요?']},
  {id:4, name:'긴 휴식 경험하기', judge:true, min:3, talk:5,
   scene:'벌써 두 시간 가까이 쉬지 않고 일했어. 눈도 뻑뻑하고 속도도 느려졌어.',
   todo:'업무를 계속하다가, 쉬자고 하면 한 번 쉬고 돌아와줘.', end:'돌아와서 일을 다시 시작하면 진행자에게 말해주세요.', note:'체험이라 쉬는 시간은 실제보다 짧게 흘러요.',
   ask:['긴 휴식을 권하는 말이 납득됐다', '쉬러 가고 돌아오는 과정이 자연스러웠다'],
   talkAsk:['쉬러 가고 싶다는 마음이 들었나요? 무엇 때문인가요?', '작은 나의 말투와 대화는 어땠나요?', '돌아올 때 무엇이 도움이 됐나요?']},
  {id:5, name:'위젯 탐방', min:3, talk:5,
   scene:'일하는 동안 작은 나가 화면 위쪽 어딘가에 함께 있어.',
   todo:'작은 나를 이것저것 만져보면서 오늘 내 상태와 할 일을 찾아봐. 스스로 쉬어봐도 좋아.', end:'충분히 둘러봤으면 진행자에게 말해주세요.',
   ask:['필요한 정보와 기능을 쉽게 찾았다', '일하는 동안 곁에 두고 싶다'],
   talkAsk:['위젯에서 가장 먼저 눈에 들어온 것은?', '크기를 바꾸거나 여는 방법을 알아차렸나요?', '방해가 된 순간이 있었나요?']}];
/* 평가할 때 A안·B안이 무엇이었는지 다시 보여주는 정지 화면(?shot=). 과제 번호 → 화면 */
window.SHOTS = {1:{a:'customize', b:'customize'}, 2:{a:'home', b:'home'}, 3:{a:'utWork:scard', b:'work:stretch'}, 4:{a:'utWork:lcard', b:'work:ask'}, 5:{a:'utWork:w-track', b:'work:w2-track'}};
window.STORE = 'phew-ab-sessions';
window.loadS = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; } };
window.escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
window.saveFile = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
window.plan = v => v.toUpperCase() + '안';   // 화면에 보이는 이름은 A안, B안뿐이다
/* 진행자 화면과 결과 화면의 비밀번호. 맞는지는 서버(api/ut.js)가 확인하고, 이 탭을 닫을 때까지 다시 묻지 않는다 */
window.PIN = () => sessionStorage.getItem('phew-ab-pin') || '';
window.gate = async open => { const ok = p => api({op:'pin', pin:p}); if (PIN()) return open();
  const m = document.createElement('main'); m.className = 'wrap'; m.innerHTML = `<form class="panel" style="width:420px"><p class="k">진행자 전용</p><h1>비밀번호를 입력해주세요</h1><input type="password" id="pin" inputmode="numeric" autocomplete="off" aria-label="비밀번호" aria-describedby="pinErr" style="margin-top:24px"><p class="sm" id="pinErr" role="alert" style="color:#c22a1c;min-height:21px"></p><button class="b pri" style="width:100%;margin-top:12px">들어가기</button></form>`;
  document.body.prepend(m); const i = m.querySelector('input'), e = m.querySelector('#pinErr'), b = m.querySelector('button'); i.focus();
  m.firstChild.onsubmit = async x => { x.preventDefault(); if (!i.value || b.disabled) return; b.disabled = true; e.textContent = '';
    try { await ok(i.value); sessionStorage.setItem('phew-ab-pin', i.value); m.remove(); open(); } catch (r) { e.textContent = r.code === 403 ? '비밀번호가 맞지 않아요.' : '연결이 잠깐 끊겼어요. 다시 해주세요.'; b.disabled = false; i.select(); } }; };
window.api = async o => { const r = await fetch('/api/ut', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(o)}), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || '연결 오류'), {code:r.status}); return j; };
/* 세션 정보 받기: 방금 만든 세션이 서버에 잠깐 안 보일 수 있어서 몇 번 다시 해본다 */
window.joinRoom = async r => { for (let n = 0; ; n++) try { return await api({op:'join', r}); } catch (e) { if (n >= 4 || e.code === 400) throw e; await new Promise(k => setTimeout(k, 700)); } };
/* 기록 보관(Supabase). 여기 키는 공개용(publishable)이라 '넣기'만 되고, 읽기는 진행자 계정으로 로그인해야 한다.
   ut2_packs: 참가자 브라우저가 행동 기록 묶음을 바로 넣는 백업. ut2_sessions: 진행자 화면이 만든 최종 기록(메모 포함) */
window.SB = {url:'https://qoquzgpuanxflrzxjryf.supabase.co', key:'sb_publishable_XQ24xXtsX33xaVzAyy70PA_GJy3YErb'};
const sbIns = async (table, body) => { const r = await fetch(`${SB.url}/rest/v1/${table}`, {method:'POST', headers:{apikey:SB.key, 'content-type':'application/json', Prefer:'return=minimal'}, body:JSON.stringify(body)}); if (!r.ok) throw new Error('HTTP ' + r.status); };
window.sbPacks = (room, sid, packs) => sbIns('ut2_packs', packs.map(p => ({room, sid, b:p.b, ev:p.ev})));
window.sbPush = rec => sbIns('ut2_sessions', {session_id:rec.id, pid:rec.pid, ended:!!rec.ended, data:rec});
window.sbLogin = async (email, password) => { const r = await fetch(`${SB.url}/auth/v1/token?grant_type=password`, {method:'POST', headers:{apikey:SB.key, 'content-type':'application/json'}, body:JSON.stringify({email, password})}), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error_description || j.msg || '로그인하지 못했어요'); return j.access_token; };
window.sbPull = async token => { const out = []; for (let from = 0; ; from += 200){ const r = await fetch(`${SB.url}/rest/v1/ut2_sessions?select=session_id,data,created_at&order=created_at.asc`, {headers:{apikey:SB.key, Authorization:'Bearer ' + token, Range:`${from}-${from + 199}`}}); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {code:r.status}); const a = await r.json(); out.push(...a); if (a.length < 200) break; } return out; };
