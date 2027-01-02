// POST /api/stats : 선물 요청 없이 끝낸 테스트 1건을 셉니다.
// GET  /api/stats?key=비밀키[&month=2027-01] : 참여 통계 (비밀키는 환경 변수 STATS_KEY)
import { createHash, timingSafeEqual } from 'node:crypto';
import { createHandler, HttpError, readBody } from './_http.js';
import { ENTRIES, isPick, isType, readStats, recordStats } from './_stats.js';

const hash = (value) => createHash('sha256').update(value).digest();

function checkKey(key) {
    const secret = (process.env.STATS_KEY || '').trim();
    if (!secret || typeof key !== 'string' || !timingSafeEqual(hash(key), hash(secret))) {
        throw new HttpError(401, 'UNAUTHORIZED');
    }
}

export default createHandler({
    async GET(req, res) {
        checkKey(req.query.key);
        const { month } = req.query;
        if (month !== undefined && !(typeof month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(month))) {
            throw new HttpError(400, 'INVALID_INPUT', 'month 는 2027-01 형식이어야 합니다.');
        }
        res.status(200).json(await readStats(month));
    },
    async POST(req, res) {
        const { typeKey, pickedProductId, shownProductIds, entry } = readBody(req);
        if (!isType(typeKey) || !isPick(pickedProductId, shownProductIds) || !ENTRIES.includes(entry)) {
            throw new HttpError(400, 'INVALID_INPUT');
        }
        res.status(200).json({ counted: await recordStats('standalone', { typeKey, pickedProductId, shownProductIds, entry }) });
    }
});
