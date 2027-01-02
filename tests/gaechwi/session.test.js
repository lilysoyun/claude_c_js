// 브라우저용 파일을 그대로 불러와 확인합니다.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL('../../gaechwi/' + path, import.meta.url), 'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));   // vm 안에서 만든 객체를 비교할 수 있게 바꿉니다.
let window;
let requests;
let respond;

function load(href) {
    const store = new Map();
    requests = [];
    window = {
        location: { href },
        localStorage: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
        fetch: async (url, options) => {
            requests.push({ url, method: options.method, body: options.body && JSON.parse(options.body), key: options.headers['X-Report-Key'] });
            const { status, body } = respond();
            return { ok: status < 400, status, json: async () => body };
        }
    };
    const context = vm.createContext({ window, URL, AbortController, setTimeout, clearTimeout });
    ['js/gaechwi_data.js', 'js/gaechwi_test_products.js', 'js/gaechwi_test_data.js', 'js/gaechwi_report_prices.js', 'js/gaechwi_session.js']
        .forEach((path) => vm.runInContext(read(path), context));
    return window.GAECHWI_SESSION;
}

const KEY = 'aB3_-xYz0123';
let SESSION;
beforeEach(() => { SESSION = load('http://localhost:8000/gaechwi.html#/create'); });

test('세션 id 는 대소문자와 숫자 6자리만 허용한다', () => {
    ['aB3xYz', 'ABCDEF', '234567'].forEach((id) => assert.equal(SESSION.isId(id), true, id));
    ['', 'abc', 'abcdefg', 'ab/def', 'ab-def', null, undefined].forEach((id) => assert.equal(SESSION.isId(id), false, String(id)));
});

test('공유 링크는 테스트 페이지 주소의 #/g/{id} 다', () => {
    assert.equal(SESSION.shareUrl('aB3xYz'), 'http://localhost:8000/gaechwi_test.html#/g/aB3xYz');
    assert.equal(SESSION.reportUrl('aB3xYz', KEY), 'http://localhost:8000/gaechwi_report.html#/report/aB3xYz/' + KEY);
});

test('결과 공유 주소는 배포하면 유형별로 나뉘고, PC에서는 테스트 페이지다', () => {
    assert.equal(SESSION.resultUrl('desk'), 'http://localhost:8000/gaechwi_test.html');
});

test('단독 집계는 실패해도 오류를 내지 않는다', async () => {
    window.fetch = async () => { throw new TypeError('offline'); };
    SESSION.countStandalone({ typeKey: 'mood' });
    await new Promise((resolve) => setTimeout(resolve, 10));
});

test('만든 세션은 최신 순으로 5개까지 기억한다', () => {
    for (let i = 1; i <= 6; i += 1) {
        SESSION.remember({ id: 'AAAAA' + i, reportKey: KEY, to: '민지', budget: 'b3', createdAt: i });
    }
    const saved = JSON.parse(window.localStorage.getItem('gaechwi_my_sessions'));
    assert.deepEqual(saved.map((item) => item.id), ['AAAAA6', 'AAAAA5', 'AAAAA4', 'AAAAA3', 'AAAAA2']);
    assert.deepEqual(saved[0], { id: 'AAAAA6', reportKey: KEY, to: '민지', budget: 'b3', createdAt: 6 });
    assert.equal(SESSION.latest().id, 'AAAAA6');
    SESSION.forget('AAAAA6');
    assert.equal(SESSION.latest().id, 'AAAAA5');
    assert.equal(SESSION.findKey('AAAAA5'), KEY);
    assert.equal(SESSION.findKey('AAAAA6'), '');
});

test('예전에 만든 세션을 나중에 기억해도 최근 세션은 바뀌지 않는다', () => {
    SESSION.remember({ id: 'AAAAA2', reportKey: KEY, createdAt: 2 });
    SESSION.remember({ id: 'AAAAA1', reportKey: KEY, createdAt: 1 });
    assert.equal(SESSION.latest().id, 'AAAAA2');
    assert.equal(SESSION.findKey('AAAAA1'), KEY);
});

test('비밀키가 없는 이전 기록은 쓰지 않는다', () => {
    window.localStorage.setItem('gaechwi_my_sessions', '[{"id":"AAAAA1"},{"id":"AAAAA2","reportKey":"' + KEY + '"}]');
    assert.equal(SESSION.latest().id, 'AAAAA2');
    assert.equal(SESSION.findKey('AAAAA1'), '');
});

test('저장이 막힌 브라우저에서도 화면을 닫기 전까지는 비밀키를 쓴다', () => {
    window.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    SESSION.remember({ id: 'AAAAA1', reportKey: KEY });
    assert.equal(SESSION.findKey('AAAAA1'), KEY);
});

