// GET   /api/sessions/{id} : 세션 조회
// PATCH /api/sessions/{id} : 친구의 테스트 결과 저장
import { createHandler, HttpError, optionalNumbers, readBody, requiredText } from '../_http.js';
import { completeSession, findSession } from '../_sessions.js';
import { recordStats } from '../_stats.js';

function send(res, session) {
    if (!session) {
        throw new HttpError(404, 'NOT_FOUND');
    }
    res.status(200).json(session);
}

export default createHandler({
    async GET(req, res) {
        send(res, await findSession(req.query.id));
    },
    async PATCH(req, res) {
        const body = readBody(req);
        const friendResult = {
            typeKey: requiredText(body, 'typeKey'),
            pickedProductId: requiredText(body, 'pickedProductId'),
            answers: optionalNumbers(body, 'answers')
        };
        const done = await completeSession(req.query.id, friendResult);
        if (done?.isFirst) {
            // 통계용 후보 목록은 세션에 저장하지 않습니다. 통계가 실패해도 결과는 저장된 것으로 답합니다.
            await recordStats('gift', { ...friendResult, shownProductIds: body.shownProductIds });
        }
        send(res, done?.session);
    }
});
