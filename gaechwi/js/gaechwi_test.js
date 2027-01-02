// CSS 선택자로만 DOM 요소를 선택합니다.
(function () {
    'use strict';

    var DATA = window.GAECHWI_TEST_DATA;
    var BASE = window.GAECHWI_DATA;          // 조건(예산·전달 방식·순간)
    var SHOP = window.GAECHWI_PRODUCTS;      // 추천 상품과 추천 함수
    var ART = window.GAECHWI_TEST_ART;
    var SESSION = window.GAECHWI_SESSION;    // 보낸 사람의 조건을 불러오고 결과를 저장하는 API
    var QUESTIONS = DATA.questions;
    var TOTAL = QUESTIONS.length;
    var TYPE_KEYS = Object.keys(DATA.types);

    var TIE_BREAK = ['q8', 'q7', 'q3', 'q2', 'q1', 'q4', 'q5', 'q6', 'q9'];
    var SHARE_COLORS = ['#A9A3DB', '#EDB995', '#8FC3BD'];   // 구성비 바의 색 (비율이 큰 순서)
    var LIVE_TEXT = 'LIVE • 알고리즘 해독 완료';
    var TYPE_LABEL = '나의 알고리즘';   // 결과 제목 위 문구 (모든 유형 공통)
    var REEL_ICONS = ['heart', 'bookmark', 'note'];   // 위에서 아래 순서

    var TEST_NAME = '내 무의식 알고리즘 해독기';
    var STORAGE_PREFIX = 'gaechwi:decoder:';
    var REVEAL_KEY = 'gaechwi:revealed';   // 등장 효과를 이미 보여준 결과
    var ANSWER_MS = 240;     // 고른 표시를 보여준 뒤 다음 문항으로 넘어가기까지의 시간
    var LEAVE_MS = 160;      // 이전 문항이 사라지는 시간 (CSS .is-leaving 과 같은 값)
    var LOADING_MS = 2400;    // CSS .loading__shimmer 와 같은 값
    var FADE_MS = 240;       // 선택 화면이 사라지는 시간 (CSS .view--pick.is-leaving 과 같은 값)
    var TOAST_MS = 2600;
    var FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    var app = document.querySelector('#app');
    var toast = document.querySelector('.toast');
    var saveDialog = document.querySelector('.save-dialog');
    var shareDialog = document.querySelector('.share-dialog');
    var shareText = document.querySelector('.share-dialog__text');
    var shareField = document.querySelector('.share-dialog__field');
    var saveImage = document.querySelector('.save-dialog__image');

    var viewTimer = null;
    var toastTimer = null;
    var RESEND_MS = 3000;    // 결과 저장에 실패했을 때 다시 보내기까지 기다리는 시간
    var busy = false;        // 전환 중 연속 탭 차단
    var saving = false;
    var memory = {};         // 저장소를 쓸 수 없을 때의 임시 보관
    var revealed = '';       // REVEAL_KEY 의 값 (저장소를 쓸 수 없을 때도 씁니다)
    var giver = null;        // 열려 있는 세션 { id, session }. session 의 예산은 추천에만 쓰고 화면에 표시하지 않습니다.
    var current = null;      // 지금 보고 있는 선택·결과 { answers, result, gifts, selectedGiftId: 고른 선물 id (없으면 '') }

    function icon(path) {
        return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + path + '"/></svg>';
    }

    var ICONS = {
        arrow: icon('M5 12h14M13 6l6 6-6 6'),
        next: icon('M9 5l7 7-7 7'),
        prev: icon('M15 5l-7 7 7 7'),
        share: icon('M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3'),
        save: icon('M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4 16v4h16v-4'),
        chat: '<svg class="icon icon--chat" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4C6.5 4 2 7.4 2 11.7c0 2.7 1.8 5 4.5 6.4L5.7 21.5l4.1-2.5c.7.1 1.5.2 2.2.2 5.5 0 10-3.3 10-7.5S17.5 4 12 4z"/></svg>'
    };

    // gaechwi_test_art.js 의 라인 아이콘
    function lineIcon(name) {
        return '<svg class="icon icon--inline" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            ART.icons[name].map(function (path) { return '<path d="' + path + '"/>'; }).join('') + '</svg>';
    }

    /* ---------- 공통 유틸 ---------- */

    function esc(value) {
        return String(value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function findById(list, id) {
        return list.filter(function (item) { return item.id === id; })[0] || null;
    }

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function shuffle(list) {
        var result = list.slice();
        for (var i = result.length - 1; i > 0; i -= 1) {
            var pick = Math.floor(Math.random() * (i + 1));
            var held = result[i];
            result[i] = result[pick];
            result[pick] = held;
        }
        return result;
    }

    function showToast(message) {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('is-visible');
        toastTimer = window.setTimeout(function () {
            toast.classList.remove('is-visible');
        }, TOAST_MS);
    }

    /* ---------- 주소(해시) ----------
     * #/            인트로
     * #/q1 ~ #/q9   질문
     * #/pick        결과 직전 선물 고르기
     * #/result      결과 (a 값이 있으면 공유받은 결과)
     * #/g/{id}      세션 링크의 인트로. 질문부터 결과까지 #/g/{id}/q1 처럼 뒤에 붙습니다.
     * ?g={id}       카카오톡으로 보낸 주소에서 # 뒤가 빠졌을 때만 씁니다. #/g/{id} 로 넘깁니다.
     * 뒤에 붙는 t·b·d·o 는 gaechwi.html 의 링크 만들기에서 넘어온 값입니다. (이전 링크의 g 는 읽지 않습니다)
     * 이전 링크에 남아 있는 to(이름)도 읽지 않습니다.
     * from 은 선물 요청 없이 들어온 경로(share · report)이며 통계에만 씁니다.
     */

    function parseRoute() {
        var raw = window.location.hash.replace(/^#/, '') || '/';
        var idx = raw.indexOf('?');
        var path = idx === -1 ? raw : raw.slice(0, idx);
        var match = /^\/g\/([^/]*)(\/.*)?$/.exec(path);
        return {
            path: match ? match[2] || '/' : path,
            sessionId: match ? match[1] : '',
            query: idx === -1 ? '' : raw.slice(idx),
            params: new URLSearchParams(idx === -1 ? '' : raw.slice(idx + 1))
        };
    }

    function go(path, replace) {
        var here = parseRoute();
        var hash = '#' + (here.sessionId ? '/g/' + here.sessionId + (path === '/' ? '' : path) : path) + here.query;
        if (hash === window.location.hash) {
            route();
        } else if (replace) {
            window.location.replace(hash);
        } else {
            window.location.hash = hash;
        }
    }

    // 보낸 사람이 정한 값 (세션 링크는 서버에서, 이전 링크는 주소에서 읽습니다)
    // 받는 사람 이름(to)은 선물 테스트라는 것이 드러나므로 이 페이지에서 쓰지 않습니다.
    function conditions() {
        var here = parseRoute();
        if (here.sessionId) {
            return giver && giver.id === here.sessionId ? giver.session : {};
        }
        return { budget: here.params.get('b'), delivery: here.params.get('d'), occasion: here.params.get('o') };
    }

    // 선물 요청 없이 들어온 단독 진행인지. 선물 조건이 붙은 이전 링크와 미리 보기는 단독이 아닙니다.
    function isStandalone() {
        var here = parseRoute();
        return !here.sessionId && !['t', 'b', 'd', 'o', 'a'].some(function (key) { return here.params.has(key); });
    }

    // 조건 값은 있는 것만 씁니다. 잘못된 값은 없는 것으로 봅니다.
    function readConfig() {
        var values = conditions();
        return {
            budget: findById(BASE.budgets, values.budget),
            delivery: findById(BASE.deliveries, values.delivery),
            occasion: findById(BASE.occasions, values.occasion)
        };
    }

    /* ---------- 진행 상태 (탭을 닫기 전까지 유지) ---------- */

    function storageKey() {
        var here = parseRoute();
        var id = here.sessionId || here.params.get('t');
        return STORAGE_PREFIX + (/^[A-Za-z0-9]{6,16}$/.test(id || '') ? id : 'direct');
    }

    // 문항별 선택지 순서는 시작할 때 한 번만 섞어 저장합니다.
    function newState() {
        var order = {};
        QUESTIONS.forEach(function (question) {
            order[question.id] = shuffle(question.options.map(function (option) { return option.id; }));
        });
        return { order: order, answers: {}, moodTag: '', selectedGiftId: '' };
    }

    function isValidState(state) {
        return Boolean(state && state.answers && state.order) && QUESTIONS.every(function (question) {
            var ids = state.order[question.id];
            return Array.isArray(ids) && ids.length === question.options.length &&
                question.options.every(function (option) { return ids.indexOf(option.id) !== -1; });
        });
    }

    function loadState() {
        var key = storageKey();
        var state = memory[key];
        if (!state) {
            try {
                state = JSON.parse(window.sessionStorage.getItem(key));
            } catch (error) {
                state = null;
            }
        }
        return isValidState(state) ? state : null;
    }

    function saveState(state) {
        var key = storageKey();
        memory[key] = state;
        try {
            window.sessionStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            // 저장하지 못해도 화면을 새로 고치기 전까지는 진행할 수 있습니다.
        }
    }

    function answeredCount(state) {
        for (var i = 0; i < TOTAL; i += 1) {
            if (!findById(QUESTIONS[i].options, state.answers[QUESTIONS[i].id])) {
                return i;
            }
        }
        return TOTAL;
    }

    /* ---------- 채점 ---------- */

    // answers: { q1: 'q1-2', ... }
    function scoreAnswers(answers) {
        var scores = {};
        var moodTag = '';
        TYPE_KEYS.forEach(function (key) { scores[key] = 0; });
        QUESTIONS.forEach(function (question) {
            var option = findById(question.options, answers[question.id]);
            Object.keys(option.weights).forEach(function (key) {
                scores[key] += option.weights[key];
            });
            moodTag = option.moodTag || moodTag;
        });

        // 동점이면 성향이 뚜렷하게 드러나는 문항에서 높은 점수를 준 유형을 앞에 둡니다.
        var ranked = TYPE_KEYS.slice().sort(function (a, b) {
            return scores[b] - scores[a] || TIE_BREAK.reduce(function (diff, id) {
                if (diff) {
                    return diff;
                }
                var weights = findById(findById(QUESTIONS, id).options, answers[id]).weights;
                return (weights[b] || 0) - (weights[a] || 0);
            }, 0) || TYPE_KEYS.indexOf(a) - TYPE_KEYS.indexOf(b);
        });

        return { type: ranked[0], scores: scores, moodTag: moodTag };
    }

    /* ---------- 선물 고르기 ---------- */

    // 보낸 사람이 정한 예산이 없으면 기본 예산대(3–4만 원대)에서 고릅니다.
    function pickGifts(result, config) {
        return SHOP.getRecommendedProducts({
            resultType: result.type,
            budgetTier: config.budget ? config.budget.id : undefined,
            moodTag: result.moodTag,
            scores: result.scores
        });
    }

    /* ---------- 결과 공유 링크 ----------
     * 답변 번호(a), 고른 선물(s), 전달 방식(d)을 담습니다. d 는 있을 때만 넣습니다. 예산 등 나머지 조건은 넣지 않습니다.
     */

    function resultLink() {
        var answers = QUESTIONS.map(function (question) {
            return current.answers[question.id].slice(-1);
        }).join('');
        var delivery = readConfig().delivery;
        return SESSION.resultUrl(current.result.type) + '#/result?a=' + answers + '&s=' + current.selectedGiftId +
            (delivery && delivery.id !== 'any' ? '&d=' + delivery.id : '');
    }

    function readSharedResult(params) {
        var code = params.get('a') || '';
        if (code.length !== TOTAL) {
            return null;
        }
        var answers = {};
        var valid = QUESTIONS.every(function (question, index) {
            answers[question.id] = question.id + '-' + code.charAt(index);
            return findById(question.options, answers[question.id]);
        });
        if (!valid) {
            return null;
        }
        // 여러 개를 고르던 이전 버전의 링크는 첫 번째 선물만 보여줍니다.
        var giftId = (params.get('s') || '').split('.')[0];
        return {
            answers: answers,
            result: scoreAnswers(answers),
            gifts: [],
            selectedGiftId: findById(SHOP.PRODUCTS, giftId) ? giftId : ''
        };
    }

    /* ---------- 공통 렌더링 ---------- */

    function setView(html, focusSelector) {
        app.innerHTML = html;
        scrollToTop();
        focusOn(focusSelector);
    }

    // 데스크톱에서는 휴대폰 모양 프레임(#app) 안쪽이 스크롤됩니다.
    function scrollToTop() {
        window.scrollTo(0, 0);
        app.scrollTop = 0;
    }

    function focusOn(selector) {
        var target = app.querySelector(selector);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }

    function footerText() {
        return '<p class="footer__text"><span>개취존중</span><span class="footer__bar" aria-hidden="true"></span><span>9 QUESTIONS TEST • © GAECHWI</span></p>';
    }

    function waveform() {
        return '<span class="wave" aria-hidden="true">' + new Array(10).join('<i></i>') + '</span>';
    }

    /* ---------- 화면 1: 인트로 ---------- */

    // 같은 입력이면 항상 같은 0 이상 1 미만의 값
    function seededRandom(seed) {
        var n = Math.imul(seed ^ (seed >>> 15), 2246822507);
        n = Math.imul(n ^ (n >>> 13), 3266489909);
        return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }

    // 지난 날은 그날 인원을 모두 더하고, 오늘은 지금까지 지난 시각만 셉니다.
    // 날짜마다 인원과 시각이 정해져 있어 새로고침해도 숫자가 줄지 않습니다.
    function participantCount(now) {
        var DAY_MS = 86400000;
        var rule = DATA.participants;
        var elapsed = Math.max(0, now - Date.parse(rule.since));
        var today = Math.floor(elapsed / DAY_MS);
        var dayCount = function (day) {
            return rule.dailyMin + Math.floor(seededRandom(day + 1) * (rule.dailyMax - rule.dailyMin + 1));
        };
        var count = rule.start;
        for (var day = 0; day < today; day += 1) {
            count += dayCount(day);
        }
        // 오늘 인원을 같은 간격으로 나눈 뒤, 각 간격 안에서 늘어나는 시각을 조금씩 다르게 합니다.
        var total = dayCount(today);
        var progress = (elapsed % DAY_MS) / DAY_MS;
        for (var i = 0; i < total; i += 1) {
            if ((i + seededRandom((today + 1) * 100 + i)) / total < progress) {
                count += 1;
            }
        }
        return count;
    }

    function heroGraphic() {
        return '<div class="hero" aria-hidden="true">' +
            '<div class="hero__back hero__back--left"><i></i><i></i></div>' +
            '<div class="hero__back hero__back--right"><i></i><i></i><i></i></div>' +
            '<div class="hero__card">' +
                '<div class="hero__phone">' +
                    '<span class="hero__notch"></span>' +
                    '<svg class="hero__play" viewBox="0 0 40 40"><path d="M12 8.5v23a2 2 0 0 0 3 1.7l19-11.5a2 2 0 0 0 0-3.4L15 6.8a2 2 0 0 0-3 1.7z"/></svg>' +
                    '<span class="hero__slider"></span>' +
                '</div>' +
                waveform() +
                '<span class="hero__bubble"></span>' +
            '</div>' +
            heroSparkle('a') + heroSparkle('b') + heroHeart('a') + heroHeart('b') +
            '<p class="hero__chip hero__chip--left">' + lineIcon('sparkle') + '내면의 취향 분석</p>' +
            '<p class="hero__chip hero__chip--right">Algorithm Feed' + lineIcon('trend') + '</p>' +
        '</div>';
    }

    // 진주빛 유리 하트. 기울기는 CSS에서 정합니다.
    function heroHeart(key) {
        return '<div class="hero__float hero__float--heart-' + key + '"><svg class="hero__heart" viewBox="0 0 48 44">' +
            '<defs><linearGradient id="heart-' + key + '" x1="0.2" y1="0" x2="0.8" y2="1">' +
                '<stop stop-color="#FFFFFF" stop-opacity="0.75"/><stop offset="0.55" stop-color="#E4E1F5" stop-opacity="0.55"/><stop offset="1" stop-color="#BDB9E2" stop-opacity="0.72"/>' +
            '</linearGradient></defs>' +
            '<path fill="url(#heart-' + key + ')" d="M24 41C9 31 3 23 3 14.5A11.3 11.3 0 0 1 24 9a11.3 11.3 0 0 1 21 5.5C45 23 39 31 24 41z"/>' +
            '<path class="hero__edge" d="M3.6 17.5C2.5 9 7.5 3.7 13.5 3.7c4.5 0 8.3 2 10.5 5.8 2.2-3.8 6-5.8 10.5-5.8 4.5 0 8.5 3 9.8 7.5"/>' +
            '<ellipse class="hero__gloss" cx="12.5" cy="12" rx="4.5" ry="2.6" transform="rotate(-38 12.5 12)"/>' +
        '</svg></div>';
    }

    function heroSparkle(key) {
        return '<svg class="hero__sparkle hero__sparkle--' + key + '" viewBox="0 0 24 24">' +
            '<defs><linearGradient id="sparkle-' + key + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9A7D2"/></linearGradient></defs>' +
            '<path fill="url(#sparkle-' + key + ')" d="M12 0q1.2 10.8 12 12q-10.8 1.2-12 12q-1.2-10.8-12-12q10.8-1.2 12-12z"/>' +
        '</svg>';
    }

    function renderIntro() {
        setView(
            '<section class="view view--intro">' +
                '<div class="intro__head">' +
                '<p class="intro__badge glass">' + lineIcon('sparkle') + '<span>' + TEST_NAME + '</span></p>' +
                '<h1 class="intro__title">이 릴스는 왜<br>나에게 떴을까?</h1>' +
                '<p class="intro__lead">무심코 고른 답으로 내 무의식 해독하기</p>' +
                '<p class="intro__time">' + lineIcon('bolt') + '9문항 • 약 2분 소요</p>' +
                '</div>' +
                heroGraphic() +
                '<div class="intro__bottom">' +
                '<p class="intro__count glass">' + lineIcon('users') + '<span>지금까지 <strong>' + participantCount(Date.now()).toLocaleString('ko-KR') + '명</strong>이 해독 완료!</span></p>' +
                '<button type="button" class="button button--navy" data-action="start">지금 해독 시작하기' + ICONS.arrow + '</button>' +
                '<footer class="footer">' + footerText() + '</footer>' +
                '</div>' +
            '</section>',
            '.intro__title'
        );
    }

    /* ---------- 화면 2: 질문 ---------- */

    function optionCard(question, option, chosenId) {
        var layout = question.layout || 'list';
        var chosen = option.id === chosenId;
        return '<li><button type="button" class="option option--' + layout + (chosen ? ' is-selected' : '') + '" data-action="answer" data-option="' + option.id + '" aria-pressed="' + chosen + '">' +
            '<span class="option__emoji" aria-hidden="true">' + option.emoji + '</span>' +
            '<span class="option__body"><span class="option__label">' + esc(option.label) + '</span>' +
                (option.desc ? '<span class="option__desc">' + esc(option.desc) + '</span>' : '') +
            '</span>' +
            (option.moodTag ? '<span class="swatch swatch--' + option.moodTag + '" aria-hidden="true"><i></i><i></i></span>' : '') +
        '</button></li>';
    }

    function questionPanel(index, state) {
        var question = QUESTIONS[index];
        return '<p class="chapter">' + esc(question.chapter) + '</p>' +
            '<h1 class="question__title">' + esc(question.title) + '</h1>' +
            '<ul class="option-list">' + state.order[question.id].map(function (id) {
                return optionCard(question, findById(question.options, id), state.answers[question.id]);
            }).join('') + '</ul>' +
            (index > 0 ? '<button type="button" class="prev-button" data-action="prev">' + ICONS.prev + '이전</button>' : '');
    }

    // 질문 사이를 이동할 때는 상단을 그대로 두고 게이지와 질문만 바꿉니다.
    function renderQuestion(index, state) {
        var view = app.querySelector('.view--question');
        if (!view) {
            setView(
                '<section class="view view--question">' +
                    '<header class="test-header">' +
                        '<div class="test-header__row"><p class="test-header__name">' + TEST_NAME + '</p><p class="test-header__count"><span class="test-header__current"></span> / ' + pad(TOTAL) + '</p></div>' +
                        '<div class="progress" role="progressbar" aria-label="테스트 진행률" aria-valuemin="1" aria-valuemax="' + TOTAL + '"><div class="progress__fill"></div></div>' +
                    '</header>' +
                    '<div class="question"></div>' +
                '</section>',
                '.question'
            );
            updateHeader(index);
            fillQuestion(index, state);
            return;
        }
        updateHeader(index);
        var panel = view.querySelector('.question');
        panel.classList.add('is-leaving');
        busy = true;
        viewTimer = window.setTimeout(function () {
            busy = false;
            panel.classList.remove('is-leaving');
            fillQuestion(index, state);
        }, LEAVE_MS);
    }

    function updateHeader(index) {
        app.querySelector('.test-header__current').textContent = pad(index + 1);
        app.querySelector('.progress').setAttribute('aria-valuenow', index + 1);
        app.querySelector('.progress__fill').setAttribute('data-progress', index + 1);
    }

    function fillQuestion(index, state) {
        var panel = app.querySelector('.question');
        panel.innerHTML = questionPanel(index, state);
        panel.classList.remove('is-entering');
        panel.getBoundingClientRect();   // 등장 애니메이션을 문항마다 처음부터 재생합니다.
        panel.classList.add('is-entering');
        scrollToTop();
        focusOn('.question__title');
    }

    function questionIndex() {
        var match = /^\/q([1-9])$/.exec(parseRoute().path);
        return match ? Number(match[1]) - 1 : -1;
    }

    function handleAnswer(button) {
        var index = questionIndex();
        var state = loadState();
        if (busy || index === -1 || !state) {
            return;
        }
        busy = true;
        var option = findById(QUESTIONS[index].options, button.getAttribute('data-option'));
        state.answers[QUESTIONS[index].id] = option.id;
        state.moodTag = option.moodTag || state.moodTag || '';   // 본능 무드 (상품 큐레이션·리포트용)
        saveState(state);

        app.querySelectorAll('.option').forEach(function (card) {
            card.classList.toggle('is-selected', card === button);
            card.setAttribute('aria-pressed', String(card === button));
        });

        viewTimer = window.setTimeout(function () {
            busy = false;
            if (index + 1 < TOTAL) {
                go('/q' + (index + 2));
            } else {
                renderLoading();
            }
        }, ANSWER_MS);
    }

    /* ---------- 화면 2.5: 해독 로딩 ---------- */

    function renderLoading() {
        setView(
            '<section class="view view--loading">' +
                '<div class="loading glass"><div class="loading__shimmer" aria-hidden="true"></div>' + waveform() +
                '<p class="loading__text" role="status">무의식 알고리즘 해독 중...</p></div>' +
            '</section>',
            '.loading__text'
        );
        viewTimer = window.setTimeout(function () { go('/pick'); }, LOADING_MS);
    }

    /* ---------- 화면 3: 결과 직전, 99% 깜짝 선택 ---------- */

    function giftCard(gift) {
        var picked = current.selectedGiftId === gift.id;
        return '<li><button type="button" class="gift' + (picked ? ' is-picked' : '') + '" data-action="pick" data-gift="' + esc(gift.id) + '" aria-pressed="' + picked + '">' +
            '<span class="gift__photo"><img class="gift__image" src="' + esc(gift.imageUrl) + '" alt="" width="180" height="150" referrerpolicy="no-referrer">' +
                '<span class="gift__placeholder">' + lineIcon('gift') + '</span>' +
                '<span class="gift__heart">' + lineIcon('heart') + '</span></span>' +
            '<span class="gift__brand">' + esc(gift.brand) + '</span>' +
            '<span class="gift__name">' + esc(gift.name) + '</span>' +
        '</button></li>';
    }

    function renderPick() {
        setView(
            '<section class="view view--pick">' +
                '<header class="pick-header">' +
                    '<button type="button" class="pick-header__prev" data-action="back-to-test">' + ICONS.prev + '이전</button>' +
                    '<p class="result-header__brand">GAE-CHWI</p>' +
                '</header>' +
                '<div class="decode">' +
                    '<p class="decode__badge glass">' + lineIcon('sparkle') + '알고리즘 해독 99% 완료</p>' +
                    '<div class="decode__bar" aria-hidden="true"><div class="decode__fill"></div></div>' +
                '</div>' +
                '<h1 class="pick-title">결과가 거의 다 나왔어요!<br>이 중 제일 끌리는 1가지는?</h1>' +
                '<p class="pick-lead">방금 해독된 알고리즘으로 추려봤어요.<br>하나를 고르면 결과가 바로 열려요</p>' +
                '<ul class="gift-list">' + current.gifts.map(giftCard).join('') + '</ul>' +
                '<div class="pick-dock"><button type="button" class="button button--navy" data-action="confirm"></button></div>' +
            '</section>',
            '.pick-title'
        );
        // 결과 그림과 캐릭터를 미리 받아 둡니다.
        new Image().src = DATA.types[current.result.type].image;
        new Image().src = DATA.types[current.result.type].icon;
        updatePick();
    }

    // 고른 선물에 맞춰 카드와 아래 버튼의 상태를 바꿉니다.
    function updatePick() {
        var ready = Boolean(current.selectedGiftId);
        app.querySelectorAll('.gift').forEach(function (card) {
            var picked = card.getAttribute('data-gift') === current.selectedGiftId;
            card.classList.toggle('is-picked', picked);
            card.setAttribute('aria-pressed', String(picked));
        });
        app.querySelector('.gift-list').classList.toggle('has-pick', ready);

        var button = app.querySelector('.pick-dock .button');
        button.disabled = !ready;
        button.innerHTML = ready ? '선택하고 내 결과 보기' + ICONS.arrow : '마음에 드는 1가지를 골라주세요';
    }

    // 하나만 고를 수 있습니다. 고른 선물을 다시 누르면 해제됩니다.
    function handlePick(button) {
        if (busy) {
            return;
        }
        var id = button.getAttribute('data-gift');
        var state = loadState();
        current.selectedGiftId = current.selectedGiftId === id ? '' : id;
        if (state) {
            state.selectedGiftId = current.selectedGiftId;
            saveState(state);
        }
        updatePick();
    }

    function handleConfirm() {
        if (busy) {
            return;
        }
        busy = true;
        app.querySelector('.view--pick').classList.add('is-leaving');
        viewTimer = window.setTimeout(function () { go('/result'); }, FADE_MS);
    }

    /* ---------- 화면 4: 결과 ---------- */

    // 폭을 인라인 스타일 없이 정하려고 SVG로 그립니다.
    function shareBar(shares) {
        var offset = 0;
        var parts = shares.map(function (item, index) {
            var part = '<svg x="' + offset + '%" width="' + item.percent + '%" height="100%"><rect class="ratio__part" width="100%" height="100%" rx="2" fill="' + SHARE_COLORS[index] + '"/></svg>';
            offset += item.percent;
            return part;
        }).join('');
        return '<section class="ratio">' +
            '<h2 class="ratio__title">무의식 알고리즘 구성비</h2>' +
            '<ul class="ratio__legend">' + shares.map(function (item, index) {
                return '<li><svg class="ratio__dot" viewBox="0 0 8 8" aria-hidden="true" focusable="false"><circle cx="4" cy="4" r="4" fill="' + SHARE_COLORS[index] + '"/></svg>' +
                    esc(item.label) + ' <strong>' + item.percent + '%</strong></li>';
            }).join('') + '</ul>' +
            '<svg class="ratio__bar" aria-hidden="true" focusable="false">' + parts + '</svg>' +
        '</section>';
    }

    function chemistry(type) {
        return '<dl class="chemi">' +
            '<div class="chemi__item"><dt><span aria-hidden="true">🤝</span> 환상의 케미</dt><dd>' + esc(DATA.types[type.bestChemistry].displayName) + '</dd></div>' +
            '<div class="chemi__item"><dt><span aria-hidden="true">⚡</span> 아쉬운 케미</dt><dd>' + esc(DATA.types[type.worstChemistry].displayName) + '</dd></div>' +
        '</dl>';
    }

    // 릴스 화면처럼 보이는 그림. 겹쳐진 아이콘과 재생 줄은 장식이라 누를 수 없습니다.
    function reel(type) {
        return '<div class="reel">' +
            '<img class="reel__image" src="' + type.image + '" alt="" width="1200" height="1200">' +
            '<span class="reel__scrim" aria-hidden="true"></span>' +
            '<div class="reel__icons" aria-hidden="true">' + REEL_ICONS.map(lineIcon).join('') + '</div>' +
            '<div class="reel__profile' + (type.darkImage ? ' reel__profile--light' : '') + '">' +
                '<span class="reel__avatar"><img class="reel__avatar-image" src="' + type.icon + '" alt="" width="36" height="36"></span>' +
                '<div class="reel__names">' +
                    '<p class="reel__name">' + esc(type.displayName) + '</p>' +
                    '<p class="reel__track"><span aria-hidden="true">♫</span> ' + esc(type.track) + '</p>' +
                '</div>' +
            '</div>' +
            '<span class="reel__more' + (type.darkImage ? ' reel__more--light' : '') + '" aria-hidden="true">' + lineIcon('more') + '</span>' +
            '<ul class="reel__tags">' + type.tags.map(function (tag) { return '<li class="reel__tag">' + esc(tag) + '</li>'; }).join('') + '</ul>' +
            '<div class="reel__line" aria-hidden="true"><span class="reel__dot"></span></div>' +
        '</div>';
    }

    // 고른 선물을 알려주는 한 줄. 결과 카드(저장 이미지) 밖에 둡니다.
    function onePick(shared) {
        var gift = findById(SHOP.PRODUCTS, current.selectedGiftId);
        if (!gift) {
            return '';
        }
        var name = esc(gift.brand + ' ' + gift.name);
        // 판매처에는 가격이 나오므로 선물 링크로 들어온 사람에게는 연결하지 않습니다. 보내는 사람의 '링크 미리보기'(p=1)에는 넣습니다.
        var linked = shared || isStandalone() || (!parseRoute().sessionId && parseRoute().params.get('p') === '1');
        return (shared ? deliveryGuide() : '') + '<div class="one-pick">' +
            '<p class="one-pick__text"><span class="one-pick__label">알고리즘 추천 원픽:</span> ' +
                (linked ? '<a class="one-pick__name one-pick__name--link" href="' + esc(gift.affiliateUrl) + '" target="_blank" rel="noopener' + (SHOP.isAffiliate(gift) ? ' sponsored' : '') + '">' + name + '</a>'
                    : '<span class="one-pick__name">' + name + '</span>') +
            '</p>' +
            (shared || parseRoute().sessionId ? '' : '<button type="button" class="one-pick__change" data-action="repick" aria-label="원픽 변경">변경</button>') +
        '</div>' + (linked && SHOP.isAffiliate(gift) ? '<p class="one-pick__notice">' + esc(SHOP.AFFILIATE_DISCLOSURE) + '</p>' : '');
    }

    // 선물할 사람에게만 보이는 한 줄 안내. 전달 방식을 정하지 않은 링크에서는 보여주지 않습니다.
    function deliveryGuide() {
        var delivery = readConfig().delivery;
        return delivery && delivery.guide
            ? '<p class="delivery-guide">' + esc(delivery.guide) + '</p>'
            : '';
    }

    function setRevealed(value) {
        revealed = value;
        try {
            window.sessionStorage.setItem(REVEAL_KEY, value);
        } catch (error) {
            // 저장하지 못하면 새로고침할 때 등장 효과가 한 번 더 나옵니다.
        }
    }

    // 이 결과를 처음 여는지 확인합니다. 새로고침하거나 원픽을 바꾸고 돌아오면 처음이 아닙니다.
    function isFirstReveal(shared) {
        var id = (shared ? 'shared:' : storageKey() + ':') + QUESTIONS.map(function (question) { return current.answers[question.id]; }).join();
        var last = revealed;
        try {
            last = window.sessionStorage.getItem(REVEAL_KEY) || last;
        } catch (error) {
            // 저장소를 쓸 수 없으면 메모리에 둔 값으로 확인합니다.
        }
        setRevealed(id);
        return last !== id;
    }

    // 선물 링크 만들기 배너. 지금은 결과 화면에 노출하지 않으며, 다시 쓸 때 renderResult 에 넣습니다.
    function makeLinkBanner() {
        return '<a class="make-link glass" href="gaechwi.html#/create"><span>실패 없는 센스 있는 선물,<br><strong>선물 취향 링크 만들기</strong></span>' + ICONS.arrow + '</a>';
    }

    /* ---------- 세션: 보낸 사람의 조건 불러오기와 결과 자동 저장 ---------- */

    // 불러오는 중이거나 열 수 없을 때의 화면. button 이 있으면 다시 시도할 수 있습니다.
    function renderMessage(title, text, canReload) {
        setView(
            '<section class="view view--loading">' +
                '<div class="message glass">' +
                    '<h1 class="message__title">' + esc(title) + '</h1>' +
                    (text ? '<p class="message__text">' + esc(text) + '</p>' : waveform()) +
                    (canReload ? '<button type="button" class="button button--navy" data-action="reload">다시 불러오기</button>' : '') +
                '</div>' +
            '</section>',
            '.message__title'
        );
    }

    function renderBrokenLink() {
        renderMessage('링크를 열 수 없어요', '주소가 잘못되었거나 30일이 지나 사라진 링크예요. 보내주신 분께 링크를 다시 받아 주세요.');
    }

    function loadGiver(id) {
        renderMessage('테스트를 불러오고 있어요');
        SESSION.get(id).then(function (session) {
            if (parseRoute().sessionId === id) {
                giver = { id: id, session: session };
                route();
            }
        }).catch(function (error) {
            if (parseRoute().sessionId !== id) {
                return;
            }
            if (error.status === 404) {
                renderBrokenLink();
            } else {
                renderMessage('테스트를 불러오지 못했어요', '연결 상태를 확인하고 다시 시도해 주세요.', true);
            }
        });
    }

    // 이미 저장된 친구의 결과. 지금 문항·유형과 맞지 않으면 null
    function readSavedResult(saved) {
        var answers = saved && DATA.types[saved.typeKey] ? SESSION.fromNumbers(QUESTIONS, saved.answers) : null;
        if (!answers) {
            return null;
        }
        var result = scoreAnswers(answers);
        result.type = saved.typeKey;
        return { answers: answers, result: result, gifts: [], selectedGiftId: saved.pickedProductId };
    }

    // 저장은 조용히 하고, 실패했을 때만 알립니다. 누구에게 전달되는지는 드러내지 않습니다.
    function renderSaveStatus(failed) {
        var box = app.querySelector('.save-status');
        if (!box) {
            return;
        }
        box.hidden = !failed;
        box.innerHTML = failed
            ? '<span>결과를 저장하지 못했어요</span><button type="button" class="save-status__retry" data-action="resend">다시 시도</button>'
            : '';
    }

    // 다른 기기에서 먼저 끝낸 결과가 있으면 서버가 그 결과를 돌려줍니다. 실패하면 한 번은 알아서 다시 보냅니다.
    function sendResult(isRetry) {
        var target = giver;
        var payload = {
            typeKey: current.result.type,
            pickedProductId: current.selectedGiftId,
            answers: SESSION.toNumbers(QUESTIONS, current.answers),
            shownProductIds: productIds(current.gifts)   // 통계에만 쓰고 세션에는 저장되지 않습니다.
        };
        renderSaveStatus(false);
        SESSION.complete(target.id, payload).then(function (session) {
            var saved = session.friendResult;
            var mine = saved.typeKey === payload.typeKey && saved.pickedProductId === payload.pickedProductId &&
                String(saved.answers) === String(payload.answers);
            target.session = session;
            if (!mine && giver === target && parseRoute().sessionId === target.id) {
                route();   // 먼저 저장된 결과를 보여줍니다.
            }
        }).catch(function () {
            if (giver !== target || parseRoute().sessionId !== target.id) {
                return;
            }
            if (isRetry) {
                renderSaveStatus(true);
            } else {
                window.setTimeout(function () { sendResult(true); }, RESEND_MS);
            }
        });
    }

    function productIds(gifts) {
        return gifts.map(function (gift) { return gift.id; });
    }

    // 단독 결과를 처음 볼 때 한 번만 셉니다. 새로고침하거나 원픽을 바꿔도 다시 세지 않고, 다시하기를 하면 새로 셉니다.
    function countOnce() {
        var state = loadState();
        if (!state || state.counted) {
            return;
        }
        state.counted = true;
        saveState(state);
        var from = parseRoute().params.get('from');
        SESSION.countStandalone({
            typeKey: current.result.type,
            pickedProductId: current.selectedGiftId,
            shownProductIds: productIds(current.gifts),
            entry: from === 'share' || from === 'report' ? from : 'direct'
        });
    }

    function renderResult(shared) {
        var type = DATA.types[current.result.type];
        var inSession = !shared && Boolean(parseRoute().sessionId);
        var completed = inSession && giver.session.status === 'completed';
        setView(
            '<section class="view view--result' + (isFirstReveal(shared) ? ' is-revealing' : '') + '">' +
                '<header class="result-header">' +
                    '<p class="result-header__brand">GAE-CHWI</p>' +
                    '<h1 class="result-header__title">내 무의식 알고리즘 해독 결과</h1>' +
                    '<button type="button" class="icon-button" data-action="share" aria-label="결과 공유하기">' + ICONS.share + '</button>' +
                '</header>' +
                (inSession && !completed ? '<div class="save-status glass" role="status" hidden></div>' : '') +
                '<article class="phone">' +
                    '<span class="phone__key phone__key--mute" aria-hidden="true"></span>' +
                    '<span class="phone__key phone__key--up" aria-hidden="true"></span>' +
                    '<span class="phone__key phone__key--down" aria-hidden="true"></span>' +
                    '<span class="phone__key phone__key--power" aria-hidden="true"></span>' +
                    '<div class="id-card">' +
                    '<p class="id-card__live"><span class="id-card__dot" aria-hidden="true"></span>' + LIVE_TEXT + '</p>' +
                    reel(type) +
                    '<p class="id-card__type">' + TYPE_LABEL + '</p>' +
                    '<h2 class="id-card__title">' + esc(type.title) + '</h2>' +
                    '<ul class="id-card__descs">' + type.descriptions.map(function (desc) { return '<li class="id-card__desc">' + esc(desc) + '</li>'; }).join('') + '</ul>' +
                    shareBar(type.shares) +
                    chemistry(type) +
                    '<span class="id-card__home" aria-hidden="true"></span>' +
                    '</div>' +
                '</article>' +
                (shared ? '<button type="button" class="button button--navy try-button" data-action="try">나도 테스트하기' + ICONS.arrow + '</button>' : '') +
                '<div class="actions">' +
                    '<button type="button" class="button ' + (shared ? 'button--light' : 'button--navy') + '" data-action="save">' + ICONS.save + '결과 이미지 저장</button>' +
                    '<button type="button" class="button button--light" data-action="share">' + ICONS.chat + '카톡으로 결과 공유</button>' +
                '</div>' +
                onePick(shared) +
                // 전달한 결과는 바꿀 수 없으므로 세션 링크에서는 다시하기와 원픽 변경을 보여주지 않습니다.
                (inSession ? '' : '<button type="button" class="retry-button" data-action="retry">테스트 다시하기' + lineIcon('refresh') + '</button>') +
                '<footer class="footer">' + footerText() + '</footer>' +
            '</section>',
            '.id-card__title'
        );
        if (inSession && !completed) {
            sendResult();
        } else if (!shared && isStandalone()) {
            countOnce();
        }
    }

    // 공유받은 결과에서는 결과 값을 뗀 처음 화면으로 갑니다.
    function handleTry() {
        window.location.hash = '#/?from=share';
    }

    function handleRetry() {
        saveState(newState());
        setRevealed('');
        if (parseRoute().params.has('a')) {
            handleTry();
        } else {
            go('/');
        }
    }

    /* ---------- 결과 공유 ---------- */

    function copyText(text) {
        var fallback = function () {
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
            field.remove();
            return copied;
        };
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
        }
        return Promise.resolve(fallback());
    }

    // 앱 안 브라우저처럼 공유 창과 자동 복사가 모두 막힌 곳에서 직접 복사하게 합니다.
    function openShareDialog(value) {
        if (!shareDialog.showModal) {
            window.prompt('아래 내용을 복사해 카톡에 붙여넣어 주세요.', value);
            return;
        }
        shareText.textContent = '아래 내용을 복사해 카톡에 붙여넣어 주세요';
        shareField.value = value;
        if (!shareDialog.open) {
            shareDialog.showModal();
        }
    }

    // 버튼을 누른 순간에 바로 복사해야 허용하는 브라우저가 있어, 선택해서 복사하는 방법을 먼저 씁니다.
    function copyFromDialog() {
        var copied = false;
        shareField.focus();
        shareField.setSelectionRange(0, shareField.value.length);
        try {
            copied = document.execCommand('copy');
        } catch (error) {
            copied = false;
        }
        var done = function () {
            shareDialog.close();
            showToast('결과 링크를 복사했어요. 카톡에 붙여넣어 주세요');
        };
        var failed = function () {
            shareText.textContent = '이 브라우저는 복사를 막고 있어요. 선택된 글자를 길게 누르거나 Ctrl+C로 복사해 주세요';
        };
        if (copied) {
            done();
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(shareField.value).then(done, failed);
        } else {
            failed();
        }
    }

    // 카카오 앱 키를 연동하기 전까지는 휴대폰에서는 공유 창을 열고, PC에서는 링크를 복사합니다.
    function shareOrCopy(text, link, copiedMessage) {
        var copyInstead = function () {
            copyText(text + '\n' + link).then(function (copied) {
                if (copied) {
                    showToast(copiedMessage);
                } else {
                    openShareDialog(text + '\n' + link);
                }
            });
        };
        if (!SESSION.canShare()) {
            copyInstead();
            return;
        }
        navigator.share({ title: TEST_NAME, text: text, url: link }).catch(function (error) {
            if (error.name !== 'AbortError') {
                copyInstead();
            }
        });
    }

    function handleShare() {
        shareOrCopy(
            '내 알고리즘은 "' + DATA.types[current.result.type].displayName + DATA.types[current.result.type].emoji + '"래!',
            resultLink(),
            '결과 링크를 복사했어요. 카톡에 붙여넣어 주세요'
        );
    }

    /* ---------- 결과 이미지 저장 ----------
     * 반투명 블러는 화면 캡처 라이브러리에서 깨지기 쉬워 캔버스에 직접 그립니다.
     * 카드 디자인을 바꾸면 이 부분도 함께 맞춰 주세요.
     */

    function roundedPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function wrapText(ctx, text, maxWidth) {
        var lines = [];
        var line = '';
        text.split(' ').forEach(function (word) {
            var next = line ? line + ' ' + word : word;
            if (line && ctx.measureText(next).width > maxWidth) {
                lines.push(line);
                line = word;
            } else {
                line = next;
            }
        });
        return lines.concat(line);
    }

    function drawOrb(ctx, x, y, radius, rgb) {
        var orb = ctx.createRadialGradient(x, y, 0, x, y, radius);
        orb.addColorStop(0, 'rgba(' + rgb + ', 0.95)');
        orb.addColorStop(1, 'rgba(' + rgb + ', 0)');
        ctx.fillStyle = orb;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function loadImage(src) {
        return new Promise(function (resolve, reject) {
            var image = new Image();
            image.onload = function () { resolve(image); };
            image.onerror = reject;
            image.src = src;
        });
    }

    function drawCard(result, art, avatar) {
        var type = DATA.types[result.type];
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var width = 720;
        var left = 84;
        var inner = width - left * 2;
        var center = width / 2;

        // 설명 캡슐: 한 줄 높이 36, 위아래 여백 11, 좌우 여백 25, 캡슐 사이 11
        ctx.font = '500 22px ' + FONT;
        var descs = type.descriptions.map(function (desc) {
            var lines = wrapText(ctx, desc, inner - 50);
            return {
                lines: lines,
                width: Math.max.apply(null, lines.map(function (line) { return ctx.measureText(line).width; })) + 50,
                height: lines.length * 36 + 22
            };
        });
        var descsHeight = descs.reduce(function (acc, item) { return acc + item.height; }, 0) + (descs.length - 1) * 11;

        var reelTop = 130;
        var reelHeight = inner;
        var typeTop = reelTop + reelHeight + 42;
        var descsTop = typeTop + 96;
        var dividerTop = descsTop + descsHeight + 28;
        var barTop = dividerTop + 34;
        var chemiTop = barTop + 92;
        var cardBottom = chemiTop + 92 + 64;
        var height = cardBottom + 80;

        canvas.width = width * 2;
        canvas.height = height * 2;
        ctx.scale(2, 2);
        ctx.textBaseline = 'middle';

        var background = ctx.createLinearGradient(0, 0, width, height);
        background.addColorStop(0, '#F4F2F7');
        background.addColorStop(1, '#F7EFE6');
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
        drawOrb(ctx, 90, 130, 380, '216, 220, 242');
        drawOrb(ctx, 640, height - 160, 400, '243, 223, 206');

        var fill = function (x, y, w, h, r, color) {
            ctx.fillStyle = color;
            roundedPath(ctx, x, y, w, h, r);
            ctx.fill();
        };
        // 저장 이미지용 유리: 블러 없이 반투명 단색 배경과 얇은 테두리로만 그립니다.
        var glass = function (x, y, w, h, r, alpha) {
            fill(x, y, w, h, r, 'rgba(255, 255, 255, ' + alpha + ')');
            ctx.strokeStyle = 'rgba(140, 146, 184, 0.24)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        };
        var text = function (value, x, y, font, color, align, maxWidth) {
            ctx.textAlign = align;
            ctx.font = font + ' ' + FONT;
            ctx.fillStyle = color;
            ctx.fillText(value, x, y, maxWidth);
        };
        var dot = function (x, y, radius, color) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        };

        // 유리 스마트폰: 측면 버튼 → 바깥 테두리 → 안쪽 화면
        [[33, 206, 40], [33, 276, 76], [33, 368, 76], [width - 43, 296, 118]].forEach(function (key) {
            var metal = ctx.createLinearGradient(key[0], 0, key[0] + 10, 0);
            metal.addColorStop(0, '#A3A8C6');
            metal.addColorStop(0.5, '#F3F3FA');
            metal.addColorStop(1, '#B4B8D2');
            fill(key[0], key[1], 10, key[2], 4, metal);
        });
        ctx.save();
        ctx.shadowColor = 'rgba(62, 66, 112, 0.2)';
        ctx.shadowBlur = 60;
        ctx.shadowOffsetY = 32;
        fill(40, 40, width - 80, cardBottom - 40, 76, '#F1F0F8');
        ctx.restore();
        var rim = ctx.createLinearGradient(40, 40, width - 40, cardBottom);
        rim.addColorStop(0, '#FFFFFF');
        rim.addColorStop(0.28, '#D9DAEA');
        rim.addColorStop(0.5, '#FBFBFE');
        rim.addColorStop(0.76, '#D3D3E5');
        rim.addColorStop(1, '#FFFFFF');
        fill(40, 40, width - 80, cardBottom - 40, 76, rim);
        ctx.strokeStyle = 'rgba(140, 146, 184, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        var screen = ctx.createLinearGradient(54, 54, width - 54, cardBottom);
        screen.addColorStop(0, '#F3F2FA');
        screen.addColorStop(1, '#FBF6F1');
        fill(54, 54, width - 108, cardBottom - 68, 63, screen);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        fill(center - 62, cardBottom - 36, 124, 7, 3.5, 'rgba(28, 33, 53, 0.2)');

        ctx.font = '600 20px ' + FONT;
        var liveWidth = ctx.measureText(LIVE_TEXT).width + 62;
        glass(center - liveWidth / 2, 74, liveWidth, 40, 20, 0.65);
        dot(center - liveWidth / 2 + 25, 94, 6, '#3DB57C');
        text(LIVE_TEXT, center + 9, 95, '600 20px', '#3B4260', 'center');

        // 피드 그림. 화면의 object-fit: cover 처럼 가운데를 잘라 그립니다.
        ctx.save();
        roundedPath(ctx, left, reelTop, inner, reelHeight, 34);
        ctx.clip();
        ctx.fillStyle = '#E3E0EF';
        ctx.fillRect(left, reelTop, inner, reelHeight);
        if (art) {
            var scale = Math.max(inner / art.naturalWidth, reelHeight / art.naturalHeight);
            var cropWidth = inner / scale;
            var cropHeight = reelHeight / scale;
            ctx.drawImage(art, (art.naturalWidth - cropWidth) / 2, (art.naturalHeight - cropHeight) / 2, cropWidth, cropHeight, left, reelTop, inner, reelHeight);
        }
        // 흰 해시태그와 재생 줄이 밝은 그림에 묻히지 않게 아래 28%만 은은하게 어둡게 합니다.
        var scrimTop = reelTop + reelHeight * 0.72;
        var scrim = ctx.createLinearGradient(0, reelTop + reelHeight, 0, scrimTop);
        scrim.addColorStop(0, 'rgba(24, 28, 46, 0.28)');
        scrim.addColorStop(1, 'rgba(24, 28, 46, 0)');
        ctx.fillStyle = scrim;
        ctx.fillRect(left, scrimTop, inner, reelHeight * 0.28);
        // CSS의 radial-gradient(at 92% 85%)와 같은 타원 모양 음영
        var corner = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.55);
        corner.addColorStop(0, 'rgba(24, 28, 46, 0.22)');
        corner.addColorStop(1, 'rgba(24, 28, 46, 0)');
        ctx.translate(left + inner * 0.92, reelTop + reelHeight * 0.85);
        ctx.scale(inner * 0.92 * Math.SQRT2, reelHeight * 0.85 * Math.SQRT2);
        ctx.fillStyle = corner;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
        // 아이콘 [이름, 오른쪽 끝에서 중심까지, 아래 끝에서 중심까지, 크기]
        [['heart', 40, 169, 36], ['bookmark', 40, 115, 36], ['note', 40, 61, 36]].forEach(function (item) {
            var shape = new Path2D(ART.icons[item[0]].join(' '));
            ctx.save();
            ctx.shadowColor = 'rgba(24, 28, 46, 0.42)';
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 4;
            ctx.translate(left + inner - item[1] - item[3] / 2, reelTop + reelHeight - item[2] - item[3] / 2);
            ctx.scale(item[3] / 24, item[3] / 24);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
            ctx.lineWidth = 1.75;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke(shape);
            ctx.restore();
        });
        var lineTop = reelTop + reelHeight - 26;
        fill(left + 28, lineTop, inner - 56, 2, 1, 'rgba(255, 255, 255, 0.55)');
        fill(left + 28, lineTop, (inner - 56) * 0.45, 2, 1, '#FFFFFF');
        dot(left + 28 + (inner - 56) * 0.45, lineTop + 1, 6, '#FFFFFF');

        // 왼쪽 위 프로필: 캐릭터 그림(화면처럼 1.25배 확대) + 유형명 + 음원
        var topColor = type.darkImage ? '#FFFFFF' : '#181C2E';
        var avatarX = left + 54;
        var avatarY = reelTop + 50;
        dot(avatarX, avatarY, 32, '#FFFFFF');
        if (avatar) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(avatarX, avatarY, 29.5, 0, Math.PI * 2);
            ctx.clip();
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(avatar, avatarX - 37, avatarY - 37, 74, 74);
            ctx.restore();
        }
        text(type.displayName, left + 98, avatarY - 12, '600 26px', topColor, 'left');
        ctx.globalAlpha = 0.8;
        text('♫ ' + type.track, left + 98, avatarY + 18, '500 19px', topColor, 'left');
        ctx.globalAlpha = 1;

        // 오른쪽 위 더보기: 아래 아이콘들과 같은 세로줄에 맞춥니다.
        [-12.5, 0, 12.5].forEach(function (gap) {
            dot(left + inner - 40 + gap, avatarY, 2.7, topColor);
        });

        // 왼쪽 아래 해시태그
        var tagLeft = left + 20;
        type.tags.forEach(function (tag) {
            ctx.font = '600 19px ' + FONT;
            var tagWidth = ctx.measureText(tag).width + 24;
            fill(tagLeft, lineTop - 46, tagWidth, 34, 17, 'rgba(24, 28, 46, 0.46)');
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            text(tag, tagLeft + 12, lineTop - 28, '600 19px', '#FFFFFF', 'left');
            tagLeft += tagWidth + 7;
        });

        text(TYPE_LABEL, center, typeTop, '500 23px', '#6D7185', 'center', inner);
        text(type.title, center, typeTop + 44, '700 41px', '#181C2E', 'center', inner);

        var descTop = descsTop;
        descs.forEach(function (item) {
            glass(center - item.width / 2, descTop, item.width, item.height, 22, 0.42);
            item.lines.forEach(function (line, index) {
                text(line, center, descTop + 29 + index * 36, '500 22px', '#52596E', 'center');
            });
            descTop += item.height + 11;
        });
        fill(left, dividerTop, inner, 1.5, 0.5, 'rgba(33, 41, 61, 0.09)');

        // 구성비: 제목 → 범례 → 바
        text('무의식 알고리즘 구성비', left, barTop, '500 20px', '#73778A', 'left');
        ctx.save();
        roundedPath(ctx, left, barTop + 53, inner, 15, 7.5);
        ctx.clip();
        var offset = left;
        type.shares.forEach(function (item, index) {
            var part = inner * item.percent / 100;
            var gap = index < type.shares.length - 1 ? 4 : 0;
            fill(offset, barTop + 53, part - gap, 15, 4, SHARE_COLORS[index]);
            offset += part;
        });
        ctx.restore();
        // 범례는 화면의 space-between처럼 남는 폭을 항목 사이에 똑같이 나눕니다.
        ctx.font = '500 21px ' + FONT;
        var labels = type.shares.map(function (item) {
            var value = item.label + ' ' + item.percent + '%';
            return { value: value, width: ctx.measureText(value).width + 20 };
        });
        var labelsWidth = labels.reduce(function (acc, item) { return acc + item.width; }, 0);
        var labelGap = (inner - labelsWidth) / (labels.length - 1);
        var start = left;
        labels.forEach(function (item, index) {
            dot(start + 6, barTop + 31, 6, SHARE_COLORS[index]);
            text(item.value, start + 20, barTop + 32, '500 21px', '#3E455E', 'left');
            start += item.width + labelGap;
        });

        // 케미
        glass(left, chemiTop, inner, 92, 26, 0.5);
        fill(center - 0.75, chemiTop + 20, 1.5, 52, 0.5, 'rgba(33, 41, 61, 0.12)');
        [['🤝 환상의 케미', type.bestChemistry], ['⚡ 아쉬운 케미', type.worstChemistry]].forEach(function (item, index) {
            var x = left + inner * (index * 2 + 1) / 4;
            text(item[0], x, chemiTop + 31, '500 20px', '#5B6178', 'center');
            text(DATA.types[item[1]].displayName, x, chemiTop + 62, '700 23px', '#181C2E', 'center', inner / 2 - 24);
        });

        text('개취존중  |  ' + TEST_NAME, center, cardBottom + 40, '500 20px', '#5B6178', 'center');
        return canvas;
    }

    function createCardBlob(result) {
        var type = DATA.types[result.type];
        // 화면에 있는 글자는 이미 받아 둔 글꼴로 그립니다.
        var text = app.querySelector('.id-card').textContent + TEST_NAME + '개취존중';
        // 글꼴을 받지 못해도 기본 글꼴로 이미지를 만듭니다.
        var fonts = document.fonts ? Promise.all(['500', '600', '700', '800'].map(function (weight) {
            return document.fonts.load(weight + ' 20px "Pretendard Variable"', text);
        })).catch(function () {}) : Promise.resolve();
        return Promise.all([type.image, type.icon].map(function (src) {
            return loadImage(src).catch(function () { return null; });
        }).concat(fonts)).then(function (loaded) {
            var canvas = drawCard(result, loaded[0], loaded[1]);
            return new Promise(function (resolve, reject) {
                canvas.toBlob(function (blob) {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('이미지를 만들지 못했습니다.'));
                    }
                }, 'image/png');
            });
        });
    }

    function handleSave() {
        if (saving) {
            return;
        }
        saving = true;
        createCardBlob(current.result).then(function (blob) {
            // 카카오톡·인스타그램 같은 앱 안 브라우저는 파일 다운로드가 막혀 있어 이미지를 띄웁니다.
            if (/KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\//i.test(navigator.userAgent) && saveDialog.showModal) {
                var reader = new FileReader();
                reader.onload = function () {
                    saveImage.src = reader.result;
                    saveDialog.showModal();
                };
                reader.readAsDataURL(blob);
                return;
            }
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'gaechwi-type-' + current.result.type + '.png';
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            showToast('결과 이미지를 저장했어요');
        }).catch(function () {
            showToast('이미지를 저장하지 못했어요. 화면을 캡처해 주세요');
        }).then(function () {
            saving = false;
        });
    }

    /* ---------- 라우터 ---------- */

    function route() {
        window.clearTimeout(viewTimer);
        busy = false;
        [saveDialog, shareDialog].forEach(function (dialog) {
            if (dialog.open) {
                dialog.close();
            }
        });

        var linkedId = new URLSearchParams(window.location.search).get('g');
        if (!window.location.hash && SESSION.isId(linkedId)) {
            window.location.replace('#/g/' + linkedId);
            return;
        }

        var here = parseRoute();
        if (here.sessionId) {
            if (!SESSION.isId(here.sessionId)) {
                renderBrokenLink();
                return;
            }
            // 링크를 만들었거나 리포트를 연 브라우저에서는 테스트 대신 리포트를 엽니다. 만든 사람의 답이 친구의 결과로 저장되지 않게 합니다.
            var reportKey = SESSION.findKey(here.sessionId);
            if (reportKey) {
                window.location.replace(SESSION.reportUrl(here.sessionId, reportKey));
                return;
            }
            if (!giver || giver.id !== here.sessionId) {
                loadGiver(here.sessionId);
                return;
            }
            if (giver.session.status === 'completed') {
                current = readSavedResult(giver.session.friendResult);
                if (current) {
                    renderResult(false);
                } else {
                    renderMessage('결과를 불러올 수 없어요', '테스트가 바뀌어 이전 결과를 보여드릴 수 없어요.');
                }
                return;
            }
        }
        var state = loadState();
        var index = questionIndex();

        if (index !== -1) {
            // 답하지 않은 문항을 건너뛸 수 없습니다.
            if (!state) {
                go('/', true);
            } else if (index > answeredCount(state)) {
                go('/q' + (answeredCount(state) + 1), true);
            } else {
                renderQuestion(index, state);
            }
            return;
        }

        if (here.path === '/pick' || here.path === '/result') {
            var shared = here.path === '/result' && readSharedResult(here.params);
            if (shared) {
                current = shared;
                renderResult(true);
                return;
            }
            if (!state || answeredCount(state) !== TOTAL) {
                go('/', true);
                return;
            }
            var result = scoreAnswers(state.answers);
            var gifts = pickGifts(result, readConfig());
            current = {
                answers: state.answers,
                result: result,
                gifts: gifts,
                selectedGiftId: findById(gifts, state.selectedGiftId) ? state.selectedGiftId : ''
            };
            if (here.path === '/pick') {
                renderPick();
            } else if (current.selectedGiftId) {
                renderResult(false);
            } else {
                // 선물을 골라야 결과를 볼 수 있습니다.
                go('/pick', true);
            }
            return;
        }

        renderIntro();
    }

    /* ---------- 이벤트 (위임) ---------- */

    app.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');
        if (!button) {
            return;
        }
        var state = loadState();
        switch (button.getAttribute('data-action')) {
            case 'start':
                // 답변과 고른 선물은 '테스트 다시하기'에서만 지웁니다.
                if (!state) {
                    saveState(newState());
                }
                go('/q1');
                break;
            case 'answer':
                handleAnswer(button);
                break;
            case 'prev':
                if (!busy) {
                    go('/q' + questionIndex());
                }
                break;
            case 'share':
                handleShare();
                break;
            case 'pick':
                handlePick(button);
                break;
            case 'confirm':
                handleConfirm();
                break;
            case 'back-to-test':
                go('/q' + TOTAL);
                break;
            case 'repick':
                go('/pick');
                break;
            case 'reload':
                route();
                break;
            case 'resend':
                sendResult(true);
                break;
            case 'save':
                handleSave();
                break;
            case 'try':
                handleTry();
                break;
            case 'retry':
                handleRetry();
                break;
            default:
                break;
        }
    });

    document.querySelector('.share-dialog__copy').addEventListener('click', copyFromDialog);

    // 사진을 불러오지 못하면 깨진 그림 대신 빈 유리판(선물은 선물 아이콘)을 보여줍니다. (error는 버블링되지 않아 캡처로 듣습니다.)
    app.addEventListener('error', function (event) {
        if (event.target.matches('.gift__image, .reel__image')) {
            event.target.classList.add('is-broken');
        }
    }, true);

    // iOS 사파리는 터치 이벤트를 듣고 있어야 :active(눌림) 스타일을 보여줍니다.
    app.addEventListener('touchstart', function () {}, { passive: true });

    window.addEventListener('hashchange', route);
    route();
})();
