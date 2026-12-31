// CSS 선택자로만 DOM 요소를 선택합니다.
(function () {
    'use strict';

    var DATA = window.GAECHWI_TEST_DATA;
    var BASE = window.GAECHWI_DATA;          // 조건(예산·성별·순간)
    var GIFTS = window.GAECHWI_DEMO_GIFTS;
    var ART = window.GAECHWI_TEST_ART;
    var QUESTIONS = DATA.questions;
    var TOTAL = QUESTIONS.length;
    var TYPE_KEYS = Object.keys(DATA.types);

    var TEST_NAME = '내 무의식 알고리즘 해독기';
    var STORAGE_PREFIX = 'gaechwi:decoder:';
    var ANSWER_MS = 240;     // 고른 표시를 보여준 뒤 다음 문항으로 넘어가기까지의 시간
    var LEAVE_MS = 160;      // 이전 문항이 사라지는 시간 (CSS .is-leaving 과 같은 값)
    var LOADING_MS = 1200;
    var TOAST_MS = 2600;
    var FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    var app = document.querySelector('#app');
    var toast = document.querySelector('.toast');
    var saveDialog = document.querySelector('.save-dialog');
    var saveImage = document.querySelector('.save-dialog__image');

    var viewTimer = null;
    var toastTimer = null;
    var busy = false;        // 전환 중 연속 탭 차단
    var saving = false;
    var memory = {};         // 저장소를 쓸 수 없을 때의 임시 보관
    var current = null;      // 지금 보고 있는 결과 { result, gifts, answers, picks: 고른 선물 id }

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
     * #/result      결과 (a, k 값이 있으면 공유받은 결과)
     * 뒤에 붙는 t·b·g·o 는 gaechwi.html 의 링크 만들기에서 넘어온 값입니다.
     */

    function parseRoute() {
        var raw = window.location.hash.replace(/^#/, '') || '/';
        var idx = raw.indexOf('?');
        return {
            path: idx === -1 ? raw : raw.slice(0, idx),
            query: idx === -1 ? '' : raw.slice(idx),
            params: new URLSearchParams(idx === -1 ? '' : raw.slice(idx + 1))
        };
    }

    function go(path, replace) {
        var hash = '#' + path + parseRoute().query;
        if (hash === window.location.hash) {
            route();
        } else if (replace) {
            window.location.replace(hash);
        } else {
            window.location.hash = hash;
        }
    }

    // 조건 값은 있는 것만 씁니다. 잘못된 값은 없는 것으로 봅니다.
    function readConfig(params) {
        return {
            budget: findById(BASE.budgets, params.get('b')),
            gender: findById(BASE.genders, params.get('g')),
            occasion: findById(BASE.occasions, params.get('o'))
        };
    }

    /* ---------- 진행 상태 (탭을 닫기 전까지 유지) ---------- */

    function storageKey() {
        var id = parseRoute().params.get('t');
        return STORAGE_PREFIX + (/^[a-z0-9]{6,16}$/.test(id || '') ? id : 'direct');
    }

    // 문항별 선택지 순서는 시작할 때 한 번만 섞어 저장합니다.
    function newState() {
        var order = {};
        QUESTIONS.forEach(function (question) {
            order[question.id] = shuffle(question.options.map(function (option) { return option.id; }));
        });
        return { order: order, answers: {} };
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

        // 동점이면 '친구들이 말하는 나'(q8)에서 고른 유형을 앞에 둡니다.
        var tieBreak = findById(QUESTIONS[7].options, answers.q8).weights;
        var ranked = TYPE_KEYS.slice().sort(function (a, b) {
            return scores[b] - scores[a] ||
                (tieBreak[b] || 0) - (tieBreak[a] || 0) ||
                TYPE_KEYS.indexOf(a) - TYPE_KEYS.indexOf(b);
        });

        return { type: ranked[0], scores: scores, moodTag: moodTag, shares: toShares(ranked, scores) };
    }

    // 상위 3개 점수를 합이 정확히 100인 %로 바꿉니다.
    function toShares(ranked, scores) {
        var top = ranked.slice(0, 3).filter(function (key) { return scores[key] > 0; });
        var sum = top.reduce(function (acc, key) { return acc + scores[key]; }, 0);
        var shares = top.map(function (key) {
            var exact = scores[key] / sum * 100;
            return { key: key, percent: Math.floor(exact), rest: exact % 1 };
        });
        var left = 100 - shares.reduce(function (acc, item) { return acc + item.percent; }, 0);
        shares.slice().sort(function (a, b) { return b.rest - a.rest; }).slice(0, left).forEach(function (item) {
            item.percent += 1;
        });
        return shares;
    }

    function sharesText(result) {
        return result.shares.map(function (item) {
            return DATA.types[item.key].shareLabel + ' ' + item.percent + '%';
        }).join(' · ');
    }

    /* ---------- 선물 고르기 ---------- */

    // 예산 구간이 몇 칸 떨어져 있는지. 같은 거리라면 예산을 넘는 쪽을 뒤로 보냅니다.
    function budgetDistance(gift, budget) {
        var ids = BASE.budgets.map(function (item) { return item.id; });
        var target = ids.indexOf(budget.id);
        return Math.min.apply(null, gift.budgets.map(function (id) {
            var gap = ids.indexOf(id) - target;
            return gap > 0 ? gap + 0.5 : -gap;
        }));
    }

    function pickGifts(result, config) {
        var hasConfig = config.budget || config.gender || config.occasion;
        // 조건 없이 들어오면 유형별 대표 선물 4개를 보여줍니다.
        var pool = hasConfig ? GIFTS : GIFTS.filter(function (gift) { return gift.type === result.type; });
        var total = TYPE_KEYS.reduce(function (acc, key) { return acc + result.scores[key]; }, 0);

        return pool.map(function (gift, index) {
            var genderFits = !config.gender || config.gender.id === 'n' || !gift.genders ||
                gift.genders.indexOf(config.gender.id) !== -1;
            return {
                gift: gift,
                index: index,
                far: (config.budget ? budgetDistance(gift, config.budget) : 0) + (genderFits ? 0 : 10),
                score: (gift.type === result.type ? 6 : 0) +
                    result.scores[gift.type] / total * 4 +
                    (gift.moods.indexOf(result.moodTag) !== -1 ? 2 : 0) +
                    (config.occasion && gift.occasions.indexOf(config.occasion.id) !== -1 ? 2 : 0)
            };
        }).sort(function (a, b) {
            return a.far - b.far || b.score - a.score || a.index - b.index;
        }).slice(0, 4).map(function (item) { return item.gift; });
    }

    /* ---------- 결과 공유 링크 ----------
     * 답변 번호(a), 추천 선물(k), 고른 선물(s)만 담습니다. 예산 등 보낸 사람이 정한 조건은 넣지 않습니다.
     */

    function resultLink(picks) {
        var answers = QUESTIONS.map(function (question) {
            return current.answers[question.id].slice(-1);
        }).join('');
        var gifts = current.gifts.map(function (gift) { return gift.id; }).join('.');
        return window.location.href.split('#')[0] + '#/result?a=' + answers + '&k=' + gifts +
            (picks ? '&s=' + picks.join('.') : '');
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
        var result = scoreAnswers(answers);
        var ids = (params.get('k') || '').split('.');
        var gifts = GIFTS.filter(function (gift) { return ids.indexOf(gift.id) !== -1; })
            .sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
        if (gifts.length !== 4) {
            gifts = pickGifts(result, {});
        }
        return {
            answers: answers,
            result: result,
            gifts: gifts,
            picks: (params.get('s') || '').split('.').filter(function (id) { return findById(gifts, id); })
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
                '<p class="intro__badge glass">' + lineIcon('sparkle') + TEST_NAME + '</p>' +
                '<h1 class="intro__title">이 릴스는 왜<br>나에게 떴을까?</h1>' +
                '<p class="intro__lead">무심코 한 9개의 선택으로 내 무의식 해독하기</p>' +
                '<p class="intro__time">' + lineIcon('bolt') + '9문항 • 약 2분 소요</p>' +
                '</div>' +
                heroGraphic() +
                '<div class="intro__bottom">' +
                '<p class="intro__count glass">' + lineIcon('users') + '<span>지금까지 <strong>' + DATA.participants.toLocaleString('ko-KR') + '명</strong>이 해독 완료!</span></p>' +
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
        state.answers[QUESTIONS[index].id] = button.getAttribute('data-option');
        saveState(state);

        app.querySelectorAll('.option').forEach(function (option) {
            option.classList.toggle('is-selected', option === button);
            option.setAttribute('aria-pressed', String(option === button));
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
                '<div class="loading glass"><div class="loading__prism" aria-hidden="true"></div>' + waveform() +
                '<p class="loading__text" role="status">무의식 알고리즘 해독 중...</p></div>' +
            '</section>',
            '.loading__text'
        );
        viewTimer = window.setTimeout(function () { go('/result'); }, LOADING_MS);
    }

    /* ---------- 화면 3: 결과 ---------- */

    // 카드를 누르면 선택, '보러가기'를 누르면 상품 페이지로 갑니다. 공유받은 화면에서는 고른 결과만 보여줍니다.
    function giftCard(gift, shared) {
        var picked = current.picks.indexOf(gift.id) !== -1;
        var body = '<span class="gift__photo"><img class="gift__image" src="' + esc(gift.imageUrl) + '" alt="" width="180" height="150" referrerpolicy="no-referrer">' +
                '<span class="gift__check">' + lineIcon('check') + '</span></span>' +
            '<span class="gift__brand">' + esc(gift.brand) + '</span>' +
            '<span class="gift__name">' + esc(gift.name) + '</span>';
        return '<li class="gift glass' + (picked ? ' is-picked' : '') + '">' +
            (shared
                ? '<div class="gift__pick">' + body + (picked ? '<span class="sr-only">고른 선물</span>' : '') + '</div>'
                : '<button type="button" class="gift__pick" data-action="pick" data-gift="' + esc(gift.id) + '" aria-pressed="' + picked + '">' + body + '</button>') +
            '<a class="gift__more" href="' + esc(gift.productUrl) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(gift.name) + ' 보러가기 (새 창)">보러가기' + ICONS.next + '</a>' +
        '</li>';
    }

    function giftHeading(shared) {
        if (!shared) {
            return ['이 알고리즘이 반가워할 추천 선물', '마음에 드는 선물을 골라주세요'];
        }
        return current.picks.length
            ? ['이 선물에 마음이 머물렀어요', '체크된 선물이 직접 고른 선물이에요']
            : ['이 알고리즘이 반가워할 추천 선물', ''];
    }

    function renderResult(shared) {
        var type = DATA.types[current.result.type];
        var heading = giftHeading(shared);
        setView(
            '<section class="view view--result">' +
                '<header class="result-header">' +
                    '<p class="result-header__brand">GAE-CHWI</p>' +
                    '<p class="result-header__title">내 무의식 알고리즘 해독 결과</p>' +
                    '<button type="button" class="icon-button" data-action="share" aria-label="결과 공유하기">' + ICONS.share + '</button>' +
                '</header>' +
                '<article class="id-card glass">' +
                    '<img class="id-card__art" src="' + ART.types[current.result.type] + '" alt="" width="430" height="120">' +
                    '<p class="id-card__share">' + lineIcon('sparkle') + esc(sharesText(current.result)) + '</p>' +
                    '<h1 class="id-card__title">' + esc(type.title) + '</h1>' +
                    '<p class="id-card__tags">' + type.tags.map(function (tag) { return '<span>' + esc(tag) + '</span>'; }).join(' ') + '</p>' +
                '</article>' +
                '<h2 class="gift-title">' + lineIcon('gift') + heading[0] + '</h2>' +
                (heading[1] ? '<p class="gift-guide">' + heading[1] + '</p>' : '') +
                '<ul class="gift-list">' + current.gifts.map(function (gift) { return giftCard(gift, shared); }).join('') + '</ul>' +
                (shared
                    ? '<button type="button" class="button button--navy send-button" data-action="retry">나도 테스트하기' + ICONS.arrow + '</button>'
                    : '<button type="button" class="button button--navy send-button" data-action="send"></button>') +
                '<div class="actions">' +
                    '<button type="button" class="button button--light" data-action="save">' + ICONS.save + '결과 이미지 저장</button>' +
                    '<button type="button" class="button button--light" data-action="share">' + ICONS.chat + '카톡으로 결과 공유</button>' +
                '</div>' +
                '<footer class="footer">' + footerText() +
                    (shared ? '' : '<button type="button" class="retry-button" data-action="retry">테스트 다시하기' + lineIcon('refresh') + '</button>') +
                '</footer>' +
            '</section>',
            '.id-card__title'
        );
        if (!shared) {
            updateSendButton();
        }
    }

    // 하나 이상 골라야 버튼이 켜지고, 켜진 뒤에는 화면 아래에 따라다닙니다. (CSS .is-ready)
    function updateSendButton() {
        var button = app.querySelector('.send-button');
        var count = current.picks.length;
        button.disabled = count === 0;
        button.classList.toggle('is-ready', count > 0);
        button.innerHTML = count
            ? '선택한 선물로 마음 전하기<span class="send-button__count">' + count + '</span>' + ICONS.arrow
            : '선물을 1개 이상 골라주세요';
    }

    function handlePick(button) {
        var id = button.getAttribute('data-gift');
        var picked = current.picks.indexOf(id) === -1;
        // 고른 순서와 상관없이 화면에 보이는 순서로 담습니다.
        current.picks = current.gifts.map(function (gift) { return gift.id; }).filter(function (giftId) {
            return giftId === id ? picked : current.picks.indexOf(giftId) !== -1;
        });
        var state = loadState();
        if (state) {
            state.picks = current.picks;
            saveState(state);
        }
        button.setAttribute('aria-pressed', String(picked));
        button.closest('.gift').classList.toggle('is-picked', picked);
        updateSendButton();
    }

    function handleRetry() {
        var shared = parseRoute().params.has('a');
        if (shared) {
            // 공유받은 결과에서는 결과 값을 뗀 처음 화면으로 갑니다.
            window.location.hash = '#/';
            return;
        }
        saveState(newState());
        go('/');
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

    // 카카오 앱 키를 연동하기 전까지는 기기의 공유 창을 열고, 없으면 링크를 복사합니다.
    function shareOrCopy(text, link, copiedMessage) {
        var copyInstead = function () {
            copyText(text + '\n' + link).then(function (copied) {
                showToast(copied ? copiedMessage : '링크를 복사하지 못했어요. 잠시 후 다시 시도해 주세요');
            });
        };
        if (typeof navigator.share !== 'function') {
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
            '내 무의식 알고리즘은 "' + DATA.types[current.result.type].title + '"!',
            resultLink(),
            '결과 링크를 복사했어요. 카톡에 붙여넣어 주세요'
        );
    }

    // 고른 선물 이름과, 고른 표시가 보이는 결과 링크를 링크를 보내준 사람에게 전합니다.
    function handleSend() {
        var names = current.picks.map(function (id) {
            var gift = findById(current.gifts, id);
            return '· ' + gift.brand + ' ' + gift.name;
        });
        shareOrCopy(
            '이 선물에 마음이 머물렀어요\n' + names.join('\n'),
            resultLink(current.picks),
            '고른 선물을 복사했어요. 링크를 보내준 분께 붙여넣어 주세요'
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

    function drawOrb(ctx, x, y, radius, rgb) {
        var orb = ctx.createRadialGradient(x, y, 0, x, y, radius);
        orb.addColorStop(0, 'rgba(' + rgb + ', 0.95)');
        orb.addColorStop(1, 'rgba(' + rgb + ', 0)');
        ctx.fillStyle = orb;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    function drawIcon(ctx, name, x, y, size, color) {
        ctx.save();
        ctx.translate(x, y - size / 2);
        ctx.scale(size / 24, size / 24);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ART.icons[name].forEach(function (path) { ctx.stroke(new Path2D(path)); });
        ctx.restore();
    }

    // 아이콘과 글자를 한 덩어리로 centerX 에 가운데 맞춰 그립니다.
    function drawIconText(ctx, icon, text, centerX, y, size, color) {
        var gap = size * 0.35;
        var start = centerX - (size + gap + ctx.measureText(text).width) / 2;
        drawIcon(ctx, icon, start, y - 1, size, color);
        ctx.textAlign = 'left';
        ctx.fillStyle = color;
        ctx.fillText(text, start + size + gap, y);
    }

    function loadImage(src) {
        return new Promise(function (resolve, reject) {
            var image = new Image();
            image.onload = function () { resolve(image); };
            image.onerror = reject;
            image.src = src;
        });
    }

    function drawCard(result, art) {
        var type = DATA.types[result.type];
        var canvas = document.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var width = 720;
        var left = 76;
        var inner = width - left * 2;

        var artHeight = inner * 120 / 430;
        var cardBottom = 452;
        var height = cardBottom + 84;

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

        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        roundedPath(ctx, 40, 40, width - 80, cardBottom - 40, 36);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.drawImage(art, left, 62, inner, artHeight);

        ctx.textAlign = 'center';
        ctx.font = '600 21px ' + FONT;
        var chip = sharesText(result);
        var chipWidth = Math.min(ctx.measureText(chip).width + 74, inner);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        roundedPath(ctx, (width - chipWidth) / 2, 238, chipWidth, 46, 23);
        ctx.fill();
        drawIconText(ctx, 'sparkle', chip, width / 2, 262, 22, '#3E455E');

        ctx.textAlign = 'center';
        ctx.font = '800 43px ' + FONT;
        ctx.fillStyle = '#181C2E';
        ctx.fillText(type.title, width / 2, 336, inner);

        ctx.font = '500 24px ' + FONT;
        ctx.fillStyle = '#5B6178';
        ctx.fillText(type.tags.join('  '), width / 2, 398, inner);

        ctx.textAlign = 'center';
        ctx.font = '500 20px ' + FONT;
        ctx.fillStyle = '#5B6178';
        ctx.fillText('개취존중  |  ' + TEST_NAME, width / 2, cardBottom + 42);
        return canvas;
    }

    function createCardBlob(result) {
        var type = DATA.types[result.type];
        var text = type.title + type.tags.join('') + sharesText(result) + TEST_NAME + '개취존중';
        // 글꼴을 받지 못해도 기본 글꼴로 이미지를 만듭니다.
        var fonts = document.fonts ? Promise.all(['500', '600', '800'].map(function (weight) {
            return document.fonts.load(weight + ' 20px "Pretendard Variable"', text);
        })).catch(function () {}) : Promise.resolve();
        return Promise.all([loadImage(ART.types[result.type]), fonts]).then(function (loaded) {
            var canvas = drawCard(result, loaded[0]);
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
            link.download = 'gaechwi-type-' + current.result.type.toLowerCase() + '.png';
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
        if (saveDialog.open) {
            saveDialog.close();
        }

        var here = parseRoute();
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

        if (here.path === '/result') {
            var shared = readSharedResult(here.params);
            if (shared) {
                current = shared;
                renderResult(true);
                return;
            }
            if (state && answeredCount(state) === TOTAL) {
                var result = scoreAnswers(state.answers);
                var gifts = pickGifts(result, readConfig(here.params));
                current = {
                    answers: state.answers,
                    result: result,
                    gifts: gifts,
                    picks: (state.picks || []).filter(function (id) { return findById(gifts, id); })
                };
                renderResult(false);
                return;
            }
            go('/', true);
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
        switch (button.getAttribute('data-action')) {
            case 'start':
                saveState(newState());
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
            case 'send':
                handleSend();
                break;
            case 'save':
                handleSave();
                break;
            case 'retry':
                handleRetry();
                break;
            default:
                break;
        }
    });

    // 상품 사진을 불러오지 못하면 깨진 그림 대신 빈 유리판을 보여줍니다. (error는 버블링되지 않아 캡처로 듣습니다.)
    app.addEventListener('error', function (event) {
        if (event.target.matches('.gift__image')) {
            event.target.classList.add('is-broken');
        }
    }, true);

    // iOS 사파리는 터치 이벤트를 듣고 있어야 :active(눌림) 스타일을 보여줍니다.
    app.addEventListener('touchstart', function () {}, { passive: true });

    window.addEventListener('hashchange', route);
    route();
})();
