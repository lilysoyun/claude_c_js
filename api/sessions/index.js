// POST /api/sessions : 선물 조건으로 세션을 만듭니다.
import { createHandler, optionalText, readBody, requiredText } from '../_http.js';
import { createSession } from '../_sessions.js';

export default createHandler({
    async POST(req, res) {
        const body = readBody(req);
        const { id, reportKey } = await createSession({
            to: optionalText(body, 'to'),
            budget: requiredText(body, 'budget'),
            delivery: optionalText(body, 'delivery'),
            occasion: optionalText(body, 'occasion')
        });
        res.status(201).json({ id, reportKey });
    }
});
