// API 공용 요청·응답 처리
import { RedisError } from './_redis.js';

export class HttpError extends Error {
    constructor(status, code, message) {
        super(message || code);
        this.status = status;
        this.code = code;
        this.detail = message;
    }
}

// { GET: 함수, ... } 를 Vercel 핸들러로 만듭니다. 예상하지 못한 오류는 로그에만 남기고 내용을 숨깁니다.
export function createHandler(methods) {
    return async function handler(req, res) {
        res.setHeader('Cache-Control', 'no-store');
        try {
            if (!Object.hasOwn(methods, req.method)) {
                res.setHeader('Allow', Object.keys(methods).join(', '));
                throw new HttpError(405, 'METHOD_NOT_ALLOWED');
            }
            await methods[req.method](req, res);
        } catch (error) {
            if (error instanceof HttpError) {
                res.status(error.status).json({ error: error.code, message: error.detail });
                return;
            }
            if (error instanceof RedisError) {
                console.error('[api] ' + req.method + ' ' + error.code + ': ' + error.message);
            } else {
                console.error(error);
            }
            res.status(500).json({ error: 'INTERNAL_ERROR' });
        }
    };
}

export function readBody(req) {
    let body;
    try {
        body = req.body;   // 잘못된 JSON 이면 Vercel 이 여기서 오류를 냅니다.
    } catch {
        throw new HttpError(400, 'INVALID_BODY', 'JSON 형식이 올바르지 않습니다.');
    }
    if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.isBuffer(body)) {
        throw new HttpError(400, 'INVALID_BODY', 'JSON 객체를 보내 주세요.');
    }
    return body;
}

const MAX_TEXT = 50;
const MAX_ITEMS = 50;

export function requiredText(body, name) {
    const value = optionalText(body, name);
    if (!value) {
        throw new HttpError(400, 'INVALID_INPUT', name + ' 값이 필요합니다.');
    }
    return value;
}

// 없거나 비어 있으면 undefined (저장할 때 빠집니다)
export function optionalText(body, name) {
    const value = body[name];
    if (value === undefined || value === null) {
        return undefined;
    }
    if (typeof value !== 'string' || value.trim().length > MAX_TEXT) {
        throw new HttpError(400, 'INVALID_INPUT', name + ' 은(는) ' + MAX_TEXT + '자 이하의 문자열이어야 합니다.');
    }
    return value.trim() || undefined;
}

export function optionalNumbers(body, name) {
    const value = body[name];
    if (value === undefined || value === null) {
        return undefined;
    }
    if (!Array.isArray(value) || value.length > MAX_ITEMS || !value.every(Number.isFinite)) {
        throw new HttpError(400, 'INVALID_INPUT', name + ' 은(는) ' + MAX_ITEMS + '개 이하의 숫자 배열이어야 합니다.');
    }
    return value;
}
