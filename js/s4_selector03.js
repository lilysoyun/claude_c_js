// CSS 선택자로 헤더를 선택합니다.
const header = document.querySelector(".header");

// 페이지 및 헤더 스타일 설정
document.body.style.margin = "0";
document.body.style.backgroundColor = "#ffffff";
document.body.style.fontFamily = '"Malgun Gothic", sans-serif';

header.style.display = "flex";
header.style.alignItems = "center";
header.style.justifyContent = "space-between";
header.style.boxSizing = "border-box";
header.style.height = "64px";
header.style.padding = "0 max(32px, calc((100% - 1184px) / 2 + 32px))";
header.style.backgroundColor = "#ffffff";
header.style.borderBottom = "1px solid #e5e5e5";
header.style.position = "fixed";
header.style.top = "0";
header.style.left = "0";
header.style.width = "100%";
header.style.zIndex = "1000";

// 헤더가 고정되어 본문이 가려지지 않도록 위쪽 여백을 줍니다.
document.body.style.paddingTop = "64px";

// 좌측 상단 로고 (우리WON모바일)
const logo = document.createElement("img");
logo.src = "https://www.wooriwonmobile.com/static/media/logo.c114f226a10850d148e3478e531dab52.svg";
logo.alt = "우리WON모바일 로고";
logo.style.display = "block";
logo.style.width = "136px";
logo.style.height = "26px";

// 가운데 탭 메뉴
const nav = document.createElement("nav");
nav.style.display = "flex";
nav.style.alignItems = "center";
nav.style.gap = "32px";

const tabNames = ["가입/개통", "요금제", "혜택", "결합", "고객지원"];

tabNames.forEach((name) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = name;
    tab.style.padding = "0";
    tab.style.border = "none";
    tab.style.background = "none";
    tab.style.fontSize = "16px";
    tab.style.fontWeight = "500";
    tab.style.color = "#333333";
    tab.style.cursor = "pointer";
    tab.style.whiteSpace = "nowrap";
    nav.append(tab);
});

// 우측 상단 아이콘 (검색, 마이페이지)
const iconWrap = document.createElement("div");
iconWrap.style.display = "flex";
iconWrap.style.alignItems = "center";
iconWrap.style.gap = "16px";

const icons = [
    { src: "assets/free-icon-magnifier-2319177.png", alt: "검색" },
    { src: "assets/free-icon-person-2815428.png", alt: "마이페이지" }
];

icons.forEach((icon) => {
    const img = document.createElement("img");
    img.src = icon.src;
    img.alt = icon.alt;
    img.style.width = "20px";
    img.style.height = "20px";
    img.style.display = "block";
    img.style.cursor = "pointer";
    if (icon.alt === "검색") {
        img.classList.add("serch");
    }
    iconWrap.append(img);
});

// 전체메뉴 아이콘 (세 줄 햄버거)
const menuIcon = document.createElement("div");
menuIcon.style.display = "flex";
menuIcon.style.flexDirection = "column";
menuIcon.style.justifyContent = "center";
menuIcon.style.gap = "4px";
menuIcon.style.width = "24px";
menuIcon.style.height = "24px";
menuIcon.style.cursor = "pointer";

for (let i = 0; i < 3; i++) {
    const bar = document.createElement("span");
    bar.style.display = "block";
    bar.style.width = "20px";
    bar.style.height = "2px";
    bar.style.backgroundColor = "#333333";
    menuIcon.append(bar);
}
iconWrap.append(menuIcon);

// 로그인 버튼 (아이콘 오른쪽)
const loginBtn = document.createElement("button");
loginBtn.type = "button";
loginBtn.textContent = "로그인";
loginBtn.style.padding = "6px 12px";
loginBtn.style.fontSize = "14px";
loginBtn.style.fontWeight = "500";
loginBtn.style.color = "#333333";
loginBtn.style.backgroundColor = "#ffffff";
loginBtn.style.border = "1px solid #cccccc";
loginBtn.style.borderRadius = "16px";
loginBtn.style.cursor = "pointer";
loginBtn.style.whiteSpace = "nowrap";
iconWrap.append(loginBtn);

header.append(logo, nav, iconWrap);

// 검색 오버레이 (헤더 아래 배경 어둡게)
const searchOverlay = document.createElement("div");
searchOverlay.classList.add("search-overlay");

// 검색창 (헤더 바로 아래)
const searchPanel = document.createElement("div");
searchPanel.classList.add("search-panel");

const searchInput = document.createElement("input");
searchInput.type = "search";
searchInput.placeholder = "메뉴, 요금제 등을 검색해 보세요";
searchInput.classList.add("search-input");

const searchClose = document.createElement("button");
searchClose.type = "button";
searchClose.textContent = "✕";
searchClose.classList.add("search-close");

// 검색 입력 행 (입력창 + 닫기 버튼)
const searchForm = document.createElement("div");
searchForm.classList.add("search-form");
searchForm.append(searchInput, searchClose);

// 검색창 하단 내용 (구조와 스타일만 구성, 동작은 없음)
const createSearchSection = (titleText, extraClass) => {
    const section = document.createElement("div");
    section.classList.add("search-section", extraClass);

    const head = document.createElement("div");
    head.classList.add("search-section-head");

    const title = document.createElement("h3");
    title.textContent = titleText;
    title.classList.add("search-section-title");

    head.append(title);
    section.append(head);
    return { section, head };
};

const searchHint = document.createElement("p");
searchHint.textContent = "메뉴, 요금제 등을 검색해 보세요";
searchHint.classList.add("search-hint");

// 최근 검색어
const recent = createSearchSection("최근 검색어", "search-recent");

const autoSave = document.createElement("button");
autoSave.type = "button";
autoSave.textContent = "자동저장 끄기";
autoSave.classList.add("search-autosave");
recent.head.append(autoSave);

