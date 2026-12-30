# s7_mobile04

"개취존중" 선물 테스트 랜딩 화면을 모바일 기준으로 구현한 페이지입니다. 참고 디자인의 첫 번째 화면(히어로 이미지, 제목, 설명, 하단 CTA 버튼)을 기준으로 합니다.

## 파일 구성

| 구분 | 경로 | 설명 |
| --- | --- | --- |
| HTML | `s7_mobile04.html` | 페이지 마크업 |
| CSS | `css/s7_mobile04.css` | 페이지 스타일 |
| JS | `js/s7_mobile04.js` | 페이지 동작 스크립트 |
| 이미지 | `images/s7_mobile04_hero.png` | 히어로 사진 (참고 디자인에서 둥근 사각형 영역만 잘라낸 이미지) |
| 문서 | `s7_mobile04.md` | 현재 문서 |

## 연결 방식

- **CSS**: `<head>`에서 `<link>` 태그로 연결합니다.
- **JS**: `<head>`에서 `defer` 속성을 붙인 `<script>` 태그로 연결합니다.

```html
<link rel="stylesheet" href="css/s7_mobile04.css">
<script src="js/s7_mobile04.js" defer></script>
```

## 페이지 구조

```
.page
├── .header
│   ├── .header__brand
│   └── .header__label
├── .content
│   ├── .hero
│   │   └── .hero__image
│   └── .intro
│       ├── .intro__eyebrow
│       ├── .intro__title
│       └── .intro__text
└── .footer
    └── .footer__button
        ├── .footer__label
        └── .footer__arrow
```

| 선택자 | 요소 | 설명 |
| --- | --- | --- |
| `.page` | `div` | 전체 래퍼. 모바일 폭 기준 최대 480px, 세로 flex 배치 |
| `.header` | `header` | 상단 브랜드 영역 |
| `.header__brand` | `p` | 서비스명 "개취존중" |
| `.header__label` | `p` | 우측 영문 라벨 "GAE-CHWI" |
| `.content` | `main` | 본문 영역 |
| `.hero` | `figure` | 둥근 모서리의 히어로 이미지 래퍼 |
| `.hero__image` | `img` | 히어로 사진 (가로 6:5) |
| `.intro` | `section` | 제목과 설명 영역 |
| `.intro__eyebrow` | `p` | 상단 영문 문구 "A GIFT, AS YOU ARE." |
| `.intro__title` | `h1` | 메인 제목 |
| `.intro__text` | `p` | 설명 문구 |
| `.footer` | `footer` | 하단 CTA 영역 |
| `.footer__button` | `button` | 전체 너비 검정 버튼 |
| `.footer__label` | `span` | 버튼 텍스트 |
| `.footer__arrow` | `span` | 버튼 화살표 |

## 스타일 (`css/s7_mobile04.css`)

- 전역 리셋: `box-sizing: border-box`, `margin`/`padding` 초기화
- 배경: 바깥 `#ebe7e0`, 페이지 `#f5f2ed` (따뜻한 아이보리)
- 글자색: `#1d1d1d`, 보조 글자색 `#8a8580`, `#6f6a64`
- 줄간격은 8의 배수(8, 16, 24, 32)를 사용합니다.
- `.page`: 최대 폭 480px, 여백 없이 내용 높이만큼 표시
- `.header`: 좌우 정렬, 여백 24px 16px
- `.hero__image`: 가로 6:5, `object-fit: cover`, 모서리 16px
- `.intro__title`: 24px / 줄간격 32px, 굵기 700
- `.footer__button`: 전체 너비, 높이 56px, 모서리 12px, 검정 배경

> Google Fonts 등 외부 폰트는 아직 연결되어 있지 않습니다. 필요하면 HTML `<head>`에 추가합니다.

## 스크립트 (`js/s7_mobile04.js`)

- `DOMContentLoaded` 이후 실행됩니다.
- DOM은 CSS 선택자(`.header__brand`, `.intro__title`)로만 선택합니다.
- 필수 요소가 없으면 즉시 종료합니다.
- 로드가 끝나면 브랜드명을 포함한 메시지를 콘솔에 출력합니다.
- `.footer__button` 클릭 시 테스트 링크(`?test=` 임의 값)를 만들어 클립보드에 복사하고, 버튼 문구를 "링크가 복사되었습니다"로 바꿉니다. 클립보드 사용이 막히면 링크를 버튼 문구에 표시합니다.

## 프로젝트 규칙

- 응답과 문서는 한국어로 작성합니다.
- 들여쓰기는 4칸을 사용합니다.
- HTML을 만들면 같은 이름의 CSS 파일을 `css/`에, JS 파일을 `js/`에 만듭니다.
- 인라인 스타일을 사용하지 않고 CSS 파일로 분리합니다.
- DOM 선택은 CSS 선택자만 사용합니다.

## 수정 방법

1. 마크업 변경: `s7_mobile04.html`
2. 디자인 변경: `css/s7_mobile04.css`
3. 동작 추가: `js/s7_mobile04.js`에 CSS 선택자로 요소를 선택해 작성
4. 구조를 바꾸면 이 문서의 페이지 구조와 선택자 표도 함께 수정
