/* =====================================================================
   Supabase 연결 정보
   Supabase 대시보드 → Project Settings → API 에서 두 값을 복사해 넣는다.
   - url:     Project URL (https://xxxx.supabase.co)
   - anonKey: anon / public 키 (또는 publishable 키)

   anon 키는 원래 공개되는 키라서 사이트에 들어가도 괜찮다.
   다른 사람 기록을 못 보게 막는 건 supabase.sql의 RLS 규칙이다.
   절대 넣으면 안 되는 것: service_role 키 (모든 데이터를 마음대로 다루는 관리자 키)

   두 값이 비어 있으면 앱은 지금처럼 "손님 모드"(이 브라우저에만 저장)로 동작한다.
   ===================================================================== */
window.SUPABASE_CONFIG = {
  url: "https://cgycumgqzttohyijpegm.supabase.co",
  anonKey: "sb_publishable_0myHVb-dSWld0yd5U3BtoA_5ua--Wmc"
};