test('저장소가 비었거나 망가졌으면 최근 세션이 없다', () => {
    assert.equal(SESSION.latest(), null);
    ['{', '{}', '[null, {"id":"x"}]'].forEach((raw) => {
        window.localStorage.setItem('gaechwi_my_sessions', raw);
        assert.equal(SESSION.latest(), null, raw);
    });
});

test('답변을 숫자 배열로 바꾸고 되돌린다', () => {
    const questions = window.GAECHWI_TEST_DATA.questions;
    const answers = Object.fromEntries(questions.map((question, index) => [question.id, question.id + '-' + (index % 4 + 1)]));
    const numbers = plain(SESSION.toNumbers(questions, answers));
    assert.deepEqual(numbers, [1, 2, 3, 4, 1, 2, 3, 4, 1]);
    assert.deepEqual(plain(SESSION.fromNumbers(questions, numbers)), answers);
    [undefined, [1, 2], [9, 2, 3, 4, 1, 2, 3, 4, 1], '123412341'].forEach((value) => {
        assert.equal(SESSION.fromNumbers(questions, value), null);
    });
});

test('API 를 정해진 주소와 메서드로 부른다', async () => {
    respond = () => ({ status: 200, body: { id: 'aB3xYz' } });
    await SESSION.create({ budget: 'b3' });
    await SESSION.get('aB3xYz');
    await SESSION.getReport('aB3xYz', KEY);
    await SESSION.complete('aB3xYz', { typeKey: 'mood' });
    assert.deepEqual(requests, [
        { url: '/api/sessions', method: 'POST', body: { budget: 'b3' }, key: undefined },
        { url: '/api/sessions/aB3xYz', method: 'GET', body: undefined, key: undefined },
        { url: '/api/sessions/aB3xYz', method: 'GET', body: undefined, key: KEY },
        { url: '/api/sessions/aB3xYz', method: 'PATCH', body: { typeKey: 'mood' }, key: undefined }
    ]);
});

test('API 오류는 상태 코드를 담아 거절한다', async () => {
    respond = () => ({ status: 404, body: { error: 'NOT_FOUND' } });
    await assert.rejects(SESSION.get('aB3xYz'), (error) => error.status === 404);
});

test('모든 추천 상품에 판매가가 있고, 큐레이션 문구는 32자를 넘지 않는다', () => {
    const prices = window.GAECHWI_PRICES;
    const ids = plain(window.GAECHWI_PRODUCTS.PRODUCTS.map((product) => product.id));
    assert.deepEqual(Object.keys(prices).sort(), ids.sort());
    Object.values(prices).forEach((item) => {
        assert.match(item.price, /^[\d,]+원$/);
        assert.ok(!item.copy || item.copy.length <= 32, item.copy);
    });
});

test('상품명에는 말머리와 선물 표기가 없고, 원본 이름은 따로 남는다', () => {
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => {
        assert.doesNotMatch(product.name, /[[\]()]|선물|기프트|특가|단독|공식|무료배송|인기|증정|colors?\b/i, product.name);
        assert.ok(product.name.length <= 20, product.name);
        assert.notEqual(product.rawName, product.name);
    });
});

test('원픽 두 줄 상품명은 줄바꿈 자리만 다르고, 원래 상품명에는 줄바꿈이 없다', () => {
    const source = read('js/gaechwi_report_prices.js');
    const prices = new Function('window', source + '; return window.GAECHWI_PRICES;')({});
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => {
        assert.doesNotMatch(product.name, /\n/);
        assert.equal(prices[product.id].lineName.split('\n').length, 2, product.name);
        assert.equal(prices[product.id].lineName.replace('\n', ' '), product.name);
    });
});

test('제휴 고지는 확정 표현 한 문구만 쓴다', () => {
    assert.equal(window.GAECHWI_PRODUCTS.AFFILIATE_DISCLOSURE, '본 링크로 주문 발생 시 일정액의 수수료를 제공받습니다');
    ['js/gaechwi.js', 'js/gaechwi_test.js', 'js/gaechwi_report.js'].forEach((path) => assert.doesNotMatch(read(path), /수수료/, path));
});

test('모든 유형에 두 문장의 취향 해설과 키워드 3개가 있고, 선물을 권하지 않는다', () => {
    const types = Object.entries(plain(window.GAECHWI_TEST_DATA.types));
    assert.equal(types.length, 10);
    types.forEach(([key, type]) => {
        const sentences = type.tasteNote.split('\n\n');
        assert.equal(sentences.length, 2, key);
        sentences.forEach((sentence) => assert.match(sentence, /니다\.$/, key));
        assert.equal(type.keywords.length, 3, key);
        assert.ok(type.emoji, key);
        assert.doesNotMatch(type.tasteNote + type.keywords.join(), /선물|!|세요/, key);
    });
});

