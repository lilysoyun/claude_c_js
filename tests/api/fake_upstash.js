// 테스트용 Upstash REST 서버. 실제 @upstash/redis 클라이언트가 보내는 HTTP 요청을 메모리로 처리합니다.
import { createServer } from 'node:http';

export async function startFakeUpstash(token) {
    const store = new Map();   // key → { value, ex }
    // failing: true 나 오류 문구면 실패, hanging: true 면 응답하지 않음. statsOnly: true 면 둘 다 집계(hincrby) 요청에만 적용
    const state = { failing: false, hanging: false, statsOnly: false, commands: [] };

    function run([name, key, value, ...options]) {
        state.commands.push([name.toLowerCase(), key]);
        if (name.toLowerCase() === 'get') {
            return store.has(key) ? store.get(key).value : null;
        }
        if (name.toLowerCase() === 'set') {
            const flags = options.map((option) => String(option).toLowerCase());
            if ((flags.includes('nx') && store.has(key)) || (flags.includes('xx') && !store.has(key))) {
                return null;
            }
            const exAt = flags.indexOf('ex');
            store.set(key, { value, ex: exAt === -1 ? null : Number(options[exAt + 1]) });
            return 'OK';
        }
        if (name.toLowerCase() === 'hincrby') {
            const hash = store.get(key) ?? {};
            hash[value] = (hash[value] ?? 0) + Number(options[0]);
            store.set(key, hash);
            return hash[value];
        }
        if (name.toLowerCase() === 'hgetall') {
            return Object.entries(store.get(key) ?? {}).flat().map(String);
        }
        throw new Error('지원하지 않는 명령: ' + name);
    }

    const server = createServer(async (req, res) => {
        let raw = '';
        for await (const chunk of req) {
            raw += chunk;
        }
        const reply = (status, body) => {
            res.writeHead(status, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(body));
        };
        if (req.headers.authorization !== 'Bearer ' + token) {
            return reply(401, { error: 'Unauthorized' });
        }
        const affected = !state.statsOnly || /hincrby/i.test(raw);
        if (state.hanging && affected) {
            return undefined;
        }
        if (state.failing && affected) {
            return reply(500, { error: state.failing === true ? 'ERR fake failure' : state.failing });
        }
        const encodeValue = (value) => (typeof value === 'string' && value !== 'OK' && req.headers['upstash-encoding'] === 'base64'
            ? Buffer.from(value).toString('base64')
            : value);
        const encode = (result) => ({ result: Array.isArray(result) ? result.map(encodeValue) : encodeValue(result) });
        const body = JSON.parse(raw);
        return reply(200, req.url.endsWith('/pipeline') ? body.map((command) => encode(run(command))) : encode(run(body)));
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

    return {
        url: 'http://127.0.0.1:' + server.address().port,
        store,
        state,
        close: () => {
            server.closeAllConnections();
            return new Promise((resolve) => server.close(resolve));
        }
    };
}