const recentEmpty = document.createElement("p");
recentEmpty.textContent = "최근 검색한 내역이 없습니다.";
recentEmpty.classList.add("search-empty");
recent.section.append(recentEmpty);

// 인기 검색어
const popular = createSearchSection("인기 검색어", "search-popular");

const popularNote = document.createElement("span");
popularNote.textContent = "2026.12.22 기준";
popularNote.classList.add("search-note");
popular.head.append(popularNote);

const popularList = document.createElement("ol");
popularList.classList.add("search-popular-list");

["로밍", "꿀머니", "쿠폰", "이벤트", "납부"].forEach((keyword, index) => {
    const item = document.createElement("li");
    item.classList.add("search-popular-item");

    const rank = document.createElement("span");
    rank.textContent = index + 1;
    rank.classList.add("search-rank");

    const word = document.createElement("span");
    word.textContent = keyword;

    item.append(rank, word);
    popularList.append(item);
});
popular.section.append(popularList);

// 추천 검색어
const recommend = createSearchSection("추천 검색어", "search-recommend");

const chipList = document.createElement("div");
chipList.classList.add("search-chip-list");

["유심 신청", "이벤트", "나만의 요금제 찾기", "친구추천", "친구결합"].forEach((text) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.textContent = text;
    chip.classList.add("search-chip");
    chipList.append(chip);
});
recommend.section.append(chipList);

// 챗봇 버튼
const chatbot = document.createElement("button");
chatbot.type = "button";
chatbot.textContent = "챗봇에게 물어보세요!";
chatbot.classList.add("search-chatbot");

const searchBody = document.createElement("div");
searchBody.classList.add("search-body");
searchBody.append(searchHint, recent.section, popular.section, recommend.section, chatbot);

searchPanel.append(searchForm, searchBody);
document.body.append(searchOverlay, searchPanel);

// 검색창 열기/닫기 (is-open 클래스로 표시 제어)
const setSearchOpen = (isOpen) => {
    document.querySelector(".search-overlay").classList.toggle("is-open", isOpen);
    document.querySelector(".search-panel").classList.toggle("is-open", isOpen);
    if (isOpen) {
        document.querySelector(".search-input").focus();
    }
};

// .serch 검색 아이콘 클릭 시 검색창 토글
document.querySelector(".serch").addEventListener("click", () => {
    const isOpen = document.querySelector(".search-panel").classList.contains("is-open");
    setSearchOpen(!isOpen);
});

// 배경 오버레이 또는 닫기 버튼 클릭 시 검색창 닫기
document.querySelector(".search-overlay").addEventListener("click", () => {
    setSearchOpen(false);
});
document.querySelector(".search-close").addEventListener("click", () => {
    setSearchOpen(false);
});

// 헤더 아래 메인 영역 (좌측 배너 + 우측 카테고리)
const main = document.createElement("main");
main.style.display = "flex";
main.style.flexDirection = "row";
main.style.alignItems = "flex-start";
main.style.gap = "32px";
main.style.boxSizing = "border-box";
main.style.padding = "32px";
main.style.width = "1184px";
main.style.maxWidth = "100%";
main.style.margin = "0 auto";

// 좌측 배너 영역 (792 x 379) - Swiper 슬라이드 배너
const banner = document.createElement("div");
banner.classList.add("main-banner", "swiper");

const bannerWrapper = document.createElement("div");
bannerWrapper.classList.add("swiper-wrapper");

// 배너 슬라이드 데이터 (더미 10개, 이미지만 사용)
const bannerSlides = Array.from({ length: 10 }, (_, i) => ({
    src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/banner/64471145-7043-4ad0-92fb-f5de0741e439.png",
    alt: `배너 ${i + 1}`
}));

bannerSlides.forEach((data) => {
    const slide = document.createElement("div");
    slide.classList.add("swiper-slide", "main-banner__slide");

    const bg = document.createElement("img");
    bg.src = data.src;
    bg.alt = data.alt;
    bg.classList.add("main-banner__image");

    slide.append(bg);
    bannerWrapper.append(slide);
});

// 하단 컨트롤 (이전 · 1 / N · 다음)
const bannerControls = document.createElement("div");
bannerControls.classList.add("main-banner__controls");

const bannerPrev = document.createElement("button");
bannerPrev.type = "button";
bannerPrev.classList.add("swiper-button-prev", "main-banner__prev");

const bannerPagination = document.createElement("div");
bannerPagination.classList.add("swiper-pagination", "main-banner__pagination");

const bannerNext = document.createElement("button");
bannerNext.type = "button";
bannerNext.classList.add("swiper-button-next", "main-banner__next");

bannerControls.append(bannerPrev, bannerPagination, bannerNext);
banner.append(bannerWrapper, bannerControls);

// 우측 카테고리 (2행 3열)
const category = document.createElement("div");
category.style.display = "flex";
category.style.flexDirection = "row";
category.style.flexWrap = "wrap";
category.style.boxSizing = "border-box";
category.style.width = "387px";
category.style.height = "276px";
category.style.flexShrink = "0";
category.style.rowGap = "24px";
category.style.alignContent = "center";
category.style.padding = "24px";
category.style.backgroundColor = "#ffffff";
category.style.border = "1px solid #e5e5e5";
category.style.borderRadius = "16px";


