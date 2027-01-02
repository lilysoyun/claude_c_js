// Upstash Redis 연결. 파일 이름이 _ 로 시작해 Vercel 이 API 주소로 만들지 않습니다.
import { Redis } from '@upstash/redis';

// Vercel Storage 연동은 KV_*, Upstash 직접 연동은 UPSTASH_* 이름을 씁니다. 주소와 토큰은 같은 짝끼리만 씁니다.
const ENV_PAIRS = [
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']
];
const TIMEOUT_MS = 5000;   // 명령 하나의 제한 시간. PATCH 는 명령이 2개라 합쳐도 화면의 대기 시간(12초)보다 짧습니다.

// 메시지가 그대로 로그에 남으므로 주소·토큰·세션 내용을 넣지 않습니다.
export class RedisError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'RedisError';
        this.code = code;   // REDIS_CONFIG: 환경 변수 문제, REDIS_REQUEST: 연결·명령 실패
    }
}

const readEnv = (name) => (process.env[name] || '').trim();

function connect({ timeoutMs = TIMEOUT_MS, ...options }) {
    const pair = ENV_PAIRS.find((names) => names.every(readEnv));
    if (!pair) {
        const found = Object.keys(process.env).filter((name) => /REDIS|KV_/.test(name) && readEnv(name));
        throw new RedisError('REDIS_CONFIG', '환경 변수가 없습니다. 필요: ' +
            ENV_PAIRS.map((names) => names.join(' + ')).join(' 또는 ') + ' / 현재 있는 이름: ' + (found.join(', ') || '없음'));
    }
    const [url, token] = pair.map(readEnv);
    if (!/^https?:\/\/[^\s/]+/.test(url)) {
        throw new RedisError('REDIS_CONFIG', pair[0] + ' 은(는) https:// 로 시작하는 REST 주소여야 합니다.');
    }
    return new Redis({ url, token, ...options, signal: () => AbortSignal.timeout(timeoutMs) });
}

// Upstash 오류 메시지 뒤에는 보낸 명령(받는 사람 이름 등)이 붙어 있어 잘라냅니다. 다른 오류는 종류만 남깁니다.
function describe(error) {
    if (error.name === 'UpstashError') {
        return error.message.split(', command was:')[0];
    }
    return [error.name, error.cause?.code].filter(Boolean).join(' ');
}

// 예: withRedis((redis) => redis.get(key))
// options: { timeoutMs: 제한 시간, retry: false 면 연결 오류에도 다시 시도하지 않음 }
export async function withRedis(run, options = {}) {
    const redis = connect(options);
    try {
        return await run(redis);
    } catch (error) {
        throw new RedisError('REDIS_REQUEST', describe(error));
    }
}
