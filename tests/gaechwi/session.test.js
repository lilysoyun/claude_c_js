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

test('모든 추천 상품에 판매가가 있다', () => {
    const prices = window.GAECHWI_PRICES;
    const ids = plain(window.GAECHWI_PRODUCTS.PRODUCTS.map((product) => product.id));
    assert.deepEqual(Object.keys(prices).sort(), ids.sort());
    Object.values(prices).forEach((item) => assert.match(item.price, /^[\d,]+원$/));
});

test('제휴 고지는 확정 표현 한 문구만 쓴다', () => {
    assert.equal(window.GAECHWI_PRODUCTS.AFFILIATE_DISCLOSURE, '본 링크를 통해 주문 발생 시 일정액의 수수료를 제공받습니다.');
    ['js/gaechwi.js', 'js/gaechwi_test.js', 'js/gaechwi_report.js'].forEach((path) => assert.doesNotMatch(read(path), /수수료/, path));
});

test('받는 사람 페이지는 이름을 쓰지 않고, 문항에 선물이라는 말이 없다', () => {
    assert.doesNotMatch(read('js/gaechwi_test.js'), /cleanName|get\('to'\)|선물 취향 테스트/);
    assert.doesNotMatch(JSON.stringify(window.GAECHWI_TEST_DATA.questions), /선물/);
});

test('받는 사람 페이지는 가격 파일을 불러오지 않고 상품 데이터에도 가격이 없다', () => {
    assert.doesNotMatch(read('gaechwi_test.html'), /gaechwi_report/);
    window.GAECHWI_PRODUCTS.PRODUCTS.forEach((product) => assert.equal('price' in product, false));
});
