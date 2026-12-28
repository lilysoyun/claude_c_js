// s7_mobile02 | NOEL MARKET 모바일 메인 인터랙션
// - 히어로 슬라이더 (다음 버튼으로 순환)
// - 전체 메뉴 열기 / 닫기

document.addEventListener('DOMContentLoaded', function () {
    const slides = document.querySelectorAll('.hero__slide');
    const nextBtn = document.querySelector('.hero__next');
    const numEl = document.querySelector('.hero__num');
    const thumb = document.querySelector('.hero__bar-thumb');

    const menu = document.querySelector('.menu');
    const openBtn = document.querySelector('.header__menu-btn');
    const closeBtn = document.querySelector('.menu__close');

    let current = 0;

    function showSlide(index) {
        current = index;

        slides.forEach(function (slide, i) {
            slide.classList.toggle('is-active', i === index);
        });

        if (numEl) {
            numEl.textContent = String(index + 1);
        }

        if (thumb) {
            thumb.dataset.index = String(index);
        }
    }

    if (nextBtn && slides.length > 0) {
        nextBtn.addEventListener('click', function () {
            showSlide((current + 1) % slides.length);
        });
    }

    function openMenu() {
        if (!menu) {
            return;
        }
        menu.classList.add('is-open');
        if (openBtn) {
            openBtn.setAttribute('aria-expanded', 'true');
        }
    }

    function closeMenu() {
        if (!menu) {
            return;
        }
        menu.classList.remove('is-open');
        if (openBtn) {
            openBtn.setAttribute('aria-expanded', 'false');
        }
    }

    if (openBtn) {
        openBtn.addEventListener('click', openMenu);
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', closeMenu);
    }
});
