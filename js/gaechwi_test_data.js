/*
 * 내 무의식 알고리즘 해독기 · 질문 / 유형 데이터
 *
 * - 선택지 id는 답변 저장과 결과 공유 링크에 쓰입니다. 공개한 뒤에는 바꾸지 않습니다.
 *   (id 끝 숫자가 공유 링크에 들어가므로 1~9 한 자리로 적습니다.)
 * - title의 \n 은 화면에서 그대로 줄바꿈됩니다.
 * - weights: 유형별 점수. 화면 순서와 상관없이 이 값으로만 채점합니다.
 * - 추천 선물은 gaechwi_test_gifts.js 에 있습니다. (scripts/fetchDemoGifts.ts 로 수집)
 */
window.GAECHWI_TEST_DATA = {
    // 임시 숫자입니다. 공개하기 전에 실제 집계 값으로 바꿔 주세요.
    participants: 154280,

    questions: [
        {
            id: 'q1', chapter: '무의식 진입',
            title: "모두가 잠든 밤, 나에게만\n4개의 비밀 문이 열렸다!\n가장 먼저 발길이 향하는 곳은?",
            options: [
                { id: 'q1-1', emoji: '🍰', label: '달콤한 향과 와인이 가득한 비밀 키친', weights: { HEAL: 2, MOOD: 1 } },
                { id: 'q1-2', emoji: '🪞', label: '향수와 소품이 반짝이는 드레스룸', weights: { MOOD: 2, DETAIL: 1 } },
                { id: 'q1-3', emoji: '🌙', label: '포근한 조명과 스마트한 나만의 아지트', weights: { DETAIL: 2, MOOD: 1 } },
                { id: 'q1-4', emoji: '🎟️', label: '정해진 것 대신, 그때그때 필요한 프리패스 티켓', weights: { SMART: 3 } }
            ]
        },
        {
            id: 'q2', chapter: '무의식 진입',
            title: "비 오는 토요일 밤,\n내 머릿속 완벽한 시나리오는?",
            options: [
                { id: 'q2-1', emoji: '☕', label: '달달한 디저트와 따뜻한 커피', weights: { HEAL: 2 } },
                { id: 'q2-2', emoji: '🥂', label: '빗소리 들으며 분위기 있게 한 잔', weights: { MOOD: 2 } },
                { id: 'q2-3', emoji: '🌙', label: '보들보들 이불 속에서 딥슬립', weights: { HEAL: 2, SMART: 1 } },
                { id: 'q2-4', emoji: '🧘', label: '뭉친 몸 쫙 풀고 가볍게 스트레칭', weights: { SMART: 2, HEAL: 1 } }
            ]
        },
        {
            id: 'q3', chapter: '무의식 진입',
            title: "친구에게 들었을 때\n은근히 제일 기분 좋은 칭찬은?",
            options: [
                { id: 'q3-1', emoji: '🌿', label: '"와, 너한테서 진짜 좋은 향 나!"', weights: { MOOD: 2 } },
                { id: 'q3-2', emoji: '✨', label: '"피부·머릿결 관리 어떻게 해?"', weights: { HEAL: 2 } },
                { id: 'q3-3', emoji: '🧸', label: '"그거 어디서 산거야? 너무 귀엽다!"', weights: { DETAIL: 2 } },
                { id: 'q3-4', emoji: '🛋️', label: '"너네 집 분위기 진짜 예쁘다!"', weights: { MOOD: 2, DETAIL: 1 } }
            ]
        },
        {
            id: 'q4', chapter: '일상 피드 탐색',
            title: "릴스·유튜브 넘기다\n나도 모르게 멈추는 영상은?",
            options: [
                { id: 'q4-1', emoji: '💄', label: '갓성비 뷰티템·데일리 케어 꿀팁', weights: { HEAL: 1, SMART: 1 } },
                { id: 'q4-2', emoji: '👜', label: '왓츠인마이백·패션 포인트템 하울', weights: { DETAIL: 2 } },
                { id: 'q4-3', emoji: '⌨️', label: '깔끔한 데스크테리어·장비 리뷰', weights: { DETAIL: 2, SMART: 1 } },
                { id: 'q4-4', emoji: '🧾', label: '실패 없는 실속 비교·알짜 소비 꿀팁', weights: { SMART: 3 } }
            ]
        },
        {
            id: 'q5', chapter: '일상 피드 탐색',
            title: "지친 일주일을 버티게 해주는\n나의 '확실한 행복 버튼'은?",
            options: [
                { id: 'q5-1', emoji: '🧁', label: '입이 즐거워야 진짜 힐링이지', weights: { HEAL: 2 } },
                { id: 'q5-2', emoji: '💄', label: '거울 속 내 모습·향기에 텐션 업', weights: { MOOD: 2, DETAIL: 1 } },
                { id: 'q5-3', emoji: '🛋️', label: '내 공간과 몸이 쾌적할 때 비로소 평온', weights: { HEAL: 1, DETAIL: 1 } },
                { id: 'q5-4', emoji: '🎲', label: '정해진 것보다 내 선택이 100% 자유로울 때', weights: { SMART: 2 } }
            ]
        },
        {
            id: 'q6', chapter: '일상 피드 탐색',
            title: "주변에서 진심으로\n제일 부러운 사람 유형은?",
            options: [
                { id: 'q6-1', emoji: '💻', label: '책상·장비 세팅이 깔끔하고 스마트한 사람', weights: { DETAIL: 3 } },
                { id: 'q6-2', emoji: '🌙', label: '머리만 대면 5초 만에 꿀잠 자는 사람', weights: { HEAL: 3 } },
                { id: 'q6-3', emoji: '🔋', label: '아무리 바빠도 끄떡없는 강철 체력', weights: { SMART: 2, HEAL: 1 } },
                { id: 'q6-4', emoji: '💳', label: '고민 0초, 딱 필요한 것만 똑똑하게 고르는 실속파', weights: { SMART: 3 } }
            ]
        },
        {
            id: 'q7', chapter: '설렘 시그널',
            title: "이름 모를 의문의 택배가 도착했다!\n열었을 때 제일 설레는 건?",
            options: [
                { id: 'q7-1', emoji: '✨', label: '방 분위기 확 살리는 감성 오브제', weights: { MOOD: 3 } },
                { id: 'q7-2', emoji: '🌿', label: '열자마자 은은한 향기가 확 퍼지는 패키지', weights: { MOOD: 2, HEAL: 1 } },
                { id: 'q7-3', emoji: '🍽️', label: '평소 비싸서 못 사본 고급 먹거리', weights: { HEAL: 2, SMART: 1 } },
                { id: 'q7-4', emoji: '🥂', label: '분위기 있는 와인잔·홈바 안주', weights: { MOOD: 2, DETAIL: 1 } }
            ]
        },
        {
            id: 'q8', chapter: '타인의 시선', layout: 'profile',
            title: "친한 친구들이 나를\n한마디로 소개한다면?",
            options: [
                { id: 'q8-1', emoji: '✨', label: '분위기 장인', desc: '공간·향기·한 잔의 무드가 생명', weights: { MOOD: 3 } },
                { id: 'q8-2', emoji: '☁️', label: '소확행 힐러', desc: '잘 먹고 잘 자고 잘 가꾸는 게 최고', weights: { HEAL: 3 } },
                { id: 'q8-3', emoji: '🎒', label: '디테일 수집가', desc: '매일 쓰는 장비·소품 센스가 남다름', weights: { DETAIL: 3 } },
                { id: 'q8-4', emoji: '🧾', label: '똑똑한 실속파', desc: '결국 내 체력과 실용성이 1등', weights: { SMART: 3 } }
            ]
        },
        {
            id: 'q9', chapter: '취향 필터', layout: 'swatch',
            title: "본능적으로 내 눈이\n먼저 가는 분위기는?",
            options: [
                { id: 'q9-1', emoji: '🧸', label: '키치·러블리', desc: '컬러풀·아기자기', weights: { MOOD: 1, HEAL: 1 }, moodTag: 'lovely' },
                { id: 'q9-2', emoji: '🖤', label: '모던·시크', desc: '무채색·미니멀', weights: { DETAIL: 1, SMART: 1 }, moodTag: 'modern' },
                { id: 'q9-3', emoji: '🪵', label: '코지·내추럴', desc: '우드·따뜻함', weights: { MOOD: 1, HEAL: 1 }, moodTag: 'cozy' },
                { id: 'q9-4', emoji: '🫧', label: '퓨어·클린', desc: '화이트·투명·산뜻함', weights: { DETAIL: 1, MOOD: 1 }, moodTag: 'pure' }
            ]
        }
    ],

    types: {
        MOOD: { shareLabel: '감성 무드', title: '새벽 감성 수집 알고리즘', tags: ['#새벽감성', '#은은한조명', '#소품에진심'] },
        HEAL: { shareLabel: '소확행', title: '초소형 소확행 힐러 알고리즘', tags: ['#일단좀쉬자', '#꿀잠이보약', '#달달한한입'] },
        DETAIL: { shareLabel: '디테일', title: '스마트 디테일 워커 알고리즘', tags: ['#마감에진심', '#데스크테리어', '#왓츠인마이백'] },
        SMART: { shareLabel: '실속', title: '초실속 스마트 계산기 알고리즘', tags: ['#쓸모가1순위', '#실패없는선택', '#꿀팁수집가'] }
    }
};
