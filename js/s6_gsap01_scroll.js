// GSAP 플러그인을 등록합니다. (스크립트 태그를 body 뒤에서 먼저 불러옵니다)
gsap.registerPlugin(ScrollTrigger);

// 이미지와 폰트가 모두 불러와진 뒤 스크롤 위치를 다시 계산합니다.
window.addEventListener("load", () => ScrollTrigger.refresh());

// 움직임을 줄이기 설정한 사용자에게는 애니메이션 없이 최종 화면만 보여 줍니다.
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {

    /* 1. 타임라인 + 마우스 반응 버튼 */
    // 순서대로 재생되는 동작들을 하나의 타임라인에 묶습니다.
    // "-=0.3"처럼 두 번째 인자로 이전 동작과의 겹침 시간을 줄 수 있습니다.
    gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 0.6 })
        .from(".hero__word", { yPercent: 110, duration: 1, stagger: 0.08 }, "-=0.3")
        .from(".hero__text, .hero__button", { y: 24, opacity: 0, duration: 0.7, stagger: 0.15 }, "-=0.5");

    // quickTo는 매번 새 애니메이션을 만들지 않고 값만 빠르게 바꿔 줍니다.
    const button = document.querySelector(".hero__button");
    const moveX = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3.out" });
    const moveY = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3.out" });

    button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        moveX((event.clientX - rect.left - rect.width / 2) * 0.3);
        moveY((event.clientY - rect.top - rect.height / 2) * 0.3);
    });

    button.addEventListener("pointerleave", () => {
        moveX(0);
        moveY(0);
    });

    /* 2. 스크롤 등장 (ScrollTrigger + stagger) */
    // start "top 80%"은 요소의 위쪽이 화면 높이의 80% 지점에 닿을 때 시작한다는 뜻입니다.
    gsap.from(".card", {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power2.out",
        scrollTrigger: {
            trigger: ".cards",
            start: "top 80%",
            once: true,
        },
    });

    /* 3. 숫자 카운터 (onUpdate) */
    // 숫자 한 개를 객체의 속성으로 두고 onUpdate에서 화면 글자를 바꿉니다.
    gsap.utils.toArray(".stat__number").forEach((element) => {
        const end = Number(element.dataset.value);
        const counter = { value: 0 };

        element.textContent = "0";

        gsap.to(counter, {
            value: end,
            duration: 2,
            ease: "power1.out",
            scrollTrigger: {
                trigger: element,
                start: "top 85%",
                once: true,
            },
            onUpdate: () => {
                element.textContent = Math.round(counter.value).toLocaleString("ko-KR");
            },
        });
    });

    /* 4. 고정 스크롤 (pin + scrub) */
    // scrub: 1은 스크롤 위치와 애니메이션을 1초 정도 부드럽게 따라가게 합니다.
    // end "+=1500"은 고정 상태로 스크롤을 1500px 더 하는 구간입니다.
    const panels = gsap.utils.toArray(".pin__panel");

    // 패널 두 번째, 세 번째는 처음에 숨겨 둡니다. (JS가 보이게 합니다)
    gsap.set(panels.slice(1), { opacity: 0 });

    // 섹션 자체를 고정해야 늘어난 스크롤 공간이 다음 섹션을 밀어냅니다.
    const pinTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: ".pin-section",
            start: "top top",
            end: "+=1500",
            pin: true,
            scrub: 1,
        },
    });

    pinTimeline
        .to(".pin__bar", { scaleX: 1, ease: "none", duration: 3 })
        .to(panels[0], { opacity: 0, duration: 1 }, 0)
        .to(panels[1], { opacity: 1, duration: 1 }, 1)
        .to(panels[1], { opacity: 0, duration: 1 }, 2)
        .to(panels[2], { opacity: 1, duration: 1 }, 3);

    /* 5. 패럴럭스 (data-speed + scrub) */
    // data-speed 값이 클수록 더 많이 움직입니다.
    gsap.utils.toArray("[data-speed]").forEach((element) => {
        const speed = Number(element.dataset.speed);

        gsap.to(element, {
            yPercent: -90 * speed,
            ease: "none",
            scrollTrigger: {
                trigger: element,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
            },
        });
    });

    /* 6. 클립 패스 + 이미지 축소 */
    // 처음에는 아래에서부터 닫혀 있다가, 화면에 들어오면 열립니다.
    gsap.set(".clip-img", { clipPath: "inset(100% 0% 0% 0%)" });

    gsap.to(".clip-img", {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.4,
        ease: "power4.inOut",
        scrollTrigger: {
            trigger: ".clip-section",
            start: "top 85%",
            once: true,
        },
    });

    gsap.fromTo(".clip-img", { scale: 1.25 }, {
        scale: 1,
        ease: "none",
        scrollTrigger: {
            trigger: ".clip-section",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
        },
    });

    /* 7. 글자 스크럽 (timeline scrub + stagger) */
    // 문장을 단어로 나눈 뒤, 스크롤 양에 맞춰 단어가 하나씩 또렷해집니다.
    const scrubText = document.querySelector(".scrub-text");
    const words = scrubText.textContent.trim().split(" ");

    scrubText.textContent = "";
    words.forEach((word) => {
        const span = document.createElement("span");
        span.className = "scrub-text__word";
        span.textContent = word + " ";
        scrubText.append(span);
    });

    gsap.set(".scrub-text__word", { opacity: 0.15 });

    gsap.timeline({
        scrollTrigger: {
            trigger: ".scrub-text",
            start: "top 75%",
            end: "bottom 45%",
            scrub: true,
        },
    }).to(".scrub-text__word", {
        opacity: 1,
        ease: "none",
        stagger: 1,
    });

    /* 8. 배치 (ScrollTrigger.batch) */
    // 처음 상태를 먼저 정해 두고, 화면에 들어온 묶음을 한 번에 올립니다.
    gsap.set(".batch-item", { opacity: 0, y: 50 });

    ScrollTrigger.batch(".batch-item", {
        start: "top 95%",
        once: true,
        onEnter: (batch) => {
            gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power2.out",
                stagger: 0.15,
            });
        },
    });

    /* 9. 가로 스크롤 고정 (pin + containerAnimation) */
    const horizontal = document.querySelector(".horizontal");
    const track = document.querySelector(".horizontal__track");
    const bar = document.querySelector(".horizontal__bar");
    const horizontalPanels = gsap.utils.toArray(".panel");

    // 트랙이 화면 밖으로 나가는 거리 (창 크기가 바뀌면 다시 계산합니다)
    const getDistance = () => track.scrollWidth - window.innerWidth;

    // 세로 스크롤 양을 가로 이동으로 바꿉니다. 패널 중앙에서 멈추도록 snap을 줍니다.
    const horizontalTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
            trigger: horizontal,
            start: "top top",
            end: () => "+=" + getDistance(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            snap: {
                snapTo: 1 / (horizontalPanels.length - 1),
                duration: { min: 0.2, max: 0.5 },
                ease: "power1.inOut",
            },
            // 진행 막대는 스크롤 진행률(self.progress)에 맞춰 채워집니다.
            onUpdate: (self) => {
                gsap.set(bar, { scaleX: self.progress });
            },
        },
    });

    // 패널 안쪽 요소는 containerAnimation으로 가로 이동에 맞춰 움직입니다.
    horizontalPanels.forEach((panel) => {
        const num = panel.querySelector(".panel__num");
        const text = panel.querySelector(".panel__text");

        // 큰 숫자가 패널을 지날 때 반대 방향으로 천천히 밀립니다 (패럴럭스)
        gsap.fromTo(num, { xPercent: -30 }, {
            xPercent: 30,
            ease: "none",
            scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: "left right",
                end: "right left",
                scrub: true,
            },
        });

        // 설명 문구는 패널이 화면 가운데 쪽에 올 때 나타납니다.
        gsap.from(text, {
            y: 30,
            opacity: 0,
            duration: 0.6,
            scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: "left 75%",
                toggleActions: "play none none reverse",
            },
        });
    });

    /* 10. 스냅 섹션 + 상태 전환 (snap · onToggle · toggleActions) */
    const snapWrap = document.querySelector(".snap-wrap");
    const snapPanels = gsap.utils.toArray(".snap-panel");
    const dots = gsap.utils.toArray(".dots__link");

    // 현재 섹션에 해당하는 점 메뉴만 활성 상태로 바꿉니다.
    const setActiveDot = (index) => {
        dots.forEach((dot, i) => {
            dot.classList.toggle("is-active", i === index);
        });
    };

    snapPanels.forEach((panel, index) => {
        const title = panel.querySelector(".snap-panel__title");
        const text = panel.querySelector(".snap-panel__text");

        // 제목과 문구가 들어올 때 올라옵니다.
        // "play none none reverse"는 나갈 때 그대로 두고, 다시 위로 올라가면 되돌립니다.
        gsap.from([title, text], {
            y: 60,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: panel,
                start: "top 60%",
                toggleActions: "play none none reverse",
            },
        });

        // 섹션이 화면 가운데에 오면 점 메뉴 상태를 바꿉니다.
        ScrollTrigger.create({
            trigger: panel,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
                if (self.isActive) {
                    setActiveDot(index);
                }
            },
        });
    });

    // 스냅 목표는 섹션 개수에 맞춘 진행률입니다 (0, 1/3, 2/3, 1).
    // trigger를 감싸는 영역으로 지정해서 다른 영역에는 영향을 주지 않습니다.
    ScrollTrigger.create({
        trigger: snapWrap,
        start: "top top",
        end: "bottom bottom",
        snap: {
            snapTo: 1 / (snapPanels.length - 1),
            duration: { min: 0.3, max: 0.8 },
            delay: 0.1,
            ease: "power2.inOut",
        },
    });

    /* 11. 고정 타임라인 + 라벨 스냅 */
    // 라벨로 장면의 경계를 표시하면, 스크롤을 멈췄을 때 진행 방향의 다음 라벨에 붙습니다.
    const labelTexts = gsap.utils.toArray(".label-text");

    gsap.set(labelTexts.slice(1), { autoAlpha: 0 });

    gsap.timeline({
        scrollTrigger: {
            trigger: ".label-section",
            start: "top top",
            end: "+=2000",
            pin: true,
            scrub: 1,
            snap: {
                snapTo: "labelsDirectional",
                duration: { min: 0.2, max: 0.6 },
                ease: "power1.inOut",
            },
        },
    })
        .addLabel("square")
        .to(".label-shape", { rotation: 180, borderRadius: "50%" })
        .to(labelTexts[0], { autoAlpha: 0 }, "<")
        .to(labelTexts[1], { autoAlpha: 1 }, "<0.25")
        .addLabel("circle")
        .to(".label-shape", { scale: 2, backgroundColor: "#3c6e71" })
        .to(labelTexts[1], { autoAlpha: 0 }, "<")
        .to(labelTexts[2], { autoAlpha: 1 }, "<0.25")
        .addLabel("big");

    /* 12. 카드 쌓기 */
    // 마지막 카드가 도착할 때까지 앞 카드들을 고정합니다.
    const stackCards = gsap.utils.toArray(".stack__card");
    const lastCard = stackCards[stackCards.length - 1];

    stackCards.slice(0, -1).forEach((card, index) => {
        const range = {
            trigger: card,
            start: `top ${100 + index * 24}px`,
            endTrigger: lastCard,
            end: `top ${100 + (stackCards.length - 1) * 24}px`,
        };

        ScrollTrigger.create({ ...range, pin: true, pinSpacing: false });

        // 고정하는 요소와 크기를 바꾸는 요소를 나눠야 위치가 어긋나지 않습니다.
        gsap.to(card.querySelector(".stack__inner"), {
            scale: 0.9 + index * 0.04,
            transformOrigin: "top center",
            ease: "none",
            scrollTrigger: { ...range, scrub: true },
        });
    });

    /* 13. 스크롤 속도 반응 마퀴 */
    // 같은 문장 두 개를 이어 붙이고 절반만큼 움직이면 끊김 없이 반복됩니다.
    const marquee = gsap.to(".marquee__track", { xPercent: -50, duration: 12, ease: "none", repeat: -1 });

    // 반대 방향으로 재생해도 멈추지 않도록 충분히 뒤의 시점에서 시작합니다.
    marquee.totalTime(marquee.duration() * 100);

    const skewTo = gsap.quickTo(".marquee__track", "skewX", { duration: 0.4, ease: "power3.out" });
    const resetSkew = gsap.delayedCall(0.2, () => skewTo(0)).pause();

    ScrollTrigger.create({
        trigger: ".marquee-section",
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
            marquee.timeScale(self.direction);
            skewTo(gsap.utils.clamp(-20, 20, self.getVelocity() / -100));
            resetSkew.restart(true);
        },
    });
});
