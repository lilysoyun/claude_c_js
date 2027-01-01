// Upstash Redis 연결. 파일 이름이 _ 로 시작해 Vercel 이 API 주소로 만들지 않습니다.
import { Redis } from '@upstash/redis';

// Vercel Storage 연동은 KV_*, Upstash 직접 연동은 UPSTASH_* 이름을 씁니다. 주소와 토큰은 같은 짝끼리만 씁니다.
const ENV_PAIRS = [
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']
];

export function getRedis() {
    const pair = ENV_PAIRS.find(([url, token]) => process.env[url] && process.env[token]);
    if (!pair) {
        throw new Error('Redis 환경 변수가 없습니다: ' + ENV_PAIRS.map((names) => names.join(' + ')).join(' 또는 '));
    }
    return new Redis({ url: process.env[pair[0]], token: process.env[pair[1]] });
}
