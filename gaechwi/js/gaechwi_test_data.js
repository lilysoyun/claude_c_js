/*
 * 내 무의식 알고리즘 해독기 · 질문 / 유형 데이터
 *
 * - 선택지 id는 답변 저장과 결과 공유 링크에 쓰입니다. 공개한 뒤에는 바꾸지 않습니다.
 *   (id 끝 숫자가 공유 링크에 들어가므로 1~9 한 자리로 적습니다.)
 * - title의 \n 은 화면에서 그대로 줄바꿈됩니다.
 * - weights: 유형별 점수. 화면 순서와 상관없이 이 값으로만 채점합니다.
 * - q9의 moodTag: 고른 무드. 진행 상태(state.moodTag)에 저장하고 선물 추천 점수에도 씁니다.
 * - types: displayName은 결과 그림 왼쪽 위·케미·공유 문구에, tags는 결과 그림 왼쪽 아래에 나옵니다. (공백 없는 단어 2개, 합쳐서 10자 이내, displayName에 있는 단어는 쓰지 않음)
 *   track은 유형명 아래에 나오는 가상의 음원 제목입니다. (실제 곡명은 쓰지 않음, 320px에서 한 줄에 들어가게 12자 안팎)
 *   icon은 유형명 앞 동그라미에 넣는 캐릭터 그림, darkImage는 그림 위쪽이 어두워 유형명과 더보기 아이콘을 흰색으로 쓰는 유형입니다. shares(구성비)는 유형마다 정해진 값이며 합이 100입니다.
 *   image는 결과 카드의 피드 그림(1:1 비율, 원본은 originals/), bestChemistry·worstChemistry는
 *   케미 유형의 키이며 화면에는 그 유형의 displayName이 나옵니다.
 * - 추천 선물은 gaechwi_test_products.js 에 있습니다.
 */
