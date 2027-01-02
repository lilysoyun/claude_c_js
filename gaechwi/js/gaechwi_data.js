/*
 * 개취존중 · 임시 기획 데이터
 *
 * - 질문, 선택지, 예산, 상품은 모두 이 파일에서만 수정합니다. (UI 코드와 분리)
 * - 질문 8문항과 상품은 임시 샘플입니다. 실제 판매 상품이 아니며 구매 링크도 없습니다.
 * - 선택지의 id는 답변 저장에 쓰이므로 겹치지 않게 하고, 공개한 뒤에는 바꾸지 않습니다.
 * - 선택지의 tags는 추천 점수 계산에 쓰입니다. 상품의 tags와 겹칠수록 점수가 올라갑니다.
 * - 상품 이미지는 image 경로를 바꾸면 교체됩니다. (images/ 폴더)
 * - version을 올리면 이전 버전 링크와 저장된 임시 답변이 구분됩니다.
 */
window.GAECHWI_DATA = {
    version: 1,

    // 섞인 선택지의 번호 타일 색
    // 'item'     : 항목에 고정 (실버는 몇 번째에 나와도 블루)
    // 'position' : 순서에 고정 (첫 번째는 항상 블루)
    badgeTone: 'item',

    // 예산 구간 (원, 양 끝 포함)
    budgets: [
        { id: 'b1', label: '1만 원 미만', min: 0, max: 9999 },
        { id: 'b2', label: '1–2만 원대', min: 10000, max: 29999 },
        { id: 'b3', label: '3–4만 원대', min: 30000, max: 49999 },
        { id: 'b4', label: '5–6만 원대', min: 50000, max: 69999 },
        { id: 'b5', label: '7–9만 원대', min: 70000, max: 99999 },
        { id: 'b6', label: '10만 원 이상', min: 100000, max: Infinity }
    ],

    // 받는 사람 이름. 링크를 만들 때 적어야 합니다. 앞뒤 공백과 끝의 '님'을 떼고 nameMax 글자까지만 씁니다. 이름이 없는 이전 링크에서는 빈 문자열입니다.
    nameMax: 5,
    cleanName: function (value) {
        var name = String(value || '').replace(/\s+/g, ' ').trim();
        name = name.replace(/(.)\s*님$/, '$1');   // '민지님'이라고 적어도 '민지님님'이 되지 않게 합니다.
        return Array.from(name).slice(0, this.nameMax).join('').trim();
    },

    // 선물 전달 방식. 'any' 는 기본값이며 링크에 담지 않습니다.
    // guide: 선물할 사람이 공유받은 결과에서 보는 안내 (없으면 표시하지 않음)
    deliveries: [
        { id: 'shipping', label: '택배', guide: '부피·무게 걱정 없이 집 앞으로 바로 보내기 좋은 선물이에요.' },
        { id: 'hand', label: '직접 만나서', guide: '직접 건네기 좋은 선물이에요. 짧은 손편지를 곁들이면 감동이 배가 돼요.' },
        { id: 'any', label: '아직 고민 중' }
    ],

    occasions: [
        { id: 'birthday', label: '생일' },
        { id: 'thanks', label: '감사' },
        { id: 'housewarming', label: '집들이' },
        { id: 'anniversary', label: '기념일' },
        { id: 'cheer', label: '응원' },
        { id: 'just', label: '그냥, 마음' }
    ],

    // 선물하는 순간에 따른 가벼운 가산 태그
    occasionTags: {
        birthday: ['bright', 'fun'],
        thanks: ['warm', 'round'],
        housewarming: ['home', 'warm'],
        anniversary: ['quiet', 'minimal'],
        cheer: ['bright', 'outdoor'],
        just: ['everyday', 'calm']
    },

    // 결과 화면에 보이는 태그 라벨
    tagLabels: {
        metal: '차분한 메탈',
        wood: '따뜻한 우드',
        light: '가벼운 투명함',
        soft: '포근한 패브릭',
        minimal: '담백한 선',
        round: '둥근 곡선',
        calm: '고요한 색감',
        warm: '온기 있는 색',
        bright: '산뜻한 포인트색',
        home: '집 안의 편안함',
        everyday: '일상의 쓸모',
        outdoor: '바깥 산책',
        desk: '책상 위 작은 즐거움',
        quiet: '조용한 여유',
        fun: '톡톡 튀는 즐거움',
        scent: '은은한 향'
    },

    // 임시 기획 질문 (q1은 시안 문구, q2~q9는 임시 문구)
    questions: [
        {
            id: 'q1',
            shuffle: true,   // 선택지 순서를 링크마다 섞습니다. 이 줄을 지우면 적힌 순서대로 나옵니다.
            title: '마음이 머무는 소재는 무엇인가요?',
            desc: '가장 나다운 한 가지를 골라주세요.',
            options: [
                { id: 'silver', label: '매끈하고 담백한 실버', desc: '정돈된 선, 차분한 반짝임', tags: ['metal', 'minimal'] },
                { id: 'wood', label: '온기가 느껴지는 우드', desc: '시간이 쌓일수록 깊어지는 멋', tags: ['wood', 'warm'] },
                { id: 'acrylic', label: '빛을 머금은 아크릴', desc: '가볍고 투명한 일상의 포인트', tags: ['light', 'fun'] },
                { id: 'fabric', label: '포근하게 감싸는 패브릭', desc: '손끝에 닿는 부드러운 편안함', tags: ['soft', 'home'] }
            ]
        },
        {
            id: 'q2',
            shuffle: true,
            title: '어떤 색이 마음을 편하게 하나요?',
            desc: '끌리는 톤을 한 가지 골라주세요.',
            options: [
                { id: 'q2-a', label: '안개 같은 회색빛', desc: '차분하고 고요한 톤', tags: ['calm', 'quiet'] },
                { id: 'q2-b', label: '흙과 나무의 베이지', desc: '따뜻하고 익숙한 톤', tags: ['warm', 'home'] },
                { id: 'q2-c', label: '선명하지만 과하지 않은 색', desc: '밝은 파랑이나 노랑 한 방울', tags: ['bright', 'fun'] },
                { id: 'q2-d', label: '검정과 흰색의 단정함', desc: '군더더기 없는 대비', tags: ['minimal', 'calm'] }
            ]
        },
        {
            id: 'q3',
            shuffle: true,
            title: '어떤 모양에 마음이 가나요?',
            desc: '오래 봐도 질리지 않는 모양을 골라주세요.',
            options: [
                { id: 'q3-a', label: '곧고 각이 살아 있는 모양', desc: '정돈된 기하학과 선', tags: ['minimal'] },
                { id: 'q3-b', label: '둥글고 부드러운 곡선', desc: '손에 쥐었을 때 편안한 형태', tags: ['round', 'soft'] },
                { id: 'q3-c', label: '작고 단단한 소품', desc: '책상 위에 어울리는 크기', tags: ['desk', 'everyday'] },
                { id: 'q3-d', label: '넉넉하고 존재감 있는 오브제', desc: '공간의 분위기를 채워주는 크기', tags: ['home', 'warm'] }
            ]
        },
        {
            id: 'q4',
            shuffle: true,
            title: '주로 머무는 공간은 어디인가요?',
            desc: '가장 오래 시간을 보내는 곳을 골라주세요.',
            options: [
                { id: 'q4-a', label: '조용한 나만의 방', desc: '책과 음악이 있는 곳', tags: ['home', 'quiet'] },
                { id: 'q4-b', label: '책상 위 작업 공간', desc: '집중이 필요한 시간', tags: ['desk', 'everyday'] },
                { id: 'q4-c', label: '햇살이 드는 거실', desc: '함께 모이는 편안한 자리', tags: ['home', 'warm'] },
                { id: 'q4-d', label: '바람이 좋은 바깥', desc: '산책과 여행을 즐기는 길', tags: ['outdoor', 'fun'] }
            ]
        },
        {
            id: 'q5',
            shuffle: true,
            title: '하루를 보내는 방식은 어떤가요?',
            desc: '평소 리듬에 가장 가까운 것을 골라주세요.',
            options: [
                { id: 'q5-a', label: '정해진 루틴대로 차분하게', desc: '익숙한 흐름이 편해요', tags: ['quiet', 'everyday'] },
                { id: 'q5-b', label: '즉흥적으로 새로운 것을', desc: '낯선 장소와 소소한 모험', tags: ['fun', 'outdoor'] },
                { id: 'q5-c', label: '사람들과 활기차게', desc: '대화와 웃음이 많은 하루', tags: ['bright', 'fun'] },
                { id: 'q5-d', label: '혼자만의 시간에 깊이 몰입', desc: '좋아하는 것에 빠지는 하루', tags: ['quiet', 'scent'] }
            ]
        },
        {
            id: 'q6',
            shuffle: true,
            title: '물건을 고를 때 가장 먼저 보는 것은?',
            desc: '첫인상보다 중요한 기준을 골라주세요.',
            options: [
                { id: 'q6-a', label: '오래 쓸 수 있는 내구성', desc: '자주 손이 가는 물건이 좋아요', tags: ['everyday', 'wood'] },
                { id: 'q6-b', label: '쓰임이 분명한 기능', desc: '필요할 때 바로 쓸 수 있어요', tags: ['everyday', 'minimal'] },
                { id: 'q6-c', label: '가볍게 들고 다니는 편리함', desc: '부피와 무게가 적은 것', tags: ['light', 'outdoor'] },
                { id: 'q6-d', label: '보기만 해도 기분이 좋은 디자인', desc: '공간의 분위기를 바꾸는 물건', tags: ['fun', 'round'] }
            ]
        },
        {
            id: 'q7',
            shuffle: true,
            title: '좋아하는 감촉이나 향이 있나요?',
            desc: '가장 끌리는 감각을 골라주세요.',
            options: [
                { id: 'q7-a', label: '매끈하고 시원한 감촉', desc: '금속과 유리의 느낌', tags: ['metal', 'light'] },
                { id: 'q7-b', label: '나무에서 나는 은은한 향', desc: '숲과 흙의 냄새', tags: ['wood', 'scent'] },
                { id: 'q7-c', label: '포근하고 두툼한 감촉', desc: '담요와 니트 같은 느낌', tags: ['soft', 'warm'] },
                { id: 'q7-d', label: '향기로 기분을 바꾸는 시간', desc: '캔들과 디퓨저의 향', tags: ['scent', 'home'] }
            ]
        },
        {
            id: 'q8',
            shuffle: true,
            title: '선물을 받았을 때 가장 기쁜 순간은?',
            desc: '떠올리면 미소가 나는 장면을 골라주세요.',
            options: [
                { id: 'q8-a', label: '포장을 뜯는 설렘', desc: '무엇이 들었을지 기대될 때', tags: ['fun', 'bright'] },
                { id: 'q8-b', label: '오래 두고 보는 순간', desc: '시간이 지나도 생각날 때', tags: ['minimal', 'quiet'] },
                { id: 'q8-c', label: '바로 써보는 순간', desc: '생활에 스며드는 쓸모', tags: ['everyday', 'home'] },
                { id: 'q8-d', label: '누군가 나를 떠올렸다는 것', desc: '마음이 전해질 때', tags: ['warm', 'round'] }
            ]
        },
        {
            id: 'q9',
            shuffle: true,
            title: '이 선물이 어떤 하루가 되었으면 하나요?',
            desc: '마지막 질문이에요. 마음에 가장 가까운 것을 골라주세요.',
            options: [
                { id: 'q9-a', label: '조용히 마음이 가라앉는 하루', desc: '잔잔하게 쉬어 가는 시간', tags: ['quiet', 'calm'] },
                { id: 'q9-b', label: '작은 웃음이 생기는 하루', desc: '사소해도 기분 좋은 순간', tags: ['fun', 'bright'] },
                { id: 'q9-c', label: '따뜻하게 몸과 마음이 녹는 하루', desc: '포근한 온기가 남는 시간', tags: ['warm', 'soft'] },
                { id: 'q9-d', label: '밖으로 나가 신나는 하루', desc: '걷고 보고 즐기는 날', tags: ['outdoor', 'fun'] }
            ]
        }
    ],

    // 샘플 상품 (실제 판매처·구매 링크 없음)
    products: [
        { id: 'p01', name: '실버 라인 북마크', price: 9800, tags: ['metal', 'minimal', 'quiet'], image: 'images/product_metal.svg' },
        { id: 'p02', name: '리넨 포근 파우치', price: 14000, tags: ['soft', 'everyday', 'warm'], image: 'images/product_fabric.svg' },
        { id: 'p03', name: '아크릴 카드 스탠드', price: 18000, tags: ['light', 'fun', 'desk'], image: 'images/product_acrylic.svg' },
        { id: 'p04', name: '월넛 소형 트레이', price: 28000, tags: ['wood', 'home', 'everyday'], image: 'images/product_wood.svg' },
        { id: 'p05', name: '실버 체인 키링', price: 32000, tags: ['metal', 'minimal', 'outdoor'], image: 'images/product_metal.svg' },
        { id: 'p06', name: '패브릭 쿠션 커버', price: 45000, tags: ['soft', 'home', 'warm', 'round'], image: 'images/product_fabric.svg' },
        { id: 'p07', name: '우드 탁상 시계', price: 58000, tags: ['wood', 'quiet', 'desk', 'minimal'], image: 'images/product_wood.svg' },
        { id: 'p08', name: '투명 아크릴 캔들홀더', price: 67000, tags: ['light', 'home', 'minimal', 'scent'], image: 'images/product_acrylic.svg' },
        { id: 'p09', name: '블렌드 울 머플러', price: 85000, tags: ['soft', 'warm', 'outdoor', 'round'], image: 'images/product_fabric.svg' },
        { id: 'p10', name: '실버 디퓨저 세트', price: 125000, tags: ['metal', 'scent', 'quiet', 'home'], image: 'images/product_metal.svg' }
    ]
};
