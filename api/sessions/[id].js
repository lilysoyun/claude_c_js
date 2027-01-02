// GET   /api/sessions/{id} : 친구 테스트 화면용 조회
// GET   /api/sessions/{id} + X-Report-Key 헤더(또는 ?k=) : 리포트용 조회. 비밀키가 맞아야 합니다.
//       주소는 Vercel 요청 로그에 남으므로 화면에서는 헤더로 보냅니다.
// PATCH /api/sessions/{id} : 친구의 테스트 결과 저장 (처음 한 번만)
import { createHandler, HttpError, optionalNumbers, readBody, requiredText } from '../_http.js';
import { completeSession, findSession, friendView, isReportKey, reportView } from '../_sessions.js';
import { recordStats } from '../_stats.js';

function requireSession(session) {
    if (!session) {
        throw new HttpError(404, 'NOT_FOUND');
    }
    return session;
}

export default createHandler({
    async GET(req, res) {
        const session = requireSession(await findSession(req.query.id));
        const key = req.headers['x-report-key'] ?? req.query.k;
        if (key === undefined) {
            res.status(200).json(friendView(session));
            return;
        }
        if (!isReportKey(session, key)) {
            throw new HttpError(403, 'FORBIDDEN');
        }
        res.status(200).json(reportView(session));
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
        res.status(200).json(friendView(requireSession(done?.session)));
    }
});
