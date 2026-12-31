/*
 * 내 무의식 알고리즘 해독기 · 질문 / 유형 데이터
 *
 * - 선택지 id는 답변 저장과 결과 공유 링크에 쓰입니다. 공개한 뒤에는 바꾸지 않습니다.
 *   (id 끝 숫자가 공유 링크에 들어가므로 1~9 한 자리로 적습니다.)
 * - title의 \n 은 화면에서 그대로 줄바꿈됩니다.
 * - weights: 유형별 점수. 화면 순서와 상관없이 이 값으로만 채점합니다.
 * - types: name 뒤에 '알고리즘'을 붙여 작은 제목으로 씁니다. shares(구성비)는 유형마다 정해진 값이며 합이 100입니다.
 *   image는 결과 카드의 피드 그림(1:1 비율, 원본은 assets/gaechwi/), goodWith·badWith는 케미 유형입니다.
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
                { id: 'q1-1', emoji: '🍰', label: '달콤한 향과 와인이 가득한 비밀 키친', weights: { food: 2, bar: 2 } },
                { id: 'q1-2', emoji: '🪞', label: '향수와 소품이 반짝이는 드레스룸', weights: { fashion: 2, beauty: 1, scent: 1 } },
                { id: 'q1-3', emoji: '🌙', label: '포근한 조명과 스마트한 나만의 아지트', weights: { mood: 2, desk: 2, sleep: 1 } },
                { id: 'q1-4', emoji: '🎟️', label: '정해진 것 대신, 그때그때 필요한 프리패스 티켓', weights: { voucher: 3 } }
            ]
        },
        {
            id: 'q2', chapter: '무의식 진입',
            title: "비 오는 토요일 밤,\n내 머릿속 완벽한 시나리오는?",
            options: [
                { id: 'q2-1', emoji: '☕', label: '달달한 디저트와 따뜻한 커피', weights: { food: 3 } },
                { id: 'q2-2', emoji: '🥂', label: '빗소리 들으며 분위기 있게 한 잔', weights: { bar: 3 } },
                { id: 'q2-3', emoji: '🌙', label: '보들보들 이불 속에서 딥슬립', weights: { sleep: 3 } },
                { id: 'q2-4', emoji: '🧘', label: '뭉친 몸 쫙 풀고 가볍게 스트레칭', weights: { wellness: 3 } }
            ]
        },
        {
            id: 'q3', chapter: '무의식 진입',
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
            title: "릴스·유튜브 넘기다\n나도 모르게 멈추는 영상은?",
            options: [
                { id: 'q4-1', emoji: '💄', label: '갓성비 뷰티템·데일리 케어 꿀팁', weights: { beauty: 3, wellness: 1 } },
                { id: 'q4-2', emoji: '👜', label: '왓츠인마이백·패션 포인트템 하울', weights: { fashion: 3 } },
                { id: 'q4-3', emoji: '⌨️', label: '깔끔한 데스크테리어·장비 리뷰', weights: { desk: 3 } },
                { id: 'q4-4', emoji: '🧾', label: '실패 없는 실속 비교·알짜 소비 꿀팁', weights: { voucher: 3 } }
            ]
        },
        {
            id: 'q5', chapter: '일상 피드 탐색',
            title: "지친 일주일을 버티게 해주는\n나의 '확실한 행복 버튼'은?",
            options: [
                { id: 'q5-1', emoji: '🧁', label: '입이 즐거워야 진짜 힐링이지', weights: { food: 3, bar: 1 } },
                { id: 'q5-2', emoji: '💄', label: '거울 속 내 모습·향기에 텐션 업', weights: { beauty: 2, scent: 2 } },
                { id: 'q5-3', emoji: '🛋️', label: '내 공간과 몸이 쾌적할 때 비로소 평온', weights: { sleep: 2, mood: 2 } },
                { id: 'q5-4', emoji: '🎲', label: '정해진 것보다 내 선택이 100% 자유로울 때', weights: { voucher: 2 } }
            ]
        },
        {
            id: 'q6', chapter: '일상 피드 탐색',
            title: "주변에서 진심으로\n제일 부러운 사람 유형은?",
            options: [
                { id: 'q6-1', emoji: '💻', label: '책상·장비 세팅이 깔끔하고 스마트한 사람', weights: { desk: 3 } },
                { id: 'q6-2', emoji: '🌙', label: '머리만 대면 5초 만에 꿀잠 자는 사람', weights: { sleep: 3 } },
                { id: 'q6-3', emoji: '🔋', label: '아무리 바빠도 끄떡없는 강철 체력', weights: { wellness: 3 } },
                { id: 'q6-4', emoji: '💳', label: '고민 0초, 딱 필요한 것만 똑똑하게 고르는 실속파', weights: { voucher: 2 } }
            ]
        },
        {
            id: 'q7', chapter: '설렘 시그널',
            title: "이름 모를 의문의 택배가 도착했다!\n열었을 때 제일 설레는 건?",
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
                { id: 'q8-1', emoji: '✨', label: '분위기 장인', desc: '공간·향기·한 잔의 무드가 생명', weights: { bar: 2, scent: 2, mood: 1 } },
                { id: 'q8-2', emoji: '☁️', label: '소확행 힐러', desc: '잘 먹고 잘 자고 잘 가꾸는 게 최고', weights: { sleep: 1, beauty: 1, food: 1, wellness: 1 } },
                { id: 'q8-3', emoji: '🎒', label: '디테일 수집가', desc: '매일 쓰는 장비·소품 센스가 남다름', weights: { desk: 2, fashion: 2 } },
                { id: 'q8-4', emoji: '🧾', label: '똑똑한 실속파', desc: '결국 내 체력과 실용성이 1등', weights: { wellness: 2, voucher: 1 } }
            ]
        },
        {
            id: 'q9', chapter: '취향 필터', layout: 'swatch',
            title: "본능적으로 내 눈이\n먼저 가는 분위기는?",
            options: [
                { id: 'q9-1', emoji: '🧸', label: '키치·러블리', desc: '컬러풀·아기자기', weights: { fashion: 1, beauty: 1 }, moodTag: 'lovely' },
                { id: 'q9-2', emoji: '🖤', label: '모던·시크', desc: '무채색·미니멀', weights: { desk: 1, bar: 1 }, moodTag: 'modern' },
                { id: 'q9-3', emoji: '🪵', label: '코지·내추럴', desc: '우드·따뜻함', weights: { mood: 1, sleep: 1, food: 1 }, moodTag: 'cozy' },
                { id: 'q9-4', emoji: '🫧', label: '퓨어·클린', desc: '화이트·투명·산뜻함', weights: { scent: 1, wellness: 1 }, moodTag: 'pure' }
            ]
        }
    ],

    types: {
        food: {
            name: '미식·홈카페파',
            title: '우리집이 곧 디저트 맛집',
            traits: ['맛있는 걸 먹을 때 비로소 진정한 쉼이 시작됨', '원두·드립백부터 제철 디저트까지 미식에 진심', '사소한 한 입도 정성껏 제대로 차려 먹는 편'],
            shares: [{ label: '미식', percent: 46 }, { label: '감성', percent: 32 }, { label: '힐링', percent: 22 }],
            goodWith: 'bar',
            badWith: 'voucher',
            image: 'public/images/results/food.webp'
        },
        bar: {
            name: '홈바·안주파',
            title: '퇴근 후 오픈, 나만의 홈바',
            traits: ['지친 하루 끝 나만의 홈바에서 마시는 한 모금', '예쁜 글라스, 아이스볼, 페어링 안주 수집가', '혼자만의 조용한 시간이나 소중한 한잔에 진심'],
            shares: [{ label: '홈바', percent: 45 }, { label: '감성', percent: 33 }, { label: '힐링', percent: 22 }],
            goodWith: 'food',
            badWith: 'desk',
            image: 'public/images/results/bar.webp'
        },
        scent: {
            name: '스몰 럭셔리·향기파',
            title: '기분 좋아지는 향기 한 스푼',
            traits: ['공간의 향기, 내 살결의 향이 하루 기분을 좌우함', '나만의 시그니처 향과 기분 좋은 잔향에 진심', '작은 향기 소품 하나로 일상의 피로를 환기하는 편'],
            shares: [{ label: '향기', percent: 48 }, { label: '감성', percent: 30 }, { label: '힐링', percent: 22 }],
            goodWith: 'beauty',
            badWith: 'wellness',
            image: 'public/images/results/scent.webp'
        },
        beauty: {
            name: '데일리 뷰티·케어파',
            title: '나를 아끼는 작은 사치',
            traits: ['바쁜 일상 속에서도 나를 가꾸는 시간에 진심', '파우치 속 작은 뷰티템 하나로 확실한 기분 전환', '피부와 헤어, 세심한 케어로 채우는 소확행'],
            shares: [{ label: '뷰티', percent: 44 }, { label: '감성', percent: 36 }, { label: '디테일', percent: 20 }],
            goodWith: 'scent',
            badWith: 'voucher',
            image: 'public/images/results/beauty.webp'
        },
        mood: {
            name: '인테리어·감성파',
            title: '포근한 우리집 완성',
            traits: ['내 취향이 깃든 아늑한 공간에서 가장 평온함', '작은 조명, 예쁜 머그, 오브제 하나도 고심해 고름', '방 안의 공기와 조도, 사소한 감성을 소중히 함'],
            shares: [{ label: '감성', percent: 47 }, { label: '힐링', percent: 31 }, { label: '디테일', percent: 22 }],
            goodWith: 'sleep',
            badWith: 'wellness',
            image: 'public/images/results/mood.webp'
        },
        fashion: {
            name: '꾸안꾸·포인트파',
            title: '매일 들고 싶은 꾸안꾸 포인트',
            traits: ['과하지 않으면서 은근히 시선을 끄는 디테일', '매일 들고 다니는 소품과 가방 속 작은 포인트', '나만의 무드를 완성해 주는 소소한 아이템들'],
            shares: [{ label: '스타일', percent: 45 }, { label: '감성', percent: 35 }, { label: '실속', percent: 20 }],
            goodWith: 'desk',
            badWith: 'sleep',
            image: 'public/images/results/fashion.webp'
        },
        desk: {
            name: '데스크·테크파',
            title: '장비 하나 바꿨을 뿐인데',
            traits: ['손에 닿는 장비와 책상 위 도구의 마감에 진심', '데스크테리어와 작업 생산성을 동시에 챙기는 편', '잘 정돈된 세팅을 보며 마음의 평화를 얻음'],
            shares: [{ label: '테크', percent: 46 }, { label: '디테일', percent: 34 }, { label: '실속', percent: 20 }],
            goodWith: 'fashion',
            badWith: 'bar',
            image: 'public/images/results/desk.webp'
        },
        sleep: {
            name: '꿀잠·집콕 힐링파',
            title: '보송보송 나만의 쉼표 완성',
            traits: ['집에서 뒹굴며 푹 자는 게 최고의 보약이자 힐링', '피부에 닿는 침구, 수면 안대, 욕실 타월에 진심', '온전한 휴식과 질 좋은 잠을 무엇보다 소중히 함'],
            shares: [{ label: '힐링', percent: 48 }, { label: '감성', percent: 32 }, { label: '디테일', percent: 20 }],
            goodWith: 'mood',
            badWith: 'fashion',
            image: 'public/images/results/sleep.webp'
        },
        wellness: {
            name: '건강·피로회복파',
            title: '내 몸은 소중해, 피로 싹- 회복',
            traits: ['지치기 쉬운 일상, 컨디션과 피로 관리가 1순위', '몸의 뭉친 곳을 풀고 영양을 채울 때 안심됨', '나를 세심하게 돌보는 건강한 루틴을 추구함'],
            shares: [{ label: '힐링', percent: 45 }, { label: '실속', percent: 33 }, { label: '디테일', percent: 22 }],
            goodWith: 'food',
            badWith: 'mood',
            image: 'public/images/results/wellness.webp'
        },
        voucher: {
            name: '배·올·스 상품권파',
            title: '내 맘대로 쓰는 게 최고야',
            traits: ['실용성과 선택의 자유를 가장 중요하게 생각함', '선물도, 내 돈 내산도 결국 가장 쓸모 있는 게 1순위', '필요한 순간에 내 취향대로 골라 쓰는 즐거움'],
            shares: [{ label: '실속', percent: 50 }, { label: '합리', percent: 30 }, { label: '감성', percent: 20 }],
            goodWith: 'fashion',
            badWith: 'beauty',
            image: 'public/images/results/voucher.webp'
        }
    }
};
