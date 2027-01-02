// 유형별 카톡 미리보기 그림 10장(images/og/result_유형.jpg)을 만듭니다. 유형명·음원·캐릭터·배경색을 바꾸면 다시 실행합니다.
// 실행: node gaechwi/scripts/og_results.mjs  (PC에 설치된 크롬을 씁니다)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = vm.createContext({ window: {} });
vm.runInContext(readFileSync(join(root, 'js', 'gaechwi_test_data.js'), 'utf8'), data);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [type, { displayName, track, icon }] of Object.entries(data.window.GAECHWI_TEST_DATA.types)) {
    const image = 'data:image/png;base64,' + readFileSync(join(root, icon.split('?')[0])).toString('base64');
    await page.setContent('<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">' +
        '<div class="taste taste--' + type + ' og"><div class="og__body">' +
            '<p class="og__lead">내 무의식 알고리즘은</p>' +
            '<p class="og__name">' + displayName + '</p>' +
            '<p class="og__track">♫ ' + track + '</p>' +
        '</div><img class="og__icon" src="' + image + '" alt=""></div>');
    await page.addStyleTag({ path: join(root, 'css', 'gaechwi_report.css') });
    await page.addStyleTag({ path: join(root, 'scripts', 'og_results.css') });
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() => [...document.fonts].some((font) => font.status === 'loaded'));
    if (!loaded) {
        throw new Error('글꼴을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.');
    }
    await page.screenshot({ path: join(root, 'images', 'og', 'result_' + type + '.jpg'), type: 'jpeg', quality: 88 });
}
await browser.close();
console.log('미리보기 그림 10장을 만들었습니다.');
