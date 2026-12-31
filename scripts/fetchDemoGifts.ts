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

type GiftType = 'food' | 'bar' | 'scent' | 'beauty' | 'mood' | 'fashion' | 'desk' | 'sleep' | 'wellness' | 'voucher';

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

const JAIME = 'https://jaimeblanc.com/product/detail.html?product_no=';
const MOOAS = 'https://www.mooas.co.kr/product/detail.html?product_no=';
const DECOVIEW = 'https://decoview.co.kr/product/detail.html?product_no=';
const OA = 'https://oa-mall.co.kr/product/detail.html?product_no=';
const ELAGO = 'https://www.elago.co.kr/product/detail.html?product_no=';
const VITAMIN = 'https://vitaminvillage.co.kr/product/detail.html?product_no=';
const GRANHAND = 'https://granhand.com/product/detail.html?product_no=';
const FRITZ = 'https://fritz.co.kr/product/detail.html?product_no=';
const MAGPIE = 'https://magpie-and-tiger.com/product/detail.html?product_no=';
const OROM = 'https://orom.co.kr/product/detail.html?product_no=';
const FENNEC = 'https://www.fennec.co.kr/product/detail.html?product_no=';
const OIMU = 'https://oimu-seoul.com/product/detail.html?product_no=';
const HETRAS = 'https://hetras.co.kr/product/detail.html?product_no=';
const KUNDAL = 'https://kundal.co.kr/product/detail.html?product_no=';
const ITHINKSO = 'https://www.ithinkso.co.kr/product/detail.html?product_no=';