const quickMenus = [
    { name: "갤럭시 자급제", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/7e7ab696-b039-4c9e-8017-427e91dd8e3c.png" },
    { name: "데이터쉐어링", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/f9010f93-7976-4798-bfda-e6bebd169982.png" },
    { name: "WON셀럽", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/ebb84fff-0b50-42f4-9b1d-c4ce5aed5bb6.png" },
    { name: "가입신청", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/e0cf4e0e-de18-42cb-859d-2766278468dc.png" },
    { name: "셀프개통", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/1d7b9ba2-1e4d-4cf4-9f0f-44037b96255a.png" },
    { name: "멤버십 혜택", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/3c335185-8b8e-4ebd-8176-70ccd529dc98.png" }
];

quickMenus.forEach((menu) => {
    const cell = document.createElement("div");
    cell.style.width = "33.333%";
    cell.style.boxSizing = "border-box";
    cell.style.display = "flex";
    cell.style.flexDirection = "column";
    cell.style.alignItems = "center";

    const circle = document.createElement("img");
    circle.src = menu.src;
    circle.alt = menu.name;
    circle.style.width = "64px";
    circle.style.height = "64px";
    circle.style.borderRadius = "50%";
    circle.style.objectFit = "cover";
    circle.style.backgroundColor = "#eeeeee";
    circle.style.border = "1px solid #e5e5e5";

    const label = document.createElement("p");
    label.textContent = menu.name;
    label.style.margin = "8px 0 0";
    label.style.fontSize = "14px";
    label.style.color = "#888888";
    label.style.whiteSpace = "nowrap";

    cell.append(circle, label);
    category.append(cell);
});

// 카테고리 박스 아래 1행 2열 박스 (카테고리 박스와 같은 스타일)
const rightCol = document.createElement("div");
rightCol.style.display = "flex";
rightCol.style.flexDirection = "column";
rightCol.style.gap = "24px";
rightCol.style.width = "387px";
rightCol.style.flexShrink = "0";

// 우측 열(퀵메뉴 + 가입/셀프개통 박스 + 안내 줄)은 헤더 아래에 화면 고정
// 본문 배너 오른쪽(본문 영역 기준)에 맞춰 배치합니다.
rightCol.style.position = "fixed";
rightCol.style.top = "88px";
rightCol.style.left = "calc((100% - 1184px) / 2 + 32px + 792px + 32px)";
rightCol.style.zIndex = "900";

const boxRow = document.createElement("div");
boxRow.style.display = "flex";
boxRow.style.flexDirection = "row";
boxRow.style.gap = "24px";

const createBox = () => {
    const box = document.createElement("div");
    box.style.flex = "1 1 0";
    box.style.minWidth = "0";
    box.style.boxSizing = "border-box";
    box.style.minHeight = "200px";
    box.style.padding = "24px";
    box.style.display = "flex";
    box.style.flexDirection = "column";
    box.style.justifyContent = "flex-start";
    box.style.alignItems = "flex-start";
    box.style.textAlign = "left";
    box.style.backgroundColor = "#ffffff";
    box.style.border = "1px solid #e5e5e5";
    box.style.borderRadius = "16px";
    box.style.position = "relative";
    box.style.boxShadow = "4px 4px 12px rgba(0, 0, 0, 0.08)";
    return box;
};

// 박스 안에 버튼 이미지를 우측 하단에 넣는 함수
const addBoxImage = (box, src, alt) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.style.position = "absolute";
    img.style.right = "24px";
    img.style.bottom = "24px";
    img.style.width = "64px";
    img.style.height = "64px";
    img.style.objectFit = "contain";
    box.append(img);
};

// 왼쪽 박스: 회색 안내 문구 + 검은색 큰 글자 + 가입신청 이미지
const leftBox = createBox();

const guide = document.createElement("p");
guide.textContent = "가입 신청부터!";
guide.style.margin = "0";
guide.style.fontSize = "12px";
guide.style.color = "#888888";

const action = document.createElement("p");
action.textContent = "가입신청하기";
action.style.margin = "6px 0 0";
action.style.fontSize = "22px";
action.style.fontWeight = "bold";
action.style.color = "#000000";

leftBox.append(guide, action);

addBoxImage(
    leftBox,
    "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/e0cf4e0e-de18-42cb-859d-2766278468dc.png",
    "가입신청"
);

// 오른쪽 박스: 회색 안내 문구 + 검은색 큰 글자 + 셀프개통 이미지
const rightBox = createBox();

const doneGuide = document.createElement("p");
doneGuide.textContent = "신청을 완료했다면?";
doneGuide.style.margin = "0";
doneGuide.style.fontSize = "12px";
doneGuide.style.color = "#888888";

const selfOpen = document.createElement("p");
selfOpen.textContent = "셀프 개통하기";
selfOpen.style.margin = "8px 0 0";
selfOpen.style.fontSize = "22px";
selfOpen.style.fontWeight = "bold";
selfOpen.style.color = "#000000";

rightBox.append(doneGuide, selfOpen);

addBoxImage(
    rightBox,
    "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/quickBtn/1d7b9ba2-1e4d-4cf4-9f0f-44037b96255a.png",
    "셀프개통"
);

boxRow.append(leftBox, rightBox);

// 하단 안내 줄 (가입/개통 질문)
const notice = document.createElement("div");
notice.style.display = "flex";
notice.style.alignItems = "center";
notice.style.justifyContent = "space-between";
notice.style.boxSizing = "border-box";
notice.style.padding = "16px 20px";
notice.style.backgroundColor = "#ffffff";
notice.style.border = "1px solid #e5e5e5";
notice.style.borderRadius = "12px";
notice.style.cursor = "pointer";

const noticeLeft = document.createElement("div");
noticeLeft.style.display = "flex";
noticeLeft.style.alignItems = "center";
noticeLeft.style.gap = "12px";

const noticeDot = document.createElement("span");
noticeDot.style.display = "block";
noticeDot.style.width = "32px";
noticeDot.style.height = "32px";
noticeDot.style.borderRadius = "50%";
noticeDot.style.backgroundColor = "#f3e3b5";

const noticeText = document.createElement("p");
noticeText.textContent = "고객님, 가입/개통이 헷갈리시나요?";
noticeText.style.margin = "0";
noticeText.style.fontSize = "15px";
noticeText.style.color = "#222222";

const noticeArrow = document.createElement("span");
noticeArrow.textContent = "›";
noticeArrow.style.fontSize = "22px";
noticeArrow.style.color = "#888888";

noticeLeft.append(noticeDot, noticeText);
notice.append(noticeLeft, noticeArrow);

rightCol.append(category, boxRow, notice);

main.append(banner, rightCol);
document.body.append(main);

// Swiper 초기화: 자동재생, 무한루프, 이전/다음 버튼, 1 / N 페이지네이션
new Swiper(".main-banner", {
    loop: true,
    autoplay: {
        delay: 4000,
        disableOnInteraction: false
    },
    navigation: {
        nextEl: ".main-banner__next",
        prevEl: ".main-banner__prev"
    },
    pagination: {
        el: ".main-banner__pagination",
        type: "fraction"
    }
});

// 메인 아래 섹션 제목과 키워드 줄
const section = document.createElement("section");
section.style.boxSizing = "border-box";
section.style.width = "1184px";
section.style.maxWidth = "100%";
section.style.margin = "0 auto";
section.style.padding = "0 32px 48px";

const sectionTitle = document.createElement("h2");
sectionTitle.style.margin = "0";
sectionTitle.style.fontSize = "26px";
sectionTitle.style.fontWeight = "normal";
sectionTitle.style.color = "#111111";

const titleLight = document.createElement("span");
titleLight.textContent = "2026 라스트 찬스! ";

const titleBold = document.createElement("span");
titleBold.textContent = "데이터 쉐어링 출시 ✌️ 🔥";
titleBold.style.fontWeight = "bold";

sectionTitle.append(titleLight, titleBold);

// 탭 메뉴 (클릭하면 아래 요금제 목록이 바뀝니다) + 다음 버튼
const tabEls = [];
const tabRow = document.createElement("div");
tabRow.style.display = "flex";
tabRow.style.alignItems = "center";
tabRow.style.justifyContent = "space-between";
tabRow.style.marginTop = "24px";
tabRow.style.borderBottom = "1px solid #e5e5e5";

const tabList = document.createElement("div");
tabList.style.display = "flex";
tabList.style.gap = "40px";
tabList.style.overflow = "hidden";

["청년 0원 요금제👀", "데이터 쉐어링✌️", "통신의 VIP 클럽💫", "데이터업! 멤버십업!💔"].forEach((text, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = text;
    tab.style.padding = "0 0 12px";
    tab.style.border = "none";
    tab.style.background = "none";
    tab.style.fontSize = "16px";
    tab.style.fontWeight = index === 0 ? "bold" : "500";
    tab.style.color = index === 0 ? "#111111" : "#888888";
    tab.style.whiteSpace = "nowrap";
    tab.style.cursor = "pointer";
    tab.style.borderBottom = index === 0 ? "2px solid #111111" : "2px solid transparent";
    tab.style.marginBottom = "-1px";
    tab.addEventListener("click", () => selectTab(index));
    tabEls.push(tab);
    tabList.append(tab);
});

const tabNext = document.createElement("button");
tabNext.type = "button";
tabNext.textContent = "›";
tabNext.style.width = "28px";
tabNext.style.height = "28px";
tabNext.style.padding = "0";
tabNext.style.flexShrink = "0";
tabNext.style.fontSize = "18px";
tabNext.style.color = "#555555";
tabNext.style.backgroundColor = "#ffffff";
tabNext.style.border = "1px solid #dddddd";
tabNext.style.borderRadius = "4px";
tabNext.style.cursor = "pointer";

tabRow.append(tabList, tabNext);

// 요금제 카드
const planCard = document.createElement("div");
planCard.style.boxSizing = "border-box";
planCard.style.marginTop = "24px";
planCard.style.padding = "8px 32px";
planCard.style.backgroundColor = "#ffffff";
planCard.style.border = "1px solid #e5e5e5";
planCard.style.borderRadius = "16px";

const planSet0 = [
    {
        tags: [{ text: "매월 5천원 쿠폰 + 이벤트 응모 끝마니", bg: "#ffe3ea", color: "#e0457b" }],
        sub: "우리WON 청년드림 71GB+",
        title: "11GB+일2GB+3Mbps",
        badge: "+20GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "매월 5천원 쿠폰 + 이벤트 응모 끝마니", bg: "#ffe3ea", color: "#e0457b" }],
        sub: "우리WON 청년드림 15GB+",
        title: "15GB+1Mbps",
        badge: "+10GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [
            { text: "MZ전용", bg: "#fff1cc", color: "#c77700" },
            { text: "이벤트 응모 끝마니 재공", bg: "#eeeeee", color: "#555555" }
        ],
        sub: "우리WON 청년드림 5GB+",
        title: "5GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [
            { text: "우리ONLY", bg: "#e6efff", color: "#2c6ae0" },
            { text: "추천", bg: "#dff7ea", color: "#1a9d5c" }
        ],
        sub: "우리WON LTE 데이터쉐어링",
        title: "데이터 쉐어링",
        meta: "LTE · 미제공 · 미제공",
        oldPrice: "0원",
        oldStrike: false,
        price: "0원"
    },
    {
        tags: [
            { text: "멤버십 매월 5천원 쿠폰", bg: "#e6f7f0", color: "#1a9d5c" },
            { text: "Npay 3만원", bg: "#e6f4ff", color: "#2589f4" }
        ],
        sub: "우리WON LTE 500MB/50분",
        title: "500MB",
        meta: "LTE · 50분 · 50건",
        oldPrice: "2,100원",
        oldStrike: true,
        price: "1,000원"
    }
];

// 탭 2~4 더미 요금제 데이터
const planSet1 = [
    {
        tags: [
            { text: "우리ONLY", bg: "#e6efff", color: "#2c6ae0" },
            { text: "추천", bg: "#dff7ea", color: "#1a9d5c" }
        ],
        sub: "우리WON 데이터쉐어링 100GB",
        title: "100GB+",
        badge: "+30GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "9,900원"
    },
    {
        tags: [{ text: "매월 5천원 쿠폰", bg: "#ffe3ea", color: "#e0457b" }],
        sub: "우리WON 데이터쉐어링 50GB",
        title: "50GB+",
        badge: "+10GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "5,900원"
    },
    {
        tags: [{ text: "MZ전용", bg: "#fff1cc", color: "#c77700" }],
        sub: "우리WON 데이터쉐어링 30GB",
        title: "30GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        oldPrice: "4,900원",
        oldStrike: true,
        price: "3,900원"
    },
    {
        tags: [{ text: "신규가입", bg: "#ffe3ea", color: "#e0457b" }],
        sub: "우리WON 데이터쉐어링 10GB",
        title: "10GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "1,900원"
    },
    {
        tags: [{ text: "프리미엄", bg: "#ece4ff", color: "#6b4cf0" }],
        sub: "우리WON 데이터쉐어링 무제한",
        title: "무제한+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "29,900원"
    }
];

const planSet2 = [
    {
        tags: [{ text: "VIP 전용", bg: "#fff1cc", color: "#c77700" }],
        sub: "우리WON VIP 클럽 100GB",
        title: "100GB+5Mbps",
        badge: "+50GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "VIP 전용", bg: "#fff1cc", color: "#c77700" }],
        sub: "우리WON VIP 클럽 71GB",
        title: "71GB+3Mbps",
        badge: "+20GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "VIP 전용", bg: "#fff1cc", color: "#c77700" }],
        sub: "우리WON VIP 클럽 45GB",
        title: "45GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "VIP 추천", bg: "#dff7ea", color: "#1a9d5c" }],
        sub: "우리WON VIP LTE 데이터쉐어링",
        title: "데이터 쉐어링",
        meta: "LTE · 미제공 · 미제공",
        oldPrice: "0원",
        oldStrike: false,
        price: "0원"
    },
    {
        tags: [{ text: "VIP 쿠폰", bg: "#ffe3ea", color: "#e0457b" }],
        sub: "우리WON VIP LTE 1GB/1일",
        title: "1GB/1일",
        meta: "LTE · 50분 · 50건",
        oldPrice: "3,300원",
        oldStrike: true,
        price: "2,200원"
    }
];

const planSet3 = [
    {
        tags: [{ text: "멤버십 전용", bg: "#e6f7f0", color: "#1a9d5c" }],
        sub: "우리WON 멤버십 150GB",
        title: "150GB+",
        badge: "+40GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "멤버십 전용", bg: "#e6f7f0", color: "#1a9d5c" }],
        sub: "우리WON 멤버십 100GB",
        title: "100GB+1Mbps",
        badge: "+20GB",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "Npay 1만원", bg: "#e6f4ff", color: "#2589f4" }],
        sub: "우리WON 멤버십 60GB",
        title: "60GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        price: "0원"
    },
    {
        tags: [{ text: "멤버십 혜택", bg: "#e6f7f0", color: "#1a9d5c" }],
        sub: "우리WON 멤버십 데이터업",
        title: "데이터 업",
        meta: "LTE · 기본제공 · 기본제공",
        label: "최종 혜택가(6개월)",
        oldPrice: "1,000원",
        oldStrike: true,
        price: "0원"
    },
    {
        tags: [{ text: "멤버십 쿠폰", bg: "#e6f7f0", color: "#1a9d5c" }],
        sub: "우리WON 멤버십 5GB",
        title: "5GB+1Mbps",
        meta: "LTE · 기본제공 · 기본제공",
        oldPrice: "1,990원",
        oldStrike: true,
        price: "990원"
    }
];

// 탭 순서대로 요금제 데이터 묶음
const planSets = [planSet0, planSet1, planSet2, planSet3];

// 요금제 카드 내용을 다시 그리는 함수
const renderPlans = (plans) => {
    planCard.replaceChildren();
    plans.forEach((plan, index) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.justifyContent = "space-between";
    row.style.gap = "16px";
    row.style.padding = "24px 0";
    row.style.borderBottom = index < plans.length - 1 ? "1px solid #eeeeee" : "none";

    // 왼쪽 정보
    const info = document.createElement("div");
    info.style.display = "flex";
    info.style.flexDirection = "column";
    info.style.minWidth = "0";

    const tagRow = document.createElement("div");
    tagRow.style.display = "flex";
    tagRow.style.flexWrap = "wrap";
    tagRow.style.gap = "6px";

    plan.tags.forEach((tag) => {
        const tagEl = document.createElement("span");
        tagEl.textContent = tag.text;
        tagEl.style.padding = "2px 6px";
        tagEl.style.fontSize = "11px";
        tagEl.style.borderRadius = "4px";
        tagEl.style.backgroundColor = tag.bg;
        tagEl.style.color = tag.color;
        tagRow.append(tagEl);
    });

    const sub = document.createElement("p");
    sub.textContent = plan.sub;
    sub.style.margin = "8px 0 0";
    sub.style.fontSize = "13px";
    sub.style.color = "#666666";

    const titleRow = document.createElement("div");
    titleRow.style.display = "flex";
    titleRow.style.alignItems = "center";
    titleRow.style.gap = "8px";
    titleRow.style.marginTop = "2px";

    const title = document.createElement("span");
    title.textContent = plan.title;
    title.style.fontSize = "26px";
    title.style.fontWeight = "bold";
    title.style.color = "#111111";
    title.style.whiteSpace = "nowrap";
    titleRow.append(title);

    if (plan.badge) {
        const badge = document.createElement("span");
        badge.textContent = plan.badge;
        badge.style.padding = "2px 8px";
        badge.style.fontSize = "11px";
        badge.style.fontWeight = "bold";
        badge.style.color = "#ffffff";
        badge.style.backgroundColor = "#6b4cf0";
        badge.style.borderRadius = "10px";
        badge.style.whiteSpace = "nowrap";
        titleRow.append(badge);
    }

    const meta = document.createElement("p");
    meta.textContent = plan.meta;
    meta.style.margin = "6px 0 0";
    meta.style.fontSize = "11px";
    meta.style.color = "#888888";

    info.append(tagRow, sub, titleRow, meta);

    // 오른쪽 가격
    const priceBox = document.createElement("div");
    priceBox.style.display = "flex";
    priceBox.style.alignItems = "baseline";
    priceBox.style.justifyContent = "flex-end";
    priceBox.style.flexWrap = "wrap";
    priceBox.style.gap = "6px";
    priceBox.style.flexShrink = "0";
    priceBox.style.textAlign = "right";

    if (plan.label) {
        const label = document.createElement("span");
        label.textContent = plan.label;
        label.style.fontSize = "15px";
        label.style.color = "#888888";
        priceBox.append(label);
    }

    if (plan.oldPrice) {
        const old = document.createElement("span");
        old.textContent = plan.oldPrice;
        old.style.fontSize = "15px";
        old.style.color = "#aaaaaa";
        old.style.textDecoration = plan.oldStrike ? "line-through" : "none";
        priceBox.append(old);
    }

    const monthly = document.createElement("span");
    monthly.textContent = "월";
    monthly.style.fontSize = "15px";
    monthly.style.color = "#888888";

    const price = document.createElement("span");
    price.textContent = plan.price;
    price.style.fontSize = "26px";
    price.style.fontWeight = "bold";
    price.style.color = "#6b4cf0";

    priceBox.append(monthly, price);
    row.append(info, priceBox);
    planCard.append(row);
    });
};

