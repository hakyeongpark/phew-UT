/* 2차 UT 계획: 과제, 시간, 문항. 문구를 바꾸려면 이 파일만 고치면 된다
   min, talk, talkAsk 는 진행자 화면에만 보인다 */
/* ask = 과제를 마칠 때마다 묻는 질문(Figma 4294:17445). A안·B안에 각각 1~10점, pick이면 둘 중 하나를 고른다. 질문마다 이유도 받는다 */
window.PLAN = [
  {id:1, name:'캐릭터 커스터마이징하기', min:3, talk:5,
   scene:'너는 혼자 일하는 프리랜서 디자이너야. 요즘 쉬지 못해서 휴식을 챙겨주는 서비스를 처음 켰어.',
   todo:'나를 닮은 ‘작은 나’를 만들고 이름까지 지어줘.', end:'이름을 짓고 ‘다음’을 누르면 끝나요.',
   ask:['캐릭터를 만드는 과정이 나를 닮은 캐릭터를 만드는 과정처럼 느껴졌나요?', '만든 캐릭터가 ‘나’라고 느껴지나요?']},
  {id:2, name:'업무 시작하기', min:2, talk:5,
   scene:'아침 9시, 오늘 안에 넘겨야 할 일이 있어서 꽤 바쁜 날이야.',
   todo:'오늘 하루가 어떨지 정하고, 할 일을 살펴본 뒤 업무를 시작해줘.', end:'‘할 일 시작하기’를 누르면 끝나요.',
   ask:['오늘의 업무를 시작하기에 더 이해하기 쉬운 화면은 무엇이었나요?', '어떤 화면에서 내 상태를 더 잘 배려받을 수 있겠다는 기대감이 생겼나요?']},
  {id:3, name:'짧은 휴식 경험하기', judge:true, min:3, talk:5,
   scene:'쇼핑몰 상세페이지를 오늘 안에 납품해야 해. 한창 집중해서 일하는 중이야.',
   todo:'평소처럼 업무를 계속해줘. 중간에 휴식을 권하면 하고 싶은 대로 하면 돼. 쉬기 싫으면 넘겨도 괜찮아.', end:'진행자가 말할 때까지 계속하면 돼요.',
   ask:['어떤 방식이 더 납득 가능했나요?', '어떤 방식을 더 따라 하게 되었나요?']},
  {id:4, name:'긴 휴식 경험하기', judge:true, min:3, talk:5,
   scene:'벌써 두 시간 가까이 쉬지 않고 일했어. 눈도 뻑뻑하고 속도도 느려졌어.',
   todo:'평소처럼 업무를 계속해줘. 쉬자고 하면 쉬어도 되고, 지금 쉬기 싫으면 거절해도 괜찮아.', end:'쉬고 돌아와서 일을 다시 시작했거나, 거절하고 일을 이어서 하고 있으면 진행자에게 말해주세요.', note:'체험이라 쉬는 시간은 실제보다 짧게 흘러요.',
   ask:['어떤 화면이 더 이해하기 편했나요?', '휴식을 제안할 때의 근거가 납득 가능했나요?', '어떤 방식에서 쉼을 더 받아들이게 되었나요?']},
  {id:5, name:'위젯 탐방', min:3, talk:5,
   scene:'일하는 동안 작은 나가 화면 위쪽 어딘가에 함께 있어.',
   todo:'작은 나를 이것저것 만져보면서 오늘 내 상태와 할 일을 찾아봐. 스스로 쉬어봐도 좋아. 위젯이 일에 방해되는지도 생각해줘. 지금 화면뿐 아니라 앞에서 휴식할 때까지 함께 떠올려보면 돼.', end:'충분히 둘러봤으면 진행자에게 말해주세요.',
   ask:['업무 화면에서 위젯이 더 방해된 쪽은 어디인가요?', '어떤 위젯이 더 직관적으로 이해하고 조작하기 편했나요?'], pick:true}];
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
/* 이름만 바꾼 줄. 기록 전체를 다시 보내면 다른 컴퓨터의 더 새로운 기록을 덮을 수 있어서 따로 넣는다 */
window.sbRename = s => sbIns('ut2_sessions', {session_id:s.id, pid:s.pid, ended:!!s.ended, data:{rename:s.pid, named:s.named}});
window.sbLogin = async (email, password) => { const r = await fetch(`${SB.url}/auth/v1/token?grant_type=password`, {method:'POST', headers:{apikey:SB.key, 'content-type':'application/json'}, body:JSON.stringify({email, password})}), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error_description || j.msg || '로그인하지 못했어요'); return j.access_token; };
window.sbPull = async token => { const out = []; for (let from = 0; ; from += 200){ const r = await fetch(`${SB.url}/rest/v1/ut2_sessions?select=session_id,data,created_at&order=created_at.asc`, {headers:{apikey:SB.key, Authorization:'Bearer ' + token, Range:`${from}-${from + 199}`}}); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {code:r.status}); const a = await r.json(); out.push(...a); if (a.length < 200) break; } return out; };
