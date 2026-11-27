# 회원 관리

주소: `/admin/` (또는 `/admin/index.html`). 이름/이메일 검색, 유형 필터, 20명씩 페이지 이동, 이름·이메일·연락처·주소·유형 수정이 가능합니다.

Vercel 환경변수 `ADMIN_ACCESS_TOKEN`에 무작위 32자 이상의 관리자 전용 비밀 문자열을 설정하세요. Supabase Secret key와 다른 값으로 정하고 Preview/Production 중 사용할 환경에만 적용한 뒤 직접 새로 배포합니다. 해당 값을 관리자 접속 화면에 입력합니다. 접속 키는 브라우저 저장소에 저장하지 않고 현재 탭 메모리에만 보관합니다. 로그아웃/새로고침 시 사라집니다. API가 서버에서 매 요청 인증하므로 HTML 경로만 알아서는 회원정보를 조회·수정할 수 없습니다.

기존 `SUPABASE_URL`, `SUPABASE_SECRET_KEY`와 `members` 테이블을 사용합니다. `members`의 개인정보는 RLS 활성화 및 anon/authenticated 권한 차단 상태를 유지하세요. 이 API는 서버 키로 동작하며 Supabase Auth를 사용하지 않습니다. 일반 회원의 customer/maker 값으로 관리자 권한을 부여하지 않습니다.

API 테스트는 모의 Supabase 응답으로 수행하며 실제 운영 회원을 임의로 변경하지 않습니다. 관리자 키 설정 전에는 503 응답으로 접근이 차단됩니다. 운영 환경에서는 Vercel Firewall에서 `/api/admin-members`에 요청 제한을 설정하고, 장기 운영 시 개별 관리자 계정과 감사 기록을 추가하세요. 여러 관리자가 동시에 편집하면 마지막 저장 값이 적용됩니다.