// 탭 선택: 활성 탭 스타일을 바꾸고 해당 요금제 목록을 그립니다.
const selectTab = (index) => {
    tabEls.forEach((tab, i) => {
        const active = i === index;
        tab.style.fontWeight = active ? "bold" : "500";
        tab.style.color = active ? "#111111" : "#888888";
        tab.style.borderBottom = active ? "2px solid #111111" : "2px solid transparent";
    });
    renderPlans(planSets[index]);
};

// 처음 화면은 첫 번째 탭의 요금제를 보여줍니다.
selectTab(0);

// 전체 요금제 보기 버튼
const allPlanBtn = document.createElement("button");
allPlanBtn.type = "button";
allPlanBtn.textContent = "전체 요금제 보기";
allPlanBtn.style.display = "block";
allPlanBtn.style.width = "246px";
allPlanBtn.style.height = "48px";
allPlanBtn.style.margin = "32px auto 0";
allPlanBtn.style.fontSize = "15px";
allPlanBtn.style.fontWeight = "600";
allPlanBtn.style.color = "#333333";
allPlanBtn.style.backgroundColor = "#f1f2f4";
allPlanBtn.style.border = "none";
allPlanBtn.style.borderRadius = "12px";
allPlanBtn.style.cursor = "pointer";

// 배너와 같은 너비(792px)의 콘텐츠 영역
const contentWrap = document.createElement("div");
contentWrap.style.boxSizing = "border-box";
contentWrap.style.width = "792px";
contentWrap.append(tabRow, planCard, allPlanBtn);

