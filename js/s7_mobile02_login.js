// s7_mobile02_login | 로그인 폼 · 완료 화면 · 전체 메뉴
// - 입력값은 state에만 보관 (이 목업은 서버로 아무것도 보내지 않습니다)
// - 아이디 / 비밀번호 검사 후 완료 화면으로 전환

document.addEventListener('DOMContentLoaded', function () {
    const app = document.querySelector('.login-app');
    const menu = document.querySelector('.menu');
    const menuOpenBtn = document.querySelector('.header__menu-btn');
    const menuCloseBtn = document.querySelector('.menu__close');

    const ICON_ARROW = '<svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 9h24M16 1l8 8-8 8"/></svg>';

    const state = {
        uid: '',
        upw: '',
        shown: false,
        keep: true,
        err: '',
        bad: '',
        done: false
    };

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function renderWelcome() {
        app.innerHTML = '' +
            '<section class="welcome">' +
                '<h1 class="welcome__title">WELCOME BACK</h1>' +
                '<p class="welcome__text" role="status">로그인되었습니다. 고르던 상품으로 돌아가 보세요.</p>' +
                '<a href="s7_mobile02_goods.html" class="block-link">쇼핑 계속하기' + ICON_ARROW + '</a>' +
            '</section>';
    }

    function renderForm() {
        app.innerHTML = '' +
            '<section class="form-section">' +
                '<h1 class="form-title">LOGIN</h1>' +
                '<p class="form-lead">찜한 장식과 담아 둔 선물을 이어서 보세요.</p>' +
                '<div class="fields">' +
                    '<div class="field">' +
                        '<label for="login-id" class="field__label">아이디</label>' +
                        '<input id="login-id" class="field__input" type="text" name="uid" autocomplete="username" autocapitalize="none" value="' + esc(state.uid) + '" placeholder="아이디 또는 이메일" aria-invalid="' + (state.bad === 'id') + '">' +
                    '</div>' +
                    '<div class="field">' +
                        '<label for="login-pw" class="field__label">비밀번호</label>' +
                        '<input id="login-pw" class="field__input" type="' + (state.shown ? 'text' : 'password') + '" name="upw" autocomplete="current-password" value="' + esc(state.upw) + '" placeholder="비밀번호 입력" aria-invalid="' + (state.bad === 'pw') + '">' +
                        '<button type="button" class="field__toggle" aria-pressed="' + state.shown + '" data-action="toggle">' + (state.shown ? '숨기기' : '보기') + '</button>' +
                    '</div>' +
                '</div>' +
                (state.err ? '<p class="form-error" role="alert">' + esc(state.err) + '</p>' : '') +
                '<label class="keep"><input type="checkbox" name="keep"' + (state.keep ? ' checked' : '') + '>로그인 상태 유지</label>' +
                '<button type="button" class="primary-btn primary-btn--block" data-action="submit">로그인</button>' +
                '<div class="form-links">' +
                    '<button type="button">아이디 찾기</button>' +
                    '<button type="button">비밀번호 찾기</button>' +
                    '<button type="button" class="is-strong">회원가입</button>' +
                '</div>' +
            '</section>' +
            '<section class="other">' +
                '<h2 class="other__title">OTHER WAYS IN</h2>' +
                '<div class="other__grid">' +
                    '<button type="button" class="other__btn other__btn--left">카카오로 로그인</button>' +
                    '<button type="button" class="other__btn">네이버로 로그인</button>' +
                    '<button type="button" class="other__btn other__btn--full">비회원 주문 조회' + ICON_ARROW + '</button>' +
                '</div>' +
            '</section>';
    }

    function render() {
        if (state.done) {
            renderWelcome();
        } else {
            renderForm();
        }
    }

    function submit() {
        if (!state.uid.trim()) {
            state.err = '아이디를 입력해 주세요.';
            state.bad = 'id';
        } else if (!state.upw) {
            state.err = '비밀번호를 입력해 주세요.';
            state.bad = 'pw';
        } else {
            state.err = '';
            state.bad = '';
            state.upw = '';
            state.done = true;
        }
        render();
    }

    // 입력값은 state에만 저장 (다시 그리지 않아 입력 포커스가 유지됩니다)
    app.addEventListener('input', function (e) {
        const t = e.target;
        if (t.matches('input[name="uid"]')) {
            state.uid = t.value;
        } else if (t.matches('input[name="upw"]')) {
            state.upw = t.value;
        }
    });

    app.addEventListener('change', function (e) {
        if (e.target.matches('input[name="keep"]')) {
            state.keep = e.target.checked;
        }
    });

    app.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.matches('input[name="upw"]')) {
            submit();
        }
    });

    app.addEventListener('click', function (e) {
        const el = e.target.closest('[data-action]');
        if (!el) {
            return;
        }
        if (el.dataset.action === 'submit') {
            submit();
        } else if (el.dataset.action === 'toggle') {
            state.shown = !state.shown;
            render();
        }
    });

    menuOpenBtn.addEventListener('click', function () {
        menu.classList.add('is-open');
        menuOpenBtn.setAttribute('aria-expanded', 'true');
    });

    menuCloseBtn.addEventListener('click', function () {
        menu.classList.remove('is-open');
        menuOpenBtn.setAttribute('aria-expanded', 'false');
    });

    render();
});
