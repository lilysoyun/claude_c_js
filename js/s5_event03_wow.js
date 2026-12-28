// CSS 선택자로 요소를 선택합니다.
const header = document.querySelector(".header");
const section = document.querySelector(".scroll-section");
const stage = document.querySelector(".sticky-stage");
const video = document.querySelector(".stage__video");
const captions = document.querySelectorAll(".caption");

/* ---------- 1. 스크롤 영상 ---------- */

// 영상이 끝났다고 보는 스크롤 진행률 (이 이상이면 화면이 검게 변합니다)
const END_PROGRESS = 0.99;

// 각 문구가 보이는 스크롤 진행률 구간 [시작, 끝]
const CAPTION_RANGES = [
    [0, 0.35],
    [0.45, 0.85],
    [END_PROGRESS, Infinity],
];

let videoDuration = 0;
let isTicking = false;

// 섹션 안에서 현재 스크롤 진행률을 계산합니다.
const getScrollProgress = () => {
    const rect = section.getBoundingClientRect();
    const scrollableHeight = section.offsetHeight - window.innerHeight;
    const scrolled = -rect.top;
    const progress = scrolled / scrollableHeight;
    return Math.min(Math.max(progress, 0), 1);
};

// 스크롤 위치에 맞춰 영상 프레임, 문구, 상단 메뉴 상태를 갱신합니다.
const updateScene = () => {
    isTicking = false;

    const progress = getScrollProgress();

    if (videoDuration > 0) {
        const targetTime = progress * videoDuration;
        if (Math.abs(video.currentTime - targetTime) > 0.02) {
            video.currentTime = targetTime;
        }
    }

    stage.classList.toggle("is-ended", progress >= END_PROGRESS);

    captions.forEach((caption, index) => {
        const [start, end] = CAPTION_RANGES[index];
        caption.classList.toggle("is-active", progress >= start && progress < end);
    });

    const isPastVideo = section.getBoundingClientRect().bottom <= header.offsetHeight;
    header.classList.toggle("is-solid", isPastVideo);
};

// 스크롤 이벤트는 다음 화면 갱신 때 한 번만 처리합니다.
const requestUpdate = () => {
    if (!isTicking) {
        isTicking = true;
        requestAnimationFrame(updateScene);
    }
};

const handleVideoReady = () => {
    videoDuration = video.duration;
    updateScene();
};

video.addEventListener("loadedmetadata", handleVideoReady);

// 스크립트보다 영상 정보가 먼저 준비된 경우에도 처리합니다.
if (video.readyState >= 1) {
    handleVideoReady();
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);

/* ---------- 2. 상품 정보 ---------- */

// 상품 카드의 data 속성에서 이름과 가격을 읽어 옵니다.
const products = {};

document.querySelectorAll(".food-card").forEach((card) => {
    const { id, name, price } = card.dataset;
    products[id] = { name, price: Number(price) };
});

const formatPrice = (price) => `${price.toLocaleString("ko-KR")}원`;

// 태그 이름, 클래스, 글자를 받아 새 요소를 만듭니다.
const createElement = (tag, className, text = "") => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};

/* ---------- 3. 장바구니 ---------- */

const cart = document.querySelector(".cart");
const cartList = document.querySelector(".cart__list");
const cartEmpty = document.querySelector(".cart__empty");
const cartSum = document.querySelector(".cart__sum");
const cartCount = document.querySelector(".header__count");
const toast = document.querySelector(".toast");

// 상품 id별로 담은 개수를 저장합니다. 예: { pizza: 2 }
const cartItems = {};
let toastTimer = 0;

const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 1800);
};

const createStepButton = (id, step) => {
    const button = createElement("button", "cart__step", step > 0 ? "+" : "−");
    button.type = "button";
    button.dataset.id = id;
    button.dataset.step = step;
    button.setAttribute("aria-label", `${products[id].name} ${step > 0 ? "하나 더하기" : "하나 빼기"}`);
    return button;
};

