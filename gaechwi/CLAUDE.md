# 개취존중 작업 안내

순수 HTML/CSS/JS다. 사양에 React/Vite라고 적혀 있어도 현 구조로 구현한다.

## 어디를 고칠지 (필요한 파일만, 검색 후 해당 줄만 읽기)

| 고칠 것 | 파일 |
|:---|:---|
| 보내는 사람: 랜딩·조건 선택·링크 생성 | `gaechwi.html`, `js/gaechwi.js`, `css/gaechwi.css` |
| 받는 사람: 화면 구조·동작 | `js/gaechwi_test.js` (화면마다 `render...` 함수) |
| 받는 사람: 디자인 | `css/gaechwi_test.css` |
| 선물 주는 사람 전용 리포트 | `gaechwi_report.html`, `js/gaechwi_report.js`, `css/gaechwi_report.css` (`gaechwi_test.css`도 함께 씀) |
| 상품 판매가·비고·사진 맞춤·큐레이션 문구 (리포트 전용) | `js/gaechwi_report_prices.js` |
| 리포트 시안 확인용 데모 (`gaechwi_report.html#/report/demo`, 내 컴퓨터에서만 열림) | `js/gaechwi_report_demo.js` |
| 세션 API 호출·최근 세션 기억·페이지 주소 | `js/gaechwi_session.js` |
| 세션·통계 API 서버 | 저장소 루트의 `api/` (테스트: 루트에서 `npm test`) |
| 통계에서 받는 유형·상품 목록 | `api/_catalog.js` |
| 결과 공유 페이지(`/r/유형`)의 틀 | `gaechwi_share.html`, `js/gaechwi_share.js`, `css/gaechwi_share.css` (`scripts/build.mjs`가 유형별로 만듦) |
| 유형별 카톡 미리보기 그림 | `scripts/og_results.mjs`, `scripts/og_results.css` → `images/og/result_<유형>.jpg` |
| 질문·채점·10유형 문구 | `js/gaechwi_test_data.js` |
| 라인 아이콘 | `js/gaechwi_test_art.js` |
| 추천 상품 244개(유형 10 × 예산 6 × 4개 이상)·추천 함수·대가성 고지 문구 | `js/gaechwi_test_products.js` |
| 예산·전달 방식·순간 (두 페이지 공용) | `js/gaechwi_data.js` |
| 결과 이미지 | `images/results/<유형>.webp` |
| 결과 그림 왼쪽 위 캐릭터 | `images/results/icons/<유형>.png` |

`originals/`는 원본 이미지(장당 약 6MB)다. 읽지도 커밋하지도 않는다.

## 꼭 지킬 것

- 예산 금액과 상품 가격은 받는 사람 화면에 절대 보이지 않게 한다. `gaechwi_report_prices.js`를 `gaechwi_test.html`에 넣지 않는다.
- 받는 사람의 시작·문항·로딩 화면에는 '선물'이라는 말과 받는 사람 이름을 쓰지 않는다. 선물 테스트라는 것을 숨긴다.
- 리포트는 세션을 만들 때 나오는 비밀키(`reportKey`)로만 연다. 비밀키는 친구에게 보내는 주소·친구용 API 응답·서버 로그에 넣지 않고, API 에는 `X-Report-Key` 헤더로 보낸다.
- 선물 링크로 들어온 사람의 결과 화면에도 누구에게 전달되는지 드러내는 문구를 넣지 않는다.
- 결과 카드 디자인을 바꾸면 저장 이미지를 그리는 `drawCard`도 같이 고친다.
- CSS·JS를 고치면 html의 `?v=` 숫자를 올린다.
- 상품을 교체하면 새 id를 붙이고 `gaechwi_report_prices.js`도 함께 고친다. 이미 공유된 링크가 id를 쓴다. 뺀 상품은 지우지 말고 `retired: true`를 붙인다.
- 상품권은 이름·사진에 금액이 보이지 않게 한다. `images/vouchers/`의 그림을 쓴다.
- 카카오 선물하기 상품은 수수료가 없으므로 고지 문구를 붙이지 않는다(`isAffiliate`).
- 상품이나 유형명을 바꾸면 `api/_catalog.js`도 맞춘다. 다르면 `npm test`가 실패한다.
- 유형명·음원·캐릭터·배경색을 바꾸면 저장소 루트에서 `node gaechwi/scripts/og_results.mjs`로 미리보기 그림을 다시 만든다.
- 판매처 링크는 단독 진행·공유받은 결과·링크 미리보기(`p=1`)에만 넣고, 바로 옆에 고지 문구를 둔다. 선물 링크(`#/g/{id}`)로 들어온 사람에게는 넣지 않는다.
- 상품 `name`에는 `[...]` 말머리와 '선물' 표기를 넣지 않는다. 판매처의 원래 이름은 `rawName`에 둔다.
- 상품 수집은 robots.txt가 허용하는 브랜드 공식몰에서만 한다.

## 확인 방법

- 문구·색·간격 수정: 390px 결과 화면 한 장만 확인한다.
- 구조·동작 수정: 320·360·390·1280px에서 전체 흐름을 확인한다.
- 카드 레이아웃이나 유형 문구 수정: 10유형을 한 장으로 모아 확인한다.
