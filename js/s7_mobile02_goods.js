// s7_mobile02_goods | 크리스마스 굿즈 목록 · 상세 · 장바구니
// - 분류 / 놓을 자리 / 정렬 / 보기 방식 / 페이지 필터
// - 상세 화면 (수량, 리본 포장, 담기)
// - 장바구니 (수량 조절, 합계)
// - 전체 메뉴, 검색, 찜하기

document.addEventListener('DOMContentLoaded', function () {
    const app = document.querySelector('.goods-app');
    const menu = document.querySelector('.menu');
    const menuOpenBtn = document.querySelector('.header__menu-btn');
    const menuCloseBtn = document.querySelector('.menu__close');
    const searchBtn = document.querySelector('.header__search-btn');
    const bagBtn = document.querySelector('.header__bag-btn');
    const bagCount = document.querySelector('.header__bag-count');

    const PAGE_SIZE = 8;

    const CATS = [
        { key: 'all', label: '전체' },
        { key: 'orn', label: '오너먼트' },
        { key: 'light', label: '조명 · 캔들' },
        { key: 'home', label: '홈데코' },
        { key: 'gift', label: '선물 · 포장' }
    ];

    const PLACES = ['트리', '현관', '식탁', '창가', '침실', '선물 포장'];

    const GOODS = [
        { id: 'ball', name: '레드 유리 볼', price: 8900, cat: 'orn', tags: ['트리'], desc: '흰 줄 두 개를 두른 빨간 유리 볼입니다.', set: '유리 볼 1개' },
        { id: 'wood', name: '우드 트리 3종', price: 24000, cat: 'home', tags: ['식탁', '창가'], desc: '높이가 다른 나무 트리 세 개를 나란히 세웁니다.', set: '트리 3개' },
        { id: 'bell', name: '황동 벨', price: 11000, cat: 'orn', tags: ['현관', '트리'], desc: '빨간 리본을 묶은 금빛 벨입니다.', set: '벨 1개, 리본' },
        { id: 'globe', name: '트리 스노우볼', price: 32000, cat: 'home', tags: ['침실', '창가'], desc: '유리 안에 트리와 빨간 지붕 집을 담았습니다.', set: '스노우볼 1개' },
        { id: 'cane', name: '캔디케인 2개입', price: 6500, cat: 'orn', tags: ['트리'], desc: '가지에 바로 거는 지팡이 모양 장식입니다.', set: '장식 2개' },
        { id: 'star', name: '골드 별 토퍼', price: 18000, cat: 'orn', tags: ['트리'], desc: '트리 꼭대기에 꽂는 입체 별입니다.', set: '토퍼 1개' },
        { id: 'wreath', name: '열매 리스', price: 39000, cat: 'home', tags: ['현관'], desc: '초록 잎에 빨간 열매와 리본을 더했습니다.', set: '리스 1개, 리본' },
        { id: 'candle', name: '전나무 캔들', price: 22000, cat: 'light', tags: ['식탁', '침실'], desc: '불투명한 유리컵에 담은 흰 캔들입니다.', set: '캔들 1개' },
        { id: 'lights', name: '컬러 전구', price: 15000, cat: 'light', tags: ['트리', '창가'], desc: '다섯 가지 색 전구를 초록 전선에 달았습니다.', set: '전구 1줄' },
        { id: 'mug', name: '노엘 머그', price: 14000, cat: 'gift', tags: ['식탁'], desc: '핫초코 한 잔에 어울리는 빨간 머그입니다.', set: '머그 1개' },
        { id: 'felt', name: '펠트 미니 트리', price: 27000, cat: 'home', tags: ['창가', '침실'], desc: '알록달록한 방울을 단 작은 트리입니다.', set: '트리 1개' },
        { id: 'gift', name: '리본 선물 상자', price: 7500, cat: 'gift', tags: ['선물 포장'], desc: '하늘색 상자에 빨간 리본을 묶었습니다.', set: '상자 1개, 리본' }
    ];

    const HEART_PATH = 'M12 20.500C5 15.500 1.500 11.500 1.500 7.200 1.500 4 4 1.500 7 1.500c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 3 0 5.500 2.500 5.500 5.700 0 4.300-3.500 8.300-10.500 13.300z';
    const ICON_BACK = '<svg aria-hidden="true" width="24" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M26 9H2M10 1L2 9l8 8"/></svg>';
    const ICON_ARROW = '<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 9h24M16 1l8 8-8 8"/></svg>';
    const ICON_ONE_LINE = '<svg aria-hidden="true" width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="#1B1616" stroke-width="1.8"><rect x="1" y="1" width="7" height="7"/><rect x="1" y="12" width="7" height="7"/><path d="M12 2.5h9M12 7h6M12 13.5h9M12 18h6"/></svg>';
    const ICON_TWO_LINE = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#1B1616" stroke-width="1.8"><rect x="1" y="1" width="7" height="7"/><rect x="12" y="1" width="7" height="7"/><rect x="1" y="12" width="7" height="7"/><rect x="12" y="12" width="7" height="7"/></svg>';

    const state = {
        screen: 'list',
        cat: 'all',
        place: '',
        sort: 'new',
        view: 'grid',
        page: 1,
        q: '',
        searchOpen: false,
        id: 'ball',
        qty: 1,
        wrap: false,
        added: false,
        likes: {},
        bag: {}
    };

    function won(n) {
        return n.toLocaleString('ko-KR') + '원';
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function findGood(id) {
        return GOODS.find(function (p) { return p.id === id; });
    }

    function heart(on) {
        const color = on ? '#B3261E' : '#6B6460';
        return '<svg aria-hidden="true" width="24" height="22" viewBox="0 0 24 22" fill="' + (on ? color : 'none') + '" stroke="' + color + '" stroke-width="1.8"><path d="' + HEART_PATH + '"/></svg>';
    }

    function filtered() {
        const word = state.q.trim();
        let list = GOODS.filter(function (p) {
            return (state.cat === 'all' || p.cat === state.cat) &&
                (!state.place || p.tags.indexOf(state.place) !== -1) &&
                (!word || p.name.indexOf(word) !== -1);
        });
        if (state.sort === 'low') list = list.slice().sort(function (a, b) { return a.price - b.price; });
        if (state.sort === 'high') list = list.slice().sort(function (a, b) { return b.price - a.price; });
        return list;
    }

    function bagCount2() {
        return Object.keys(state.bag).reduce(function (sum, id) { return sum + state.bag[id].n; }, 0);
    }

    function bagPrice() {
        return Object.keys(state.bag).reduce(function (sum, id) {
            return sum + findGood(id).price * state.bag[id].n;
        }, 0);
    }

    function putBag(id, delta, wrap) {
        const old = state.bag[id] || { n: 0, wrap: false };
        const n = old.n + delta;
        if (n < 1) {
            delete state.bag[id];
            return;
        }
        state.bag[id] = { n: n, wrap: old.wrap || !!wrap };
    }

    function likeBtn(p, extraClass) {
        const on = !!state.likes[p.id];
        return '<button type="button" class="like-btn' + (extraClass ? ' ' + extraClass : '') + '" aria-label="' + esc(p.name) + ' 찜하기" aria-pressed="' + on + '" data-action="like" data-id="' + p.id + '">' + heart(on) + '</button>';
    }

    function addBtn(p) {
        const b = state.bag[p.id];
        return '<button type="button" class="add-btn' + (b ? ' is-in' : '') + '" aria-label="' + esc(p.name) + ' 장바구니에 담기" data-action="add" data-id="' + p.id + '">' + (b ? '담음 ' + b.n : '담기') + '</button>';
    }

    function gridCard(p) {
        return '<article class="card">' +
            '<button type="button" class="card__media" aria-label="' + esc(p.name) + ' 자세히 보기" data-action="open" data-id="' + p.id + '"><span class="thumb" role="img" aria-label="' + esc(p.name) + '"></span></button>' +
            likeBtn(p) +
            '<div class="card__info">' +
                '<h2 class="card__name">' + esc(p.name) + '</h2>' +
                '<div class="card__row"><span class="card__price">' + won(p.price) + '</span>' + addBtn(p) + '</div>' +
            '</div>' +
        '</article>';
    }

    function rowCard(p) {
        return '<article class="row-card">' +
            '<button type="button" class="row-card__media" aria-label="' + esc(p.name) + ' 자세히 보기" data-action="open" data-id="' + p.id + '"><span class="thumb" role="img" aria-label="' + esc(p.name) + '"></span></button>' +
            '<div class="row-card__body">' +
                '<h2 class="row-card__name">' + esc(p.name) + '</h2>' +
                '<p class="row-card__desc">' + esc(p.desc) + '</p>' +
                '<div class="card__row"><span class="card__price">' + won(p.price) + '</span>' + addBtn(p) + '</div>' +
            '</div>' +
            likeBtn(p) +
        '</article>';
    }

    function renderList() {
        const list = filtered();
        const last = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        const page = Math.min(state.page, last);
        const items = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

        const cats = CATS.map(function (c) {
            const on = state.cat === c.key;
            return '<button type="button" class="cat-btn' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-action="cat" data-key="' + c.key + '">' + c.label + '</button>';
        }).join('');

        const places = PLACES.map(function (t) {
            const on = state.place === t;
            return '<button type="button" class="place-chip' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-action="place" data-key="' + t + '"><span>#' + t + '</span></button>';
        }).join('');

        let body;
        if (list.length === 0) {
            body = '<div class="empty"><p>조건에 맞는 상품이 없습니다.</p><button type="button" class="outline-btn" data-action="reset">전체 상품 보기</button></div>';
        } else if (state.view === 'grid') {
            body = '<div class="grid">' + items.map(gridCard).join('') + '</div>';
        } else {
            body = items.map(rowCard).join('');
        }

        let pager = '';
        if (last > 1) {
            const btns = [];
            for (let n = 1; n <= last; n++) {
                const on = n === page;
                btns.push('<button type="button" class="pager__btn' + (on ? ' is-on' : '') + '" aria-label="' + n + ' 페이지" aria-current="' + (on ? 'page' : 'false') + '" data-action="page" data-page="' + n + '">' + n + '</button>');
            }
            pager = '<nav class="pager" aria-label="페이지">' + btns.join('') + '</nav>';
        }

        const search = state.searchOpen
            ? '<div class="search"><label for="goods-q" class="search__label">검색</label><input id="goods-q" class="search__input" type="text" name="q" value="' + esc(state.q) + '" placeholder="상품 이름"></div>'
            : '';

        return '' +
            '<section class="goods-hero"><h1 class="goods-hero__title">CHRISTMAS<br>GOODS</h1></section>' +
            '<section class="list">' +
                search +
                '<div class="scroll-x hs"><div class="cat-row" role="group" aria-label="상품 분류">' + cats + '</div></div>' +
                '<div class="scroll-x hs"><div class="place-row" role="group" aria-label="놓을 자리">' + places + '</div></div>' +
                '<div class="toolbar">' +
                    '<div class="toolbar__left"><span class="toolbar__count">상품 ' + list.length + '</span>' +
                    '<select name="sort" aria-label="정렬" class="sort-select">' +
                        '<option value="new"' + (state.sort === 'new' ? ' selected' : '') + '>신상품순</option>' +
                        '<option value="low"' + (state.sort === 'low' ? ' selected' : '') + '>낮은 가격순</option>' +
                        '<option value="high"' + (state.sort === 'high' ? ' selected' : '') + '>높은 가격순</option>' +
                    '</select></div>' +
                    '<div class="toolbar__views">' +
                        '<button type="button" class="icon-btn view-btn' + (state.view === 'row' ? ' is-on' : '') + '" aria-label="한 줄로 보기" aria-pressed="' + (state.view === 'row') + '" data-action="view" data-key="row">' + ICON_ONE_LINE + '</button>' +
                        '<button type="button" class="icon-btn view-btn' + (state.view === 'grid' ? ' is-on' : '') + '" aria-label="두 줄로 보기" aria-pressed="' + (state.view === 'grid') + '" data-action="view" data-key="grid">' + ICON_TWO_LINE + '</button>' +
                    '</div>' +
                '</div>' +
                body +
                pager +
            '</section>' +
            '<section class="guide">' +
                '<h2 class="guide__title">BEFORE YOU ORDER</h2>' +
                '<dl class="spec">' +
                    '<div class="spec__row"><dt>배송비</dt><dd>[배송비 기준]</dd></div>' +
                    '<div class="spec__row"><dt>출고</dt><dd>[출고 소요일]</dd></div>' +
                    '<div class="spec__row"><dt>교환 · 반품</dt><dd>[교환 · 반품 조건]</dd></div>' +
                    '<div class="spec__row"><dt>선물 포장</dt><dd>상품 상세에서 선택</dd></div>' +
                '</dl>' +
            '</section>';
    }

    function renderDetail() {
        const p = findGood(state.id);
        const liked = !!state.likes[p.id];
        return '' +
            '<section class="detail">' +
                '<div class="detail__media">' +
                    '<span class="thumb thumb--lg" role="img" aria-label="' + esc(p.name) + '"></span>' +
                    '<button type="button" class="icon-btn detail__back" aria-label="목록으로" data-action="toList">' + ICON_BACK + '</button>' +
                '</div>' +
                '<div class="detail__body">' +
                    '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">#' + t + '</span>'; }).join('') + '</div>' +
                    '<h1 class="detail__name">' + esc(p.name) + '</h1>' +
                    '<p class="detail__desc">' + esc(p.desc) + '</p>' +
                    '<p class="detail__price">' + won(p.price) + '</p>' +
                    '<dl class="spec">' +
                        '<div class="spec__row"><dt>구성</dt><dd>' + esc(p.set) + '</dd></div>' +
                        '<div class="spec__row"><dt>소재</dt><dd>[소재]</dd></div>' +
                        '<div class="spec__row"><dt>크기</dt><dd>[크기]</dd></div>' +
                        '<div class="spec__row spec__row--qty"><dt>수량</dt><dd class="stepper">' +
                            '<button type="button" class="stepper__btn stepper__btn--first" aria-label="수량 줄이기" data-action="qty" data-delta="-1">−</button>' +
                            '<span class="stepper__num" aria-live="polite">' + state.qty + '</span>' +
                            '<button type="button" class="stepper__btn" aria-label="수량 늘리기" data-action="qty" data-delta="1">+</button>' +
                        '</dd></div>' +
                        '<div class="spec__row spec__row--check"><dt>선물 포장</dt><dd>' +
                            '<label class="check"><input type="checkbox" name="wrap"' + (state.wrap ? ' checked' : '') + '>리본 포장 추가</label>' +
                        '</dd></div>' +
                    '</dl>' +
                    '<div class="detail__actions">' +
                        '<button type="button" class="like-btn like-btn--box" aria-label="' + esc(p.name) + ' 찜하기" aria-pressed="' + liked + '" data-action="like" data-id="' + p.id + '">' + heart(liked) + '</button>' +
                        '<button type="button" class="primary-btn" data-action="addDetail">' + won(p.price * state.qty) + ' 담기</button>' +
                    '</div>' +
                    (state.added
                        ? '<div class="added" role="status"><span>장바구니에 담았습니다</span><button type="button" class="added__btn" data-action="openCart">보기</button></div>'
                        : '') +
                '</div>' +
            '</section>';
    }

    function renderCart() {
        const ids = Object.keys(state.bag);
        let content;
        if (ids.length === 0) {
            content = '<div class="cart__empty"><p>아직 담은 상품이 없습니다.</p><button type="button" class="block-btn" data-action="toList">상품 보러 가기</button></div>';
        } else {
            const lines = ids.map(function (id) {
                const p = findGood(id);
                const b = state.bag[id];
                return '<div class="cart-line">' +
                    '<span class="thumb cart-line__thumb" role="img" aria-label="' + esc(p.name) + '"></span>' +
                    '<div class="cart-line__body">' +
                        '<div class="cart-line__name">' + esc(p.name) + '</div>' +
                        '<div class="cart-line__note">' + (b.wrap ? '리본 포장' : '포장 없음') + '</div>' +
                        '<div class="cart-line__foot">' +
                            '<span class="stepper">' +
                                '<button type="button" class="stepper__btn stepper__btn--first" aria-label="' + esc(p.name) + ' 하나 빼기" data-action="bag" data-id="' + id + '" data-delta="-1">−</button>' +
                                '<span class="stepper__num">' + b.n + '</span>' +
                                '<button type="button" class="stepper__btn" aria-label="' + esc(p.name) + ' 하나 더" data-action="bag" data-id="' + id + '" data-delta="1">+</button>' +
                            '</span>' +
                            '<span class="cart-line__price">' + won(p.price * b.n) + '</span>' +
                        '</div>' +
                    '</div>' +
                '</div>';
            }).join('');
            content = '<div class="cart__lines">' + lines + '</div>' +
                '<div class="cart__summary">' +
                    '<div class="cart__total"><span>상품 합계</span><span class="cart__total-price">' + won(bagPrice()) + '</span></div>' +
                    '<p class="cart__ship">배송비 [배송비 기준] 별도</p>' +
                    '<a href="s7_mobile02_login.html" class="block-link">로그인하고 주문하기' + ICON_ARROW + '</a>' +
                '</div>';
        }
        return '' +
            '<section class="cart">' +
                '<button type="button" class="icon-btn cart__back" aria-label="목록으로" data-action="toList">' + ICON_BACK + '</button>' +
                '<h1 class="cart__title">YOUR BAG</h1>' +
                content +
            '</section>';
    }

    function render() {
        if (state.screen === 'detail') {
            app.innerHTML = renderDetail();
        } else if (state.screen === 'cart') {
            app.innerHTML = renderCart();
        } else {
            app.innerHTML = renderList();
        }

        const n = bagCount2();
        bagCount.textContent = 'BAG ' + n;
        bagBtn.setAttribute('aria-label', '장바구니 ' + n + '개');
        searchBtn.setAttribute('aria-expanded', String(state.searchOpen));
    }

    function go(screen) {
        state.screen = screen;
        render();
        window.scrollTo(0, 0);
    }

    function openMenu() {
        menu.classList.add('is-open');
        menuOpenBtn.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
        menu.classList.remove('is-open');
        menuOpenBtn.setAttribute('aria-expanded', 'false');
    }

    // 화면 안의 클릭 (분류, 상품, 담기, 페이지 등)
    app.addEventListener('click', function (e) {
        const el = e.target.closest('[data-action]');
        if (!el) {
            return;
        }

        const action = el.dataset.action;
        const id = el.dataset.id;
        const key = el.dataset.key;
        const delta = Number(el.dataset.delta || 0);

        switch (action) {
            case 'cat':
                state.cat = key;
                state.page = 1;
                break;
            case 'place':
                state.place = state.place === key ? '' : key;
                state.page = 1;
                break;
            case 'reset':
                state.cat = 'all';
                state.place = '';
                state.q = '';
                state.page = 1;
                break;
            case 'view':
                state.view = key;
                break;
            case 'page':
                state.page = Number(el.dataset.page);
                break;
            case 'like':
                state.likes[id] = !state.likes[id];
                break;
            case 'add':
                putBag(id, 1, false);
                break;
            case 'open':
                state.id = id;
                state.qty = 1;
                state.wrap = false;
                state.added = false;
                go('detail');
                return;
            case 'toList':
                go('list');
                return;
            case 'openCart':
                go('cart');
                return;
            case 'qty':
                state.qty = Math.max(1, state.qty + delta);
                state.added = false;
                break;
            case 'addDetail':
                putBag(state.id, state.qty, state.wrap);
                state.added = true;
                break;
            case 'bag':
                putBag(id, delta, false);
                break;
            default:
                return;
        }
        render();
    });

    // 정렬 · 검색어 · 리본 포장
    app.addEventListener('change', function (e) {
        const t = e.target;
        if (t.matches('select[name="sort"]')) {
            state.sort = t.value;
            state.page = 1;
        } else if (t.matches('input[name="q"]')) {
            state.q = t.value;
            state.page = 1;
        } else if (t.matches('input[name="wrap"]')) {
            state.wrap = t.checked;
        } else {
            return;
        }
        render();
    });

    // 헤더: 검색 열기 / 닫기
    searchBtn.addEventListener('click', function () {
        state.searchOpen = !state.searchOpen;
        if (!state.searchOpen) {
            state.q = '';
        }
        state.screen = 'list';
        render();
    });

    // 헤더: 장바구니
    bagBtn.addEventListener('click', function () {
        go('cart');
    });

    // 전체 메뉴
    menuOpenBtn.addEventListener('click', openMenu);
    menuCloseBtn.addEventListener('click', closeMenu);

    menu.addEventListener('click', function (e) {
        const el = e.target.closest('[data-cat]');
        if (!el) {
            return;
        }
        state.cat = el.dataset.cat;
        state.place = '';
        state.q = '';
        state.page = 1;
        state.screen = 'list';
        closeMenu();
        render();
        window.scrollTo(0, 0);
    });

    render();
});
