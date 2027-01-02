/*
 * 추천 상품 데이터 (오늘의집 큐레이션 시트)와 추천 함수
 *
 * - id는 결과 공유 링크에 쓰입니다. 'oh-' 뒤는 오늘의집 상품 번호이며, 상품을 바꾸면 id도 새로 붙입니다.
 * - affiliateUrl은 수수료가 집계되는 정식 링크입니다. 끝의 ?af를 지우지 않습니다.
 * - 가격은 넣지 않습니다. 받는 사람에게 예산과 가격이 드러나지 않게 gaechwi_report_prices.js 에 따로 둡니다.
 *
 * @typedef {'light'|'standard'|'premium'|'luxury'} BudgetTier
 * @typedef {'ohouse'|'kakao'|'naver'} Platform
 * @typedef {Object} Product
 * @property {string} id
 * @property {string} type            결과 유형 키 (gaechwi_test_data.js 의 types)
 * @property {BudgetTier} budgetTier
 * @property {string[]} moods         시트의 무드태그 (kitsch · modern · cozy · pure)
 * @property {Platform} platform
 * @property {string} brand
 * @property {string} name            화면에 보이는 상품명. 말머리([...])·'선물'·색상 수 같은 판매용 표기를 빼고 짧게 적습니다.
 * @property {string} [rawName]       판매처의 원래 상품명. 정리한 상품에만 있으며 화면에 쓰지 않습니다.
 * @property {string} imageUrl        외부 CDN 주소. 불러오지 못하면 선물 아이콘을 보여줍니다.
 * @property {string} affiliateUrl
 * @property {string} [shippingNote]  배송에 관한 안내만 적습니다.
 * @property {number} [rating]
 * @property {number} [reviewCount]
 */
