// GSAP 플러그인을 등록합니다. (스크립트 태그를 body 뒤에서 먼저 불러옵니다)
gsap.registerPlugin(ScrollTrigger, Draggable);

// 스크롤이 맨 끝이나 맨 앞에 닿으면 1씩 증가 또는 감소하며 한 바퀴를 세어, 재생 위치가 자연스럽게 이어지게 합니다.
let iteration = 0;

// 카드를 처음에는 숨기고, 오른쪽 바깥에 둡니다.
gsap.set(".cards li", { xPercent: 400, opacity: 0, scale: 0 });

const spacing = 0.1, // 카드 사이의 간격 (stagger)
    snapTime = gsap.utils.snap(spacing), // seamlessLoop 재생 위치를 간격 단위로 맞춥니다
    cards = gsap.utils.toArray(".cards li"),

    // buildSeamlessLoop에서 카드 하나마다 호출되며, 마스터 타임라인에 간격을 두고 끼워 넣을 애니메이션을 돌려줍니다.
    animateFunc = (element) => {
        const tl = gsap.timeline();
        tl.fromTo(element, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, zIndex: 100, duration: 0.5, yoyo: true, repeat: 1, ease: "power1.in", immediateRender: false })
            .fromTo(element, { xPercent: 400 }, { xPercent: -400, duration: 1, ease: "none", immediateRender: false }, 0);
        return tl;
    },

    seamlessLoop = buildSeamlessLoop(cards, spacing, animateFunc),

    // 재생 위치를 흉내 내는 프록시 객체입니다. 값은 양방향으로 무한히 커질 수 있고, onUpdate에서 실제 시간으로 바꿉니다.
    playhead = { offset: 0 },

    // 어떤 시간 값이든 0과 seamlessLoop 길이 사이의 안전한 값으로 되돌려 줍니다.
    wrapTime = gsap.utils.wrap(0, seamlessLoop.duration()),

    // 재생 위치를 부드럽게 옮기는 데 쓰는 트윈입니다. 매번 새로 만들지 않고 invalidate().restart()로 재사용합니다.
    scrub = gsap.to(playhead, {
        offset: 0,
        onUpdate() {
            seamlessLoop.time(wrapTime(playhead.offset));
        },
        duration: 0.5,
        ease: "power3",
        paused: true,
    }),

    // 스크롤 위치를 읽어 갤러리 재생 위치와 맞춥니다. 갤러리는 3000px 동안 고정됩니다.
    trigger = ScrollTrigger.create({
        start: 0,
        onUpdate(self) {
            const scroll = self.scroll();
            if (scroll > self.end - 1) {
                wrap(1, 2);
            } else if (scroll < 1 && self.direction < 0) {
                wrap(-1, self.end - 2);
            } else {
                scrub.vars.offset = (iteration + self.progress) * seamlessLoop.duration();
                scrub.invalidate().restart();
            }
        },
        end: "+=3000",
        pin: ".gallery",
    }),

    // 진행률(0~1, 바퀴를 넘으면 그 밖의 값도 가능)을 안전한 스크롤 값으로 바꿉니다.
    // 양 끝 1px은 사용자가 맨 위나 맨 아래까지 스크롤했는지 알아보는 데 남겨 둡니다.
    progressToScroll = (progress) => gsap.utils.clamp(1, trigger.end - 1, gsap.utils.wrap(0, 1, progress) * trigger.end),

    // 바퀴 수를 바꾸고 스크롤 위치를 다시 맞춥니다.
    wrap = (iterationDelta, scrollTo) => {
        iteration += iterationDelta;
        trigger.scroll(scrollTo);
        trigger.update(); // trigger.scroll()은 기본적으로 한 틱 뒤에 update 하므로 바로 갱신합니다.
    };

// 스크롤이 멈추면 가장 가까운 카드에 붙습니다.
ScrollTrigger.addEventListener("scrollEnd", () => scrollToOffset(scrub.vars.offset));

// offset(seamlessLoop 시간과 같지만 양방향으로 넘칠 수 있음)을 받아 스크롤 위치를 맞춥니다. 필요하면 바퀴를 넘깁니다.
function scrollToOffset(offset) {
    const snappedTime = snapTime(offset),
        progress = (snappedTime - seamlessLoop.duration() * iteration) / seamlessLoop.duration(),
        scroll = progressToScroll(progress);
    if (progress >= 1 || progress < 0) {
        return wrap(Math.floor(progress), scroll);
    }
    trigger.scroll(scroll);
}

document.querySelector(".next").addEventListener("click", () => scrollToOffset(scrub.vars.offset + spacing));
document.querySelector(".prev").addEventListener("click", () => scrollToOffset(scrub.vars.offset - spacing));

// 드래그로 넘기기 (모바일에서도 동작합니다)
Draggable.create(".drag-proxy", {
    type: "x",
    trigger: ".cards",
    onPress() {
        this.startOffset = scrub.vars.offset;
    },
    onDrag() {
        scrub.vars.offset = this.startOffset + (this.startX - this.x) * 0.001;
        scrub.invalidate().restart();
    },
    onDragEnd() {
        scrollToOffset(scrub.vars.offset);
    },
});

// 카드들을 간격을 두고 이어 붙여 끊김 없이 반복되는 타임라인을 만듭니다.
function buildSeamlessLoop(items, spacing, animateFunc) {
    const overlap = Math.ceil(1 / spacing), // 시작과 끝을 이어 붙이기 위해 양옆에 더 만드는 애니메이션 수
        startTime = items.length * spacing + 0.5, // 반복 구간이 시작되는 시점
        loopTime = (items.length + overlap) * spacing + 1, // 끝에서 시작 지점으로 되돌아가는 시점
        rawSequence = gsap.timeline({ paused: true }), // 실제 애니메이션이 들어가는 타임라인
        seamlessLoop = gsap.timeline({
            paused: true,
            repeat: -1, // 무한히 반복합니다
            onRepeat() { // GSAP 3.6.1에서 고쳐진 드문 경계 오류를 막는 코드입니다
                this._time === this._dur && (this._tTime += this._dur - 0.01);
            },
        }),
        l = items.length + overlap * 2;
    let time, i, index;

    // 카드마다 간격을 두고 애니메이션을 넣습니다. 끝부분은 이어 붙이기 위해 여분으로 더 만듭니다.
    for (i = 0; i < l; i++) {
        index = i % items.length;
        time = i * spacing;
        rawSequence.add(animateFunc(items[index]), time);
        i <= items.length && seamlessLoop.add("label" + i, time); // 필요하면 라벨로 원하는 지점에 이동할 수 있습니다.
    }

    // rawSequence의 재생 위치를 seamlessLoop가 되감아 주며 끊김 없이 보이게 합니다.
    rawSequence.time(startTime);
    seamlessLoop.to(rawSequence, {
        time: loopTime,
        duration: loopTime - startTime,
        ease: "none",
    }).fromTo(rawSequence, { time: overlap * spacing + 1 }, {
        time: startTime,
        duration: startTime - (overlap * spacing + 1),
        immediateRender: false,
        ease: "none",
    });
    return seamlessLoop;
}
