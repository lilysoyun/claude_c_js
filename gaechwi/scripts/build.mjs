// 배포할 파일만 dist 폴더에 모으고, 공유 미리보기 주소를 실제 도메인으로 바꿉니다.
// 실행: node scripts/build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const DEFAULT_ORIGIN = 'https://gaechwi.vercel.app';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

if (process.env.VERCEL && !host) {
    throw new Error('VERCEL_PROJECT_PRODUCTION_URL 이 없습니다. Vercel 프로젝트 설정에서 시스템 환경 변수 노출을 켜 주세요.');
}
const origin = host ? 'https://' + host : DEFAULT_ORIGIN;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
['css', 'js', 'images'].forEach((name) => {
    cpSync(join(root, name), join(dist, name), {
        recursive: true,
        filter: (source) => !/[\\/](icon|favicon2|favicon3|hero_photo)\.png$|[\\/]MINI_ICON$|[\\/]results[\\/][^\\/]+\.html$/.test(source)   // 쓰지 않는 원본은 뺍니다.
    });
});

// 배포된 사이트에서는 첫 화면을 /, 테스트를 /test, 리포트를 /report 로 엽니다. 공유한 결과는 /r/유형 입니다. (PC에서 열 때는 파일 이름을 그대로 씁니다. 연결은 vercel.json)
const linkScript = join(dist, 'js', 'gaechwi_session.js');
const linkCode = readFileSync(linkScript, 'utf8');
const pages = "{ home: 'gaechwi.html', test: 'gaechwi_test.html', report: 'gaechwi_report.html', result: 'gaechwi_test.html' }";
if (!linkCode.includes(pages)) {
    throw new Error('js/gaechwi_session.js 에서 페이지 주소(PAGES)를 찾지 못했습니다.');
}
writeFileSync(linkScript, linkCode.replace(pages, "{ home: './', test: 'test', report: 'report', result: 'r/_type_' }"));

const missing = [];
function checkFiles(name, html) {
    const links = [...html.matchAll(/(?:href|src|content)="([^"]+)"/g)].map((match) => match[1].replace(origin + '/', '').replace(/^\//, ''));
    links.filter((link) => /^(css|js|images)\//.test(link)).forEach((link) => {
        if (!existsSync(join(dist, link.split('?')[0]))) {
            missing.push(name + ' → ' + link);
        }
    });
}

['gaechwi.html', 'gaechwi_test.html', 'gaechwi_report.html'].forEach((name) => {
    const html = readFileSync(join(root, name), 'utf8').replaceAll(DEFAULT_ORIGIN, origin);
    checkFiles(name, html);
    writeFileSync(join(dist, name), html);
    if (name === 'gaechwi.html') {
        writeFileSync(join(dist, 'index.html'), html);   // 도메인 첫 화면
    }
});

// 유형별 공유 페이지. 카톡은 주소의 # 뒤를 읽지 못해 유형마다 페이지가 따로 있어야 그 유형의 미리보기가 나옵니다.
const data = vm.createContext({ window: {} });
vm.runInContext(readFileSync(join(root, 'js', 'gaechwi_test_data.js'), 'utf8'), data);
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const template = readFileSync(join(root, 'gaechwi_share.html'), 'utf8').replaceAll(DEFAULT_ORIGIN, origin);
mkdirSync(join(dist, 'r'));
Object.entries(data.window.GAECHWI_TEST_DATA.types).forEach(([type, { displayName, title }]) => {
    const values = { type, title: escape('내 무의식 알고리즘은 "' + displayName + '"'), description: escape(title) };
    const html = template.replace(/ *<!--[\s\S]*?-->\r?\n/, '').replace(/{{(\w+)}}/g, (match, name) => values[name]);
    checkFiles('r/' + type + '.html', html);
    writeFileSync(join(dist, 'r', type + '.html'), html);
});

if (missing.length) {
    throw new Error('없는 파일을 가리키고 있습니다:\n' + missing.join('\n'));
}
console.log('빌드 완료: ' + origin);
