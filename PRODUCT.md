# Product

<!-- impeccable:product-schema 1 -->

이 문서는 `gaechwi/` 폴더의 개취존중(GAE-CHWI) 서비스에 대한 설명이다. 저장소의 나머지 `html/`, `css/`, `js/` 는 별개의 연습 페이지다.

## Platform

web

## Users

- 주 사용자(선물 주는 사람): 친구·지인 선물이 고민인 20~30대. 상대 취향을 몰라 테스트 링크를 만들어 보낸다.
- 받는 사람: 링크를 받아 9문항 테스트를 하고, 추천 선물 중 끌리는 1가지를 고른 뒤 결과를 공유한다.

## Product Purpose

취향 테스트 링크 하나로 상대에게 맞는 선물을 찾도록 돕는다. 성공 지표는 아직 정하지 않았다.

## Positioning

예산과 가격을 받는 사람에게 드러내지 않고 취향만 묻는다.

## Operating Context

1. 주는 사람이 받는 사람 이름(선택)·예산·전달 방식·선물하는 순간을 골라 링크를 만든다. (`gaechwi/gaechwi.html#/create`)
2. 링크를 카카오톡 등으로 보낸다.
3. 받는 사람이 '내 무의식 알고리즘 해독기' 테스트를 한다. (`gaechwi/gaechwi_test.html`)
4. 받는 사람의 결과가 자동 저장되고, 주는 사람이 리포트에서 원픽과 판매처 링크를 확인한다. (`gaechwi/gaechwi_report.html`)

## Capabilities and Constraints

- 예산 금액과 상품 가격은 받는 사람 화면에 절대 보이지 않게 한다. (사용자 확인)
- 순수 HTML/CSS/JS로 구현한다. (`gaechwi/CLAUDE.md`)
- 계정이 없다. 조건과 결과는 세션 API(`api/`)에 30일 동안 저장한다. 이전 링크는 조건과 결과가 주소에 담겨 있다.
- 이미 공유된 링크가 계속 열려야 한다.
- 결과는 10가지 유형이고, 결과 카드는 이미지로 저장할 수 있다.
- 공유받은 결과 화면의 판매처 버튼 위에는 제휴 링크 고지 문구가 있다.

## Evidence on Hand

- 추천 상품 데이터: `gaechwi/js/gaechwi_test_products.js`
- 유형 문구와 이미지: `gaechwi/js/gaechwi_test_data.js`, `gaechwi/images/results/`
- 첫 화면의 참여 인원은 규칙으로 계산한 숫자이며 실제 집계가 아니다. 실적 근거로 쓰지 않는다.
- 사용자 후기, 언론 보도, 실제 이용 통계는 없다. 지어내지 않는다.

## Product Principles

- 받는 사람이 예산을 눈치채거나 부담을 느끼지 않게 한다.
- 가격이 아니라 취향을 묻는다.
- 상대 취향을 모르는 사람도 가볍게 링크를 만들어 보낼 수 있게 한다.
