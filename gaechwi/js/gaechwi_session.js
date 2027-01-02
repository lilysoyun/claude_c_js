/*
 * 세션 (선물 조건과 친구의 결과) · 세 페이지 공용
 *
 * - 서버의 /api/sessions 를 부르고, 내가 만든 세션을 이 브라우저에 최근 5개까지 기억합니다.
 * - 만든 세션에는 리포트를 여는 비밀키(reportKey)가 함께 있습니다. 링크를 만들거나 리포트를 연 브라우저에만 저장하고 친구에게 보내는 주소에는 넣지 않습니다.
 * - 세션에는 예산이 들어 있습니다. 받는 사람 화면에서는 추천에만 쓰고 표시하지 않습니다.
 */
(function () {
    'use strict';

    // 배포할 때 scripts/build.mjs 가 './' · 'test' · 'report' · 'r/_type_' 로 바꿉니다.
    var PAGES = { home: 'gaechwi.html', test: 'gaechwi_test.html', report: 'gaechwi_report.html', result: 'gaechwi_test.html' };

    var API = '/api/sessions';
    var STATS_API = '/api/stats';
    var TIMEOUT_MS = 12000;
    var MINE_KEY = 'gaechwi_my_sessions';
    var MINE_MAX = 5;

    function isId(id) {
        return typeof id === 'string' && /^[A-Za-z0-9]{6}$/.test(id);
    }

    function isKey(key) {
        return typeof key === 'string' && /^[A-Za-z0-9_-]{12}$/.test(key);
    }

    function pageUrl(name) {
        return new URL(PAGES[name], window.location.href.split(/[?#]/)[0]).href;
    }

    // PC의 공유 창에는 카톡이 없고, 창이 떠 있는 동안 초점을 빼앗겨 복사까지 막힐 수 있어 휴대폰·태블릿에서만 씁니다.
    function canShare() {
        var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
            (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);   // 아이패드는 맥으로 표시됩니다.
        return mobile && typeof navigator.share === 'function';
    }

    // 실패하면 status(응답이 없으면 0)를 담은 오류로 거절합니다.
    function request(path, method, body, headers) {
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
        var options = { method: method, signal: controller.signal, headers: headers || {} };
        if (body) {
            options.keepalive = true;   // 바로 화면을 닫아도 전송을 마칩니다.
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }
        return window.fetch(API + path, options).then(function (response) {
            if (!response.ok) {
                var error = new Error('세션 API 오류 ' + response.status);
                error.status = response.status;
                throw error;
            }
            return response.json();
        }).finally(function () {
            clearTimeout(timer);
        });
    }

    // 선물 요청 없이 끝낸 테스트 1건을 셉니다. 기다리지 않으며, 실패해도 화면에 알리지 않습니다.
    function countStandalone(result) {
        window.fetch(STATS_API, {
            method: 'POST',
            keepalive: true,   // 바로 다른 페이지로 넘어가도 전송을 마칩니다.
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(result)
        }).catch(function () {});
    }

    /* ---------- 내가 만든 세션 (최신 순) ---------- */

    var unsaved = null;   // 저장이 막힌 브라우저에서 화면을 닫을 때까지만 쓰는 목록

    // 비밀키가 없는 이전 기록은 리포트를 열 수 없어 뺍니다.
    function readMine() {
        if (unsaved) {
            return unsaved;
        }
        try {
            var list = JSON.parse(window.localStorage.getItem(MINE_KEY));
            return Array.isArray(list) ? list.filter(function (item) { return item && isId(item.id) && isKey(item.reportKey); }) : [];
        } catch (error) {
            return [];
        }
    }

    function writeMine(list) {
        try {
            window.localStorage.setItem(MINE_KEY, JSON.stringify(list));
        } catch (error) {
            unsaved = list;
        }
    }

    function withoutId(id) {
        return readMine().filter(function (item) { return item.id !== id; });
    }

    // 이 브라우저에서 만들었거나 리포트를 연 세션이면 비밀키, 아니면 빈 문자열
    function findKey(id) {
        var mine = readMine().filter(function (item) { return item.id === id; })[0];
        return mine ? mine.reportKey : '';
    }

    /* ---------- 답변 변환: { q1: 'q1-2', ... } ↔ [2, ...] ---------- */

    function toNumbers(questions, answers) {
        return questions.map(function (question) { return Number(answers[question.id].split('-')[1]); });
    }

    // 문항과 맞지 않으면 null
    function fromNumbers(questions, numbers) {
        if (!Array.isArray(numbers) || numbers.length !== questions.length) {
            return null;
        }
        var answers = {};
        var valid = questions.every(function (question, index) {
            var id = question.id + '-' + numbers[index];
            answers[question.id] = id;
            return question.options.some(function (option) { return option.id === id; });
        });
        return valid ? answers : null;
    }

    window.GAECHWI_SESSION = {
        isId: isId,
        isKey: isKey,
        pageUrl: pageUrl,
        canShare: canShare,
        // 테스트 페이지 주소로 보내야 카톡 미리보기에 테스트 그림이 나옵니다. (첫 화면의 #/g/{id} 도 gaechwi.js 가 이 주소로 넘깁니다)
        shareUrl: function (id) { return pageUrl('test') + '#/g/' + id; },
        reportUrl: function (id, key) { return pageUrl('report') + '#/report/' + id + '/' + key; },
        // 결과 공유 주소. 유형마다 주소가 달라야 카톡 미리보기에 그 유형의 그림이 나옵니다. (PC에서 열 때는 테스트 페이지)
        resultUrl: function (typeKey) { return pageUrl('result').replace('_type_', typeKey); },
        countStandalone: countStandalone,
        create: function (values) { return request('', 'POST', values); },
        get: function (id) { return request('/' + id, 'GET'); },
        // 비밀키가 틀리면 status 403 으로 거절합니다. 주소에 넣으면 서버 로그에 남아 헤더로 보냅니다.
        getReport: function (id, key) { return request('/' + id, 'GET', null, { 'X-Report-Key': key }); },
        complete: function (id, result) { return request('/' + id, 'PATCH', result); },
        remember: function (item) {
            writeMine([item].concat(withoutId(item.id)).sort(function (a, b) { return b.createdAt - a.createdAt; }).slice(0, MINE_MAX));
        },
        forget: function (id) { writeMine(withoutId(id)); },
        findKey: findKey,
        latest: function () { return readMine()[0] || null; },
        toNumbers: toNumbers,
        fromNumbers: fromNumbers
    };
})();
