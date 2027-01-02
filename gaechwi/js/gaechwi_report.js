// 선물 주는 사람 전용 리포트 (#/report/{id}/{비밀키}). 비밀키가 맞아야 열립니다. 가격이 나오는 화면은 이 페이지뿐입니다.
// CSS 선택자로만 DOM 요소를 선택합니다.
(function () {
    'use strict';

    var BASE = window.GAECHWI_DATA;
    var TYPES = window.GAECHWI_TEST_DATA.types;
    var SHOP = window.GAECHWI_PRODUCTS;
    var PRICES = window.GAECHWI_PRICES;
    var SESSION = window.GAECHWI_SESSION;
    var DEMO = window.GAECHWI_REPORT_DEMO;   // 내 컴퓨터에서 열었을 때만 있습니다.

    var ALTERNATIVE_MAX = 2;
    var TOAST_MS = 2600;
    var IMAGE_FITS = ['cover', 'contain'];
    var IMAGE_POSITIONS = ['center', 'top', 'bottom', 'left', 'right'];
    var ARROW = '<svg class="report-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11 11 1M2.5 1H11v8.5"/></svg>';
    var HOURGLASS = '<svg class="pending__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12M6 21h12M7.5 3v3.6c0 .8.3 1.5.9 2L12 12l3.6-3.4c.6-.5.9-1.2.9-2V3M7.5 21v-3.6c0-.8.3-1.5.9-2L12 12l3.6 3.4c.6.5.9 1.2.9 2V21"/>' +
        '<path class="pending__sand" d="M8.9 5.4h6.2v1.2c0 .5-.2.9-.5 1.2L12 10.3 9.4 7.8c-.3-.3-.5-.7-.5-1.2zM9 19.6c.5-1.3 1.6-2 3-2s2.5.7 3 2z"/></svg>';   // 모래는 위에 많이, 아래에 조금
    var REFRESH = '<svg class="refresh-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 4.5V10h-5.5M20.5 15a9 9 0 1 1-2.1-9.4L22 10"/></svg>';
    var COPY = '<svg class="copy-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5.5 15A2.5 2.5 0 0 1 3 12.5v-7A2.5 2.5 0 0 1 5.5 3h7A2.5 2.5 0 0 1 15 5.5"/></svg>';
    var WON = new Intl.NumberFormat('ko-KR');

    var LOADING_MS = 1500;    // 서버가 빨리 답해도 불러오는 화면을 보여 주는 시간. 점이 두 번 튑니다(CSS report-dot).

    var app = document.querySelector('#app');
    var toast = document.querySelector('.toast');
    var toastTimer = null;

    function esc(value) {
        return String(value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function findById(list, id) {
        return list.filter(function (item) { return item.id === id; })[0] || null;
    }

    // 대기 화면에서는 카드 바로 아래의 빈자리에 띄웁니다.
    function showToast(message) {
        var target = app.querySelector('.pending-toast .toast') || toast;
        window.clearTimeout(toastTimer);
        target.textContent = message;
        target.classList.add('is-visible');
        toastTimer = window.setTimeout(function () { target.classList.remove('is-visible'); }, TOAST_MS);
    }

    // 주소의 세션 id 와 비밀키. 형식이 다르면 빈 문자열
    // #/report/{id}/{비밀키} 와 #/report/{id}?k={비밀키} 를 모두 읽습니다. 이 브라우저가 기억하는 세션이면 그 비밀키를 먼저 씁니다.
    function parseRoute() {
        var match = /^#\/report\/([^/?]+)(?:\/([^/?]*))?\/?(?:\?(.*))?$/.exec(window.location.hash);
        var id = match && SESSION.isId(match[1]) ? match[1] : '';
        var key = match && (match[2] || new URLSearchParams(match[3]).get('k'));
        return { id: id, key: SESSION.findKey(id) || (SESSION.isKey(key) ? key : '') };
    }

    // 불러오는 동안 다른 주소로 옮겨 갔는지
    function isCurrent(here) {
        var now = parseRoute();
        return now.id === here.id && now.key === here.key;
    }

    function setView(html) {
        app.innerHTML = html;
        window.scrollTo(0, 0);
        app.scrollTop = 0;
        var title = app.querySelector('h1');
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
    }

    function brandLine() {
        return '<p class="report-header__top"><a class="report-header__brand" href="' + esc(SESSION.pageUrl('home')) + '">GAE-CHWI</a><span>개취존중</span></p>';
    }

    function page(name, body) {
        setView(
            '<section class="view view--report">' +
                '<header class="report-header">' +
                    brandLine() +
                    '<h1 class="report-header__title"><span aria-hidden="true">✦</span> <span class="report-header__name">' + esc(callName(name)) + '의 선물 취향 리포트</span></h1>' +
                '</header>' +
                body +
            '</section>'
        );
        document.fonts.ready.then(function () { shortenTitle(name); });
    }

    // 좁은 화면에서 긴 이름 때문에 제목이 두 줄이 되면 짧은 제목으로 바꿉니다.
    function shortenTitle(name) {
        var title = app.querySelector('.report-header__name');
        if (title && title.getClientRects().length > 1) {
            title.textContent = callName(name) + ' 선물 리포트';
        }
    }

    function callName(name) {
        return name ? name + '님' : '친구';
    }

    /* ---------- 불러오는 중 · 오류 · 대기 ---------- */

    function renderMessage(title, text, actions) {
        setView(
            '<section class="view view--loading">' +
                '<div class="message glass">' +
                    '<h1 class="message__title">' + esc(title) + '</h1>' +
                    (text ? '<p class="message__text">' + esc(text) + '</p>' : '') +
                    (actions || '') +
                '</div>' +
            '</section>'
        );
    }

    function renderLoading() {
        setView(
            '<section class="view view--loading">' +
                '<div class="message glass report-loading">' +
                    '<div class="report-loading__dots" aria-hidden="true"><i></i><i></i><i></i></div>' +
                    '<h1 class="message__title">선물 취향 리포트를<br>불러오고 있어요</h1>' +
                    '<p class="message__text">잠시만 기다려 주세요</p>' +
                '</div>' +
            '</section>'
        );
    }

    function renderNotFound() {
        renderMessage('리포트를 찾을 수 없어요', '주소가 잘못되었거나 30일이 지나 사라진 리포트예요.',
            '<a class="button button--navy" href="' + esc(SESSION.pageUrl('home')) + '">개취존중 홈으로</a>');
    }

    // 비밀키가 없거나 틀릴 때
    function renderLocked() {
        setView(
            '<section class="view view--report view--locked">' +
                brandLine() +
                '<div class="locked">' +
                    '<svg class="locked__mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10.5h12v9H6zM8.5 10.5v-3a3.5 3.5 0 0 1 7 0v3"/></svg>' +
                    '<h1 class="locked__title">링크를 만든 분만<br>볼 수 있어요</h1>' +
                    '<p class="locked__text">링크를 만들 때 저장해 둔<br>‘나만 보는 결과 링크’로 접속해 주세요.</p>' +
                '</div>' +
                '<nav class="next-links" aria-label="다음으로 할 일"><a class="next-link" href="' + esc(SESSION.pageUrl('home')) + '">개취존중 홈으로</a></nav>' +
            '</section>'
        );
    }

    // 미리보기로 테스트해도 친구의 결과로 저장되지 않게, 세션 없이 예산만 담은 주소로 엽니다.
    function previewUrl(session) {
        return SESSION.pageUrl('test') + '#/?' + new URLSearchParams({ t: 'p' + session.id, b: session.budget, p: '1' });
    }

    function renderPending(name, session) {
        page(name,
            '<article class="report-card report-card--pending glass">' +
                HOURGLASS +
                '<h2 class="report-card__title">' + '<span class="pending__part">' + esc(callName(name)) + '</span> <span class="pending__part">결과를 기다리고 있어요</span></h2>' +
                '<p class="pending__text">선물 취향 테스트가 완료되면<br>이 화면에서 바로 확인할 수 있어요</p>' +
                '<button type="button" class="button button--navy button--refresh" data-action="refresh">결과 새로고침하기' + REFRESH + '</button>' +
                '<button type="button" class="button button--light button--copy" data-action="copy">링크 다시 복사하기' + COPY + '</button>' +
            '</article>' +
            '<div class="pending-toast" role="status"><p class="toast"></p></div>' +
            nextLinks('링크 미리보기', previewUrl(session)) +
            '<footer class="footer"><p class="footer__text"><span>개취존중</span><span class="footer__bar" aria-hidden="true"></span><span>© GAECHWI</span></p></footer>'
        );
    }

    /* ---------- 완료된 리포트 ---------- */

    function infoOf(gift) {
        return PRICES[gift.id] || {};
    }

    // 정해진 값이 아니면 첫 번째(기본값)를 씁니다.
    function oneOf(list, value) {
        return list.indexOf(value) < 0 ? list[0] : value;
    }

    // 상품마다 사진이 달라 맞춤 방식(imageFit)과 위치(imagePosition)를 데이터로 고릅니다.
    function photo(gift, info, isMain) {
        return '<img class="report-photo report-photo--' + oneOf(IMAGE_FITS, info.imageFit) + ' report-photo--' + oneOf(IMAGE_POSITIONS, info.imagePosition) + '"' +
            (isMain ? ' fetchpriority="high"' : ' loading="lazy"') +
            ' src="' + esc(gift.imageUrl) + '" alt="' + esc(gift.brand + ' ' + gift.name) + ' 상품 사진" width="600" height="600" referrerpolicy="no-referrer">';
    }

    // '58,500원' 또는 58500 → 숫자와 단위를 나눠 표시합니다.
    function priceText(price, className) {
        var amount = Number(String(price || '').replace(/[^0-9]/g, ''));
        return amount ? '<span class="' + className + '"><span class="' + className + '-number">' + WON.format(amount) + '</span><span class="' + className + '-unit">원</span></span>' : '';
    }

    function shopLinkAttributes(gift) {
        return 'href="' + esc(gift.affiliateUrl) + '" target="_blank" rel="noopener noreferrer' + (SHOP.isAffiliate(gift) ? ' sponsored' : '') + '"';
    }

    function notice(show) {
        return show ? '<p class="pick__notice">' + esc(SHOP.AFFILIATE_DISCLOSURE) + '</p>' : '';
    }

    function pickSection(gift, name) {
        if (!gift) {
            return '<section class="pick"><p class="pick__missing">고른 선물의 정보를 지금은 불러올 수 없어요.</p></section>';
        }
        var info = infoOf(gift);
        var price = priceText(info.price, 'pick__price');
        return '<section class="pick">' +
            '<div class="pick__body">' +
                '<div class="pick__photo">' + photo(gift, info, true) + '</div>' +
                '<div class="pick__info">' +
                    '<p class="pick__brand">' + esc(gift.brand) + '</p>' +
                    '<h2 class="pick__name">' + esc(info.lineName || gift.name) + '</h2>' +
                    (price ? '<p class="pick__price-row"><span class="pick__price-label">판매가</span>' + price + '</p>' : '') +
                    (info.note ? '<p class="pick__caution pick__caution--note">' + esc(info.note) + '</p>' : '') +
                    '<p class="pick__caution">' + esc(info.caution || '가격과 재고는 판매처에서 달라질 수 있어요') + '</p>' +
                '</div>' +
            '</div>' +
            '<a class="pick__cta" ' + shopLinkAttributes(gift) + '>' +
                '<span>' + esc(name ? name + '님이' : '친구가') + ' 고른 선물 보러 가기</span>' +
                '<span class="sr-only">(새 창)</span>' +
                ARROW +
            '</a>' +
            notice(SHOP.isAffiliate(gift)) +
        '</section>';
    }

    // 취향 해설 카드. 문구와 그림은 gaechwi_test_data.js 의 유형 데이터입니다.
    function tasteSection(typeKey, type, name) {
        if (!type) {
            return '';
        }
        return '<section class="taste taste--' + esc(typeKey) + '">' +
            '<div class="taste__head">' +
                '<div class="taste__heading">' +
                    '<h2 class="taste__title"><span class="taste__who">' + esc(name ? name + '님은' : '친구는') + '</span> <span class="taste__type">' + esc(type.displayName) + '</span></h2>' +
                    '<p class="taste__track"><span class="taste__note-mark" aria-hidden="true">♫</span> ' + esc(type.track) + '</p>' +
                '</div>' +
                '<img class="taste__icon" src="' + esc(type.icon) + '" alt="" width="136" height="136" loading="lazy">' +
            '</div>' +
            '<div class="taste__note">' + type.tasteNote.split('\n\n').map(function (sentence) { return '<p>' + esc(sentence) + '</p>'; }).join('') + '</div>' +
            '<p class="taste__keywords">' + type.keywords.map(function (word) { return '<span class="taste__keyword">' + esc(word) + '</span>'; }).join(' · ') + '</p>' +
        '</section>';
    }

    function alternativeItem(gift) {
        var info = infoOf(gift);
        var body = '<span class="alternative__photo">' + photo(gift, info, false) + '</span>' +
            '<span class="alternative__brand">' + esc(gift.brand) + '</span>' +
            '<span class="alternative__name">' + esc(gift.name) + '</span>' +
            priceText(info.price, 'alternative__price');
        return '<li><a class="alternative" ' + shopLinkAttributes(gift) + '>' + body + '<span class="sr-only">(새 창)</span></a></li>';
    }

    // 원픽에 고지가 없을 때만 후보 아래에 고지를 답니다.
    function alternatives(gifts, picked) {
        if (!gifts.length) {
            return '';
        }
        return '<section class="alternatives">' +
            '<h2 class="alternatives__title">함께 고민해보기 좋은 후보</h2>' +
            '<ul class="alternatives__list">' + gifts.map(alternativeItem).join('') + '</ul>' +
            notice(!(picked && SHOP.isAffiliate(picked)) && gifts.some(SHOP.isAffiliate)) +
        '</section>';
    }

    // 왼쪽 링크는 화면마다 다르고, 오른쪽은 항상 새 링크 만들기입니다.
    function nextLinks(label, url) {
        var arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
        return '<nav class="next-links" aria-label="다음으로 할 일">' +
            '<a class="next-link" href="' + esc(url) + '">' + esc(label) + arrow + '</a>' +
            '<a class="next-link" href="' + esc(SESSION.pageUrl('home') + '#/create') + '">다른 친구 링크 만들기' + arrow + '</a>' +
        '</nav>';
    }

    function renderReport(session) {
        var name = BASE.cleanName(session.to);
        if (session.status !== 'completed') {
            renderPending(name, session);
            return;
        }
        var saved = session.friendResult;
        var picked = findById(SHOP.PRODUCTS, saved.pickedProductId);
        var type = TYPES[saved.typeKey];
        page(name,
            pickSection(picked, name) +
                tasteSection(saved.typeKey, type, name) +
                alternatives(SHOP.getAlternativeProducts({
                    typeKey: saved.typeKey,
                    pickedProductId: saved.pickedProductId,
                    budget: session.budget,
                    limit: ALTERNATIVE_MAX
                }), picked) +
                nextLinks('나도 취향 테스트해보기', SESSION.pageUrl('test') + '#/?from=report')
        );
    }

    /* ---------- 불러오기 · 이벤트 ---------- */

    function load() {
        var demo = /^#\/report\/demo(?:\/([a-z]+))?$/.exec(window.location.hash);
        if (DEMO && demo) {
            renderReport(DEMO(demo[1]));
            return;
        }
        var here = parseRoute();
        if (!here.id) {
            renderNotFound();
            return;
        }
        if (!here.key) {
            renderLocked();
            return;
        }
        renderLoading();
        var shown = new Promise(function (resolve) { window.setTimeout(resolve, LOADING_MS); });
        SESSION.getReport(here.id, here.key).then(function (session) {
            // 리포트를 연 브라우저도 만든 사람으로 기억합니다. 여기서 테스트 링크를 눌러도 리포트가 열립니다.
            if (!SESSION.findKey(here.id)) {
                SESSION.remember({ id: here.id, reportKey: here.key, to: session.to, budget: session.budget, createdAt: session.createdAt });
            }
            return session;
        }).then(function (session) {
            return shown.then(function () { return session; });
        }, function (error) {
            return shown.then(function () { throw error; });
        }).then(function (session) {
            if (isCurrent(here)) {
                renderReport(session);
            }
        }).catch(function (error) {
            if (!isCurrent(here)) {
                return;
            }
            if (error.status === 404) {
                renderNotFound();
            } else if (error.status === 403) {
                renderLocked();
            } else {
                renderMessage('리포트를 불러오지 못했어요', '연결 상태를 확인하고 다시 시도해 주세요.',
                    '<button type="button" class="button button--navy" data-action="reload">다시 불러오기</button>');
            }
        });
    }

    // 돌던 아이콘은 한 바퀴를 마저 돈 뒤 멈추고, 그때 버튼을 다시 켭니다.
    function stopSpin(button) {
        var stop = function () {
            button.classList.remove('is-refreshing');
            button.disabled = false;
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            stop();
            return;
        }
        button.querySelector('.refresh-icon').addEventListener('animationiteration', stop, { once: true });
    }

    // 대기 화면을 그대로 둔 채 상태만 확인합니다.
    function refresh(button) {
        var here = parseRoute();
        button.disabled = true;
        button.classList.add('is-refreshing');
        SESSION.getReport(here.id, here.key).then(function (session) {
            if (!isCurrent(here)) {
                return;
            }
            if (session.status === 'completed') {
                renderReport(session);
            } else {
                showToast('아직 도착한 결과가 없어요');
            }
        }).catch(function () {
            showToast('확인하지 못했어요. 잠시 후 다시 시도해 주세요');
        }).then(function () {
            stopSpin(button);
        });
    }

    function copyLink() {
        var link = SESSION.shareUrl(parseRoute().id);
        var askToCopy = function () {
            window.prompt('자동으로 복사하지 못했어요. 아래 주소를 복사해 주세요.', link);
        };
        if (!navigator.clipboard) {
            askToCopy();
            return;
        }
        navigator.clipboard.writeText(link).then(function () {
            showToast('테스트 링크가 복사됐어요');
        }, askToCopy);
    }

    app.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');
        if (!button) {
            return;
        }
        switch (button.getAttribute('data-action')) {
            case 'refresh':
                refresh(button);
                break;
            case 'reload':
                load();
                break;
            case 'copy':
                copyLink();
                break;
            default:
                break;
        }
    });

    // 사진을 불러오지 못하면 깨진 그림 대신 같은 크기의 빈 판을 보여줍니다. (error는 버블링되지 않아 캡처로 듣습니다.)
    app.addEventListener('error', function (event) {
        if (event.target.matches('.report-photo')) {
            event.target.classList.add('is-broken');
        }
    }, true);

    // iOS 사파리는 터치 이벤트를 듣고 있어야 :active(눌림) 스타일을 보여줍니다.
    app.addEventListener('touchstart', function () {}, { passive: true });

    window.addEventListener('hashchange', load);
    load();
})();
