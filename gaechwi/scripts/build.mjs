// 배포할 파일만 dist 폴더에 모으고, 공유 미리보기 주소를 실제 도메인으로 바꿉니다.
// 실행: node scripts/build.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const DEFAULT_ORIGIN = 'https://claudecjs.vercel.app';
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
        filter: (source) => !source.endsWith('icon.png') || source.endsWith('favicon.png')   // icon.png 는 쓰지 않는 원본
    });
});

const missing = [];
['gaechwi.html', 'gaechwi_test.html'].forEach((name) => {
    const html = readFileSync(join(root, name), 'utf8').replaceAll(DEFAULT_ORIGIN, origin);
    const links = [...html.matchAll(/(?:href|src|content)="([^"]+)"/g)].map((match) => match[1].replace(origin + '/', ''));
    links.filter((link) => /^(css|js|images)\//.test(link)).forEach((link) => {
        if (!existsSync(join(dist, link.split('?')[0]))) {
            missing.push(name + ' → ' + link);
        }
    });
    writeFileSync(join(dist, name), html);
    if (name === 'gaechwi.html') {
        writeFileSync(join(dist, 'index.html'), html);   // 도메인 첫 화면
    }
});
if (missing.length) {
    throw new Error('없는 파일을 가리키고 있습니다:\n' + missing.join('\n'));
}
console.log('빌드 완료: ' + origin);
