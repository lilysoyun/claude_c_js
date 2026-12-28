// CSS 선택자로 요소를 선택합니다.
const section = document.querySelector(".scroll-section");
const stage = document.querySelector(".sticky-stage");
const video = document.querySelector(".stage__video");

// 마지막 이미지로 전환을 시작하는 스크롤 진행률 (0 ~ 1)
const FINAL_START = 0.85;

// 사용할 영상 길이 (앞부분 3초만 사용, 메타데이터 로드 후 설정)
const VIDEO_USE_SECONDS = 3;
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

// 스크롤 위치에 맞춰 영상 프레임과 레이아웃 상태를 갱신합니다.
const updateScene = () => {
    isTicking = false;

    const progress = getScrollProgress();

    // 영상 시간을 스크롤 진행률에 맞춥니다 (불필요한 탐색은 건너뜁니다)
    if (videoDuration > 0) {
        const targetTime = progress * videoDuration;
        if (Math.abs(video.currentTime - targetTime) > 0.02) {
            video.currentTime = targetTime;
        }
    }

    // 끝부분에 도달하면 마지막 레이아웃으로 전환합니다
    stage.classList.toggle("is-final", progress >= FINAL_START);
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
