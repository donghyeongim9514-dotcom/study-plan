# 회원가입 붙이기 + 사이트 배포 안내

코드는 다 준비돼 있다. 아래는 **계정이 필요해서 직접 해야 하는 일**이다. 각 단계가 끝나면 Claude에게 "N단계 끝"이라고 말하면 다음을 같이 한다.

## 1단계. Git 설치 (5분)
Git은 코드의 변경 기록을 저장하는 도구다. GitHub에 올리려면 필요하다.
PowerShell에서:
```
winget install --id Git.Git -e
```
설치 뒤 Claude 앱을 껐다 켜면 Claude도 git을 쓸 수 있다.

## 2단계. GitHub 가입 (5분)
- https://github.com 에서 Sign up. 아이디는 사이트 주소에 들어간다(예: 아이디.github.io).
- 비밀번호와 인증 코드는 Claude에게 알려 주지 않는다.

## 3단계. Supabase 가입과 프로젝트 만들기 (10분)
1. https://supabase.com → Start your project → **Continue with GitHub** (2단계 계정으로 로그인)
2. New project
   - Name: `study-plan`
   - Database Password: 강한 비밀번호 생성 → **본인만 보관, Claude에게도 알려 주지 말 것**
   - Region: Northeast Asia (Seoul)
   - 무료(Free) 플랜
3. 프로젝트가 만들어지면 왼쪽 **SQL Editor** → New query → `supabase.sql` 파일 내용을 통째로 붙여 넣고 **Run**. "Success"가 나오면 끝.
4. 왼쪽 **Project Settings → API** (또는 Data API / API Keys)에서 두 값을 복사해 Claude에게 붙여 넣는다.
   - Project URL (`https://xxxx.supabase.co`)
   - `anon` `public` 키 (또는 `publishable` 키)
   - anon 키는 원래 공개되는 키라 알려 줘도 된다. **`service_role` 키(또는 secret 키)는 절대 붙여 넣지 말 것.**

## 4단계. GitHub에 올리고 사이트 켜기 (Claude와 같이, 15분)
- Claude가 `config.js`에 3단계 값을 넣고, Git 저장소를 만들어 첫 커밋을 한다.
- GitHub에서 새 저장소(New repository) `study-plan`을 Public으로 만든다.
- Claude가 올리는 명령을 실행하면 브라우저에 GitHub 로그인 창이 뜬다 → 본인이 로그인.
- 저장소 → Settings → Pages → Branch: `main` / `/ (root)` → Save. 1~2분 뒤 `https://아이디.github.io/study-plan/` 에서 열린다.

## 5단계. 로그인 주소 등록 (2분)
Supabase → Authentication → URL Configuration
- Site URL: `https://아이디.github.io/study-plan/`
- Redirect URLs에도 같은 주소 추가
가입 인증 메일의 링크가 이 주소로 돌아오게 하는 설정이다.

## 알아 둘 것
- 무료 플랜은 일주일 넘게 아무도 안 쓰면 프로젝트가 잠든다. 대시보드에서 다시 깨우면 된다.
- 가입 인증 메일은 무료 플랜에서 시간당 몇 통으로 제한된다. 친구 10명 정도는 문제없지만 한꺼번에 가입시키면 막힐 수 있다.
- 다른 사람의 이메일과 공부 기록을 맡게 된다. 친구에게 "이메일과 공부 기록만 저장되고, 설정 탭/계정 화면에서 지울 수 있다"고 알려 주고, 기록을 다른 곳에 쓰지 않는다.
- claude.ai 링크 버전(아티팩트)은 보안 정책상 Supabase에 접속할 수 없어서 계속 손님 모드로만 동작한다. 회원가입은 GitHub Pages 주소에서 쓴다.
