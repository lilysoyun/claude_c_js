// GET   /api/sessions/{id} : 세션 조회
// PATCH /api/sessions/{id} : 친구의 테스트 결과 저장
import { createHandler, HttpError, optionalNumbers, readBody, requiredText } from '../_http.js';
import { completeSession, findSession } from '../_sessions.js';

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
        send(res, await completeSession(req.query.id, {
            typeKey: requiredText(body, 'typeKey'),
            pickedProductId: requiredText(body, 'pickedProductId'),
            answers: optionalNumbers(body, 'answers')
        }));
    }
});
