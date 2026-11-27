# 회원정보 저장 연결

Supabase Auth 없이 회원정보를 접수합니다. 로그인·비밀번호·이메일 소유 확인은 포함하지 않습니다. 제조자 선택은 관리자나 상품 승인 권한을 부여하지 않습니다.

1. Supabase SQL Editor에서 `supabase/members-setup.sql` 실행. 기존 데이터는 삭제하지 않습니다. 기존 테이블의 추가 필수 컬럼, id 기본값, 제약이 다르면 현재 스키마에 맞춰 조정해야 합니다. 중복 이메일로 인덱스 생성이 실패하면 기존 중복을 먼저 확인하세요.
2. Vercel 프로젝트 → Settings → Environment Variables에 설정:
   - SUPABASE_URL = https://zbgzqajryilqyglqsnvr.supabase.co
   - SUPABASE_SECRET_KEY = Supabase Settings → API Keys의 Secret key (`sb_secret_`로 시작)
   Preview 및 Production 중 사용할 환경에 설정하세요. 공개 publishable 키로 대체할 수 없습니다. 비밀 키는 채팅·GitHub·HTML에 넣지 마세요.
3. Vercel에서 codex/umbrella-desktop-click 브랜치를 직접 새로 배포. 환경변수는 새 배포부터 적용됩니다. api/members.js는 루트 api 폴더에 유지하세요. 별도 패키지 설치나 빌드 명령은 필요 없습니다.
4. 새 배포 홈페이지 → 회원가입 → 테스트 정보 등록 후 Supabase Table Editor의 members에서 확인.

API는 POST만 허용하고 요청 출처·입력 길이·형식을 검사합니다. 클라이언트에 비밀 키나 DB 오류를 반환하지 않습니다. 동일 이메일이면 기존 정보를 유지합니다. 공개 개인정보 조회 API는 없습니다. 출처 검사는 봇 방지 수단이 아니므로 공개 운영 규모에 맞춰 Vercel Firewall 요청 제한 또는 CAPTCHA를 추가하세요.

실제 DB 저장 검증은 서버 환경변수와 현재 테이블 구조를 확인한 뒤 가능합니다. GitHub Pages나 file:// 환경에서는 서버 API가 실행되지 않습니다.

공식 문서:
- https://supabase.com/docs/guides/getting-started/api-keys
- https://vercel.com/docs/functions/runtimes/node-js
