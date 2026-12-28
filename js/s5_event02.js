// CSS 선택자로 요소를 선택합니다.
const section = document.querySelector(".scroll-section");
const stage = document.querySelector(".sticky-stage");
const video = document.querySelector(".stage__video");
const appleSection = document.querySelector(".apple-section");

// 사용할 영상 길이 (앞부분 10초만 사용, 메타데이터 로드 후 설정)
const VIDEO_USE_SECONDS = 10;

// 이 진행률 이상이면 스크롤이 끝난 것으로 보고 화면을 전환합니다
const END_PROGRESS = 0.99;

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

// 스크롤 위치에 맞춰 영상 프레임과 전환 상태를 갱신합니다.
const updateScene = () => {
    isTicking = false;

    const progress = getScrollProgress();

    if (videoDuration > 0) {
        const targetTime = progress * videoDuration;
        if (Math.abs(video.currentTime - targetTime) > 0.02) {
            video.currentTime = targetTime;
        }
    }

    // 스크롤이 모두 끝나면 무대가 사라지고 사과 레이아웃이 천천히 나타납니다
    const isEnded = progress >= END_PROGRESS;
    stage.classList.toggle("is-ended", isEnded);
    appleSection.classList.toggle("is-visible", isEnded);
};

// 스크롤 이벤트는 다음 화면 갱신 때 한 번만 처리합니다.
const requestUpdate = () => {
    if (!isTicking) {
        isTicking = true;
        requestAnimationFrame(updateScene);
    }
};

video.addEventListener("loadedmetadata", () => {
    videoDuration = Math.min(video.duration, VIDEO_USE_SECONDS);
    updateScene();
});

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);

updateScene();
