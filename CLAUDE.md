# LUCKY 21 — 작업 메모 (Claude용)

블랙잭 × 덱빌딩 로그라이크. 재윤의 포트폴리오. 바닐라 JS(빌드 도구 없음) + Capacitor 8 안드로이드 앱.
- 웹 체험판: https://sin4691.github.io/lucky21/ (4스테이지까지, 이후 Play 링크)
- 앱: `app/` (패키지 `com.sin4691.lucky21`), 재윤 PC 경로 `C:\Projects\lucky21\lucky21`
- 대화와 답변은 한국어로. 쉬운 말로, 재윤이 해야 할 일은 단계별로.

## 꼭 지킬 것
- **UI 디자인을 바꾸기 전에는 먼저 물어본다** (시안 스크린샷을 보여 주고 고르게 하면 잘 통했다).
- 효과음은 합성음 유지, 카드 뒷면은 코드로 그린 것 유지. 스플릿 규칙은 넣지 않는다.
- 키스토어(.jks)·비밀번호·서비스 계정 JSON은 절대 커밋하거나 받지 않는다. 재윤 이메일은 공개하지 않는다.
- 숫자는 딱 떨어지는 값을 선호.
- 커밋 메시지 끝에 Co-Authored-By 줄을 붙인다.

## 구조
- `index.html`이 스크립트를 순서대로 읽는다 (전역 공유): core(utils, i18n) → i18n/* → data/* → game(records, meta, state, settings, save, flow…) → ui(render, cardView, shop, deckView, collection, daily, screens, pause…) → platform(edition, ads, cloud, android) → main.
- 난수는 `rand()` (utils.js). 일일 도전은 `seedRng()`로 고정, 타이틀에서 `unseedRng()`.
- 메인화면은 `#home` (screens.js `title()`), 메뉴는 부채꼴 카드 패 `.mcard`. `newRun()`이 메인화면을 닫는다.
- 패널은 `openPanel(html, kind)`. `fitPanel()`이 긴 패널을 비율로 줄이는데, 폰에서 `.rulesp`·`.collection`은 줄이지 않고 스크롤.
- 터치 화면 판정은 CSS `@media (hover:none)`. `.kbd-only`는 폰에서 숨김, `.touch-only`는 폰에서만.
- 부적 순서: PC는 HTML5 드래그, 터치는 0.35초 꾹 눌러 끌기 (render.js `holdToReorder`).

## 번역 (7개 언어: ko, en, ja, zh-Hant, es, pt-BR, de)
- `js/i18n/<lang>.js`에 모든 키가 있다. 키를 추가할 때는 7개 파일 모두에 넣고 `node tools/check-i18n.mjs`로 확인.

## 테스트·검사
- `npx playwright test` (데스크톱 + 모바일, `tools/serve.mjs`가 4173 포트로 자동 실행). 현재 35개 통과, 4개는 모바일 전용이라 건너뜀.
- `node tools/check-i18n.mjs`, `node tools/check-xml.mjs` (안드로이드 XML 주석에 `--` 금지 — 빌드가 깨진 적 있음)
- 봇: `BOT_PORT=4190 node tools/bot/soak.mjs 20 [--rich] [--seed=N]` — 자동으로 여러 판을 돌려 골드 음수·멈춤을 잡는다.
- CI: `.github/workflows/ci.yml` (검사 → 테스트 → Pages 배포), `release-android.yml` (태그 `v1.2.3` → 서명 번들 → Play 내부 테스트). main에 푸시하면 `android-apk` 잡이 테스트용 디버그 APK를 만든다(Actions → Artifacts `lucky21-test-apk`). 출시 워크플로는 서비스 계정 시크릿이 없으면 Play 업로드를 건너뛰고 .aab만 Artifacts에 남긴다. 키스토어 시크릿 4개는 재윤이 넣어야 함.

## 안드로이드
- 수정 후: `cd app && npm run sync` (웹 파일을 앱으로 복사). 재윤은 PC에서 `git pull` → `npm run sync` → Android Studio에서 빌드.
- 버전: `app/android/app/build.gradle` 기본값 versionCode 3 / 1.0.2. Play에 올릴 때마다 올린다.
- 광고(AdMob): 실제 ID가 들어가 있음. 디버그 빌드는 `BuildInfoPlugin`으로 판단해 테스트 광고만, 서명된 출시 빌드만 실제 광고. 보상형 1개(부활·상점 새로고침 공용).
- 클라우드 저장: Play 게임즈 (`CloudSavePlugin.java`, 프로젝트 ID 295351118614).

## 출시 현황 (2026-12 기준)
- Play Console: 내부 테스트 출시됨. 비공개 테스트(12명 × 14일) 필요.
- **한국 배포 막힘**: 도박 시뮬레이션이라 게임물관리위원회(GRAC) 등급이 필요. 재윤이 일단 보류하기로 함. 한국 테스터는 설치 불가.
- 재윤이 할 일: 비공개 테스트 국가에서 대한민국 빼기, AdMob 테스트 기기 등록·유럽 규정 메시지, `sin4691.github.io` 저장소 루트에 `app-ads.txt` (`google.com, pub-2715211431526967, DIRECT, f08c47fec0942fa0`), 스토어 웹사이트 칸을 `https://sin4691.github.io`로.

## 남은 아이디어 / 대기 중인 질문
- 폰에서 상점(`.shopv`)·카드 고르기(`.picker`)·덱 보기(`.deckv`)도 줄이지 않고 스크롤로 바꿈 (2026-12-01). 덱 선택(`.decksel`, 77%)은 아직 비율 축소. 카드 고르기의 확인 버튼을 화면 아래에 붙일지(규칙 창처럼)는 재윤에게 물어보는 중.
- Play 게임즈 업적(게임 내 업적 7개)·일일 도전 순위표 연결은 재윤이 콘솔에서 ID를 만들어 주면 가능.
- 포트폴리오: Canva "포트폴리오 - LUCKY 21 페이지 (추가용)" 4장 (페이지 번호는 템플릿 잔재).
- 자료: `docs/testing/`(테스터 모집·피드백), `docs/store/`(7개 언어 스토어 문구), `docs/media/`(영상·GIF).
