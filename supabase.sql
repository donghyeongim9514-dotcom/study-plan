-- =====================================================================
-- 오늘의 공부: Supabase DB 설정
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 내용을 통째로 붙여 넣고 Run.
-- 한 번만 실행하면 된다.
-- =====================================================================

-- 사용자 한 명당 한 줄: 앱의 state 전체를 JSON으로 저장한다.
-- (회원 정보 자체는 Supabase가 auth.users 표에 따로, 비밀번호는 암호화해서 보관한다)
create table if not exists public.study_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 행 수준 보안(RLS): 이것을 켜야 "자기 줄만" 읽고 쓸 수 있다.
-- 켜지 않으면 공개 키를 가진 누구나 모든 사람의 기록을 볼 수 있으니 절대 빼지 말 것.
alter table public.study_state enable row level security;

create policy "본인 기록 읽기" on public.study_state
  for select using (auth.uid() = user_id);

create policy "본인 기록 만들기" on public.study_state
  for insert with check (auth.uid() = user_id);

create policy "본인 기록 고치기" on public.study_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "본인 기록 지우기" on public.study_state
  for delete using (auth.uid() = user_id);

-- 로그인한 사용자 역할에 표 권한 주기 (실제 접근 범위는 위 RLS 규칙이 본인 줄로 제한)
grant select, insert, update, delete on public.study_state to authenticated;
