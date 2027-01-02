# 단독 심리테스트 구분과 집계 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 선물 요청 없이 들어온 참여를 구분해 집계하고, 결과 공유 미리보기를 유형별로 보여준다.

**Architecture:** 서버는 월별 Redis Hash 하나에 카운터를 누적한다. 화면은 주소로 단독 진입을 판별해 결과를 처음 볼 때 한 번 집계를 보낸다. 유형별 공유 주소는 빌드할 때 만드는 작은 페이지 10개이며, 열면 `/test`로 넘어간다.

**Tech Stack:** HTML/CSS/JS, Vercel Functions, `@upstash/redis`, `node --test`

**Spec:** `docs/superpowers/specs/2027-01-02-standalone-test-stats-design.md`

## Global Constraints

- 들여쓰기 4칸, 인라인 스타일 금지, DOM은 CSS 선택자로만 선택한다.
- 선물 세션과 이전 링크의 받는 사람 화면에는 구매 링크·고지·가격을 보여주지 않는다.
- CSS·JS를 고치면 html의 `?v=`를 올린다.
- 새 패키지를 추가하지 않는다.
- 작업 폴더에 커밋하지 않은 기존 변경이 섞여 있으므로 커밋하지 않는다.

## Review Focus

- 새로고침·원픽 변경 → 다시 세지 않는다. (Task 3)
- 같은 세션을 두 번 PATCH → 한 번만 센다. (Task 1)
- Redis 집계만 실패하거나 멈춤 → 선물 결과는 200으로 저장된다. (Task 1)
- 이미 공유된 `/test#/result?a=..&s=..` → 그대로 열린다. (Task 3)
- `STATS_KEY`가 설정되지 않음 → 빈 키로도 열리지 않는다. (Task 2)

### Task 1: 집계 저장과 선물 완료 집계

**Files:** Create `api/_catalog.js`, `api/_stats.js`, `tests/api/stats.test.js` · Modify `api/_redis.js`, `api/_sessions.js`, `api/sessions/[id].js`, `tests/api/fake_upstash.js`

**Interfaces — Produces:**
- `TYPES: { [typeKey]: 유형명 }`, `PRODUCTS: { [id]: '브랜드 상품명' }`
- `withRedis(run, { timeoutMs, retry })`
- `recordStats(mode, { typeKey, pickedProductId, shownProductIds, entry }) → Promise<boolean>`: 운영 배포에서만 기록하며 오류를 던지지 않는다.
- `readStats(month?) → Promise<object>`
- `completeSession(id, friendResult) → { session, isFirst } | null`

- [x] 실패하는 테스트: 목록이 화면 데이터와 같음, PATCH가 `gift:total/type/show/pick`을 1씩 올림, 두 번째 PATCH는 세지 않음, 집계 실패·멈춤에도 200, 운영이 아니면 기록 없음, 후보가 없으면 완료 수와 유형만 기록
- [x] 구현 후 `npm test` 통과

### Task 2: `/api/stats`

**Files:** Create `api/stats.js` · Test `tests/api/stats.test.js`

- [x] 실패하는 테스트: POST가 `standalone:*`을 올림, 모르는 유형·상품·경로와 후보에 없는 원픽은 400, GET은 키가 없거나 다르거나 `STATS_KEY`가 없으면 401, 합계·비율·TOP 10·월 지정, 잘못된 월은 400
- [x] 구현 후 `npm test` 통과

### Task 3: 단독 구분과 결과 화면

**Files:** Modify `gaechwi/js/gaechwi_test.js`, `gaechwi/js/gaechwi_session.js`, `gaechwi/js/gaechwi_report.js`, `gaechwi/css/gaechwi_test.css`, html의 `?v=`

**Interfaces — Produces:** `SESSION.countStandalone(payload)`, `SESSION.resultUrl(typeKey)`

- [x] `#/?from=share|report`, 집계 1회, 원픽 상품명 링크와 11px 고지, 공유 화면의 '테스트 다시하기', 공유 문구의 원픽 제거
- [x] 실제 브라우저로 단독·공유·선물 세션 흐름을 확인

### Task 4: 유형별 카톡 미리보기

**Files:** Create `gaechwi/gaechwi_share.html`, `gaechwi/css/gaechwi_share.css`, `gaechwi/js/gaechwi_share.js`, `gaechwi/scripts/og_results.mjs`, `gaechwi/scripts/og_results.css`, `gaechwi/images/og/result_{유형}.jpg` 10장 · Modify `gaechwi/scripts/build.mjs`, `vercel.json`, `gaechwi/CLAUDE.md`, `gaechwi/README.md`

- [x] 그림 10장을 만들어 한 장으로 모아 확인
- [x] 빌드하면 `dist/r/{유형}.html` 10개가 생기고 제목·설명·그림 주소가 유형과 맞는지 확인
- [x] `/r/desk#/result?a=...`가 `/test`의 같은 결과로 열리는지 브라우저로 확인