(function () {
    'use strict';

    var BUDGET_TIERS = ['light', 'standard', 'premium', 'luxury'];
    var DEFAULT_TIER = 'standard';

    // 링크 만들기의 예산 구간(gaechwi_data.js 의 budgets) → 상품 예산대
    var TIER_BY_BUDGET = { b1: 'light', b2: 'light', b3: 'standard', b4: 'premium', b5: 'premium', b6: 'luxury' };

    // Q9의 '키치·러블리'는 lovely, 시트에서는 kitsch 로 적습니다.
    var MOOD_ALIAS = { lovely: 'kitsch' };


    // 제휴 링크가 있는 화면에서만, 링크 바로 옆에 보여줍니다.
    var AFFILIATE_DISCLOSURE = '본 링크로 주문 발생 시 일정액의 수수료를 제공받습니다';

    /** @type {Product[]} */
    var PRODUCTS = [
        {
            id: 'oh-3611040',
            type: 'mood',
            budgetTier: 'light',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '504',
            name: '오롯 실린더 미니 화병',
            rawName: '오롯 - 실린더 미니 화병 한송이 오브제 쇠테리어',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-515397865390208.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/f7xqFYN?af',
            rating: 4.9,
            reviewCount: 53
        },
        {
            id: 'oh-3367469',
            type: 'mood',
            budgetTier: 'standard',
            moods: ['modern', 'pure'],
            platform: 'ohouse',
            brand: '일광전구',
            name: 'SNOWMAN8 포터블 램프',
            rawName: 'SNOWMAN8 Portable 7Colors',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-479413261406336.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/gNM2Sk7?af',
            rating: 4.9,
            reviewCount: 2681
        },
        {
            id: 'oh-4207883',
            type: 'mood',
            budgetTier: 'premium',
            moods: ['modern', 'cozy'],
            platform: 'ohouse',
            brand: '리을 라이팅',
            name: '명주 미니 포터블 램프',
            rawName: 'Myungju mini Lamp 명주 미니 포터블 램프',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-538924546736256.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/KQInwes?af',
            rating: 4.9,
            reviewCount: 78
        },
        {
            id: 'oh-1900736',
            type: 'mood',
            budgetTier: 'luxury',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '오메코',
            name: 'LAYER 1 테이블 램프',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/167707577315008206.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/QUuI02a?af',
            shippingNote: '주문제작, 배송 오래 걸림',
            rating: 4.8,
            reviewCount: 485
        },
        {
            id: 'oh-3010688',
            type: 'sleep',
            budgetTier: 'light',
            moods: ['cozy'],
            platform: 'ohouse',
            brand: '옵타움',
            name: '필로우 미스트 3종 세트',
            rawName: '필로우 미스트 3종 선물세트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-409975705305216.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/DKBxDOG?af',
            rating: 5.0,
            reviewCount: 5
        },
        {
            id: 'oh-2396692',
            type: 'sleep',
            budgetTier: 'standard',
            moods: ['cozy'],
            platform: 'ohouse',
            brand: '디어리얼',
            name: '숲숲 페이스 타올 4P 세트',
            rawName: '페이스 타올 프리미엄 호텔수건 4P SET 숲숲수건(선물패키지)',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-308464298836032.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/RXBQwVU?af',
            rating: 4.8,
            reviewCount: 1874
        },
        {
            id: 'oh-2619215',
            type: 'sleep',
            budgetTier: 'premium',
            moods: ['cozy', 'modern'],
            platform: 'ohouse',
            brand: '이씨라메종',
            name: '플루아블랭킷 니트 담요',
            rawName: '플루아블랭킷 니트 담요 2size 2colors',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-414968877563904.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/O4VDi0W?af',
            rating: 4.8,
            reviewCount: 2333
        },
        {
            id: 'oh-1715067',
            type: 'sleep',
            budgetTier: 'luxury',
            moods: ['pure', 'cozy'],
            platform: 'ohouse',
            brand: '더그란',
            name: '클래식 스트라이프 로브',
            rawName: '클래식 스트라이프 로브 - 화이트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-358301440364672.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/DxVAFUJ?af',
            rating: 4.9,
            reviewCount: 9
        },
        {
            id: 'oh-954093',
            type: 'bar',
            budgetTier: 'light',
            moods: ['modern', 'pure'],
            platform: 'ohouse',
            brand: '쇼트즈위젤',
            name: '퓨어 보르도 와인잔 2P 세트',
            rawName: '독일 글라스 퓨어 보르도 와인잔 2p 기프트세트',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/images/162795103712720248.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/DGrVFyc?af',
            rating: 4.7,
            reviewCount: 65
        },
        {
            id: 'oh-2733795',
            type: 'bar',
            budgetTier: 'standard',
            moods: ['kitsch'],
            platform: 'ohouse',
            brand: '왈왈스튜디오',
            name: '드로잉 꽃 빅 와인잔 2P 세트',
            rawName: '[선물포장] 드로잉 꽃 빅와인잔 2P세트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-229188343070720.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/0msyVJZ?af',
            rating: 4.9,
            reviewCount: 383
        },
        {
            id: 'oh-3242375',
            type: 'bar',
            budgetTier: 'premium',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '센느파리',
            name: 'NO.3 크리스탈 고블렛잔 2P 세트',
            rawName: '[선물 추천] 크리스탈 글라스 NO.3 고블렛잔 2P세트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-536461904023680.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/L9A9E2D?af',
            rating: 4.9,
            reviewCount: 129
        },
        {
            id: 'oh-2126740',
            type: 'bar',
            budgetTier: 'luxury',
            moods: ['modern', 'pure'],
            platform: 'ohouse',
            brand: '리델',
            name: '비늄 싱글몰트 글라스 2P 세트',
            rawName: '비늄 VINUM 바웨어 싱글몰트 위스키 2본입 글라스 세트',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/168656080685364704.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/AN4GtJC?af',
            rating: 5.0,
            reviewCount: 2
        },
        {
            id: 'oh-3208162',
            type: 'desk',
            budgetTier: 'light',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '스튜디오무드',
            name: '무드클락 탁상시계',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-312376435474496.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/sPdYgRU?af',
            shippingNote: '제주·도서산간 배송 불가',
            rating: 4.8,
            reviewCount: 960
        },
        {
            id: 'oh-3354840',
            type: 'desk',
            budgetTier: 'standard',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '리카틸',
            name: '샴페인 맥세이프 거치대',
            rawName: '샴페인 아이폰 맥세이프 거치대 오브제',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-336752525447168.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/8E6VlnS?af',
            shippingNote: '제주·도서산간 배송 불가',
            rating: 4.9,
            reviewCount: 185
        },
        {
            id: 'oh-3377492',
            type: 'desk',
            budgetTier: 'premium',
            moods: ['cozy'],
            platform: 'ohouse',
            brand: '느루디자인스튜디오',
            name: '자작나무 미니 북엔드',
            rawName: '자작나무 미니 책꽂이 북엔드',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-341343335747584.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/f4ONGbT?af',
            rating: 4.8,
            reviewCount: 41
        },
        {
            id: 'oh-2973239',
            type: 'desk',
            budgetTier: 'luxury',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '트우르',
            name: '포커스 데스크 조명',
            rawName: 'Focus 포커스 GU10 데스크 조명 4colors',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-411183023165568.png?w=1200',
            affiliateUrl: 'https://ozip.me/hie2mFb?af',
            rating: 4.7,
            reviewCount: 34
        },
        {
            id: 'oh-4136861',
            type: 'food',
            budgetTier: 'light',
            moods: ['kitsch', 'cozy'],
            platform: 'ohouse',
            brand: '모리다인',
            name: '다인의 정원 머그 2P 세트',
            rawName: '다인의 정원 클래식 머그 2P 세트 (기프트박스 포함)',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-517183201996928.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/CNx1WmB?af',
            rating: 4.9,
            reviewCount: 21
        },
        {
            id: 'oh-4006786',
            type: 'food',
            budgetTier: 'standard',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '킨토',
            name: '유니티 원터치 티팟 460ml',
            rawName: '[공식] 유니티 원터치 티팟-460ml',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/openapi/1927413/1774340926917.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/WxJgAo0?af',
            shippingNote: '제주·도서산간 배송 불가',
            rating: 5.0,
            reviewCount: 2
        },
        {
            id: 'oh-2007703',
            type: 'food',
            budgetTier: 'premium',
            moods: ['kitsch', 'cozy'],
            platform: 'ohouse',
            brand: '트위그뉴욕',
            name: '헤리티지 커피잔 2인 세트',
            rawName: '헤리티지 포겟미낫&데이지체인 커피잔 찻잔 2인세트 선물포장',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/168110818124349745.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/eqyPdTT?af',
            rating: 4.9,
            reviewCount: 83
        },
        {
            id: 'oh-204623',
            type: 'food',
            budgetTier: 'luxury',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '발뮤다',
            name: '더 팟 전기포트',
            rawName: 'NEW 더 팟 전기포트 KPT03KR',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-541371219734592.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/Czb7tBV?af',
            rating: 4.7,
            reviewCount: 2232
        },
        {
            id: 'oh-3664342',
            type: 'scent',
            budgetTier: 'light',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '미슬로우',
            name: '빈티지 메탈 디퓨저 200ml',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-400849332498432.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/Zsgfntk?af',
            rating: 4.9,
            reviewCount: 253
        },
        {
            id: 'oh-1187714',
            type: 'scent',
            budgetTier: 'standard',
            moods: ['kitsch'],
            platform: 'ohouse',
            brand: '라피네르',
            name: '턴테이블 전자 디퓨저 세트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-353413884993536.png?w=1200',
            affiliateUrl: 'https://ozip.me/tcb0QaA?af',
            rating: 4.7,
            reviewCount: 674
        },
        {
            id: 'oh-1320417',
            type: 'scent',
            budgetTier: 'premium',
            moods: ['cozy', 'modern'],
            platform: 'ohouse',
            brand: '우딕',
            name: '원목 우드카빙 인센스 홀더',
            rawName: '원목 인센스홀더 우드카빙',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/images/165103585716920816.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/gn2EM9B?af',
            rating: 4.8,
            reviewCount: 27
        },
        {
            id: 'oh-3365077',
            type: 'scent',
            budgetTier: 'luxury',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '테일러센츠',
            name: '광주요 달항아리 포푸리 디퓨저',
            rawName: '테일러센츠×광주요 달항아리(대) 포푸리 디퓨저',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-397653523238976.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/oC4zqPx?af',
            rating: 4.9,
            reviewCount: 106
        },
        {
            id: 'oh-2558622',
            type: 'wellness',
            budgetTier: 'light',
            moods: ['kitsch'],
            platform: 'ohouse',
            brand: '부이',
            name: '미니 무선 마사지건',
            rawName: '무선 미니 컬러 마사지건 저소음 경량 휴대용 마사지기',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-203361023705088.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/CQxciWK?af',
            rating: 4.9,
            reviewCount: 50
        },
        {
            id: 'oh-2429685',
            type: 'wellness',
            budgetTier: 'standard',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '바리바디',
            name: '릴렉스틱 마사지 롤러',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-511943682228224.png?w=1200',
            affiliateUrl: 'https://ozip.me/HVwb4te?af',
            rating: 4.9,
            reviewCount: 387
        },
        {
            id: 'oh-1662281',
            type: 'wellness',
            budgetTier: 'premium',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '휴그랩',
            name: '무선 온열 눈마사지기',
            rawName: '눈마사지기 온열 무선 찜질기 눈안마기',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/166668052347670739.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/E7llZTy?af',
            rating: 4.8,
            reviewCount: 32
        },
        {
            id: 'oh-2253588',
            type: 'wellness',
            budgetTier: 'luxury',
            moods: ['pure', 'modern'],
            platform: 'ohouse',
            brand: '풀리오',
            name: '무선 온열 손 마사지기',
            rawName: '무선 공기압 손 손목 온열 마사지',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-380617938149504.png?w=1200',
            affiliateUrl: 'https://ozip.me/9qpbKVe?af',
            rating: 4.7,
            reviewCount: 80
        },
        {
            id: 'oh-4070148',
            type: 'voucher',
            budgetTier: 'light',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '위칙',
            name: '위칙×코토나 런드리 세트',
            rawName: '[오늘의집 단독] 위칙X코토나 런드리 선물세트',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-569330249879680.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/uRjaOxO?af',
            rating: 4.9,
            reviewCount: 152
        },
        {
            id: 'oh-219271',
            type: 'voucher',
            budgetTier: 'standard',
            moods: ['kitsch'],
            platform: 'ohouse',
            brand: '넬리',
            name: '저자극 소다세제 세트',
            rawName: '저자극 소다세제, 선물세트',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/images/157656537680026697.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/LTSJGxW?af',
            rating: 5.0,
            reviewCount: 17
        },
        {
            id: 'oh-2766542',
            type: 'voucher',
            budgetTier: 'premium',
            moods: ['kitsch', 'modern'],
            platform: 'ohouse',
            brand: '사브르',
            name: '비스트로 샤이니 샐러드 세트 3P',
            rawName: '[공식] 사브르 비스트로 샤이니 샐러드 선물세트 3P 31종',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/openapi/4747783/1785205957533.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/aE4JlKA?af',
            rating: 4.9,
            reviewCount: 399
        },
        {
            id: 'oh-270989',
            type: 'voucher',
            budgetTier: 'luxury',
            moods: ['cozy'],
            platform: 'ohouse',
            brand: '소소모소',
            name: '너울 4인 식기 세트 18P',
            rawName: '너울 4인 식기 홈세트 18P (선물포장) 감성 그릇세트 국내생산',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/images/v1-375357394329664.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/QiNfFQE?af',
            rating: 4.8,
            reviewCount: 294
        },
        {
            id: 'oh-1502332',
            type: 'fashion',
            budgetTier: 'light',
            moods: ['kitsch', 'cozy'],
            platform: 'ohouse',
            brand: '촘촘',
            name: '다람이 카드지갑',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/productions/images/165962912772568893.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/MxILrw3?af',
            rating: 4.9,
            reviewCount: 9
        },
        {
            id: 'oh-2435065',
            type: 'fashion',
            budgetTier: 'standard',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '브랜든',
            name: '폴더블 캐리올 토트백',
            rawName: '폴더블 캐리올 토트백 - 5color (여행보조가방/세컨백)',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-546583334563968.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/92t5ftm?af',
            shippingNote: '배송비 3,000원',
            rating: 4.9,
            reviewCount: 53
        },
        {
            id: 'oh-4041973',
            type: 'fashion',
            budgetTier: 'premium',
            moods: ['modern', 'kitsch'],
            platform: 'ohouse',
            brand: '짐샌더슨',
            name: '롤앤고 롤링 쇼퍼백',
            rawName: '롤앤고 쇼퍼백 롤링 토트백 2size 5colors',
            imageUrl: 'https://image.ohousecdn.com/i/bucketplace-v2-development/uploads/openapi/20504978/1776308160718.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/sFqabnD?af',
            rating: 4.8,
            reviewCount: 95
        },
        {
            id: 'oh-4071378',
            type: 'fashion',
            budgetTier: 'luxury',
            moods: ['modern'],
            platform: 'ohouse',
            brand: '프리퀀터',
            name: '리에베 기내용 캐리어 20인치',
            rawName: '리에베 저소음 초경량 기내용 여행용 캐리어 프론트오픈(20인치)',
            imageUrl: 'https://prs.ohousecdn.com/apne2/any/uploads/productions/v1-576306223210560.jpg?w=1200',
            affiliateUrl: 'https://ozip.me/249mJiB?af',
            rating: 4.9,
            reviewCount: 21
        }
    ];

    // 예산대가 몇 칸 떨어져 있는지. 같은 거리라면 더 비싼 쪽을 뒤로 보냅니다.
    function tierDistance(tier, target) {
        var gap = BUDGET_TIERS.indexOf(tier) - BUDGET_TIERS.indexOf(target);
        return gap > 0 ? gap + 0.5 : -gap;
    }

    /**
     * 예산대가 맞는 상품을 먼저 고르고, 그 안에서 결과 유형 > 무드 순으로 정렬합니다.
     * 예산대 안의 상품이 모자라면 가까운 예산대에서 채웁니다.
     *
     * @param {Object} options
     * @param {string} options.resultType
     * @param {BudgetTier} [options.budgetTier='standard']  잘못된 값도 standard 로 봅니다.
     * @param {string} [options.moodTag]
     * @param {string[]} [options.excludeIds=[]]
     * @param {number} [options.limit=4]
     * @param {Object<string, number>} [options.scores]     유형별 점수. 있으면 다른 유형의 순서를 정할 때 씁니다.
     * @returns {Product[]}
     */
    function getRecommendedProducts(options) {
        var tier = BUDGET_TIERS.indexOf(options.budgetTier) === -1 ? DEFAULT_TIER : options.budgetTier;
        var mood = MOOD_ALIAS[options.moodTag] || options.moodTag;
        var excludeIds = options.excludeIds || [];
        var limit = options.limit === undefined ? 4 : options.limit;
        var scores = options.scores || {};
        var total = Object.keys(scores).reduce(function (acc, key) { return acc + scores[key]; }, 0) || 1;

        return PRODUCTS.filter(function (product) {
            return excludeIds.indexOf(product.id) === -1;
        }).map(function (product, index) {
            return {
                product: product,
                index: index,
                far: tierDistance(product.budgetTier, tier),
                score: (product.type === options.resultType ? 10 : 0) +
                    (scores[product.type] || 0) / total * 4 +
                    (product.moods.indexOf(mood) !== -1 ? 2 : 0)
            };
        }).sort(function (a, b) {
            return a.far - b.far || b.score - a.score || a.index - b.index;
        }).slice(0, limit).map(function (item) { return item.product; });
    }

    // 리포트의 대안 상품: 원픽이 품절이거나 이미 가진 물건일 때 대신 고를 수 있는 같은 유형의 상품
    // 1순위는 선물하는 사람이 고른 예산대, 모자라면 가까운 예산대부터 채웁니다. (거리가 같으면 낮은 예산대 먼저)
    // options: { typeKey, pickedProductId, budget(gaechwi_data.js 의 budgets id), limit }
    function getAlternativeProducts(options) {
        var picked = PRODUCTS.filter(function (product) { return product.id === options.pickedProductId; })[0];
        var target = BUDGET_TIERS.indexOf(TIER_BY_BUDGET[options.budget] || (picked ? picked.budgetTier : DEFAULT_TIER));
        var order = function (product) { return BUDGET_TIERS.indexOf(product.budgetTier); };
        return PRODUCTS.filter(function (product) {
            return product.type === options.typeKey && product.id !== options.pickedProductId;
        }).sort(function (a, b) {
            return Math.abs(order(a) - target) - Math.abs(order(b) - target) || order(a) - order(b);
        }).slice(0, options.limit);
    }

    window.GAECHWI_PRODUCTS = {
        getAlternativeProducts: getAlternativeProducts,
        PRODUCTS: PRODUCTS,
        TIER_BY_BUDGET: TIER_BY_BUDGET,
        AFFILIATE_DISCLOSURE: AFFILIATE_DISCLOSURE,
        getRecommendedProducts: getRecommendedProducts
    };
})();
