import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { format } from 'node:util';
import { startFakeUpstash } from './fake_upstash.js';

const TTL = 2592000;
const ENV_NAMES = ['KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'REDIS_URL'];
let fake;
let collection;
let item;

function setEnv(values) {
    ENV_NAMES.forEach((name) => { delete process.env[name]; });
    Object.assign(process.env, values);
}

// Vercel 의 (req, res) 도우미 중 API 가 쓰는 것만 흉내 냅니다.
async function call(handler, req) {
    const res = {
        headers: {},
        setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = JSON.parse(JSON.stringify(body)); return this; }
    };
    req.query ??= {};
    await handler(req, res);
    return res;
}

const post = (body) => call(collection, { method: 'POST', body });
const get = (id) => call(item, { method: 'GET', query: { id } });
const patch = (id, body) => call(item, { method: 'PATCH', query: { id }, body });
const invalidJson = (method, query = {}) => ({
    method,
    query,
    get body() { throw new Error('Invalid JSON'); }   // Vercel 은 잘못된 JSON 이면 body 를 읽을 때 오류를 냅니다.
});

before(async () => {
    fake = await startFakeUpstash('secret');
    collection = (await import('../../api/sessions/index.js')).default;
    item = (await import('../../api/sessions/[id].js')).default;
});
after(() => fake.close());
beforeEach(() => {
    fake.store.clear();
    fake.state.failing = false;
    fake.state.hanging = false;
    fake.state.commands.length = 0;
    setEnv({ KV_REST_API_URL: fake.url, KV_REST_API_TOKEN: 'secret' });
});

test('POST 는 pending 세션을 30일 TTL 로 저장하고 201 과 id 를 돌려준다', async () => {
    const startedAt = Date.now();
    const res = await post({ to: ' 민지 ', budget: 'b3', delivery: 'hand', occasion: 'birthday' });
    assert.equal(res.statusCode, 201);
    assert.deepEqual(Object.keys(res.body), ['id']);
    assert.match(res.body.id, /^[2-9A-HJ-NP-Za-km-z]{6}$/);

    const saved = fake.store.get('session:' + res.body.id);
    assert.equal(saved.ex, TTL);
    const { createdAt, ...rest } = JSON.parse(saved.value);
    assert.deepEqual(rest, { id: res.body.id, to: '민지', budget: 'b3', delivery: 'hand', occasion: 'birthday', status: 'pending' });
    assert.ok(createdAt >= startedAt && createdAt <= Date.now());
});

test('POST 는 budget 만 있어도 저장한다', async () => {
    const res = await post({ budget: 'b1' });
    assert.equal(res.statusCode, 201);
    assert.equal('to' in JSON.parse(fake.store.get('session:' + res.body.id).value), false);
});

test('POST 는 잘못된 입력을 400 으로 거절하고 저장하지 않는다', async () => {
    const bodies = [
        undefined, null, 'text', [], {}, { budget: '' }, { budget: '  ' }, { budget: 3 }, { budget: 'b'.repeat(51) },
        { budget: 'b1', to: 1 }, { budget: 'b1', delivery: {} }, { budget: 'b1', occasion: [] }
    ];
    for (const body of bodies) {
        const res = await post(body);
        assert.equal(res.statusCode, 400, JSON.stringify(body));
        assert.ok(res.body.error);
    }
    assert.equal(fake.store.size, 0);
});

test('잘못된 JSON 은 400 이다', async () => {
    assert.equal((await call(collection, invalidJson('POST'))).statusCode, 400);
    const { id } = (await post({ budget: 'b1' })).body;
    assert.equal((await call(item, invalidJson('PATCH', { id }))).statusCode, 400);
});

test('POST 는 이미 있는 id 를 덮어쓰지 않고 새 id 로 다시 시도한다', async () => {
    const { createSession } = await import('../../api/_sessions.js');
    fake.store.set('session:AAAAAA', { value: '{"old":true}', ex: 1 });
    const ids = ['AAAAAA', 'BBBBBB'];
    const session = await createSession({ budget: 'b1' }, () => ids.shift());
    assert.equal(session.id, 'BBBBBB');
    assert.equal(fake.store.get('session:AAAAAA').value, '{"old":true}');
});

