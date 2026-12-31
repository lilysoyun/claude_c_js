/*
 * 추천 선물 데모 데이터 수집기
 *
 *   npm install
 *   npm run fetch-gifts
 *
 * - 브랜드 공식몰의 상품 페이지에서 상품명과 대표 사진 주소를 읽어
 *   js/gaechwi_test_gifts.js 를 새로 만듭니다.
 * - 네이버 브랜드스토어와 오늘의집은 robots.txt 로 자동 수집을 막고 있어 쓰지 않습니다.
 *   목록에 새 주소를 넣어도 robots.txt 가 막은 페이지는 열지 않습니다.
 * - 가격은 파일에 남기지 않고 예산 구간 id(b1~b6)로만 바꿔 저장합니다.
 * - 하나라도 실패하면 기존 파일을 건드리지 않습니다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium, type BrowserContext } from 'playwright';

type GiftType = 'MOOD' | 'HEAL' | 'DETAIL' | 'SMART';

interface Source {
    id: string;
    type: GiftType;
    brand: string;
    productUrl: string;
    moods: string[];
    occasions: string[];
}

interface DemoGift extends Source {
    name: string;
    imageUrl: string;
    budgets: string[];
}

interface Budget {
    id: string;
    min: number;
}

const OUTPUT = new URL('../js/gaechwi_test_gifts.js', import.meta.url);
const BASE_DATA = new URL('../js/gaechwi_data.js', import.meta.url);
const DELAY_MS = 1000;   // 같은 쇼핑몰에 연속으로 접속할 때의 간격

const GRANHAND = 'https://granhand.com/product/detail.html?product_no=';
const OIMU = 'https://oimu-seoul.com/product/detail.html?product_no=';
const FRITZ = 'https://fritz.co.kr/product/detail.html?product_no=';
const MAGPIE = 'https://magpie-and-tiger.com/product/detail.html?product_no=';
const OROM = 'https://orom.co.kr/product/detail.html?product_no=';
const FENNEC = 'https://www.fennec.co.kr/product/detail.html?product_no=';

const SOURCES: Source[] = [
    { id: 'mood-1', type: 'MOOD', brand: '그랑핸드', productUrl: GRANHAND + '732', moods: ['cozy', 'pure'], occasions: ['birthday', 'housewarming', 'anniversary'] },
    { id: 'mood-2', type: 'MOOD', brand: '그랑핸드', productUrl: GRANHAND + '720', moods: ['modern', 'pure'], occasions: ['housewarming', 'anniversary'] },
    { id: 'mood-3', type: 'MOOD', brand: '그랑핸드', productUrl: GRANHAND + '746', moods: ['cozy', 'lovely'], occasions: ['thanks', 'just'] },
    { id: 'mood-4', type: 'MOOD', brand: '오이뮤', productUrl: OIMU + '38', moods: ['cozy', 'pure'], occasions: ['thanks', 'cheer', 'just'] },

    { id: 'heal-1', type: 'HEAL', brand: '프릳츠', productUrl: FRITZ + '1790', moods: ['cozy', 'lovely'], occasions: ['thanks', 'birthday', 'cheer'] },
    { id: 'heal-2', type: 'HEAL', brand: '맥파이앤타이거', productUrl: MAGPIE + '414', moods: ['cozy', 'pure'], occasions: ['thanks', 'cheer', 'just'] },
    { id: 'heal-3', type: 'HEAL', brand: '헤이온', productUrl: GRANHAND + '780', moods: ['pure', 'cozy'], occasions: ['housewarming', 'thanks'] },
    { id: 'heal-4', type: 'HEAL', brand: '그랑핸드', productUrl: GRANHAND + '749', moods: ['lovely', 'pure'], occasions: ['birthday', 'cheer', 'just'] },

    { id: 'detail-1', type: 'DETAIL', brand: '오롬', productUrl: OROM + '3043', moods: ['modern', 'cozy'], occasions: ['cheer', 'birthday'] },
    { id: 'detail-2', type: 'DETAIL', brand: '오롬', productUrl: OROM + '3040', moods: ['modern', 'cozy'], occasions: ['housewarming', 'cheer'] },
    { id: 'detail-3', type: 'DETAIL', brand: '오롬', productUrl: OROM + '3091', moods: ['cozy'], occasions: ['birthday', 'anniversary', 'thanks'] },
    { id: 'detail-4', type: 'DETAIL', brand: '오이뮤', productUrl: OIMU + '555', moods: ['lovely', 'pure'], occasions: ['just', 'cheer'] },

    { id: 'smart-1', type: 'SMART', brand: '프릳츠', productUrl: FRITZ + '1415', moods: ['modern', 'pure'], occasions: ['cheer', 'birthday'] },
    { id: 'smart-2', type: 'SMART', brand: '페넥', productUrl: FENNEC + '8103', moods: ['modern', 'lovely'], occasions: ['birthday', 'anniversary'] },
    { id: 'smart-3', type: 'SMART', brand: '맥파이앤타이거', productUrl: MAGPIE + '297', moods: ['pure', 'modern'], occasions: ['cheer', 'just'] },
    { id: 'smart-4', type: 'SMART', brand: '오롬', productUrl: OROM + '3433', moods: ['modern', 'cozy'], occasions: ['thanks', 'birthday'] }
];

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// robots.txt 의 'User-agent: *' 규칙에서 가장 길게 맞는 줄을 따릅니다.
function isAllowed(robots: string, path: string): boolean {
    let applies = false;
    let readingAgents = false;
    let best = { length: -1, allow: true };
    for (const raw of robots.split(/\r?\n/)) {
        const match = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(raw);
        if (!match) {
            continue;
        }
        const key = match[1].toLowerCase();
        const value = match[2].trim();
        if (key === 'user-agent') {
            applies = value === '*' || (readingAgents && applies);
            readingAgents = true;
            continue;
        }
        readingAgents = false;
        if (!applies || !value) {
            continue;
        }
        const pattern = value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$');
        const allow = key === 'allow';
        if (new RegExp('^' + pattern).test(path) && (value.length > best.length || (value.length === best.length && allow))) {
            best = { length: value.length, allow };
        }
    }
    return best.allow;
}

function readBudgets(): Budget[] {
    const scope: { GAECHWI_DATA?: { budgets: Budget[] } } = {};
    new Function('window', readFileSync(BASE_DATA, 'utf8'))(scope);
    return scope.GAECHWI_DATA!.budgets;
}

// 카드에 짧게 보이도록 태그, 앞쪽 [묶음명]·브랜드명, 뒤쪽 (안내)를 뺍니다.
function cleanName(title: string, brand: string): string {
    return title
        .replace(/<[^>]*>/g, ' ')
        .replace(/^\s*(\[[^\]]*\]|\([^)]*\))\s*/, '')
        .replace(/^No\.\d+\s*/, '')
        .replace(new RegExp('^' + brand + '\\s+'), '')
        .replace(/\s*\([^)]*\)\s*$/, '')
        .replace(/\s+_\s+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

async function collect(context: BrowserContext, source: Source, budgets: Budget[]): Promise<DemoGift> {
    const page = await context.newPage();
    try {
        const response = await page.goto(source.productUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
        if (!response || !response.ok()) {
            throw new Error('응답 코드 ' + (response ? response.status() : '없음'));
        }
        const found = await page.evaluate(() => {
            const read = (name: string) => document.querySelector(`meta[property="${name}"]`)?.getAttribute('content')?.trim() || '';
            // 공유 태그에 쇼핑몰 로고를 넣어 둔 곳이 있어, 상품 사진이 아니면 본문의 큰 상품 사진을 씁니다.
            const isProductImage = (url: string) => /\/web\/product\/(extra\/)?big\//.test(url);
            const image = [read('og:image'), ...Array.from(document.querySelectorAll('img'), (img) => img.getAttribute('src') || img.getAttribute('ec-data-src') || '')]
                .find(isProductImage) || /[^"'\s(]*\/web\/product\/(?:extra\/)?big\/[^"'\s)]+/.exec(document.documentElement.innerHTML)?.[0] || '';
            return {
                title: String((window as unknown as { product_name?: string }).product_name || ''),
                image,
                price: read('product:price:amount')   // 평소 판매가
            };
        });
        const price = Number(found.price.replace(/[^\d.]/g, ''));
        const budget = budgets.filter((item) => item.min <= price).pop();
        const name = cleanName(found.title, source.brand);
        if (!name || !found.image || !price || !budget) {
            throw new Error('상품 정보를 찾지 못했습니다. ' + JSON.stringify(found));
        }
        return {
            ...source,
            name,
            imageUrl: new URL(found.image, source.productUrl).href.replace(/^http:/, 'https:'),
            budgets: [budget.id]
        };
    } finally {
        await page.close();
    }
}

async function main(): Promise<void> {
    const budgets = readBudgets();
    const gifts = new Map<string, DemoGift>();
    const errors: string[] = [];

    const byHost = new Map<string, Source[]>();
    for (const source of SOURCES) {
        const { origin } = new URL(source.productUrl);
        byHost.set(origin, [...(byHost.get(origin) || []), source]);
    }

    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        const context = await browser.newContext({ locale: 'ko-KR' });
        // 쇼핑몰끼리는 동시에, 같은 쇼핑몰 안에서는 간격을 두고 하나씩 엽니다.
        await Promise.all([...byHost].map(async ([origin, sources]) => {
            const robotsResponse = await fetch(origin + '/robots.txt', { signal: AbortSignal.timeout(15000) }).catch(() => null);
            const robots = robotsResponse?.ok ? await robotsResponse.text() : robotsResponse?.status === 404 ? '' : null;
            for (const source of sources) {
                const { pathname, search } = new URL(source.productUrl);
                try {
                    if (robots === null || !isAllowed(robots, pathname + search)) {
                        throw new Error('robots.txt 가 수집을 허용하지 않습니다.');
                    }
                    gifts.set(source.id, await collect(context, source, budgets));
                } catch (error) {
                    errors.push(`${source.id} (${source.productUrl}): ${(error as Error).message}`);
                }
                await wait(DELAY_MS);
            }
        }));
    } finally {
        await browser.close();
    }

    const images = [...gifts.values()].map((gift) => gift.imageUrl);
    if (new Set(images).size !== images.length) {
        errors.push('서로 다른 상품이 같은 사진을 쓰고 있습니다.');
    }
    if (errors.length) {
        throw new Error('수집하지 못한 상품이 있어 파일을 바꾸지 않았습니다.\n' + errors.join('\n'));
    }

    const rows = SOURCES.map((source) => {
        const { id, type, brand, name, imageUrl, productUrl, budgets: ids, moods, occasions } = gifts.get(source.id)!;
        return '    ' + JSON.stringify({ id, type, brand, name, imageUrl, productUrl, budgets: ids, moods, occasions }, null, 4).replace(/\n/g, '\n    ');
    });
    writeFileSync(OUTPUT,
        '/*\n * 추천 선물 데모 데이터 (scripts/fetchDemoGifts.ts 가 만드는 파일)\n' +
        ' * - 직접 고쳐도 되지만 스크립트를 다시 실행하면 덮어씁니다.\n' +
        ' * - 상품명과 이미지는 각 브랜드의 것입니다. 정식 공개 전에 사용 허락을 받으세요.\n */\n' +
        'window.GAECHWI_DEMO_GIFTS = [\n' + rows.join(',\n') + '\n];\n');
    console.log(`${rows.length}개 상품을 저장했습니다.`);
}

main().catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
});