section.append(sectionTitle, contentWrap);
document.body.append(section);

// ===== 요금제 아래 추가 영역 (기능 없이 화면만 구성) =====

// 스타일 객체를 적용해 요소를 만드는 도우미 함수
const makeEl = (tag, styles = {}, text = "") => {
    const el = document.createElement(tag);
    Object.assign(el.style, styles);
    if (text) {
        el.textContent = text;
    }
    return el;
};

// "일반 글씨 + 굵은 글씨" 형태의 섹션 제목
const makeHeading = (light, bold, emoji) => {
    const h = makeEl("h2", { margin: "0", fontSize: "22px", fontWeight: "normal", color: "#111111" });
    h.append(makeEl("span", {}, light + " "), makeEl("span", { fontWeight: "bold" }, bold + " " + emoji));
    return h;
};

const extra = makeEl("div", {
    boxSizing: "border-box",
    width: "792px",
    maxWidth: "100%",
    marginLeft: "max(32px, calc((100% - 1184px) / 2 + 32px))",
    marginRight: "auto",
    padding: "0 0 48px"
});

// 1) 서비스를 한눈에 봐요
const serviceSection = makeEl("div", { marginTop: "56px" });
serviceSection.append(makeHeading("우리WON 모바일의", "서비스를 한눈에 봐요", "👀"));

