// 카테고리 데이터
const categories = [
    "올해의어워즈",
    "조선채소요리",
    "기프트워크",
    "100일굿즈",
    "1등 광채밤",
    "독일칼세트",
    "시즌한정",
    "쿠폰ZIP",
    "프롬산타"
];

// 와디즈 상단 카테고리 메뉴의 이미지 리소스 (순서대로 동그라미에 적용)
const wadizImages = [
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2024:05:13:df2bbe91-50ce-4959-b3b8-75be7c160dae.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:12:17:e5529d2a-2e41-4d96-a977-6ccb06ecbc00.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:12:21:ceef902e-cd06-4327-81b3-087fd8e139fe.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:12:07:d67b43fb-6bb9-4058-9256-5316133ab328.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:12:21:56f284a9-a4ca-4ba1-82fc-165fc3e2e75d.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:04:13:3b6dcedc-e8ed-4920-95e5-9a7ac9bd5557.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:09:23:5fc7cd1d-b527-45aa-b790-b08e37d8f933.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:10:07:4f4afc71-b82b-4901-9a3d-d113eb9dc26e.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/",
    "https://cdn-funding-public.wadiz.io/main/quickmenu/2026:06:10:91034ba9-96bd-43b1-8804-a1b358611e5a.png/wadiz/autorotate/on/resize/168/format/webp/quality/80/"
];

// 딱지가 붙을 카테고리와 딱지 종류
const badges = {
    "조선채소요리": "NEW",
    "1등 광채밤": "NEW",
    "독일칼세트": "HOT"
};

// CSS 선택자로 컨테이너를 선택하고 1행 9열(flex row) 스타일을 설정합니다.
const bar = document.querySelector(".category-bar");
bar.style.display = "flex";
bar.style.flexDirection = "row";
bar.style.flexWrap = "nowrap";
bar.style.justifyContent = "space-between";
bar.style.alignItems = "flex-start";
bar.style.gap = "16px";
bar.style.width = "960px";
bar.style.maxWidth = "100%";
bar.style.padding = "32px";
bar.style.backgroundColor = "#ffffff";
bar.style.borderRadius = "8px";
bar.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.1)";
bar.style.fontFamily = '"Malgun Gothic", sans-serif';

document.body.style.margin = "0";
document.body.style.minHeight = "100vh";
document.body.style.display = "flex";
document.body.style.alignItems = "center";
document.body.style.justifyContent = "center";
document.body.style.backgroundColor = "#f5f5f5";

// 카테고리 항목 생성
categories.forEach((name, index) => {
    const item = document.createElement("div");
    item.style.flex = "1 1 0";
    item.style.minWidth = "0";
    item.style.textAlign = "center";

    // 동그라미 (와디즈 이미지를 배경으로 사용)
    const circle = document.createElement("div");
    circle.style.position = "relative";
    circle.style.width = "80px";
    circle.style.height = "80px";
    circle.style.margin = "0 auto";
    circle.style.borderRadius = "50%";
    circle.style.backgroundImage = `url("${wadizImages[index]}")`;
    circle.style.backgroundSize = "cover";
    circle.style.backgroundPosition = "center";
    circle.style.backgroundColor = "#f0f0f0";

    // 글자
    const label = document.createElement("p");
    label.textContent = name;
    label.style.marginTop = "8px";
    label.style.fontSize = "14px";
    label.style.color = "#333333";
    label.style.whiteSpace = "nowrap";

    item.append(circle, label);

    // 딱지 (NEW / HOT)
    if (badges[name]) {
        const badge = document.createElement("span");
        badge.textContent = badges[name];
        badge.style.position = "absolute";
        badge.style.top = "-6px";
        badge.style.right = "-6px";
        badge.style.padding = "2px 6px";
        badge.style.fontSize = "11px";
        badge.style.fontWeight = "bold";
        badge.style.color = "#ffffff";
        badge.style.borderRadius = "4px";
        badge.style.backgroundColor = badges[name] === "NEW" ? "#ff69b4" : "#ff3b30";
        circle.append(badge);
    }

    bar.append(item);
});