const renderCart = () => {
    const ids = Object.keys(cartItems);
    let count = 0;
    let sum = 0;

    const rows = ids.map((id) => {
        const amount = cartItems[id];
        const price = products[id].price * amount;
        count += amount;
        sum += price;

        const controls = createElement("div", "cart__amount");
        controls.append(
            createStepButton(id, -1),
            createElement("span", "cart__number", amount),
            createStepButton(id, 1)
        );

        const row = createElement("li", "cart__item");
        row.append(
            createElement("span", "cart__name", products[id].name),
            createElement("span", "cart__price", formatPrice(price)),
            controls
        );
        return row;
    });

    cartList.replaceChildren(...rows);
    cartEmpty.classList.toggle("is-hidden", ids.length > 0);
    cartSum.textContent = formatPrice(sum);
    cartCount.textContent = count;
};

const changeAmount = (id, step) => {
    cartItems[id] = (cartItems[id] || 0) + step;
    if (cartItems[id] <= 0) {
        delete cartItems[id];
    }
};

const addToCart = (ids, message) => {
    ids.forEach((id) => changeAmount(id, 1));
    renderCart();
    showToast(message);
};

document.querySelectorAll("[data-cart]").forEach((button) => {
    button.addEventListener("click", () => {
        const id = button.dataset.cart;
        addToCart([id], `${products[id].name} 담았어요`);
    });
});

// 수량 버튼은 계속 새로 만들어지므로 목록에서 한 번에 처리합니다.
cartList.addEventListener("click", (event) => {
    const button = event.target.closest(".cart__step");
    if (!button) {
        return;
    }

    const { id, step } = button.dataset;
    changeAmount(id, Number(step));
    renderCart();

    // 목록을 다시 그려도 키보드 위치가 유지되도록 같은 버튼에 초점을 돌려줍니다.
    const sameButton = document.querySelector(`.cart__step[data-id="${id}"][data-step="${step}"]`);
    (sameButton || document.querySelector(".cart__close")).focus();
});

document.querySelector(".header__cart").addEventListener("click", () => cart.showModal());
document.querySelector(".cart__close").addEventListener("click", () => cart.close());

// 서랍 바깥의 어두운 부분을 누르면 닫습니다.
cart.addEventListener("click", (event) => {
    if (event.target === cart) {
        cart.close();
    }
});

/* ---------- 4. 상차림 고르기 ---------- */

const presetButtons = document.querySelectorAll(".preset__button");
const dishes = document.querySelectorAll(".spread__dish");
const billList = document.querySelector(".bill__list");
const billSum = document.querySelector(".bill__sum");
const billCart = document.querySelector(".bill__cart");

let selectedIds = ["gambas", "steak"];

const renderTable = () => {
    dishes.forEach((dish) => {
        const isOn = selectedIds.includes(dish.dataset.id);
        dish.classList.toggle("is-on", isOn);
        dish.setAttribute("aria-pressed", isOn);
    });

    // 고른 메뉴가 미리 정해 둔 상차림과 똑같으면 그 버튼을 켭니다.
    presetButtons.forEach((button) => {
        const setIds = button.dataset.set.split(",");
        const isSame = setIds.length === selectedIds.length && setIds.every((id) => selectedIds.includes(id));
        button.setAttribute("aria-pressed", isSame);
    });

    const rows = selectedIds.map((id) => {
        const row = createElement("li", "bill__item");
        row.append(
            createElement("span", "bill__name", products[id].name),
            createElement("span", "bill__price", formatPrice(products[id].price))
        );
        return row;
    });

    if (rows.length === 0) {
        rows.push(createElement("li", "bill__item", "사진을 눌러 메뉴를 골라 주세요."));
    }

    const sum = selectedIds.reduce((total, id) => total + products[id].price, 0);
    billList.replaceChildren(...rows);
    billSum.textContent = formatPrice(sum);
    billCart.disabled = selectedIds.length === 0;
};

