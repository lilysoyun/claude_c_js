// 브라우저용 파일을 그대로 불러와 확인합니다.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
            requests.push({ url, method: options.method, body: options.body && JSON.parse(options.body) });
            const { status, body } = respond();
            return { ok: status < 400, status, json: async () => body };
        }
    };
    const context = vm.createContext({ window, URL, AbortController, setTimeout, clearTimeout });
    ['js/gaechwi_data.js', 'js/gaechwi_test_products.js', 'js/gaechwi_test_data.js', 'js/gaechwi_report_prices.js', 'js/gaechwi_session.js']
        .forEach((path) => vm.runInContext(read(path), context));
    return window.GAECHWI_SESSION;
}

let SESSION;
beforeEach(() => { SESSION = load('http://localhost:8000/gaechwi.html#/create'); });

test('세션 id 는 대소문자와 숫자 6자리만 허용한다', () => {
    ['aB3xYz', 'ABCDEF', '234567'].forEach((id) => assert.equal(SESSION.isId(id), true, id));
    ['', 'abc', 'abcdefg', 'ab/def', 'ab-def', null, undefined].forEach((id) => assert.equal(SESSION.isId(id), false, String(id)));
});

test('공유 링크는 테스트 페이지 주소의 #/g/{id} 다', () => {
    assert.equal(SESSION.shareUrl('aB3xYz'), 'http://localhost:8000/gaechwi_test.html#/g/aB3xYz');
    assert.equal(SESSION.reportUrl('aB3xYz'), 'http://localhost:8000/gaechwi_report.html#/report/aB3xYz');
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
        SESSION.remember({ id: 'AAAAA' + i, to: '민지', budget: 'b3', createdAt: i });
    }
    const saved = JSON.parse(window.localStorage.getItem('gaechwi_my_sessions'));
    assert.deepEqual(saved.map((item) => item.id), ['AAAAA6', 'AAAAA5', 'AAAAA4', 'AAAAA3', 'AAAAA2']);
    assert.deepEqual(saved[0], { id: 'AAAAA6', to: '민지', budget: 'b3', createdAt: 6 });
    assert.equal(SESSION.latest().id, 'AAAAA6');
    SESSION.forget('AAAAA6');
    assert.equal(SESSION.latest().id, 'AAAAA5');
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
    await SESSION.complete('aB3xYz', { typeKey: 'mood' });
    assert.deepEqual(requests, [
        { url: '/api/sessions', method: 'POST', body: { budget: 'b3' } },
        { url: '/api/sessions/aB3xYz', method: 'GET', body: undefined },
        { url: '/api/sessions/aB3xYz', method: 'PATCH', body: { typeKey: 'mood' } }
    ]);
});

test('API 오류는 상태 코드를 담아 거절한다', async () => {
    respond = () => ({ status: 404, body: { error: 'NOT_FOUND' } });
    await assert.rejects(SESSION.get('aB3xYz'), (error) => error.status === 404);
});

test('모든 추천 상품에 판매가와 큐레이션 문구가 있다', () => {
    const prices = window.GAECHWI_PRICES;
    const ids = plain(window.GAECHWI_PRODUCTS.PRODUCTS.map((product) => product.id));
    assert.deepEqual(Object.keys(prices).sort(), ids.sort());
    Object.values(prices).forEach((item) => {
        assert.match(item.price, /^[\d,]+원$/);
        assert.ok(item.copy && item.copy.length <= 32, item.copy);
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
        assert.doesNotMatch(type.tasteNote + type.keywords.join(), /선물|!|세요/, key);
    });
});

test('대안 상품은 원픽을 빼고 같은 예산대를 먼저, 모자라면 가까운 예산대로 채운다', () => {
    const { PRODUCTS, TIER_BY_BUDGET, getAlternativeProducts } = window.GAECHWI_PRODUCTS;
    const tiers = ['light', 'standard', 'premium', 'luxury'];
    const pick = (typeKey, tier) => PRODUCTS.find((product) => product.type === typeKey && product.budgetTier === tier);
    const tiersOf = (pickedTier, budget) => plain(getAlternativeProducts({ typeKey: 'sleep', pickedProductId: pick('sleep', pickedTier).id, budget, limit: 2 })).map((product) => product.budgetTier);

    assert.deepEqual(tiersOf('light', 'b4'), ['premium', 'standard']);     // 원픽이 다른 예산대면 같은 예산대가 1순위
    assert.deepEqual(tiersOf('premium', 'b4'), ['standard', 'luxury']);    // 같은 예산대가 원픽뿐이면 인접한 예산대
    assert.deepEqual(tiersOf('premium', undefined), ['standard', 'luxury']);

    // 같은 예산대 상품이 늘어나면 그것만으로 채웁니다.
    const extra = ['x1', 'x2'].map((id) => ({ ...pick('sleep', 'premium'), id }));
    PRODUCTS.push(...extra);
    assert.deepEqual(plain(getAlternativeProducts({ typeKey: 'sleep', pickedProductId: pick('sleep', 'premium').id, budget: 'b4', limit: 2 })).map((product) => product.id), ['x1', 'x2']);
    PRODUCTS.splice(-2);

    // 모든 유형 · 예산 · 원픽 조합
    PRODUCTS.forEach((picked) => Object.keys(TIER_BY_BUDGET).forEach((budget) => {
        const list = plain(getAlternativeProducts({ typeKey: picked.type, pickedProductId: picked.id, budget, limit: 2 }));
        const gaps = list.map((product) => Math.abs(tiers.indexOf(product.budgetTier) - tiers.indexOf(TIER_BY_BUDGET[budget])));
        assert.equal(list.length, 2);
        assert.ok(list.every((product) => product.type === picked.type && product.id !== picked.id));
        assert.ok(gaps[0] <= gaps[1]);
    }));
});

test('리포트에는 전달 방식 조언과 하드코딩된 이름이 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_report.js'), /guide|deliver|GIFT TIP|000|민지/);
});

test('받는 사람 페이지는 이름을 쓰지 않고, 문항에 선물이라는 말이 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_test.js'), /cleanName|get\('to'\)|선물 취향 테스트/);
    assert.doesNotMatch(JSON.stringify(window.GAECHWI_TEST_DATA.questions), /선물/);
});

test('받는 사람 페이지는 가격 파일을 불러오지 않고 상품 데이터에도 가격이 없다', () => {
    assert.doesNotMatch(read('gaechwi_test.html'), /gaechwi_report/);
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => assert.equal('price' in product, false));
});
