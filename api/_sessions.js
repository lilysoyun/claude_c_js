// 세션 저장소. Redis 의 session:{id} 키에 30일 동안 보관합니다.
import { randomInt } from 'node:crypto';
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

export async function createSession(values, nextId = createId) {
    for (let i = 0; i < MAX_ID_TRIES; i += 1) {
        const session = { id: nextId(), ...values, status: 'pending', createdAt: Date.now() };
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

// 없으면 null. isFirst: 이번에 처음 완료됐는지 (통계를 한 번만 세는 데 씁니다)
export async function completeSession(id, friendResult) {
    const session = await findSession(id);
    if (!session) {
        return null;
    }
    const updated = { ...session, status: 'completed', completedAt: Date.now(), friendResult };
    // xx: 조회한 뒤에 만료된 세션을 되살리지 않습니다.
    const saved = await withRedis((redis) => redis.set(keyOf(id), updated, { ex: TTL_SECONDS, xx: true }));
    return saved ? { session: updated, isFirst: session.status !== 'completed' } : null;
}