test('GET 은 저장된 세션을 캐시 없이 돌려준다', async () => {
    const { id } = (await post({ budget: 'b3' })).body;
    const res = await get(id);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.id, id);
    assert.equal(res.body.status, 'pending');
    assert.equal(res.headers['cache-control'], 'no-store');
});

test('없는 세션은 GET·PATCH 모두 404 NOT_FOUND 이고 새로 만들지 않는다', async () => {
    for (const res of [await get('zzzzzz'), await patch('zzzzzz', { typeKey: 'mood', pickedProductId: 'oh-1' })]) {
        assert.equal(res.statusCode, 404);
        assert.deepEqual(res.body, { error: 'NOT_FOUND' });
    }
    assert.equal(fake.store.size, 0);
});

test('형식이 다른 id 는 Redis 를 조회하지 않고 404 다', async () => {
    for (const id of [undefined, '', 'abc', 'abcdefg', 'abc0ef', ['abcdef', 'ghjkmn']]) {
        assert.equal((await get(id)).statusCode, 404);
    }
    assert.equal(fake.state.commands.length, 0);
});

test('PATCH 는 결과를 병합하고 TTL 을 30일로 갱신한다', async () => {
    const { id } = (await post({ to: '민지', budget: 'b3' })).body;
    const key = 'session:' + id;
    fake.store.get(key).ex = 10;
    const before = JSON.parse(fake.store.get(key).value);
    const res = await patch(id, { typeKey: 'mood', pickedProductId: 'oh-3611040', answers: [1, 2, 3] });
    assert.equal(res.statusCode, 200);
    const { completedAt, ...rest } = res.body;
    assert.deepEqual(rest, {
        ...before,
        status: 'completed',
        friendResult: { typeKey: 'mood', pickedProductId: 'oh-3611040', answers: [1, 2, 3] }
    });
    assert.ok(completedAt >= before.createdAt);
    assert.equal(fake.store.get(key).ex, TTL);
    assert.deepEqual((await get(id)).body, res.body);
});

test('PATCH 는 answers 없이도 저장한다', async () => {
    const { id } = (await post({ budget: 'b3' })).body;
    const res = await patch(id, { typeKey: 'mood', pickedProductId: 'oh-1' });
    assert.deepEqual(res.body.friendResult, { typeKey: 'mood', pickedProductId: 'oh-1' });
});

test('PATCH 는 잘못된 입력을 400 으로 거절하고 세션을 바꾸지 않는다', async () => {
    const { id } = (await post({ budget: 'b3' })).body;
    const ok = { typeKey: 'mood', pickedProductId: 'oh-1' };
    const bodies = [
        undefined, {}, { typeKey: 'mood' }, { pickedProductId: 'oh-1' }, { ...ok, typeKey: 1 }, { ...ok, pickedProductId: '' },
        { ...ok, answers: '123' }, { ...ok, answers: ['1'] }, { ...ok, answers: [null] }, { ...ok, answers: Array(51).fill(1) }
    ];
    for (const body of bodies) {
        assert.equal((await patch(id, body)).statusCode, 400, JSON.stringify(body));
    }
    assert.equal((await get(id)).body.status, 'pending');
});

test('지원하지 않는 메서드는 Allow 헤더와 함께 405 다', async () => {
    const list = await call(collection, { method: 'GET' });
    assert.equal(list.statusCode, 405);
    assert.equal(list.headers.allow, 'POST');
    const one = await call(item, { method: 'DELETE', query: { id: 'abcdef' } });
    assert.equal(one.statusCode, 405);
    assert.equal(one.headers.allow, 'GET, PATCH');
});

test('Redis 오류는 내부 내용을 숨기고 500 이다', async (t) => {
    t.mock.method(console, 'error', () => {});
    fake.state.failing = true;
    for (const res of [await post({ budget: 'b1' }), await get('abcdef')]) {
        assert.equal(res.statusCode, 500);
        assert.deepEqual(res.body, { error: 'INTERNAL_ERROR' });
    }
});