test('유형과 예산마다 추천 상품이 4개씩(패션 b1·b2는 3개) 있고, 뺀 상품은 추천하지 않는다', () => {
    const { PRODUCTS, getRecommendedProducts } = window.GAECHWI_PRODUCTS;
    Object.keys(window.GAECHWI_TEST_DATA.types).forEach((type) => window.GAECHWI_DATA.budgets.forEach((budget) => {
        const cell = PRODUCTS.filter((product) => !product.retired && product.type === type && product.budgetTier === budget.id);
        assert.equal(cell.length, type === 'fashion' && ['b1', 'b2'].includes(budget.id) ? 3 : 4, type + ' ' + budget.id);
        const list = plain(getRecommendedProducts({ resultType: type, budgetTier: budget.id, scores: {} }));
        assert.equal(list.length, 4);
        assert.ok(list.every((product) => !product.retired));
        assert.deepEqual(list.slice(0, cell.length).map((product) => product.id).sort(), plain(cell.map((product) => product.id)).sort());
    }));
});

test('상품권은 이름에도 사진에도 금액이 없고, 수수료 없는 상품은 카카오뿐이다', () => {
    const { PRODUCTS, isAffiliate } = window.GAECHWI_PRODUCTS;
    PRODUCTS.forEach((product) => {
        assert.equal(isAffiliate(product), !product.affiliateUrl.startsWith('https://gift.kakao.com/'), product.id);
        assert.doesNotMatch(product.name, /[\d,]+\s*(만\s*)?원/, product.id);
        if (/금액권|교환권/.test(product.name) && !product.imageUrl.startsWith('https://')) {
            assert.ok(existsSync(new URL('../../gaechwi/' + product.imageUrl, import.meta.url)), product.imageUrl);
        }
    });
});

test('상품의 예산대는 실제 판매가가 속한 예산 버튼과 같다', () => {
    const budgets = window.GAECHWI_DATA.budgets;
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => {
        const price = Number(window.GAECHWI_PRICES[product.id].price.replace(/\D/g, ''));
        const budget = budgets.find((item) => price >= item.min && price <= item.max);
        assert.equal(product.budgetTier, budget && budget.id, product.name + ' ' + price);
    });
});

test('추천은 고른 예산대를 먼저 채우고, 예산이 없으면 3–4만 원대에서 고른다', () => {
    const { PRODUCTS, getRecommendedProducts } = window.GAECHWI_PRODUCTS;
    const pick = (budgetTier) => plain(getRecommendedProducts({ resultType: 'mood', budgetTier, scores: {} }));
    [...window.GAECHWI_DATA.budgets.map((item) => item.id), undefined].forEach((budget) => {
        const tier = budget || 'b3';
        const inBudget = PRODUCTS.filter((product) => !product.retired && product.budgetTier === tier).length;
        const list = pick(budget);
        assert.equal(list.length, 4);
        assert.equal(list.filter((product) => product.budgetTier === tier).length, Math.min(4, inBudget), tier);
    });
    assert.equal(pick(undefined)[0].type, 'mood');
});

test('대안 상품은 원픽을 빼고 같은 유형에서 예산대가 가까운 순서로 고른다', () => {
    const { PRODUCTS, getAlternativeProducts } = window.GAECHWI_PRODUCTS;
    const tiers = plain(window.GAECHWI_DATA.budgets.map((item) => item.id));
    PRODUCTS.forEach((picked) => [...tiers, undefined].forEach((budget) => {
        const target = tiers.indexOf(budget || picked.budgetTier);
        const gap = (product) => Math.abs(tiers.indexOf(product.budgetTier) - target);
        const others = PRODUCTS.filter((product) => !product.retired && product.type === picked.type && product.id !== picked.id);
        const list = plain(getAlternativeProducts({ typeKey: picked.type, pickedProductId: picked.id, budget, limit: 2 }));
        assert.equal(list.length, 2);
        assert.ok(list.every((product) => product.type === picked.type && product.id !== picked.id));
        assert.deepEqual(list.map(gap), plain(others.map(gap)).sort((x, y) => x - y).slice(0, 2));
    }));
});

test('리포트에는 전달 방식 조언과 하드코딩된 이름이 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_report.js'), /guide|deliver|GIFT TIP|000|민지/);
});

test('받는 사람 페이지는 이름을 쓰지 않고, 문항에 선물이라는 말이 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_test.js'), /cleanName|get\('to'\)|선물 취향 테스트/);
    assert.doesNotMatch(JSON.stringify(window.GAECHWI_TEST_DATA.questions), /선물/);
});

test('받는 사람 페이지에는 누구에게 전달되는지 드러내는 문구가 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_test.js').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ''), /보낸 분|전달되었|전달하|전용 리포트/);
});

test('받는 사람 페이지는 가격 파일을 불러오지 않고 상품 데이터에도 가격이 없다', () => {
    assert.doesNotMatch(read('gaechwi_test.html'), /gaechwi_report/);
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => assert.equal('price' in product, false));
});