presetButtons.forEach((button) => {
    button.addEventListener("click", () => {
        selectedIds = button.dataset.set.split(",");
        renderTable();
    });
});

dishes.forEach((dish) => {
    dish.addEventListener("click", () => {
        const { id } = dish.dataset;
        if (selectedIds.includes(id)) {
            selectedIds = selectedIds.filter((selectedId) => selectedId !== id);
        } else {
            selectedIds = [...selectedIds, id];
        }
        renderTable();
    });
});

billCart.addEventListener("click", () => {
    addToCart(selectedIds, `메뉴 ${selectedIds.length}개를 담았어요`);
});

/* ---------- 5. 상품 진열대 넘기기 ---------- */

const foodList = document.querySelector(".food__list");
const prevButton = document.querySelector(".food__prev");
const nextButton = document.querySelector(".food__next");

const updateMoveButtons = () => {
    const maxScroll = foodList.scrollWidth - foodList.clientWidth;
    prevButton.disabled = foodList.scrollLeft <= 2;
    nextButton.disabled = foodList.scrollLeft >= maxScroll - 2;
};

// 카드 한 장 너비만큼 이동합니다.
const moveShelf = (direction) => {
    const card = document.querySelector(".food-card");
    foodList.scrollBy({ left: direction * card.offsetWidth, behavior: "smooth" });
};

prevButton.addEventListener("click", () => moveShelf(-1));
nextButton.addEventListener("click", () => moveShelf(1));
foodList.addEventListener("scroll", updateMoveButtons, { passive: true });
window.addEventListener("resize", updateMoveButtons);

updateScene();
renderCart();
renderTable();
updateMoveButtons();

/* ---------- 6. GSAP 스크롤 트리거 ---------- */

gsap.registerPlugin(ScrollTrigger);

const media = gsap.matchMedia();

media.add("(prefers-reduced-motion: no-preference)", () => {
    /* 6-2. 제목 등장 (toggleActions) */
    gsap.utils.toArray(".section-title").forEach((title) => {
        gsap.from(title, {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
                trigger: title,
                start: "top 85%",
                toggleActions: "play none none reverse",
            },
        });
    });

    /* 6-3. 상품 카드와 비교표 (ScrollTrigger.batch) */
    const revealBatch = (selector, distance) => {
        gsap.set(selector, { opacity: 0, y: distance });

        ScrollTrigger.batch(selector, {
            start: "top 90%",
            once: true,
            onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power2.out" }),
        });
    };

    revealBatch(".food-card", 60);
    revealBatch(".compare tbody tr", 24);

    /* 6-4. 조리법: 사진은 열리면서 나타나고, 단계는 스크롤에 맞춰 차례로 켜집니다 */
    gsap.fromTo(".recipe__image", { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.2,
        ease: "power4.inOut",
        scrollTrigger: {
            trigger: ".recipe-inner",
            start: "top 75%",
            once: true,
        },
    });

    gsap.timeline({
        scrollTrigger: {
            trigger: ".recipe__list",
            start: "top 85%",
            end: "bottom 60%",
            scrub: 1,
        },
    }).from(".recipe__step", { x: 60, opacity: 0.15, stagger: 0.5 });

    /* 6-5. 바닥글 로고 (scrub) */
    gsap.from(".footer__logo", {
        xPercent: -12,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: {
            trigger: ".footer",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
        },
    });

    /* 6-6. 메뉴 링크 부드러운 이동 */
    // CSS의 scroll-behavior: smooth는 snap과 부딪히므로 링크를 누를 때만 부드럽게 옮깁니다.
    const links = document.querySelectorAll('a[href^="#"]');
    const scrollToTarget = (event) => {
        event.preventDefault();
        document.querySelector(event.currentTarget.getAttribute("href")).scrollIntoView({ behavior: "smooth" });
    };

    links.forEach((link) => link.addEventListener("click", scrollToTarget));

    return () => links.forEach((link) => link.removeEventListener("click", scrollToTarget));
});
