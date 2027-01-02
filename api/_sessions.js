// 세션 저장소. Redis 의 session:{id} 키에 30일 동안 보관합니다.
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { withRedis } from './_redis.js';

const TTL_SECONDS = 2592000;   // 30일
const ID_LENGTH = 6;
const ID_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';   // 헷갈리는 0 O 1 l I 제외
const ID_PATTERN = new RegExp('^[' + ID_CHARS + ']{' + ID_LENGTH + '}$');
const MAX_ID_TRIES = 5;

const keyOf = (id) => 'session:' + id;

function createId() {
    return Array.from({ length: ID_LENGTH }, () => ID_CHARS[randomInt(ID_CHARS.length)]).join('');
}

// reportKey: 만든 사람만 리포트를 열 수 있는 비밀키. 만들 때 한 번만 알려 주며, 로그와 다른 응답에는 넣지 않습니다.
export async function createSession(values, nextId = createId) {
    for (let i = 0; i < MAX_ID_TRIES; i += 1) {
        const session = {
            id: nextId(),
            ...values,
            reportKey: randomBytes(9).toString('base64url'),
            status: 'pending',
            createdAt: Date.now()
        };
        // nx: 같은 id 가 이미 있으면 저장하지 않습니다.
        if (await withRedis((redis) => redis.set(keyOf(session.id), session, { ex: TTL_SECONDS, nx: true }))) {
            return session;
        }
    }
    throw new Error('겹치지 않는 세션 id 를 만들지 못했습니다.');
}

// 없으면 null
export async function findSession(id) {
    if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
        return null;
    }
    return withRedis((redis) => redis.get(keyOf(id)));
}

// 비밀키가 없는 세션(비밀키를 도입하기 전에 만든 세션)은 어떤 키로도 열리지 않습니다.
export function isReportKey(session, key) {
    if (typeof key !== 'string' || !session.reportKey) {
        return false;
    }
    const [given, expected] = [key, session.reportKey].map((value) => Buffer.from(value));
    return given.length === expected.length && timingSafeEqual(given, expected);
}

// 리포트 화면에 주는 내용
export function reportView({ reportKey, ...session }) {
    return session;
}

// 친구 테스트 화면에 주는 내용. 받는 사람 이름·전달 방식·순간은 넣지 않습니다.
// 예산은 추천 상품을 고르는 데 필요해 테스트를 마치기 전에만 줍니다.
export function friendView({ id, status, budget, friendResult }) {
    return status === 'completed' ? { id, status, friendResult } : { id, status, budget };
}

// 먼저 저장된 결과는 바꾸지 않고 그대로 돌려줍니다. 없으면 null. isFirst: 이번에 처음 완료됐는지 (통계를 한 번만 세는 데 씁니다)
export async function completeSession(id, friendResult) {
    const session = await findSession(id);
    if (!session) {
        return null;
    }
    if (session.status === 'completed') {
        return { session, isFirst: false };
    }
    const updated = { ...session, status: 'completed', completedAt: Date.now(), friendResult };
    // xx: 조회한 뒤에 만료된 세션을 되살리지 않습니다.
    const saved = await withRedis((redis) => redis.set(keyOf(id), updated, { ex: TTL_SECONDS, xx: true }));
    return saved ? { session: updated, isFirst: true } : null;
}
