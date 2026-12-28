---
description: HTML 기본 파일과 같은 이름의 CSS, JS 파일을 만들어 연결합니다.
argument-hint: <파일이름.html>
---

# HTML 기본 파일 만들기

`$1` 파일을 내용이 빈 기본 파일로 만들어 줘.

## 만들 파일

프로젝트 루트를 기준으로 아래 세 파일을 만든다. `이름`은 `$1`에서 `.html`을 뺀 부분이다.

| 파일 | 내용 |
|:---|:---|
| `이름.html` | 아래 HTML 기본 구조 |
| `css/이름.css` | `box-sizing`과 `body` 여백 초기화 |
| `js/이름.js` | `// CSS 선택자로만 DOM 요소를 선택합니다.` 주석 한 줄 |

## HTML 기본 구조

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>이름</title>
    <link rel="stylesheet" href="css/이름.css">
</head>
<body>

</body>
<script src="js/이름.js"></script>
</html>
