document.addEventListener("DOMContentLoaded", () => {
    const brand = document.querySelector(".header__brand");
    const title = document.querySelector(".intro__title");
    const button = document.querySelector(".footer__button");
    const label = document.querySelector(".footer__label");

    if (!brand || !title || !button || !label) {
        return;
    }

    console.log(`${brand.textContent} 페이지가 로드되었습니다.`);

    button.addEventListener("click", async () => {
        const id = Math.random().toString(36).slice(2, 10);
        const link = `${window.location.origin}${window.location.pathname}?test=${id}`;

        try {
            await navigator.clipboard.writeText(link);
            label.textContent = "링크가 복사되었습니다";
        } catch (error) {
            label.textContent = link;
        }

        console.log(`테스트 링크: ${link}`);
    });
});
