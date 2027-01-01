# 개취존중 작업 안내

순수 HTML/CSS/JS다. 사양에 React/Vite라고 적혀 있어도 현 구조로 구현한다.

## 어디를 고칠지 (필요한 파일만, 검색 후 해당 줄만 읽기)

| 고칠 것 | 파일 |
|:---|:---|
| 보내는 사람: 랜딩·조건 선택·링크 생성 | `gaechwi.html`, `js/gaechwi.js`, `css/gaechwi.css` |
| 받는 사람: 화면 구조·동작 | `js/gaechwi_test.js` (화면마다 `render...` 함수) |
| 받는 사람: 디자인 | `css/gaechwi_test.css` |
| 선물 주는 사람 전용 리포트 | `gaechwi_report.html`, `js/gaechwi_report.js`, `css/gaechwi_report.css` (`gaechwi_test.css`도 함께 씀) |
| 상품 판매가·비고 (리포트 전용) | `js/gaechwi_report_prices.js` |
| 세션 API 호출·최근 세션 기억·페이지 주소 | `js/gaechwi_session.js` |
| 세션 API 서버 | 저장소 루트의 `api/` (테스트: 루트에서 `npm test`) |
| 질문·채점·10유형 문구 | `js/gaechwi_test_data.js` |
| 라인 아이콘 | `js/gaechwi_test_art.js` |
| 추천 상품 36개·추천 함수·대가성 고지 문구 | `js/gaechwi_test_products.js` |
| 예산·전달 방식·순간 (두 페이지 공용) | `js/gaechwi_data.js` |
| 결과 이미지 | `images/results/<유형>.webp` |
| 결과 그림 왼쪽 위 캐릭터 | `images/results/icons/<유형>.png` |

`originals/`는 원본 이미지(장당 약 6MB)다. 읽지도 커밋하지도 않는다.

## 꼭 지킬 것

- 예산 금액과 상품 가격은 받는 사람 화면에 절대 보이지 않게 한다. `gaechwi_report_prices.js`를 `gaechwi_test.html`에 넣지 않는다.
- 받는 사람의 시작·문항·로딩 화면에는 '선물'이라는 말과 받는 사람 이름을 쓰지 않는다. 선물 테스트라는 것을 숨긴다.
- 결과 카드 디자인을 바꾸면 저장 이미지를 그리는 `drawCard`도 같이 고친다.
- CSS·JS를 고치면 html의 `?v=` 숫자를 올린다.
- 상품을 교체하면 새 id를 붙이고 `gaechwi_report_prices.js`도 함께 고친다. 이미 공유된 링크가 id를 쓴다.
- 상품 수집은 robots.txt가 허용하는 브랜드 공식몰에서만 한다.

## 확인 방법

- 문구·색·간격 수정: 390px 결과 화면 한 장만 확인한다.
- 구조·동작 수정: 320·360·390·1280px에서 전체 흐름을 확인한다.
- 카드 레이아웃이나 유형 문구 수정: 10유형을 한 장으로 모아 확인한다.
