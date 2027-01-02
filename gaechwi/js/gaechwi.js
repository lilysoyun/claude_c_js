(function () {
    'use strict';

    // 카카오 JavaScript 키. 비워 두면 카카오톡 공유 대신 휴대폰 공유 창이나 복사를 씁니다.
    var KAKAO_JS_KEY = '8f2f0c35a395ba109e4aa0764dcbbbde';

    var DATA = window.GAECHWI_DATA;
    var SESSION = window.GAECHWI_SESSION;
    var STORAGE_PREFIX = 'gaechwi:test:';
    var TRANSITION_MS = 280;     // 답변을 고른 뒤 선택 표시를 보여주는 시간
    var TOAST_MS = 2000;
    var COPIED_MS = { 'kakao': 1600, 'copy-report': 1500 };   // 복사 버튼(data-action)이 완료 문구를 보여주는 시간
    var HINT_SWAP_MS = 180;      // 안내 문구가 흐려지는 시간 (CSS .is-swapping 과 같은 값)
    var CONFETTI_COUNT = 18;     // CSS .confetti__piece 의 개수와 같은 값
    var LEAVE_MS = 130;          // 이전 화면이 페이드아웃하는 시간 (CSS .is-leaving 과 같은 값)
    var SHARE_TEXT = '나의 취향을 알려주는 짧은 테스트 링크예요.';
    var QUESTION_COUNT = DATA.questions.length;

    // 조건 설정 항목 (폼 생성과 설정값 검증에 함께 사용)
    var FIELDS = [
        { key: 'occasion', label: '어떤 날의 선물인가요?', list: DATA.occasions, columns: 3 },
        {
            key: 'budget',
            label: '어느 정도 가격대가 좋을까요?',
            list: DATA.budgets,
            columns: 2,
            help: '평소 판매가 기준으로 행사나 쿠폰에 따라 달라질 수 있어요'
        },
        { key: 'delivery', label: '어떻게 전달할 예정인가요?', list: DATA.deliveries, columns: 3 }
    ];

    function icon(name, path) {
        return '<svg class="icon icon--' + name + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>';
    }

    var ICONS = {
        back: icon('back', 'M15 5l-7 7 7 7'),
        close: icon('close', 'M6 6l12 12M18 6L6 18'),
        next: icon('next', 'M9 5l7 7-7 7'),
        arrow: icon('arrow', 'M7 17L17 7M8 7h9v9'),
        chat: icon('chat', 'M12 4C6.5 4 2 7.4 2 11.7c0 2.7 1.8 5 4.5 6.4L5.7 21.5l4.1-2.5c.7.1 1.5.2 2.2.2 5.5 0 10-3.3 10-7.5S17.5 4 12 4z'),   // gaechwi_test.js 와 같은 모양
        lock: icon('lock', 'M6 10.5h12v9H6zM8.5 10.5v-3a3.5 3.5 0 0 1 7 0v3'),
        heart: icon('heart', 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z')
    };

    // 조건 설정 안내 문구 (순서 = 아직 고르지 않은 항목 수)
    var CREATE_HINTS = [
        '링크를 만들기 전까지는 언제든 다시 고를 수 있어요',
        '마지막 선택지만 골라주시면 바로 링크가 만들어져요',
        '남은 두 가지만 골라주시면 바로 링크가 만들어져요',
        '세 가지만 골라주시면 바로 링크가 만들어져요'
    ];

    // DOM 선택은 CSS 선택자로만 합니다.
    var app = document.querySelector('#app');
    var toast = document.querySelector('.toast');
    var toastTimer = null;
    var hintTimer = null;
    var copiedTimers = {};   // 버튼(data-action)마다 따로 셉니다.

    var previewStore = {};   // 미리 보기 모드의 답변 (저장하지 않음, 메모리에만 유지)
    var activeTest = null;   // 현재 열려 있는 테스트 { config, testId, preview, stale, state }
    var busy = false;        // 답변 전환 중 연속 탭 차단
    var transitionTimer = null;
    var celebratedId = '';   // 콘페티를 이미 보여준 테스트 (뒤로 가기로 돌아왔을 때 반복하지 않음)
    var shareLink = '';      // 링크 완료 화면에서 보낼 테스트 주소 (화면에는 표시하지 않음)
    var kakaoLink = '';      // 카카오톡으로 보낼 테스트 주소. 세션이 없는 이전 주소에서는 비어 있습니다.
    var reportNote = null;   // 링크 완료 화면에서 나에게 저장할 내용 { text, link }

    /* ---------- 공통 유틸 ---------- */

    function esc(value) {
        return String(value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function findById(list, id) {
        for (var i = 0; i < list.length; i += 1) {
            if (list[i].id === id) {
                return list[i];
            }
        }
        return null;
    }

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function formatPrice(won) {
        return '₩' + won.toLocaleString('ko-KR');
    }

    function isValidTestId(id) {
        return typeof id === 'string' && /^[a-z0-9]{6,16}$/.test(id);
    }

    function createTestId() {
        var chars = 'abcdefghjkmnpqrstuvwxyz23456789';
        var bytes = new Uint32Array(8);
        window.crypto.getRandomValues(bytes);
        var id = '';
        for (var i = 0; i < bytes.length; i += 1) {
            id += chars.charAt(bytes[i] % chars.length);
        }
        return id;
    }

    function buildQuery(values) {
        var params = new URLSearchParams();
        Object.keys(values).forEach(function (key) {
            if (values[key] !== undefined && values[key] !== null) {
                params.set(key, values[key]);
            }
        });
        return params.toString().replace(/\+/g, '%20');   // 띄어쓰기가 + 로 남지 않게 합니다. (encodeURIComponent 와 같은 표기)
    }

    // 세션 없이 조건을 주소에 담은 테스트 페이지 주소. 결과가 저장되지 않아 미리보기에 씁니다.
    // 이전에 보낸 #/test 링크는 이 파일에서 그대로 열립니다.
    function recipientUrl(config, testId) {
        return SESSION.pageUrl('test') + '#/?' + linkQuery(config, testId, false);
    }

    /* ---------- 주소(해시) 라우팅 ---------- */

    function parseRoute() {
        var raw = window.location.hash.replace(/^#/, '') || '/';
        var idx = raw.indexOf('?');
        var path = idx === -1 ? raw : raw.slice(0, idx);
        var params = new URLSearchParams(idx === -1 ? '' : raw.slice(idx + 1));
        return { path: path.replace(/\/+$/, '') || '/', params: params };
    }

    // 조건 객체 { to, budget, delivery, occasion } 를 주소에서 읽습니다. 예산이나 순간이 잘못되면 null
    // 받는 사람 이름(to)은 없으면 빈 문자열입니다.
    // 전달 방식(d)은 없거나 잘못되어도 'any' 로 봅니다. 이전 링크에 남아 있는 성별(g)은 읽지 않습니다.
    function readConfig(params) {
        var config = {
            to: DATA.cleanName(params.get('to')),
            budget: findById(DATA.budgets, params.get('b')),
            delivery: findById(DATA.deliveries, params.get('d')) || findById(DATA.deliveries, 'any'),
            occasion: findById(DATA.occasions, params.get('o'))
        };
        if (!config.budget || !config.occasion) {
            return null;
        }
        return config;
    }

    // 공유 URL에 들어가는 값: 비민감 설정값, 테스트 식별자, 데이터 버전
    function linkQuery(config, testId, preview) {
        return buildQuery({
            t: testId,
            b: config.budget.id,
            d: config.delivery.id === 'any' ? null : config.delivery.id,
            o: config.occasion.id,
            v: DATA.version,
            to: config.to || null,
            p: preview ? '1' : null
        });
    }

    function testHash(ctx) {
        return '#/test?' + linkQuery(ctx.config, ctx.testId, ctx.preview);
    }

    function resultHash(ctx) {
        return '#/result?' + linkQuery(ctx.config, ctx.testId, ctx.preview);
    }

    /* ---------- 답변 저장 (테스트별 localStorage) ---------- */

    function emptyState() {
        return { v: DATA.version, answers: {}, step: 0 };
    }

    function loadState(testId, preview) {
        if (preview) {
            return previewStore[testId] || emptyState();
        }
        try {
            var raw = window.localStorage.getItem(STORAGE_PREFIX + testId);
            var data = raw ? JSON.parse(raw) : null;
            if (data && data.v === DATA.version && data.answers && typeof data.answers === 'object') {
                return data;
            }
        } catch (error) {
            // 저장소를 읽을 수 없으면 새로 시작합니다.
        }
        return emptyState();
    }

    function saveState(ctx) {
        if (ctx.preview) {
            previewStore[ctx.testId] = ctx.state;
            return;
        }
        try {
            window.localStorage.setItem(STORAGE_PREFIX + ctx.testId, JSON.stringify(ctx.state));
        } catch (error) {
            // 저장에 실패해도 화면 진행은 계속됩니다.
        }
    }

    // 답변은 화면 순서가 아니라 질문 id → 선택지 id 로 저장합니다. 고른 선택지 객체를 돌려줍니다.
    function getAnswer(state, index) {
        var question = DATA.questions[index];
        return findById(question.options, state.answers[question.id]) || undefined;
    }

    // 같은 seed면 항상 같은 순서가 나오는 셔플. 링크(testId)마다 순서가 고정됩니다.
    function seededShuffle(list, seed) {
        var hash = 2166136261;
        for (var i = 0; i < seed.length; i += 1) {
            hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
        }
        function random() {
            hash = (hash + 0x6D2B79F5) | 0;
            var t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        }
        var result = list.slice();
        for (var k = result.length - 1; k > 0; k -= 1) {
            var pick = Math.floor(random() * (k + 1));
            var held = result[k];
            result[k] = result[pick];
            result[pick] = held;
        }
        return result;
    }

    function displayOptions(question, testId) {
        return question.shuffle ? seededShuffle(question.options, testId + ':' + question.id) : question.options;
    }

    function firstOpenIndex(state) {
        for (var i = 0; i < QUESTION_COUNT; i += 1) {
            if (getAnswer(state, i) === undefined) {
                return i;
            }
        }
        return QUESTION_COUNT;
    }

    /* ---------- 공통 렌더링 ---------- */

    function setView(html, focusSelector) {
        app.innerHTML = html;
        if (focusSelector) {
            var target = app.querySelector(focusSelector);
            if (target) {
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        }
    }

    // 이전 내용을 먼저 부드럽게 지운 뒤 다음 내용을 그립니다.
    function leaveThen(target, next) {
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.clearTimeout(transitionTimer);
        if (!target || reduced) {
            next();
            return;
        }
        target.classList.add('is-leaving');
        target.inert = true;
        transitionTimer = window.setTimeout(next, LEAVE_MS);
    }

    // plain이 true이면 서비스명을 링크가 아닌 일반 텍스트로 보여줍니다.
    function siteHeader(plain) {
        var name = '<span class="brand__ko">개취존중</span>';
        return '<header class="site-header">' +
            (plain
                ? '<span class="brand">' + name + '</span>'
                : '<a class="brand" href="#/" aria-label="개취존중 처음으로">' + name + '</a>') +
            '<span class="brand__en" aria-hidden="true">GAE–CHWI</span>' +
        '</header>';
    }

    // 뒤로 가기 · 서비스명 · 닫기로 구성된 단계 화면용 헤더
    function stepHeader(backControl) {
        return '<header class="site-header site-header--step">' +
            backControl +
            '<span class="brand__ko">개취존중</span>' +
            '<a class="icon-button icon-button--close" href="#/" aria-label="닫고 처음으로">' + ICONS.close + '</a>' +
        '</header>';
    }

    function backLink() {
        return '<a class="icon-button" href="#/" aria-label="처음으로">' + ICONS.back + '</a>';
    }

    function renderError(title, message) {
        setView(
            '<section class="view">' +
                siteHeader() +
                '<h1 class="page-title">' + esc(title) + '</h1>' +
                '<p class="lead">' + esc(message) + '</p>' +
                '<a class="button" href="#/">처음으로 가기</a>' +
                '<a class="text-link" href="#/create">취향 선물 링크 만들기</a>' +
            '</section>',
            '.page-title'
        );
    }

    function renderBrokenLink() {
        renderError('링크를 열 수 없어요', '링크가 잘못되었거나 일부가 빠져 있어요. 보내주신 분께 링크를 다시 받아 주세요.');
    }

    /* ---------- 랜딩 (/) ---------- */

    function renderLanding() {
        setView(
            '<section class="view view--landing">' +
                siteHeader() +
                '<div class="hero"><img class="hero__image" src="images/hero_photo.webp" width="684" height="684" alt="은빛 트레이, 푸른 초승달 오브제, 나무 구슬, 테라코타 접시, 아이보리 리본이 햇살 아래 놓인 사진"></div>' +
                '<h1 class="title">선물 뭐 사줄지 고민될 때,<br>링크 하나로 알아보세요</h1>' +
                '<p class="lead">심리테스트 링크를 보내면, 그 사람 취향에 꼭 맞는 선물을 찾아드려요</p>' +
                '<div class="landing-actions">' +
                    '<a class="button button--arrow" href="#/create">취향 선물 링크 만들기' + ICONS.arrow + '</a>' +
                '</div>' +
            '</section>',
            '.title'
        );
        showReturnBanner();
    }

    // 가장 최근에 보낸 링크의 상태를 사진 위에 띄웁니다. 조회하지 못하면 아무것도 보여주지 않습니다.
    function showReturnBanner() {
        var mine = SESSION.latest();
        var hero = app.querySelector('.hero');
        if (!mine) {
            return;
        }
        SESSION.get(mine.id).then(function (session) {
            if (!hero.isConnected) {
                return;
            }
            var name = DATA.cleanName(mine.to);
            var done = session.status === 'completed';
            hero.insertAdjacentHTML('beforeend',
                '<a class="return-banner" href="' + esc(SESSION.reportUrl(mine.id, mine.reportKey)) + '">' +
                    // 한 줄에 안 들어가면 이름 뒤에서만 줄이 바뀌게 두 덩어리로 나눕니다. 이모지는 이름과 붙어 다닙니다.
                    '<span class="return-banner__text"><span class="return-banner__part">' +
                        '<span class="return-banner__mark" aria-hidden="true">' + (done ? '💌' : '⏳') + '</span>' + esc(name ? name + '님' : '친구') + '</span> ' +
                        '<span class="return-banner__part">' + (done ? '취향 리포트가 도착했어요' : '결과를 기다리고 있어요') + '</span></span>' +
                    '<span class="return-banner__action">' + (done ? '결과 보기 <span class="return-banner__arrow">→</span>' : '확인 >') + '</span>' +
                '</a>');
        }).catch(function (error) {
            if (error.status === 404) {
                SESSION.forget(mine.id);   // 30일이 지나 사라진 세션
            }
        });
    }

    /* ---------- 조건 설정 (/create) ---------- */

    function simpleRadioGroup(field) {
        var items = field.list.map(function (item) {
            return '<label class="choice choice--chip">' +
                '<input class="choice__input" type="radio" name="' + field.key + '" value="' + esc(item.id) + '">' +
                '<span class="choice__body">' + esc(item.label) + '</span>' +
            '</label>';
        }).join('');
        return '<fieldset class="field field--' + field.key + '">' +
            '<legend class="field__legend">' + esc(field.label) + '</legend>' +
            '<div class="choice-list choice-list--cols-' + field.columns + '">' + items + '</div>' +
            (field.help ? '<p class="field__help">' + esc(field.help) + '</p>' : '') +
        '</fieldset>';
    }

    function renderCreate() {
        setView(
            '<section class="view view--create">' +
                stepHeader(backLink()) +
                '<h1 class="page-title"><label class="to-line">' +
                    '<span class="to-line__to" lang="en">To.</span>' +
                    '<span class="to-line__box"><input class="to-line__input" type="text" maxlength="' + DATA.nameMax + '" placeholder="이름·닉네임" aria-label="받는 사람 이름 또는 닉네임" aria-required="true" enterkeyhint="done" autocomplete="off"></span>' +
                    '<span class="to-line__suffix">에게</span>' +
                '</label></h1>' +
                '<form class="create-form" novalidate>' +
                    FIELDS.map(simpleRadioGroup).join('') +
                    '<p class="form-hint" aria-live="polite"></p>' +
                    '<div class="form-toast" role="status"><p class="toast"></p></div>' +
                    '<button type="submit" class="button button--arrow" disabled>취향 선물 링크 만들기' + ICONS.arrow + '</button>' +
                '</form>' +
            '</section>',
            '.page-title'
        );
        updateCreateState();
    }

    // 세 항목을 모두 골라야 CTA가 켜집니다.
    function readFormConfig(form) {
        var config = { to: DATA.cleanName(app.querySelector('.to-line__input').value) };
        for (var i = 0; i < FIELDS.length; i += 1) {
            var field = FIELDS[i];
            var checked = form.querySelector('input[name="' + field.key + '"]:checked');
            if (!checked) {
                return null;
            }
            config[field.key] = findById(field.list, checked.value);
        }
        return config;
    }

    // 문구가 달라질 때만 이전 문구를 흐리게 지운 뒤 다음 문구를 보여줍니다.
    function swapHint(hint, message) {
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.clearTimeout(hintTimer);
        if (!hint.textContent || reduced) {
            hint.textContent = message;
            return;
        }
        if (hint.textContent === message) {
            hint.classList.remove('is-swapping');
            return;
        }
        hint.classList.add('is-swapping');
        hintTimer = window.setTimeout(function () {
            hint.textContent = message;
            hint.classList.remove('is-swapping');
        }, HINT_SWAP_MS);
    }

    function updateCreateState() {
        var form = app.querySelector('.create-form');
        if (!form) {
            return;
        }
        var left = FIELDS.filter(function (field) {
            return !form.querySelector('input[name="' + field.key + '"]:checked');
        }).length;
        swapHint(form.querySelector('.form-hint'), CREATE_HINTS[left]);
        form.querySelector('button[type="submit"]').disabled = left > 0;
    }

    // 이름 칸이 보이게 올리고 표시합니다. 바로 입력을 시작하면 휴대폰 키보드가 토스트를 가려서 초점은 옮기지 않습니다.
    function askForName() {
        var input = app.querySelector('.to-line__input');
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        input.value = '';   // 띄어쓰기만 적었을 때도 안내 글자가 다시 보이게 합니다.
        input.setAttribute('aria-invalid', 'true');
        input.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
        showToast('간단한 이름을 적어주세요', 3000);
    }

    function handleCreateSubmit(form) {
        var config = readFormConfig(form);
        if (!config) {
            updateCreateState();
            return;
        }
        if (!config.to) {
            askForName();
            return;
        }
        if (busy) {
            return;
        }
        busy = true;
        var button = form.querySelector('button[type="submit"]');
        button.classList.add('is-loading');
        button.setAttribute('aria-busy', 'true');
        SESSION.create({
            to: config.to,
            budget: config.budget.id,
            delivery: config.delivery.id,
            occasion: config.occasion.id
        }).then(function (created) {
            SESSION.remember({ id: created.id, reportKey: created.reportKey, to: config.to, budget: config.budget.id, createdAt: Date.now() });
            // 기다리는 동안 다른 화면으로 갔으면 끌고 오지 않습니다.
            if (form.isConnected && parseRoute().path === '/create') {
                window.location.hash = '#/created?' + linkQuery(config, createTestId(), false) + '&s=' + created.id;
            }
        }).catch(function () {
            if (form.isConnected) {
                showToast('링크를 만들지 못했어요. 잠시 후 다시 시도해 주세요', 3500);
            }
        }).then(function () {
            if (form.isConnected) {
                busy = false;
                button.classList.remove('is-loading');
                button.removeAttribute('aria-busy');
            }
        });
    }

    /* ---------- 링크 생성 완료 (/created) ---------- */

    // 배경에 한 번만 흩날리는 종이 조각. 색·모양·위치는 CSS에서 정합니다.
    function paperConfetti() {
        var pieces = '';
        for (var i = 0; i < CONFETTI_COUNT; i += 1) {
            pieces += '<span class="confetti__piece"></span>';
        }
        return '<div class="confetti" aria-hidden="true">' + pieces + '</div>';
    }

    function renderCreated(params) {
        var config = readConfig(params);
        var testId = params.get('t');
        if (!config || !isValidTestId(testId)) {
            return renderBrokenLink();
        }
        // 미리보기로 테스트해도 친구의 결과로 저장되지 않게, 미리보기는 세션이 없는 주소로 엽니다.
        // 세션 id(s)가 없는 이전 완료 화면 주소에서는 그 주소를 그대로 보냅니다.
        var previewLink = recipientUrl(config, testId);
        var sessionId = params.get('s');
        var hasSession = SESSION.isId(sessionId);
        shareLink = hasSession ? SESSION.shareUrl(sessionId) : previewLink;
        // 카카오톡이 # 뒤를 빼고 열어도 테스트를 찾도록 세션 id를 ?g= 에도 넣습니다. (gaechwi_test.js 가 읽습니다)
        kakaoLink = hasSession ? SESSION.pageUrl('test') + '?g=' + sessionId + '#/g/' + sessionId : '';
        // 비밀키는 만든 브라우저에만 있습니다. 완료 화면 주소를 다른 곳에서 열면 리포트 버튼을 보여주지 않습니다.
        var reportKey = hasSession ? SESSION.findKey(sessionId) : '';
        var reportLink = reportKey && SESSION.reportUrl(sessionId, reportKey);
        reportNote = reportKey && { text: '🔒 [나만 보기] ' + (config.to ? config.to + '님 ' : '') + '선물 리포트\n' + reportLink, link: reportLink };

        var confetti = celebratedId === testId ? '' : paperConfetti();
        celebratedId = testId;

        setView(
            '<section class="view view--created">' +
                confetti +
                siteHeader(true) +
                '<h1 class="page-title">링크가 준비됐어요<br>이제 보내볼까요?</h1>' +
                '<p class="lead">취향 테스트로 추천받은 선물 중<br>' + (config.to ? esc(config.to) + '님이' : '친구가') + ' 직접 마음에 드는 하나를 골라요</p>' +
                '<div class="ticket">' +
                    '<div class="ticket__top">' +
                        '<img class="ticket__image" src="images/gift_box.jpg" width="1080" height="720" alt="노끈과 나뭇잎으로 장식한 크림색 선물 상자">' +
                        '<p class="ticket__caption" lang="en">A SOFT WAY TO SAY I KNOW YOU</p>' +
                        '<dl class="ticket__chips">' +
                            '<div class="ticket__chip"><dt>선물하는 순간 :</dt><dd>' + esc(config.occasion.label) + '</dd></div>' +
                            '<div class="ticket__chip"><dt>전달 방식 :</dt><dd>' + esc(config.delivery.label) + '</dd></div>' +
                        '</dl>' +
                    '</div>' +
                    '<div class="ticket__bottom">' +
                        '<dl class="ticket__budget"><dt>예산 :</dt><dd>' + esc(config.budget.label) + '</dd></dl>' +
                        '<p class="ticket__private">' + ICONS.lock + '받는 분에겐 보이지 않아요</p>' +
                    '</div>' +
                '</div>' +
                '<div class="share-actions">' +
                    '<button type="button" class="button" data-action="kakao">' + copyLabel(ICONS.chat, '친구에게 테스트 링크 보내기', '✓ 링크 복사가 완료됐어요') + '</button>' +
                    (reportKey ? '<button type="button" class="button button--soft" data-action="copy-report">' + copyLabel(ICONS.lock, '나만 보는 결과 링크 복사', '✓ 나와의 카톡방에 붙여넣어요') + '</button>' : '') +
                    '<p class="copy-status sr-only" role="status"></p>' +
                '</div>' +
                (reportKey ? '<p class="auto-save-note">TIP. 결과 링크는 나와의 카톡방에 보내두고 확인!</p>' : '') +
                '<div class="sub-links">' +
                    '<a class="text-link" href="' + esc(previewLink + '&p=1') + '">링크 미리보기' + ICONS.arrow + '</a>' +
                    '<a class="text-link" href="#/create">다른 친구 링크 만들기' + ICONS.arrow + '</a>' +
                '</div>' +
            '</section>',
            '.page-title'
        );
    }

    // 다시 부르면 타이머가 처음부터 시작됩니다.
    // 조건 설정 화면에서는 버튼을 가리지 않게 버튼 바로 위의 자리에 띄웁니다.
    function showToast(message, duration) {
        var target = app.querySelector('.form-toast .toast') || toast;
        window.clearTimeout(toastTimer);
        target.textContent = message;
        target.classList.add('is-visible');
        toastTimer = window.setTimeout(function () {
            target.classList.remove('is-visible');
        }, duration || TOAST_MS);
    }

    // 클립보드 API가 없으면 임시 textarea로 복사합니다.
    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () {
                return true;
            }, function () {
                return fallbackCopy(text);
            });
        }
        return Promise.resolve(fallbackCopy(text));
    }

    function fallbackCopy(text) {
        var field = document.createElement('textarea');
        field.className = 'clipboard-helper';
        field.value = text;
        field.setAttribute('readonly', '');
        document.body.appendChild(field);
        field.select();
        var copied = false;
        try {
            copied = document.execCommand('copy');
        } catch (error) {
            copied = false;
        }
        document.body.removeChild(field);
        return copied;
    }

    // 누른 버튼의 글자를 잠시 완료 문구로 바꿉니다. 연달아 누르면 시간이 처음부터 시작됩니다.
    function showCopied(button) {
        var action = button.getAttribute('data-action');
        var status = app.querySelector('.copy-status');
        window.clearTimeout(copiedTimers[action]);
        button.classList.add('is-copied');
        status.textContent = button.querySelector('.copy-label__done').textContent;
        copiedTimers[action] = window.setTimeout(function () {
            button.classList.remove('is-copied');
            status.textContent = '';
        }, COPIED_MS[action]);
    }

    function copyFromButton(button, text, link) {
        copyText(text).then(function (copied) {
            if (!button.isConnected) {
                return;
            }
            if (copied) {
                showCopied(button);
                return;
            }
            // 복사가 막힌 환경에서는 주소를 직접 복사할 수 있는 창을 띄웁니다.
            window.prompt('자동으로 복사하지 못했어요. 아래 주소를 복사해 주세요.', link);
        });
    }

    // 원래 글자와 완료 문구를 같은 자리에 겹쳐 두어, 바뀌어도 버튼 크기가 그대로입니다.
    function copyLabel(iconHtml, label, done) {
        return '<span class="copy-label">' +
            '<span class="copy-label__text">' + iconHtml + label + '</span>' +
            '<span class="copy-label__done" aria-hidden="true">' + done + '</span>' +
        '</span>';
    }

    // SDK가 늦게 오거나 차단될 수 있어 누르는 순간에 확인합니다. Kakao.Share 는 초기화한 뒤에 생깁니다.
    function kakaoShare() {
        var Kakao = window.Kakao;
        if (!KAKAO_JS_KEY || !Kakao) {
            return null;
        }
        if (!Kakao.isInitialized()) {
            Kakao.init(KAKAO_JS_KEY);
        }
        return Kakao.Share || null;
    }

    // 카카오톡 공유를 불렀으면 true. PC에서 팝업이 차단되지 않게 클릭 처리 안에서 기다림 없이 부릅니다.
    function sendKakao() {
        if (!kakaoLink) {
            return false;
        }
        var link = { mobileWebUrl: kakaoLink, webUrl: kakaoLink };
        try {
            var share = kakaoShare();
            if (!share) {
                return false;
            }
            share.sendDefault({
                objectType: 'feed',
                content: {
                    title: '이 릴스는 왜 나에게 떴을까?',
                    description: '무심코 고른 답으로 내 무의식 해독하기',
                    imageUrl: 'https://gaechwi.vercel.app/images/og/test.jpg?v=2',
                    imageWidth: 1200,
                    imageHeight: 630,
                    link: link
                },
                buttons: [{ title: '테스트 시작하기', link: link }]
            });
            return true;
        } catch (error) {
            return false;
        }
    }

    // 카카오톡 공유 → 휴대폰 공유 창 → 복사 순서로 되는 것을 씁니다. 버튼 글자는 복사했을 때만 바뀝니다.
    function shareTestToFriend(button) {
        if (sendKakao()) {
            return;
        }
        if (!SESSION.canShare()) {
            copyFromButton(button, shareLink, shareLink);
            return;
        }
        navigator.share({ title: '내 무의식 알고리즘 해독기', text: SHARE_TEXT, url: shareLink }).catch(function (error) {
            // 사용자가 취소했거나(AbortError) 연달아 눌러 공유 창이 이미 떠 있으면(InvalidStateError) 그대로 둡니다.
            if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') {
                copyFromButton(button, shareLink, shareLink);
            }
        });
    }

    /* ---------- 취향 테스트 (/test) ---------- */

    function renderTest(params) {
        var config = readConfig(params);
        var testId = params.get('t');
        if (!config || !isValidTestId(testId)) {
            return renderBrokenLink();
        }
        var preview = params.get('p') === '1';
        var state = loadState(testId, preview);

        // 저장된 단계는 새로고침 후에도 유지하되, 아직 답하지 않은 질문보다 앞서갈 수 없습니다.
        var step = Math.min(Math.max(Number(state.step) || 0, 0), QUESTION_COUNT - 1);
        var open = firstOpenIndex(state);
        if (step > open) {
            step = open;
        }
        state.step = step;

        activeTest = {
            config: config,
            testId: testId,
            preview: preview,
            stale: params.get('v') !== String(DATA.version),
            state: state
        };
        renderTestStep();
    }

    // fromProgress가 있으면 질문 사이 이동입니다. 상단은 그대로 두고 게이지와 질문만 바뀝니다.
    function renderTestStep(fromProgress) {
        var ctx = activeTest;
        var step = ctx.state.step;
        var question = DATA.questions[step];
        var chosen = getAnswer(ctx.state, step);
        var progress = step + 1;
        var isLast = step === QUESTION_COUNT - 1;

        var notices = '';
        if (ctx.stale) {
            notices += '<p class="notice">이 링크는 이전 질문 버전으로 만들어졌을 수 있어요. 답변이 어긋나면 링크를 새로 받아 주세요.</p>';
        }
        if (ctx.preview) {
            notices += '<p class="notice">미리 보기 모드예요. 답변은 저장되지 않아요.</p>';
        }

        var choices = displayOptions(question, ctx.testId).map(function (option, index) {
            var tone = (DATA.badgeTone === 'position' ? index : question.options.indexOf(option)) + 1;
            return '<label class="choice choice--detail" data-tone="' + tone + '">' +
                '<input class="choice__input" type="radio" name="answer" value="' + esc(option.id) + '"' +
                    (chosen === option ? ' checked' : '') + '>' +
                '<span class="choice__number" aria-hidden="true">' + pad(index + 1) + '</span>' +
                '<span class="choice__body">' +
                    '<span class="choice__label">' + esc(option.label) + '</span>' +
                    '<span class="choice__desc">' + esc(option.desc) + '</span>' +
                '</span>' +
                ICONS.next +
            '</label>';
        }).join('');

        setView(
            '<section class="view view--test' + (fromProgress ? ' view--step' : '') + '">' +
                stepHeader(step === 0
                    ? backLink()
                    : '<button type="button" class="icon-button" data-action="prev" aria-label="이전 질문">' + ICONS.back + '</button>') +
                '<div class="progress" role="progressbar" aria-label="취향 테스트 진행률" aria-valuemin="1" aria-valuemax="' + QUESTION_COUNT + '" aria-valuenow="' + progress + '" aria-valuetext="' + QUESTION_COUNT + '문항 중 ' + progress + '번째">' +
                    '<div class="progress__fill" data-progress="' + (fromProgress || progress) + '"></div>' +
                '</div>' +
                '<div class="test-top">' +
                    '<p class="eyebrow eyebrow--blue">YOUR TASTE, YOUR WAY</p>' +
                    '<p class="counter">' + pad(progress) + ' / ' + pad(QUESTION_COUNT) + '</p>' +
                '</div>' +
                notices +
                '<div class="question-panel">' +
                '<form class="test-form" novalidate>' +
                    '<fieldset class="question">' +
                        '<legend class="question__title">' + esc(question.title) + '</legend>' +
                        '<p class="question__desc">' + esc(question.desc) + '</p>' +
                        '<div class="choice-list">' + choices + '</div>' +
                    '</fieldset>' +
                '</form>' +
                '<div class="test-footer">' +
                    '<p class="footnote test-footer__hint">선택하면 다음 질문으로 넘어가요.</p>' +
                    // 이미 답한 질문으로 돌아왔을 때만 앞으로 가는 버튼을 보여줍니다.
                    (chosen === undefined ? '' :
                        '<button type="button" class="button button--ghost" data-action="next">' +
                            (isLast ? '결과 보기' : '다음 질문') +
                        '</button>') +
                    '<button type="button" class="text-button text-button--prev" data-action="prev"' + (step === 0 ? ' disabled' : '') + '>← 이전 질문</button>' +
                '</div>' +
                '</div>' +
            '</section>',
            '.question__title'
        );

        if (fromProgress) {
            var fill = app.querySelector('.progress__fill');
            fill.getBoundingClientRect();   // 이전 너비를 먼저 반영해야 게이지가 이어서 움직입니다.
            fill.setAttribute('data-progress', progress);
        }
    }

    function moveTo(index) {
        var fromProgress = activeTest.state.step + 1;
        activeTest.state.step = index;
        saveState(activeTest);
        busy = true;
        leaveThen(app.querySelector('.question-panel'), function () {
            busy = false;
            renderTestStep(fromProgress);
        });
    }

    // 선택지를 누르면 잠깐 잠그고 다음 질문으로 넘어갑니다. 잠금 중 탭은 무시됩니다.
    function handleAnswer(input) {
        if (busy || !activeTest) {
            return;
        }
        var ctx = activeTest;
        var step = ctx.state.step;
        busy = true;
        ctx.state.answers[DATA.questions[step].id] = input.value;
        saveState(ctx);

        var fieldset = input.closest('fieldset');
        if (fieldset) {
            fieldset.disabled = true;
        }

        transitionTimer = window.setTimeout(function () {
            busy = false;
            if (step + 1 >= QUESTION_COUNT) {
                window.location.hash = resultHash(ctx);
                return;
            }
            moveTo(step + 1);
        }, TRANSITION_MS);
    }

    function goPrev() {
        if (busy || !activeTest || activeTest.state.step === 0) {
            return;
        }
        moveTo(activeTest.state.step - 1);
    }

    function goNext() {
        if (busy || !activeTest) {
            return;
        }
        var step = activeTest.state.step;
        if (getAnswer(activeTest.state, step) === undefined) {
            return;
        }
        if (step === QUESTION_COUNT - 1) {
            window.location.hash = resultHash(activeTest);
            return;
        }
        moveTo(step + 1);
    }

    /* ---------- 추천 결과 (/result) ---------- */

    function priceDistance(price, budget) {
        if (price < budget.min) {
            return budget.min - price;
        }
        if (price > budget.max) {
            return price - budget.max;
        }
        return 0;
    }

    // 답변 태그를 합산하고, 예산 구간 안의 상품을 우선해 점수순으로 3개를 고릅니다.
    function buildResult(config, state) {
        var counts = {};
        DATA.questions.forEach(function (question, index) {
            var option = getAnswer(state, index);
            option.tags.forEach(function (tag) {
                counts[tag] = (counts[tag] || 0) + 1;
            });
        });

        var rankedTags = Object.keys(counts).sort(function (a, b) {
            return counts[b] - counts[a] || (a < b ? -1 : 1);
        });
        var occasionTags = DATA.occasionTags[config.occasion.id] || [];

        var scored = DATA.products.map(function (product) {
            var score = 0;
            var matched = [];
            product.tags.forEach(function (tag) {
                if (counts[tag]) {
                    score += counts[tag];
                    matched.push(tag);
                }
                if (occasionTags.indexOf(tag) !== -1) {
                    score += 2;
                }
            });
            var labels = matched
                .sort(function (a, b) { return counts[b] - counts[a]; })
                .slice(0, 2)
                .map(function (tag) { return DATA.tagLabels[tag]; });
            return {
                product: product,
                score: score,
                dist: priceDistance(product.price, config.budget),
                reason: labels.length
                    ? '추천 이유 · ' + labels.join(' · ') + ' 키워드가 맞아요.'
                    : '추천 이유 · 샘플 조건에 가까운 상품이에요.'
            };
        });

        scored.sort(function (a, b) {
            if (a.dist !== b.dist) {
                return a.dist - b.dist;
            }
            if (a.score !== b.score) {
                return b.score - a.score;
            }
            return a.product.price - b.product.price;
        });

        var picks = scored.slice(0, 3);
        return {
            topTags: rankedTags.slice(0, 4),
            picks: picks,
            nearby: picks.some(function (item) { return item.dist > 0; })
        };
    }

    function renderResult(params) {
        var config = readConfig(params);
        var testId = params.get('t');
        if (!config || !isValidTestId(testId)) {
            return renderBrokenLink();
        }
        var preview = params.get('p') === '1';
        var state = loadState(testId, preview);
        activeTest = { config: config, testId: testId, preview: preview, stale: false, state: state };

        // 답변이 모두 없으면 테스트로 돌려보냅니다.
        if (firstOpenIndex(state) < QUESTION_COUNT) {
            window.location.hash = testHash(activeTest);
            return;
        }

        var result = buildResult(config, state);
        var tags = result.topTags.map(function (tag) {
            return '<li class="tag">' + esc(DATA.tagLabels[tag]) + '</li>';
        }).join('');

        // 가격 정보는 보내는 사람의 미리 보기에서만 보여줍니다. 받는 분에게는 숨깁니다.
        var cards = result.picks.map(function (item) {
            var product = item.product;
            var liked = Boolean(state.likes && state.likes[product.id]);
            return '<li class="product-card">' +
                '<img class="product-card__image" src="' + esc(product.image) + '" alt="' + esc(product.name) + ' 샘플 이미지" width="112" height="112">' +
                '<div class="product-card__body">' +
                    '<span class="badge">샘플</span>' +
                    '<h2 class="product-card__name">' + esc(product.name) + '</h2>' +
                    (preview ? '<p class="product-card__price">' + formatPrice(product.price) + '</p>' : '') +
                    '<p class="product-card__reason">' + esc(item.reason) + '</p>' +
                '</div>' +
                '<button type="button" class="like-button" data-action="like" data-product="' + esc(product.id) + '" aria-pressed="' + liked + '" aria-label="' + esc(product.name) + ' 찜하기">' + ICONS.heart + '</button>' +
            '</li>';
        }).join('');

        setView(
            '<section class="view view--result">' +
                siteHeader() +
                '<p class="eyebrow eyebrow--blue">RESULT · ' + esc(config.occasion.label) + '</p>' +
                '<h1 class="page-title">' + esc(DATA.tagLabels[result.topTags[0]]) + '에<br>마음이 머무는 취향</h1>' +
                '<p class="lead">아홉 가지 답변에 자주 담긴 취향을 모아<br>어울리는 선물을 골랐어요</p>' +
                '<ul class="tag-list" aria-label="주요 취향 태그">' + tags + '</ul>' +
                (preview ? '<p class="footnote">가격대 ' + esc(config.budget.label) + ' · 받는 분에겐 보이지 않아요</p>' : '') +
                (preview && result.nearby ? '<p class="notice">예산에 딱 맞는 상품이 적어 가까운 가격대의 상품도 함께 골랐어요.</p>' : '') +
                '<ul class="product-list">' + cards + '</ul>' +
                '<p class="footnote">샘플 상품은 임시 데이터예요. 실제 판매처나 구매 링크는 없어요.</p>' +
                '<div class="result-actions">' +
                    '<button type="button" class="button button--soft" data-action="retest">다시 테스트하기</button>' +
                    '<a class="text-link" href="#/">처음으로</a>' +
                '</div>' +
            '</section>',
            '.page-title'
        );
    }

    // 찜은 이 기기에만 저장됩니다. (미리 보기에서는 저장하지 않음)
    function handleLike(button) {
        if (!activeTest) {
            return;
        }
        var id = button.getAttribute('data-product');
        var likes = activeTest.state.likes || {};
        var liked = !likes[id];
        if (liked) {
            likes[id] = true;
        } else {
            delete likes[id];
        }
        activeTest.state.likes = likes;
        saveState(activeTest);

        button.setAttribute('aria-pressed', String(liked));
        button.classList.remove('is-popping');
        button.getBoundingClientRect();   // 연속으로 눌러도 피드백이 다시 재생되게 합니다.
        button.classList.add('is-popping');
    }

    function handleRetest() {
        if (!activeTest) {
            return;
        }
        activeTest.state = emptyState();
        saveState(activeTest);
        window.location.hash = testHash(activeTest);
    }

    /* ---------- 라우터 ---------- */

    // #/g/{id}(친구 테스트)와 #/report/{id}(선물 리포트)는 각각의 페이지로 넘깁니다.
    function leaveForSession() {
        var match = /^\/(g|report)\/[^/]/.exec(parseRoute().path);
        if (!match) {
            return false;
        }
        window.location.replace(SESSION.pageUrl(match[1] === 'g' ? 'test' : 'report') + window.location.hash);
        return true;
    }

    function route() {
        if (leaveForSession()) {
            return;
        }
        window.clearTimeout(transitionTimer);
        busy = false;
        activeTest = null;
        leaveThen(app.querySelector('.view'), renderRoute);
    }

    function renderRoute() {
        window.scrollTo(0, 0);
        var current = parseRoute();
        switch (current.path) {
            case '/':
                renderLanding();
                break;
            case '/create':
                renderCreate();
                break;
            case '/created':
                renderCreated(current.params);
                break;
            case '/test':
                renderTest(current.params);
                break;
            case '/result':
                renderResult(current.params);
                break;
            default:
                renderError('페이지를 찾을 수 없어요', '주소가 바뀌었거나 잘못 입력된 주소예요.');
        }
    }

    /* ---------- 이벤트 (위임) ---------- */

    app.addEventListener('change', function (event) {
        var target = event.target;
        if (target.matches('.create-form input[type="radio"]')) {
            updateCreateState();
            return;
        }
        if (target.matches('.question input[name="answer"]')) {
            handleAnswer(target);
        }
    });

    app.addEventListener('input', function (event) {
        if (event.target.matches('.to-line__input')) {
            event.target.removeAttribute('aria-invalid');
        }
    });

    // 이름 입력 중 완료(Enter)를 누르면 키보드를 닫습니다.
    app.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && event.target.matches('.to-line__input')) {
            event.preventDefault();
            event.target.blur();
        }
    });

    app.addEventListener('submit', function (event) {
        event.preventDefault();
        if (event.target.matches('.create-form')) {
            handleCreateSubmit(event.target);
        }
    });

    app.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');
        if (!button || button.disabled) {
            return;
        }
        switch (button.getAttribute('data-action')) {
            case 'prev':
                goPrev();
                break;
            case 'next':
                goNext();
                break;
            case 'kakao':
                shareTestToFriend(button);
                break;
            case 'copy-report':
                copyFromButton(button, reportNote.text, reportNote.link);
                break;
            case 'like':
                handleLike(button);
                break;
            case 'retest':
                handleRetest();
                break;
            default:
                break;
        }
    });

    // iOS 사파리는 터치 이벤트를 듣고 있어야 :active(눌림) 스타일을 보여줍니다.
    app.addEventListener('touchstart', function () {}, { passive: true });

    window.addEventListener('hashchange', route);
    route();
})();
