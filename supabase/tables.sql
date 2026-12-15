-- 2차 UT 기록 보관 테이블. Supabase SQL Editor에 붙여 넣고 실행한다. 여러 번 실행해도 된다.
-- 공개 키(anon)로는 '넣기'만 되고, 읽기와 지우기는 로그인한 진행자 계정만 된다.

-- 최종 기록(메모 포함): 진행자 화면이 넣는다
create table if not exists public.ut2_sessions (
  id bigint generated always as identity primary key,
  session_id text not null check (char_length(session_id) <= 40),
  pid text check (char_length(pid) <= 40),
  ended boolean not null default false,
  data jsonb not null check (pg_column_size(data) < 2000000),
  created_at timestamptz not null default now()
);
create index if not exists ut2_sessions_session on public.ut2_sessions (session_id, created_at);

-- 행동 기록 묶음 백업: 참가자 브라우저가 바로 넣는다
create table if not exists public.ut2_packs (
  id bigint generated always as identity primary key,
  room text not null check (room ~ '^[a-z0-9]{12}$'),
  sid text not null check (sid ~ '^[a-z0-9]{4,20}$'),
  b integer not null check (b > 0 and b < 100000),
  ev jsonb not null check (pg_column_size(ev) < 400000),
  created_at timestamptz not null default now()
);
create index if not exists ut2_packs_room on public.ut2_packs (room, sid, b);

alter table public.ut2_sessions enable row level security;
alter table public.ut2_packs enable row level security;

grant insert on public.ut2_sessions, public.ut2_packs to anon, authenticated;
grant select, delete on public.ut2_sessions, public.ut2_packs to authenticated;

drop policy if exists "기록 넣기" on public.ut2_sessions;
drop policy if exists "진행자 읽기" on public.ut2_sessions;
drop policy if exists "진행자 지우기" on public.ut2_sessions;
create policy "기록 넣기" on public.ut2_sessions for insert to anon, authenticated with check (true);
create policy "진행자 읽기" on public.ut2_sessions for select to authenticated using (true);
create policy "진행자 지우기" on public.ut2_sessions for delete to authenticated using (true);

drop policy if exists "묶음 넣기" on public.ut2_packs;
drop policy if exists "진행자 읽기" on public.ut2_packs;
drop policy if exists "진행자 지우기" on public.ut2_packs;
create policy "묶음 넣기" on public.ut2_packs for insert to anon, authenticated with check (true);
create policy "진행자 읽기" on public.ut2_packs for select to authenticated using (true);
create policy "진행자 지우기" on public.ut2_packs for delete to authenticated using (true);
