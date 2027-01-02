// 참여 통계. Redis 의 stats:{연-월} Hash 에 만료 없이 누적합니다. 개인정보와 답변은 저장하지 않습니다.
import { PRODUCTS, TYPES } from './_catalog.js';
import { RedisError, withRedis } from './_redis.js';

export const ENTRIES = ['direct', 'share', 'report'];
const MAX_SHOWN = 4;           // 결과 직전 화면에 나오는 후보 수
const FIRST_MONTH = '2027-01';
const KST_MS = 9 * 60 * 60 * 1000;
const RECORD_TIMEOUT_MS = 1500;   // PATCH 의 다른 명령(5초 × 2)과 합쳐도 화면의 대기 시간(12초)보다 짧아야 합니다.
const TOP_COUNT = 10;
const ENOUGH_SHOWN = 10;       // 노출이 이보다 적은 상품은 비율이 튀기 쉬워 순위 뒤에 둡니다.

const keyOf = (month) => 'stats:' + month;
const monthOf = (now) => new Date(now + KST_MS).toISOString().slice(0, 7);

export const isType = (key) => typeof key === 'string' && Object.hasOwn(TYPES, key);

// 후보 1~4개가 모두 등록된 상품이고 겹치지 않으며 원픽이 그 안에 있는지
export function isPick(pickedId, shownIds) {
    return Array.isArray(shownIds) && shownIds.length > 0 && shownIds.length <= MAX_SHOWN &&
        new Set(shownIds).size === shownIds.length &&
        shownIds.every((id) => typeof id === 'string' && Object.hasOwn(PRODUCTS, id)) &&
        shownIds.includes(pickedId);
}

// 완료 1건을 셉니다. 실패해도 오류를 던지지 않습니다. 개발·미리보기 배포에서는 기록하지 않습니다.
export async function recordStats(mode, { typeKey, pickedProductId, shownProductIds, entry }) {
    if (process.env.VERCEL_ENV !== 'production' || !isType(typeKey)) {
        return false;
    }
    const fields = ['total', 'type:' + typeKey];
    if (isPick(pickedProductId, shownProductIds)) {
        fields.push('pick:' + pickedProductId, ...shownProductIds.map((id) => 'show:' + id));
    }
    if (entry) {
        fields.push('entry:' + entry);
    }
    try {
        await withRedis((redis) => {
            const pipeline = redis.pipeline();
            fields.forEach((field) => pipeline.hincrby(keyOf(monthOf(Date.now())), mode + ':' + field, 1));
            return pipeline.exec();
        }, { timeoutMs: RECORD_TIMEOUT_MS, retry: false });
        return true;
    } catch (error) {
        console.error('[stats] ' + (error instanceof RedisError ? error.code + ': ' + error.message : error.name));
        return false;
    }
}

function monthsUntil(last) {
    const months = [];
    let [year, month] = FIRST_MONTH.split('-').map(Number);
    for (let name = FIRST_MONTH; name <= last; name = year + '-' + String(month).padStart(2, '0')) {
        months.push(name);
        month += 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
    }
    return months;
}

const percentOf = (part, whole) => (whole ? Math.round(part / whole * 1000) / 10 : 0);

function summarize(totals, mode) {
    const valueOf = (field) => totals[mode + ':' + field] || 0;
    const total = valueOf('total');
    const showPrefix = mode + ':show:';
    return {
        total,
        types: Object.entries(TYPES).map(([key, name]) => {
            const count = valueOf('type:' + key);
            return { key, name, count, percent: percentOf(count, total) };
        }).sort((a, b) => b.count - a.count),
        // rate: 후보로 보인 횟수 가운데 원픽으로 고른 비율(%)
        products: Object.keys(totals).filter((field) => field.startsWith(showPrefix)).map((field) => {
            const id = field.slice(showPrefix.length);
            const picked = valueOf('pick:' + id);
            const shown = valueOf('show:' + id);
            return { id, name: PRODUCTS[id] || id, picked, shown, rate: percentOf(picked, shown) };
        }).sort((a, b) => (b.shown >= ENOUGH_SHOWN) - (a.shown >= ENOUGH_SHOWN) || b.rate - a.rate || b.picked - a.picked)
            .slice(0, TOP_COUNT)
    };
}

// month 가 없으면 전체 합계
export async function readStats(month, now = Date.now()) {
    const months = month ? [month] : monthsUntil(monthOf(now));
    const rows = await withRedis((redis) => {
        const pipeline = redis.pipeline();
        months.forEach((name) => pipeline.hgetall(keyOf(name)));
        return pipeline.exec();
    });
    const totals = {};
    rows.forEach((row) => Object.entries(row || {}).forEach(([field, value]) => {
        totals[field] = (totals[field] || 0) + Number(value);
    }));
    return {
        period: month || '전체',
        standalone: {
            ...summarize(totals, 'standalone'),
            entry: Object.fromEntries(ENTRIES.map((name) => [name, totals['standalone:entry:' + name] || 0]))
        },
        gift: summarize(totals, 'gift')
    };
}