test('환경 변수가 없으면 500 이다', async (t) => {
    t.mock.method(console, 'error', () => {});
    setEnv({});
    assert.equal((await post({ budget: 'b1' })).statusCode, 500);
});

test('UPSTASH_ 환경 변수로도 연결하고, 짝이 안 맞는 KV_ 값은 섞어 쓰지 않는다', async () => {
    setEnv({ KV_REST_API_URL: 'http://127.0.0.1:1', UPSTASH_REDIS_REST_URL: fake.url, UPSTASH_REDIS_REST_TOKEN: 'secret' });
    assert.equal((await post({ budget: 'b1' })).statusCode, 201);
});

/* ---------- 장애 원인 로그 ---------- */

// console.error 로 남은 내용을 Vercel 로그처럼 한 문자열로 모읍니다.
function captureLog(t) {
    const spy = t.mock.method(console, 'error', () => {});
    return () => spy.mock.calls.map((entry) => format(...entry.arguments)).join('\n');
}

test('환경 변수가 없으면 필요한 이름과 지금 있는 이름을 로그에 남기고 값은 남기지 않는다', async (t) => {
    const log = captureLog(t);
    setEnv({ REDIS_URL: 'rediss://default:top-secret@example.com:6379', KV_REST_API_TOKEN: 'token-secret' });
    const res = await post({ budget: 'b1' });
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'INTERNAL_ERROR' });
    assert.match(log(), /REDIS_CONFIG/);
    assert.match(log(), /KV_REST_API_URL/);
    assert.match(log(), /REDIS_URL/);
    assert.doesNotMatch(log(), /top-secret|token-secret|example\.com/);
});

test('REST 주소 자리에 다른 값이 들어 있으면 변수 이름만 로그에 남긴다', async (t) => {
    const log = captureLog(t);
    setEnv({ KV_REST_API_URL: 'rediss://default:top-secret@example.com:6379', KV_REST_API_TOKEN: 'secret' });
    assert.equal((await post({ budget: 'b1' })).statusCode, 500);
    assert.match(log(), /REDIS_CONFIG.*KV_REST_API_URL/);
    assert.doesNotMatch(log(), /top-secret|example\.com/);
});

test('환경 변수 앞뒤에 섞인 공백과 줄바꿈은 무시한다', async () => {
    setEnv({ KV_REST_API_URL: ' ' + fake.url + '\n', KV_REST_API_TOKEN: 'secret\n' });
    assert.equal((await post({ budget: 'b1' })).statusCode, 201);
});

test('읽기 전용 토큰으로 쓰기가 거절되면 이유를 남기고 세션 내용은 남기지 않는다', async (t) => {
    const log = captureLog(t);
    fake.state.failing = 'NOPERM this user has no permissions to run the set command';
    const res = await post({ to: '민지', budget: 'b1' });
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'INTERNAL_ERROR' });
    assert.match(log(), /REDIS_REQUEST.*NOPERM/);
    assert.doesNotMatch(log(), /민지|session:/);
});

test('Redis 장애를 없는 세션(404)으로 답하지 않는다', async (t) => {
    captureLog(t);
    fake.state.failing = true;
    assert.equal((await get('zzzzzz')).statusCode, 500);
});

test('Redis 가 응답하지 않으면 제한 시간 뒤에 500 이다', { timeout: 3000 }, async (t) => {
    const log = captureLog(t);
    const timeout = AbortSignal.timeout;
    const limits = t.mock.method(AbortSignal, 'timeout', () => timeout.call(AbortSignal, 50));
    fake.state.hanging = true;
    assert.equal((await post({ budget: 'b1' })).statusCode, 500);
    assert.ok(limits.mock.calls[0].arguments[0] < 12000);   // 화면의 대기 시간(12초)보다 먼저 끝나야 합니다.
    assert.match(log(), /REDIS_REQUEST.*TimeoutError/);
});
