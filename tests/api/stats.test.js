import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import vm from 'node:vm';
import { startFakeUpstash } from './fake_upstash.js';

const SHOWN = ['oh-3367469', 'oh-2396692', 'oh-2733795', 'oh-3354840'];
const RESULT = { typeKey: 'mood', pickedProductId: SHOWN[0], shownProductIds: SHOWN };
let fake;
let sessions;
let session;
let stats;
let monthKey;

async function call(handler, req) {
    const res = {
        headers: {},
        setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = JSON.parse(JSON.stringify(body)); return this; }
    };
    req.query ??= {};
    req.headers ??= {};
    await handler(req, res);
    return res;
}

const count = (body) => call(stats, { method: 'POST', body });
const read = (query) => call(stats, { method: 'GET', query });
const patch = (id, body) => call(session, { method: 'PATCH', query: { id }, body });
const newSession = async () => (await call(sessions, { method: 'POST', body: { budget: 'b3' } })).body.id;
const saved = () => fake.store.get(monthKey);

before(async () => {
    fake = await startFakeUpstash('secret');
    sessions = (await import('../../api/sessions/index.js')).default;
    session = (await import('../../api/sessions/[id].js')).default;
    stats = (await import('../../api/stats.js')).default;
});
after(() => fake.close());
beforeEach(() => {
    fake.store.clear();
    Object.assign(fake.state, { failing: false, hanging: false, statsOnly: false });
    Object.assign(process.env, { KV_REST_API_URL: fake.url, KV_REST_API_TOKEN: 'secret', VERCEL_ENV: 'production', STATS_KEY: 'my-key' });
    monthKey = 'stats:' + new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 7);
});

test('서버의 유형·상품 목록은 화면 데이터와 같다', async () => {
    const { PRODUCTS, TYPES } = await import('../../api/_catalog.js');
    const context = vm.createContext({ window: {} });
    ['gaechwi_test_products.js', 'gaechwi_test_data.js'].forEach((name) => {
        vm.runInContext(readFileSync(new URL('../../gaechwi/js/' + name, import.meta.url), 'utf8'), context);
    });
    const { GAECHWI_PRODUCTS, GAECHWI_TEST_DATA } = JSON.parse(JSON.stringify(context.window));
    assert.deepEqual(TYPES, Object.fromEntries(Object.entries(GAECHWI_TEST_DATA.types).map(([key, type]) => [key, type.displayName])));
    assert.deepEqual(PRODUCTS, Object.fromEntries(GAECHWI_PRODUCTS.PRODUCTS.map((item) => [item.id, item.brand + ' ' + item.name])));
});

/* ---------- 선물 ---------- */

test('선물 결과는 처음 완료될 때 한 번만 세고, 후보 목록은 세션에 남기지 않는다', async () => {
    const id = await newSession();
    const first = await patch(id, RESULT);
    assert.equal(first.statusCode, 200);
    assert.equal('shownProductIds' in first.body.friendResult, false);
    const expected = { 'gift:total': 1, 'gift:type:mood': 1, ['gift:pick:' + SHOWN[0]]: 1 };
    SHOWN.forEach((product) => { expected['gift:show:' + product] = 1; });
    assert.deepEqual(saved(), expected);

    assert.equal((await patch(id, RESULT)).statusCode, 200);
    assert.deepEqual(saved(), expected);
});

test('후보 목록이 없거나 이상하면 상품은 빼고 완료 수와 유형만 센다', async () => {
    for (const shownProductIds of [undefined, 'text', ['oh-1'], SHOWN.slice(1)]) {
        fake.store.delete(monthKey);
        assert.equal((await patch(await newSession(), { ...RESULT, shownProductIds })).statusCode, 200);
        assert.deepEqual(saved(), { 'gift:total': 1, 'gift:type:mood': 1 });
    }
});

test('모르는 유형은 세지 않지만 결과는 저장한다', async () => {
    assert.equal((await patch(await newSession(), { ...RESULT, typeKey: 'toString' })).statusCode, 200);
    assert.equal(saved(), undefined);
});

test('집계가 실패하거나 멈춰도 선물 결과는 저장된다', { timeout: 4000 }, async (t) => {
    const log = t.mock.method(console, 'error', () => {});
    fake.state.statsOnly = true;
    for (const problem of ['failing', 'hanging']) {
        Object.assign(fake.state, { failing: false, hanging: false, [problem]: true });
        const startedAt = Date.now();
        const res = await patch(await newSession(), RESULT);
        assert.equal(res.statusCode, 200, problem);
        assert.equal(res.body.status, 'completed');
        assert.ok(Date.now() - startedAt < 2000, problem);
    }
    assert.equal(log.mock.callCount(), 2);
});