const serviceRow = makeEl("div", { display: "flex", gap: "16px", marginTop: "24px" });
// 우리WON모바일 서비스 카드 이미지 (사이트의 카드 이미지 그대로 사용)
const serviceCards = [
    { title: "WON데이터 쿠폰", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/content/db240bfa-489e-4d92-b1ae-935ce88799a0.png" },
    { title: "휴대폰 보험", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/content/ffaae175-b8d6-4ed2-aea6-6012d1125c27.png" },
    { title: "친구 결합", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/content/5e1cadd8-5178-41c1-925a-313b5671c417.png" },
    { title: "제휴카드", src: "https://www.wooriwonmobile.com/bizfile/mvo/MW/ADM/FILE/IMAGE/screen/content/df7aaaaa-8196-46a4-b666-2699c55d439d.png" }
];

serviceCards.forEach((card) => {
    const box = makeEl("div", {
        flex: "1 1 0",
        minWidth: "0",
        height: "219px",
        boxSizing: "border-box",
        borderRadius: "16px",
        overflow: "hidden"
    });
    const img = makeEl("img", { display: "block", width: "100%", height: "100%", objectFit: "cover" });
    img.src = card.src;
    img.alt = card.title;
    box.append(img);
    serviceRow.append(box);
});
serviceSection.append(serviceRow);

// 2) 요금제 고객 후기
const reviewSection = makeEl("div", { marginTop: "56px" });
reviewSection.append(makeHeading("사용자들의 생생한!", "요금제 고객 후기", "💬"));

const reviewCard = makeEl("div", {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "24px",
    boxSizing: "border-box",
    marginTop: "24px",
    padding: "40px 56px",
    backgroundColor: "#ffffff",
    border: "1px solid #e5e5e5",
    borderRadius: "24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.06)"
});

const reviewLeft = makeEl("div", { width: "260px", flexShrink: "0", display: "flex", flexDirection: "column", gap: "20px" });
reviewLeft.append(
    makeEl("p", { margin: "0", fontSize: "22px", fontWeight: "bold", lineHeight: "1.4", color: "#6b4cf0" }, "우리WON LTE 데이터 쉐어링"),
    makeEl("span", {
        width: "fit-content",
        padding: "12px 24px",
        fontSize: "14px",
        fontWeight: "bold",
        color: "#ffffff",
        backgroundColor: "#6b4cf0",
        borderRadius: "22px"
    }, "전체 고객 후기 보러가기")
);

const reviewRight = makeEl("div", { flex: "1", display: "flex", flexDirection: "column", gap: "16px", minWidth: "0" });
const bubble = makeEl("div", {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "24px",
    minHeight: "150px",
    boxSizing: "border-box",
    padding: "24px",
    backgroundColor: "#f5f5f7",
    borderRadius: "20px"
});
bubble.append(
    makeEl("p", { margin: "0", fontSize: "15px", lineHeight: "1.6", color: "#222222" }, "간단한 개통으로 쉐어링서비스를 무료로 이용할 수 있다니 좋습니다."),
    makeEl("p", { margin: "0", display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#888888" },
        "★ 5  m*g4*5")
);

// 말풍선 아래 페이지 점 (5개, 첫 번째 활성)
const dots = makeEl("div", { display: "flex", justifyContent: "center", gap: "6px" });
for (let i = 0; i < 5; i++) {
    dots.append(makeEl("span", {
        width: "6px",
        height: "6px",
        borderRadius: "50%",
        backgroundColor: i === 0 ? "#333333" : "#cccccc"
    }));
}
reviewRight.append(bubble, dots);

reviewCard.append(
    makeEl("span", { position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", fontSize: "26px", color: "#bbbbbb" }, "‹"),
    reviewLeft,
    reviewRight,
    makeEl("span", { position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", fontSize: "26px", color: "#bbbbbb" }, "›")
);
reviewSection.append(reviewCard);

// 3) 따끈한 최신 소식
const newsSection = makeEl("div", { marginTop: "56px" });
const newsHead = makeEl("div", { display: "flex", alignItems: "center", justifyContent: "space-between" });
newsHead.append(
    makeHeading("우리WON모바일의", "따끈한 최신 소식이에요", "🔍"),
    makeEl("span", { fontSize: "14px", color: "#555555", whiteSpace: "nowrap" }, "더보기 ›")
);
newsSection.append(newsHead);

const newsList = makeEl("div", { marginTop: "20px" });
const newsItems = [
    { badge: true, title: "우리WON모바일 가입 신청서 작성 방식 변경 안내", date: "2026.12.22" },
    { badge: true, title: "해외 IP를 통한 홈페이지 접속 임시 차단 안내", date: "2026.12.18" },
    { badge: false, title: "운전면허증을 통한 가입신청 일시 중단 안내(12/10 목요일, 19시~익일 02시)", date: "2026.12.08" }
];
newsItems.forEach((item) => {
    const row = makeEl("div", {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "16px 0",
        borderBottom: "1px solid #e5e5e5"
    });
    const left = makeEl("div", { display: "flex", alignItems: "center", gap: "8px", minWidth: "0" });
    if (item.badge) {
        left.append(makeEl("span", {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "18px",
            height: "18px",
            flexShrink: "0",
            fontSize: "11px",
            fontWeight: "bold",
            color: "#ffffff",
            backgroundColor: "#ff4b4b",
            borderRadius: "50%"
        }, "N"));
    }
    left.append(makeEl("span", { fontSize: "14px", color: "#222222" }, item.title));
    row.append(left, makeEl("span", { fontSize: "13px", color: "#888888", flexShrink: "0" }, item.date));
    newsList.append(row);
});
newsSection.append(newsList);

// 4) 다양한 고객지원
const supportSection = makeEl("div", { marginTop: "64px" });
supportSection.append(makeHeading("다양한 고객지원!", "서비스를 이용해보세요", "❤️"));

const supportRow = makeEl("div", { display: "flex", alignItems: "flex-start", gap: "16px", marginTop: "24px" });

// 전화 상담 카드
const phoneCard = makeEl("div", {
    width: "260px",
    flexShrink: "0",
    boxSizing: "border-box",
    padding: "24px",
    border: "1px solid #e5e5e5",
    borderRadius: "20px"
});
phoneCard.append(
    makeEl("p", { margin: "0", fontSize: "16px", fontWeight: "bold" }, "전화 상담"),
    makeEl("p", { margin: "10px 0 0", fontSize: "13px", lineHeight: "1.6", color: "#666666", whiteSpace: "pre-line" }, "상담사와 전화로 빠르게\n문제를 해결해요!"),
    makeEl("p", { margin: "12px 0 0", fontSize: "13px", fontWeight: "bold", color: "#2589f4" }, "상담 가능 시간: 평일 09:00~18:00")
);
[
    { label: "우리WON모바일 가입자 (무료)", number: "114" },
    { label: "신청/개통 문의 (유료)", number: "1544-1000" }
].forEach((tel) => {
    phoneCard.append(makeEl("div", {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 14px",
        marginTop: "12px",
        backgroundColor: "#eef4ff",
        borderRadius: "10px"
    }, ""));
    const telRow = phoneCard.lastChild;
    telRow.append(
        makeEl("span", { fontSize: "12px", color: "#555555" }, tel.label),
        makeEl("span", { fontSize: "16px", fontWeight: "bold", color: "#2589f4" }, tel.number)
    );
});

// 챗봇 상담 + 메뉴 목록
const chatCol = makeEl("div", { flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "16px" });
const chatCard = makeEl("div", {
    position: "relative",
    boxSizing: "border-box",
    minHeight: "150px",
    padding: "24px",
    border: "1px solid #e5e5e5",
    borderRadius: "20px"
});
chatCard.append(
    makeEl("p", { margin: "0", fontSize: "16px", fontWeight: "bold" }, "챗봇 상담"),
    makeEl("p", { margin: "10px 0 0", fontSize: "13px", lineHeight: "1.6", color: "#666666", whiteSpace: "pre-line" }, "챗봇으로 간편하게,\n궁금증을 해결해요!"),
    makeEl("span", {
        position: "absolute",
        right: "24px",
        bottom: "20px",
        width: "64px",
        height: "64px",
        borderRadius: "50%",
        backgroundColor: "#f1e6d9"
    })
);

const menuList = makeEl("div", { display: "flex", flexDirection: "column" });
["서비스 소개", "이용자 피해 예방센터", "서비스 센터찾기"].forEach((menu) => {
    menuList.append(makeEl("div", {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 4px",
        borderBottom: "1px solid #e5e5e5",
        fontSize: "14px",
        color: "#222222",
        cursor: "pointer"
    }, menu));
    menuList.lastChild.append(makeEl("span", { color: "#888888" }, "›"));
});

chatCol.append(chatCard, menuList);
supportRow.append(phoneCard, chatCol);
supportSection.append(supportRow);

extra.append(serviceSection, reviewSection, newsSection, supportSection);
document.body.append(extra);

// 하단 푸터
const footer = makeEl("footer", {
    boxSizing: "border-box",
    width: "100%",
    marginTop: "48px",
    backgroundColor: "#ffffff",
    borderTop: "1px solid #e5e5e5"
});
const footerInner = makeEl("div", {
    boxSizing: "border-box",
    width: "1184px",
    maxWidth: "100%",
    margin: "0 auto",
    padding: "32px 32px 40px"
});

const footerTop = makeEl("div", { display: "flex", alignItems: "center", justifyContent: "space-between" });
const footerLogo = makeEl("img", { width: "120px", height: "22px", display: "block" });
footerLogo.src = "https://www.wooriwonmobile.com/static/media/logo.c114f226a10850d148e3478e531dab52.svg";
footerLogo.alt = "우리WON모바일 로고";
const familySite = makeEl("div", {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "240px",
    height: "40px",
    boxSizing: "border-box",
    padding: "0 16px",
    fontSize: "13px",
    color: "#555555",
    backgroundColor: "#f3f4f6",
    borderRadius: "20px"
}, "패밀리 사이트");
familySite.append(makeEl("span", { fontSize: "16px" }, "+"));
// 우측: 패밀리 사이트 + 인증 마크
const footerRight = makeEl("div", { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "12px" });
const footerMarks = makeEl("div", { display: "flex", alignItems: "center", gap: "10px" });
["WA", "ISMS"].forEach((mark) => {
    footerMarks.append(makeEl("span", {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "44px",
        height: "44px",
        boxSizing: "border-box",
        fontSize: "9px",
        fontWeight: "bold",
        color: "#888888",
        border: "1px solid #dddddd",
        borderRadius: "50%"
    }, mark));
});
footerRight.append(familySite, footerMarks);
footerTop.append(footerLogo, footerRight);

const footerLinks = makeEl("p", { margin: "20px 0 0", fontSize: "12px", color: "#333333" },
    "이용약관  |  개인정보처리방침  |  명의도용방지서비스  |  이용자피해예방  |  불법스팸대응센터  |  서비스 이용가능 지역");

const footerInfo = makeEl("div", { margin: "20px 0 0", fontSize: "12px", lineHeight: "1.8", color: "#555555" });
footerInfo.append(
    makeEl("p", { margin: "0", fontWeight: "bold", color: "#333333" }, "고객센터 운영시간: 평일 09시~18시"),
    makeEl("p", { margin: "0" }, "114 (우리WON모바일 가입자 무료)  |  1544-1000 (유료)")
);

const footerCompany = makeEl("div", { margin: "20px 0 0", fontSize: "11px", lineHeight: "1.8", color: "#888888" });
footerCompany.append(
    makeEl("p", { margin: "0", fontSize: "13px", fontWeight: "bold", color: "#333333" }, "(주) ○○은행"),
    makeEl("p", { margin: "0" }, "대표자: ○○○  |  사업자등록번호: 000-00-00000  |  주소: ○○시 ○○구 ○○로 00  |  통신판매업신고: 0000-○○-0000호"),
    makeEl("p", { margin: "8px 0 0", color: "#aaaaaa" }, "ⓒ Woori Bank. All Rights Reserved.")
);

footerInner.append(footerTop, footerLinks, footerInfo, footerCompany);
footer.append(footerInner);
document.body.append(footer);

// 우측 열이 푸터 위에서 멈추도록 위치를 조정합니다.
// 푸터가 가까워지면 우측 열의 아래 끝이 푸터 위에 머물도록 top 값을 줄입니다.
const updateRightColTop = () => {
    const footerTop = footer.getBoundingClientRect().top;
    const colHeight = rightCol.getBoundingClientRect().height;
    const limit = footerTop - colHeight - 24;
    rightCol.style.top = Math.min(88, limit) + "px";
};

window.addEventListener("scroll", updateRightColTop);
window.addEventListener("resize", updateRightColTop);
updateRightColTop();