window.GAECHWI_TEST_DATA = {
    // 인트로의 참여자 수. 실제 집계가 아니라 시간으로 계산한 임시 숫자입니다.
    // 공개하기 전에 실제 집계 값으로 바꿔 주세요. 하루에 dailyMin~dailyMax명씩 늘어납니다.
    participants: {
        since: '2027-01-01T00:00:00+09:00',
        start: 154280,
        dailyMin: 24,
        dailyMax: 33
    },

    questions: [
        {
            id: 'q1', chapter: '무의식 진입',
            title: "모두가 잠든 새벽, 4개의 문이 열렸다!\n가장 먼저 열어보고 싶은 문은?",
            options: [
                { id: 'q1-1', emoji: '🍰', label: '달콤한 디저트와 와인 잔 부딪히는 소리가 들리는 문', weights: { food: 3, bar: 2 } },
                { id: 'q1-2', emoji: '🪞', label: '문틈 사이로 좋은 향기가 솔솔 새어 나오는 문', weights: { scent: 3, beauty: 1, fashion: 1 } },
                { id: 'q1-3', emoji: '🌙', label: '따뜻한 조명 빛과 조용한 음악이 흘러나오는 문', weights: { mood: 2, desk: 1, sleep: 2 } },
                { id: 'q1-4', emoji: '🗝️', label: '정해진 공간 없이 내 기분대로 바뀌는 자유의 문', weights: { voucher: 3 } }
            ]
        },
        {
            id: 'q2', chapter: '심야 시나리오',
            title: "비 오는 토요일 밤,\n내 머릿속 완벽한 시나리오는?",
            options: [
                { id: 'q2-1', emoji: '☕', label: '달달한 디저트와 따뜻한 커피', weights: { food: 3 } },
                { id: 'q2-2', emoji: '🥂', label: '빗소리 들으며 분위기 있게 한 잔', weights: { bar: 3 } },
                { id: 'q2-3', emoji: '🌙', label: '보들보들 이불 속에서 딥슬립', weights: { sleep: 3 } },
                { id: 'q2-4', emoji: '🧘', label: '뭉친 몸 쫙 풀고 가볍게 스트레칭', weights: { wellness: 3 } }
            ]
        },
        {
            id: 'q3', chapter: '센스의 한 끗',
            title: "친구에게 들었을 때\n은근히 제일 기분 좋은 칭찬은?",
            options: [
                { id: 'q3-1', emoji: '🌿', label: '"와, 너한테서 진짜 좋은 향 나!"', weights: { scent: 3 } },
                { id: 'q3-2', emoji: '✨', label: '"피부·머릿결 관리 어떻게 해?"', weights: { beauty: 3 } },
                { id: 'q3-3', emoji: '🧸', label: '"그거 어디서 산거야? 너무 귀엽다!"', weights: { fashion: 3 } },
                { id: 'q3-4', emoji: '🛋️', label: '"너네 집 분위기 진짜 예쁘다!"', weights: { mood: 3 } }
            ]
        },
        {
            id: 'q4', chapter: '일상 피드 탐색',
            title: "릴스·쇼츠 넘기다가\n나도 모르게 멈춰 보는 영상은?",
            options: [
                { id: 'q4-1', emoji: '💄', label: '갓성비 뷰티템·데일리 케어 꿀팁', weights: { beauty: 3, wellness: 1 } },
                { id: 'q4-2', emoji: '👜', label: '왓츠인마이백·패션 포인트템 하울', weights: { fashion: 3 } },
                { id: 'q4-3', emoji: '⌨️', label: '깔끔한 데스크테리어·장비 리뷰', weights: { desk: 3 } },
                { id: 'q4-4', emoji: '🧾', label: '실패 없는 실속 비교·알짜 소비 꿀팁', weights: { voucher: 3 } }
            ]
        },
        {
            id: 'q5', chapter: '에너지 충전',
            title: "지친 일주일을 버티게 해주는\n나의 '확실한 행복 버튼'은?",
            options: [
                { id: 'q5-1', emoji: '🧁', label: '입이 즐거워야 진짜 힐링이지', weights: { food: 3, bar: 1 } },
                { id: 'q5-2', emoji: '💄', label: '거울 속 내 모습·향기에 텐션 업', weights: { beauty: 2, scent: 2 } },
                { id: 'q5-3', emoji: '🛋️', label: '내 공간과 몸이 쾌적할 때 비로소 평온', weights: { sleep: 2, mood: 2 } },
                { id: 'q5-4', emoji: '🎲', label: '정해진 것보다 내 선택이 100% 자유로울 때', weights: { voucher: 2 } }
            ]
        },
        {
            id: 'q6', chapter: '로망의 조각',
            title: "주변을 둘러봤을 때,\n은근히 제일 부러운 사람은?",
            options: [
                { id: 'q6-1', emoji: '💻', label: '책상·장비 세팅이 깔끔하고 스마트한 사람', weights: { desk: 3 } },
                { id: 'q6-2', emoji: '🌙', label: '머리만 대면 5초 만에 꿀잠 자는 사람', weights: { sleep: 3 } },
                { id: 'q6-3', emoji: '🔋', label: '아무리 바빠도 끄떡없는 강철 체력', weights: { wellness: 3 } },
                { id: 'q6-4', emoji: '💳', label: '고민 0초, 딱 필요한 것만 똑똑하게 고르는 실속파', weights: { voucher: 2 } }
            ]
        },
        {
            id: 'q7', chapter: '설렘 시그널',
            title: "보낸 이 없는 택배가 도착했다!\n열었을 때 제일 기분 좋은 건?",
            options: [
                { id: 'q7-1', emoji: '✨', label: '방 분위기 확 살리는 감성 오브제', weights: { mood: 3 } },
                { id: 'q7-2', emoji: '🌿', label: '열자마자 은은한 향기가 확 퍼지는 패키지', weights: { scent: 3 } },
                { id: 'q7-3', emoji: '🍽️', label: '평소 비싸서 못 사본 고급 먹거리', weights: { food: 2, wellness: 1 } },
                { id: 'q7-4', emoji: '🥂', label: '분위기 있는 와인잔·홈바 안주', weights: { bar: 3 } }
            ]
        },
        {
            id: 'q8', chapter: '타인의 시선', layout: 'profile',
            title: "친한 친구들이 나를\n한마디로 소개한다면?",
            options: [
                { id: 'q8-1', emoji: '✨', label: '분위기 장인', desc: '공간·향기·한 잔의 무드가 생명', weights: { bar: 1, scent: 1, mood: 1 } },
                { id: 'q8-2', emoji: '☁️', label: '소확행 힐러', desc: '잘 먹고 잘 자고 잘 가꾸는 게 최고', weights: { sleep: 2, beauty: 2, food: 1, wellness: 1 } },
                { id: 'q8-3', emoji: '🎒', label: '디테일 수집가', desc: '매일 쓰는 장비·소품 센스가 남다름', weights: { desk: 2, fashion: 2 } },
                { id: 'q8-4', emoji: '🧾', label: '똑똑한 실속파', desc: '결국 내 체력과 실용성이 1등', weights: { wellness: 2, voucher: 1 } }
            ]
        },
        {
            id: 'q9', chapter: '취향 필터', layout: 'swatch',
            title: "아무 생각 없이 스크롤할 때,\n본능적으로 눈이 가는 무드는?",
            options: [
                { id: 'q9-1', emoji: '🎀', label: '키치·러블리', desc: '컬러풀·아기자기', weights: { fashion: 2, beauty: 1 }, moodTag: 'lovely' },
                { id: 'q9-2', emoji: '🖤', label: '모던·시크', desc: '무채색·미니멀', weights: { desk: 2, bar: 1, voucher: 1 }, moodTag: 'modern' },
                { id: 'q9-3', emoji: '🪵', label: '코지·내추럴', desc: '우드·따뜻함', weights: { mood: 2, sleep: 1, food: 1 }, moodTag: 'cozy' },
                { id: 'q9-4', emoji: '🫧', label: '퓨어·클린', desc: '화이트·투명·산뜻함', weights: { scent: 1, wellness: 1, sleep: 1 }, moodTag: 'pure' }
            ]
        }
    ],

    types: {
        food: {
            displayName: '홈카페 미식가',
            track: '밥 배 디저트 배 따로',
            tags: ['#커피타임', '#디저트'],
            title: '맛있는 한 입이 최고의 쉼표',
            descriptions: [
                '카페 투어·레시피 릴스 보면 저장부터 누름',
                '맛있는 걸 먹을 때 비로소 진짜 휴식이 시작됨'
            ],
            shares: [{ label: '미식', percent: 46 }, { label: '감성', percent: 32 }, { label: '힐링', percent: 22 }],
            bestChemistry: 'bar',
            worstChemistry: 'voucher',
            image: 'images/results/food.webp',
            icon: 'images/results/icons/food.png'
        },
        bar: {
            displayName: '홈바 큐레이터',
            track: '어른의 작은 낭만',
            tags: ['#와인한잔', '#페어링'],
            darkImage: true,
            title: '하루의 마침표는 기분 좋은 한 잔',
            descriptions: [
                '예쁜 글라스와 페어링 안주 고르는 재미에 진심',
                '지친 하루 끝, 나만의 홈바에서 마시는 한 모금'
            ],
            shares: [{ label: '홈바', percent: 45 }, { label: '감성', percent: 33 }, { label: '힐링', percent: 22 }],
            bestChemistry: 'food',
            worstChemistry: 'desk',
            image: 'images/results/bar.webp',
            icon: 'images/results/icons/bar.png'
        },
        scent: {
            displayName: '잔향 수집가',
            track: '스쳐간 자리의 향',
            tags: ['#향수', '#시그니처'],
            title: '스쳐 지나가는 잔향까지 내 취향',
            descriptions: [
                '공간의 공기와 살결의 잔향이 하루 기분을 좌우함',
                '뻔한 향보다 나만 알고 싶은 시그니처 향 선호'
            ],
            shares: [{ label: '향기', percent: 48 }, { label: '감성', percent: 30 }, { label: '힐링', percent: 22 }],
            bestChemistry: 'beauty',
            worstChemistry: 'wellness',
            image: 'images/results/scent.webp',
            icon: 'images/results/icons/scent.png'
        },
        beauty: {
            displayName: '파우치 에디터',
            track: '거울 앞의 작은 의식',
            tags: ['#뷰티루틴', '#셀프케어'],
            title: '오늘의 나를 챙기는 가장 예쁜 루틴',
            descriptions: [
                '겉치장보다 피부결·머릿결 같은 디테일에 예민',
                '바쁜 일상 속에서도 나를 가꾸는 시간만큼은 진심'
            ],
            shares: [{ label: '뷰티', percent: 44 }, { label: '감성', percent: 36 }, { label: '디테일', percent: 20 }],
            bestChemistry: 'scent',
            worstChemistry: 'voucher',
            image: 'images/results/beauty.webp',
            icon: 'images/results/icons/beauty.png'
        },
        mood: {
            displayName: '홈 무드메이커',
            track: '빛이 머무는 공간',
            tags: ['#조명', '#방꾸미기'],
            title: '조명 하나에 달라지는 방의 온도',
            descriptions: [
                '조명, 머그, 작은 트레이 하나도 고심해서 고름',
                '방 안의 조도와 색감, 사소한 무드에 꽤 예민함'
            ],
            shares: [{ label: '감성', percent: 47 }, { label: '힐링', percent: 31 }, { label: '디테일', percent: 22 }],
            bestChemistry: 'sleep',
            worstChemistry: 'wellness',
            image: 'images/results/mood.webp',
            icon: 'images/results/icons/mood.png'
        },
        fashion: {
            displayName: '포인트 센스쟁이',
            track: '이거 어디 거야?',
            tags: ['#소품', '#데일리룩'],
            title: '가방 속 작은 소품까지 완벽한 무드',
            descriptions: [
                '"이거 어디 거야?" 소리 들을 때 속으로 제일 뿌듯',
                '카드지갑·키링·파우치 같은 매일 드는 소품에 진심'
            ],
            shares: [{ label: '스타일', percent: 45 }, { label: '감성', percent: 35 }, { label: '실속', percent: 20 }],
            bestChemistry: 'desk',
            worstChemistry: 'sleep',
            image: 'images/results/fashion.webp',
            icon: 'images/results/icons/fashion.png'
        },
        desk: {
            displayName: '데스크 디테일러',
            track: '키보드 타건 ASMR',
            tags: ['#셋업', '#장비덕후'],
            title: '효율과 감성, 둘 다 잡는 데스크',
            descriptions: [
                '데스크테리어와 작업 효율을 동시에 챙기는 편',
                '손에 닿는 장비와 책상 위 도구의 마감에 진심'
            ],
            shares: [{ label: '테크', percent: 46 }, { label: '디테일', percent: 34 }, { label: '실속', percent: 20 }],
            bestChemistry: 'fashion',
            worstChemistry: 'bar',
            image: 'images/results/desk.webp',
            icon: 'images/results/icons/desk.png'
        },
        sleep: {
            displayName: '집콕 힐링러',
            track: '알람 끄고 5분 더',
            tags: ['#꿀잠', '#이불속'],
            title: '이불 밖은 위험해, 여기가 천국',
            descriptions: [
                '"일단 좀 쉬자"가 내 무의식 속 부동의 1순위',
                '피부에 닿는 파자마·타월·침구 촉감에 엄청 진심'
            ],
            shares: [{ label: '힐링', percent: 48 }, { label: '감성', percent: 32 }, { label: '디테일', percent: 20 }],
            bestChemistry: 'mood',
            worstChemistry: 'fashion',
            image: 'images/results/sleep.webp',
            icon: 'images/results/icons/sleep.png'
        },
        wellness: {
            displayName: '활력 충전러',
            track: '배터리 100%',
            tags: ['#건강루틴', '#컨디션'],
            title: '내 몸은 소중해, 챙길 건 챙기는 편',
            descriptions: [
                '"요즘 뭐 챙겨 먹어?" 물어보면 술술 나오는 편',
                '지치기 쉬운 일상, 체력과 컨디션 관리가 최우선'
            ],
            shares: [{ label: '힐링', percent: 45 }, { label: '실속', percent: 33 }, { label: '디테일', percent: 22 }],
            bestChemistry: 'food',
            worstChemistry: 'mood',
            image: 'images/results/wellness.webp',
            icon: 'images/results/icons/wellness.png'
        },
        voucher: {
            displayName: '합리적 큐레이터',
            track: '장바구니 3일째',
            tags: ['#실용템', '#실패제로'],
            title: '실패 확률 0%, 가장 똑똑한 취향',
            descriptions: [
                '예쁜 쓰레기 감별사, 실패 없는 실용성이 1순위',
                '"사두고 안 쓰는 게 세상에서 제일 아까워"'
            ],
            shares: [{ label: '실속', percent: 50 }, { label: '합리', percent: 30 }, { label: '감성', percent: 20 }],
            bestChemistry: 'fashion',
            worstChemistry: 'beauty',
            image: 'images/results/voucher.webp',
            icon: 'images/results/icons/voucher.png?v=2'
        }
    }
};