test('운영 배포가 아니면 기록하지 않는다', async () => {
    for (const env of ['preview', 'development', undefined]) {
        delete process.env.VERCEL_ENV;
        if (env) {
            process.env.VERCEL_ENV = env;
        }
        assert.equal((await count({ ...RESULT, entry: 'share' })).statusCode, 200);
        assert.equal((await patch(await newSession(), RESULT)).statusCode, 200);
        assert.equal(saved(), undefined);
    }
});

/* ---------- 단독 ---------- */

test('단독 결과는 유입 경로와 함께 센다', async () => {
    assert.equal((await count({ ...RESULT, entry: 'share' })).statusCode, 200);
    await count({ ...RESULT, entry: 'direct' });
    assert.equal(saved()['standalone:total'], 2);
    assert.equal(saved()['standalone:type:mood'], 2);
    assert.equal(saved()['standalone:pick:' + SHOWN[0]], 2);
    assert.equal(saved()['standalone:show:' + SHOWN[3]], 2);
    assert.equal(saved()['standalone:entry:share'], 1);
    assert.equal(saved()['standalone:entry:direct'], 1);
});

test('단독 집계는 모르는 값을 400 으로 거절한다', async () => {
    const ok = { ...RESULT, entry: 'direct' };
    const bodies = [
        undefined, {}, { ...ok, typeKey: 'nope' }, { ...ok, typeKey: 'constructor' }, { ...ok, entry: 'gift' }, { ...ok, entry: undefined },
        { ...ok, pickedProductId: 'oh-1' }, { ...ok, pickedProductId: 'oh-3611040' },
        { ...ok, shownProductIds: undefined }, { ...ok, shownProductIds: [] }, { ...ok, shownProductIds: [...SHOWN, 'oh-3611040'] },
        { ...ok, shownProductIds: [SHOWN[0], SHOWN[0]] }, { ...ok, shownProductIds: [SHOWN[0], 'oh-1'] }
    ];
    for (const body of bodies) {
        assert.equal((await count(body)).statusCode, 400, JSON.stringify(body));
    }
    assert.equal(fake.store.size, 0);
});

/* ---------- 통계 보기 ---------- */

test('통계는 비밀키가 맞아야 열리고, 키를 설정하지 않으면 아무도 열 수 없다', async () => {
    for (const query of [{}, { key: '' }, { key: 'wrong' }, { key: ['my-key', 'my-key'] }]) {
        assert.equal((await read(query)).statusCode, 401, JSON.stringify(query));
    }
    for (const value of ['', undefined]) {
        delete process.env.STATS_KEY;
        if (value !== undefined) {
            process.env.STATS_KEY = value;
        }
        for (const key of [undefined, '', 'undefined']) {
            assert.equal((await read({ key })).statusCode, 401);
        }
    }
});

test('통계는 달을 모두 더하고, month 를 주면 그 달만 보여준다', async () => {
    fake.store.set('stats:2027-01', {
        'standalone:total': 3, 'standalone:type:mood': 2, 'standalone:type:bar': 1, 'standalone:entry:share': 3,
        ['standalone:show:' + SHOWN[0]]: 20, ['standalone:pick:' + SHOWN[0]]: 5,
        ['standalone:show:' + SHOWN[1]]: 10, ['standalone:pick:' + SHOWN[1]]: 5,
        ['standalone:show:' + SHOWN[2]]: 1, ['standalone:pick:' + SHOWN[2]]: 1
    });
    const { readStats } = await import('../../api/_stats.js');
    fake.store.set('stats:2027-02', { 'standalone:total': 1, 'standalone:type:bar': 1, 'gift:total': 4 });
    const all = JSON.parse(JSON.stringify(await readStats(undefined, Date.parse('2027-02-10T00:00:00Z'))));
    assert.equal(all.standalone.total, 4);
    assert.equal(all.gift.total, 4);
    assert.deepEqual(all.standalone.types.slice(0, 2).map(({ key, count: n, percent }) => [key, n, percent]), [['bar', 2, 50], ['mood', 2, 50]]);
    assert.deepEqual(all.standalone.entry, { direct: 0, share: 3, report: 0 });
    // 노출이 10번보다 적은 상품은 비율이 높아도 뒤에 둡니다.
    assert.deepEqual(all.standalone.products.map((item) => [item.id, item.picked, item.shown, item.rate]), [
        [SHOWN[1], 5, 10, 50], [SHOWN[0], 5, 20, 25], [SHOWN[2], 1, 1, 100]
    ]);

    const one = await read({ key: 'my-key', month: '2027-01' });
    assert.equal(one.statusCode, 200);
    assert.equal(one.body.period, '2027-01');
    assert.equal(one.body.standalone.total, 3);
    assert.equal(one.body.gift.total, 0);
    assert.equal(one.headers['cache-control'], 'no-store');
});

test('잘못된 월은 400 이다', async () => {
    for (const month of ['2027', '2027-13', '2027-1', ['2027-01', '2027-02']]) {
        assert.equal((await read({ key: 'my-key', month })).statusCode, 400, String(month));
    }
});