// 상품을 바꿀 때는 새 id를 붙입니다. 이미 공유된 결과 링크에 다른 상품이 보이지 않게 하기 위해서입니다.
const SOURCES: Source[] = [
    { id: 'heal-1', type: 'food', brand: '프릳츠', productUrl: FRITZ + '1790', moods: ['cozy', 'lovely'], occasions: ['thanks', 'birthday', 'cheer'] },
    { id: 'food-1', type: 'food', brand: '프릳츠', productUrl: FRITZ + '1204', moods: ['cozy', 'modern'], occasions: ['birthday', 'housewarming', 'thanks'] },
    { id: 'food-2', type: 'food', brand: '맥파이앤타이거', productUrl: MAGPIE + '422', moods: ['cozy', 'pure'], occasions: ['birthday', 'thanks', 'anniversary'] },
    { id: 'food-3', type: 'food', brand: '짐블랑', productUrl: JAIME + '12750', moods: ['lovely', 'pure'], occasions: ['housewarming', 'just'] },

    { id: 'bar-1', type: 'bar', brand: '프릳츠', productUrl: FRITZ + '1624', moods: ['modern', 'pure'], occasions: ['just', 'cheer'] },
    { id: 'bar-2', type: 'bar', brand: '프릳츠', productUrl: FRITZ + '1236', moods: ['pure', 'lovely'], occasions: ['housewarming', 'just'] },
    { id: 'bar-3', type: 'bar', brand: '프릳츠', productUrl: FRITZ + '1001', moods: ['modern', 'cozy'], occasions: ['birthday', 'thanks'] },
    { id: 'bar-4', type: 'bar', brand: '짐블랑', productUrl: JAIME + '12150', moods: ['cozy', 'modern'], occasions: ['housewarming', 'anniversary'] },

    { id: 'mood-7', type: 'scent', brand: '그랑핸드', productUrl: GRANHAND + '760', moods: ['pure', 'cozy'], occasions: ['thanks', 'cheer', 'just'] },
    { id: 'heal-5', type: 'scent', brand: '그랑핸드', productUrl: GRANHAND + '736', moods: ['cozy', 'lovely'], occasions: ['birthday', 'anniversary', 'thanks'] },
    { id: 'mood-2', type: 'scent', brand: '그랑핸드', productUrl: GRANHAND + '720', moods: ['modern', 'pure'], occasions: ['housewarming', 'anniversary'] },
    { id: 'mood-3', type: 'scent', brand: '그랑핸드', productUrl: GRANHAND + '746', moods: ['cozy', 'lovely'], occasions: ['thanks', 'just'] },

    { id: 'heal-4', type: 'beauty', brand: '그랑핸드', productUrl: GRANHAND + '749', moods: ['lovely', 'pure'], occasions: ['birthday', 'cheer', 'just'] },
    { id: 'beauty-1', type: 'beauty', brand: '무아스', productUrl: MOOAS + '899', moods: ['modern', 'pure'], occasions: ['birthday', 'just'] },
    { id: 'beauty-2', type: 'beauty', brand: '헤트라스', productUrl: HETRAS + '275', moods: ['lovely', 'pure'], occasions: ['thanks', 'birthday'] },
    { id: 'beauty-3', type: 'beauty', brand: '쿤달', productUrl: KUNDAL + '5426', moods: ['pure', 'modern'], occasions: ['just', 'cheer'] },

    { id: 'mood-5', type: 'mood', brand: '짐블랑', productUrl: JAIME + '13245', moods: ['modern', 'pure'], occasions: ['housewarming', 'anniversary'] },
    { id: 'mood-6', type: 'mood', brand: '무아스', productUrl: MOOAS + '860', moods: ['cozy', 'modern'], occasions: ['birthday', 'housewarming'] },
    { id: 'mood-8', type: 'mood', brand: '데코뷰', productUrl: DECOVIEW + '20096', moods: ['cozy', 'pure'], occasions: ['housewarming', 'just'] },
    { id: 'mood-9', type: 'mood', brand: '무아스', productUrl: MOOAS + '865', moods: ['cozy', 'lovely'], occasions: ['housewarming', 'cheer'] },

    { id: 'smart-2', type: 'fashion', brand: '페넥', productUrl: FENNEC + '8103', moods: ['modern', 'lovely'], occasions: ['birthday', 'anniversary'] },
    { id: 'fashion-1', type: 'fashion', brand: '페넥', productUrl: FENNEC + '5546', moods: ['modern', 'lovely'], occasions: ['birthday', 'just'] },
    { id: 'detail-7', type: 'fashion', brand: '오롬', productUrl: OROM + '3952', moods: ['modern', 'lovely'], occasions: ['birthday', 'anniversary', 'thanks'] },
    { id: 'fashion-2', type: 'fashion', brand: '아이띵소', productUrl: ITHINKSO + '631', moods: ['modern', 'pure'], occasions: ['birthday', 'cheer'] },

    { id: 'detail-5', type: 'desk', brand: '엘라고', productUrl: ELAGO + '5699', moods: ['modern', 'pure'], occasions: ['birthday', 'cheer'] },
    { id: 'detail-6', type: 'desk', brand: '엘라고', productUrl: ELAGO + '5228', moods: ['modern', 'cozy'], occasions: ['cheer', 'housewarming'] },
    { id: 'detail-8', type: 'desk', brand: '오아', productUrl: OA + '1165', moods: ['modern', 'pure'], occasions: ['housewarming', 'just'] },
    { id: 'detail-4', type: 'desk', brand: '오이뮤', productUrl: OIMU + '555', moods: ['lovely', 'pure'], occasions: ['just', 'cheer'] },

    { id: 'heal-6', type: 'sleep', brand: '오아', productUrl: OA + '262', moods: ['cozy', 'modern'], occasions: ['cheer', 'birthday'] },
    { id: 'heal-3', type: 'sleep', brand: '헤이온', productUrl: GRANHAND + '780', moods: ['pure', 'cozy'], occasions: ['housewarming', 'thanks'] },
    { id: 'heal-2', type: 'sleep', brand: '맥파이앤타이거', productUrl: MAGPIE + '414', moods: ['cozy', 'pure'], occasions: ['thanks', 'cheer', 'just'] },
    { id: 'sleep-1', type: 'sleep', brand: '무아스', productUrl: MOOAS + '1003', moods: ['cozy', 'lovely'], occasions: ['birthday', 'cheer'] },

    { id: 'smart-5', type: 'wellness', brand: '비타민마을', productUrl: VITAMIN + '3295', moods: ['pure', 'lovely'], occasions: ['thanks', 'cheer', 'just'] },
    { id: 'wellness-1', type: 'wellness', brand: '오아', productUrl: OA + '1023', moods: ['modern', 'pure'], occasions: ['birthday', 'thanks'] },
    { id: 'wellness-2', type: 'wellness', brand: '오아', productUrl: OA + '1748', moods: ['modern', 'cozy'], occasions: ['cheer', 'birthday'] },
    { id: 'smart-3', type: 'wellness', brand: '맥파이앤타이거', productUrl: MAGPIE + '297', moods: ['pure', 'modern'], occasions: ['cheer', 'just'] },

    { id: 'smart-1', type: 'voucher', brand: '프릳츠', productUrl: FRITZ + '1415', moods: ['modern', 'pure'], occasions: ['cheer', 'birthday'] },
    { id: 'smart-6', type: 'voucher', brand: '무아스', productUrl: MOOAS + '918', moods: ['modern', 'pure'], occasions: ['birthday', 'housewarming'] },
    { id: 'smart-4', type: 'voucher', brand: '오롬', productUrl: OROM + '3433', moods: ['modern', 'cozy'], occasions: ['thanks', 'birthday'] },
    { id: 'voucher-1', type: 'voucher', brand: '무아스', productUrl: MOOAS + '999', moods: ['modern', 'pure'], occasions: ['birthday', 'cheer'] }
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
        .replace(/\s*현 재고.*$/, '')
        .replace(/\s+[-_]\s*/g, ' ')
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
