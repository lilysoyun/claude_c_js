// 선물 주는 사람 전용 리포트 (#/report/{id}). 가격이 나오는 화면은 이 페이지뿐입니다.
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
    var WON = new Intl.NumberFormat('ko-KR');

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

    function showToast(message) {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('is-visible');
        toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, TOAST_MS);
    }

    // 주소의 세션 id. 형식이 다르면 빈 문자열
    function currentId() {
        var match = /^#\/report\/([^/?]+)/.exec(window.location.hash);
        return match && SESSION.isId(match[1]) ? match[1] : '';
    }

    function setView(html) {
        app.innerHTML = html;
        window.scrollTo(0, 0);
        app.scrollTop = 0;
        var title = app.querySelector('h1');
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
    }

    function page(name, body) {
        setView(
            '<section class="view view--report">' +
                '<header class="report-header">' +
                    '<p class="report-header__top"><a class="report-header__brand" href="' + esc(SESSION.pageUrl('home')) + '">GAE-CHWI</a><span>개취존중</span></p>' +
                    '<h1 class="report-header__title"><span aria-hidden="true">✦</span> ' + esc(callName(name)) + '의 선물 취향 리포트</h1>' +
                '</header>' +
                body +
            '</section>'
        );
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

    function renderNotFound() {
        renderMessage('리포트를 찾을 수 없어요', '주소가 잘못되었거나 30일이 지나 사라진 리포트예요.',
            '<a class="button button--navy" href="' + esc(SESSION.pageUrl('home')) + '">개취존중 홈으로</a>');
    }

    function renderPending(name) {
        page(name,
            '<article class="report-card report-card--pending glass">' +
                '<p class="pending__mark" aria-hidden="true">⏳</p>' +
                '<h2 class="report-card__title">' + esc(name ? name + '님이' : '친구가') + ' 아직 테스트를 풀고 있어요</h2>' +
                '<p class="pending__text">테스트를 마치고 선물을 고르면<br>이 화면에서 바로 확인할 수 있어요</p>' +
                '<button type="button" class="button button--navy" data-action="refresh">새로고침하여 확인</button>' +
                '<button type="button" class="button button--light" data-action="copy">테스트 링크 다시 복사</button>' +
            '</article>' +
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
        return 'href="' + esc(gift.affiliateUrl) + '" target="_blank" rel="noopener noreferrer sponsored"';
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
                    '<p class="pick__caution">가격과 재고는 판매처에서 달라질 수 있어요</p>' +
                '</div>' +
            '</div>' +
            '<a class="pick__cta" ' + shopLinkAttributes(gift) + '>' +
                '<span>' + esc(name ? name + '님이' : '친구가') + ' 고른 선물 보러 가기</span>' +
                '<span class="sr-only">(새 창)</span>' +
                ARROW +
            '</a>' +
            '<p class="pick__notice">' + esc(SHOP.AFFILIATE_DISCLOSURE) + '</p>' +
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

    function alternatives(gifts) {
        if (!gifts.length) {
            return '';
        }
        return '<section class="alternatives">' +
            '<h2 class="alternatives__title">함께 고민해보기 좋은 후보</h2>' +
            '<ul class="alternatives__list">' + gifts.map(alternativeItem).join('') + '</ul>' +
        '</section>';
    }

    function nextLinks() {
        var arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
        return '<nav class="next-links" aria-label="다음으로 할 일">' +
            '<a class="next-link" href="' + esc(SESSION.pageUrl('test') + '#/?from=report') + '">나도 취향 테스트해보기' + arrow + '</a>' +
            '<a class="next-link" href="' + esc(SESSION.pageUrl('home') + '#/create') + '">다른 친구 링크 만들기' + arrow + '</a>' +
        '</nav>';
    }

    function renderReport(session) {
        var name = BASE.cleanName(session.to);
        if (session.status !== 'completed') {
            renderPending(name);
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
                })) +
                nextLinks()
        );
    }

    /* ---------- 불러오기 · 이벤트 ---------- */

    function load() {
        var demo = /^#\/report\/demo(?:\/([a-z]+))?$/.exec(window.location.hash);
        if (DEMO && demo) {
            renderReport(DEMO(demo[1]));
            return;
        }
        var id = currentId();
        if (!id) {
            renderNotFound();
            return;
        }
        renderMessage('리포트를 불러오고 있어요');
        SESSION.get(id).then(function (session) {
            if (currentId() === id) {
                renderReport(session);
            }
        }).catch(function (error) {
            if (currentId() !== id) {
                return;
            }
            if (error.status === 404) {
                renderNotFound();
            } else {
                renderMessage('리포트를 불러오지 못했어요', '연결 상태를 확인하고 다시 시도해 주세요.',
                    '<button type="button" class="button button--navy" data-action="reload">다시 불러오기</button>');
            }
        });
    }

    // 대기 화면을 그대로 둔 채 상태만 확인합니다.
    function refresh(button) {
        var id = currentId();
        button.disabled = true;
        SESSION.get(id).then(function (session) {
            if (currentId() !== id) {
                return;
            }
            if (session.status === 'completed') {
                renderReport(session);
            } else {
                showToast('아직 테스트가 끝나지 않았어요');
            }
        }).catch(function () {
            showToast('확인하지 못했어요. 잠시 후 다시 시도해 주세요');
        }).then(function () {
            button.disabled = false;
        });
    }

    function copyLink() {
        var link = SESSION.shareUrl(currentId());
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
