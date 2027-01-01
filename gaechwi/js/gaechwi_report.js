// 선물 주는 사람 전용 리포트 (#/report/{id}). 가격이 나오는 화면은 이 페이지뿐입니다.
// CSS 선택자로만 DOM 요소를 선택합니다.
(function () {
    'use strict';

    var BASE = window.GAECHWI_DATA;
    var TYPES = window.GAECHWI_TEST_DATA.types;
    var SHOP = window.GAECHWI_PRODUCTS;
    var PRICES = window.GAECHWI_PRICES;
    var SESSION = window.GAECHWI_SESSION;

    var TIERS = ['light', 'standard', 'premium', 'luxury'];
    var ALTERNATIVE_MAX = 2;
    var TOAST_MS = 2600;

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

    function page(title, guide, body) {
        setView(
            '<section class="view view--report">' +
                '<header class="report-header">' +
                    '<a class="report-header__brand" href="' + esc(SESSION.pageUrl('home')) + '">GAE-CHWI</a>' +
                    '<h1 class="report-header__title">' + esc(title) + '</h1>' +
                    (guide ? '<p class="delivery-guide">' + esc(guide) + '</p>' : '') +
                '</header>' +
                body +
                '<footer class="footer"><p class="footer__text"><span>개취존중</span><span class="footer__bar" aria-hidden="true"></span><span>© GAECHWI</span></p></footer>' +
            '</section>'
        );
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
        page('✦ ' + (name ? name + '님' : '친구') + '의 선물 취향 리포트', '',
            '<article class="report-card report-card--pending glass">' +
                '<p class="pending__mark" aria-hidden="true">⏳</p>' +
                '<h2 class="report-card__title">' + esc(name ? name + '님이' : '친구가') + ' 아직 테스트를 풀고 있어요</h2>' +
                '<p class="pending__text">테스트를 마치고 선물을 고르면<br>이 화면에서 바로 확인할 수 있어요</p>' +
                '<button type="button" class="button button--navy" data-action="refresh">새로고침하여 확인</button>' +
                '<button type="button" class="button button--light" data-action="copy">테스트 링크 다시 복사</button>' +
            '</article>'
        );
    }

    /* ---------- 완료된 리포트 ---------- */

    function photo(gift, className) {
        return '<span class="' + className + '"><img class="report-photo" src="' + esc(gift.imageUrl) + '" alt="" width="600" height="600" referrerpolicy="no-referrer"></span>';
    }

    function priceOf(gift) {
        return PRICES[gift.id] || {};
    }

    function shopLinkAttributes(gift) {
        return 'href="' + esc(gift.affiliateUrl) + '" target="_blank" rel="noopener sponsored"';
    }

    function pickCard(gift, name) {
        var who = esc(name ? name + '님이' : '친구가');
        var title = '<h2 class="report-card__title"><span aria-hidden="true">🎯</span> ' + who + ' 직접 고른 원픽</h2>';
        if (!gift) {
            return '<article class="report-card glass">' + title + '<p class="pending__text">고른 선물의 정보를 지금은 불러올 수 없어요.</p></article>';
        }
        var info = priceOf(gift);
        return '<article class="report-card glass">' + title +
            photo(gift, 'pick__photo') +
            '<p class="pick__brand">' + esc(gift.brand) + '</p>' +
            '<p class="pick__name">' + esc(gift.name) + '</p>' +
            (info.price ? '<p class="pick__price"><span class="pick__price-label">판매가</span> ' + esc(info.price) + '</p>' : '') +
            (info.note ? '<p class="pick__note">' + esc(info.note) + '</p>' : '') +
            '<p class="pick__caution">가격과 재고는 판매처에서 달라질 수 있어요</p>' +
            '<p class="shop-link__notice">' + esc(SHOP.AFFILIATE_DISCLOSURE) + '</p>' +
            '<a class="button button--navy" ' + shopLinkAttributes(gift) + '>' + who + ' 고른 선물 보러 가기 ↗</a>' +
        '</article>';
    }

    function tasteCard(type) {
        return '<article class="report-card glass">' +
            '<h2 class="report-card__label">취향 알고리즘 리포트</h2>' +
            '<div class="taste">' +
                '<span class="taste__avatar"><img class="taste__icon" src="' + esc(type.icon) + '" alt="" width="64" height="64"></span>' +
                '<div><p class="taste__name">' + esc(type.displayName) + '</p>' +
                    '<p class="taste__track"><span aria-hidden="true">♫</span> ' + esc(type.track) + '</p></div>' +
            '</div>' +
            '<p class="taste__summary">' + esc(type.title) + '</p>' +
            '<ul class="taste__tags">' + type.tags.map(function (tag) { return '<li class="taste__tag">' + esc(tag) + '</li>'; }).join('') + '</ul>' +
        '</article>';
    }

    // 같은 유형에서 원픽과 예산대가 다른 상품을 가까운 예산대부터 고릅니다.
    function findAlternatives(typeKey, picked, budget) {
        var tier = TIERS.indexOf(picked ? picked.budgetTier : SHOP.TIER_BY_BUDGET[budget] || 'standard');
        var distance = function (gift) { return Math.abs(TIERS.indexOf(gift.budgetTier) - tier); };
        return SHOP.PRODUCTS.filter(function (gift) {
            return gift.type === typeKey && distance(gift) > 0;
        }).sort(function (a, b) {
            return distance(a) - distance(b);
        }).slice(0, ALTERNATIVE_MAX);
    }

    function alternatives(gifts) {
        if (!gifts.length) {
            return '';
        }
        return '<details class="report-card alternatives glass">' +
            '<summary class="alternatives__summary">같은 취향의 다른 가격대 선물</summary>' +
            '<p class="shop-link__notice">' + esc(SHOP.AFFILIATE_DISCLOSURE) + '</p>' +
            '<ul class="alternatives__list">' + gifts.map(function (gift) {
                var info = priceOf(gift);
                return '<li><a class="alternative" ' + shopLinkAttributes(gift) + '>' +
                    photo(gift, 'alternative__photo') +
                    '<span class="alternative__body">' +
                        '<span class="alternative__brand">' + esc(gift.brand) + '</span>' +
                        '<span class="alternative__name">' + esc(gift.name) + '</span>' +
                        (info.price ? '<span class="alternative__price">' + esc(info.price) + '</span>' : '') +
                        (info.note ? '<span class="alternative__note">' + esc(info.note) + '</span>' : '') +
                    '</span><span aria-hidden="true">↗</span></a></li>';
            }).join('') + '</ul>' +
        '</details>';
    }

    function renderReport(session) {
        var name = BASE.cleanName(session.to);
        if (session.status !== 'completed') {
            renderPending(name);
            return;
        }
        var saved = session.friendResult;
        var type = TYPES[saved.typeKey];
        var picked = findById(SHOP.PRODUCTS, saved.pickedProductId);
        var delivery = findById(BASE.deliveries, session.delivery);
        page(
            '✦ ' + (name ? name + '님' : '친구') + '의 선물 취향 리포트',
            delivery && delivery.guide,
            pickCard(picked, name) +
                (type ? tasteCard(type) : '') +
                alternatives(findAlternatives(saved.typeKey, picked, session.budget))
        );
    }

    /* ---------- 불러오기 · 이벤트 ---------- */

    function load() {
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

    // 사진을 불러오지 못하면 깨진 그림 대신 빈 유리판을 보여줍니다. (error는 버블링되지 않아 캡처로 듣습니다.)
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
