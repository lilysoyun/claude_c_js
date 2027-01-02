/*
 * 시안 확인용 데모 리포트 (gaechwi_report.html#/report/demo)
 *
 * - 내 컴퓨터(파일로 열기 · localhost)에서만 동작합니다. 배포한 사이트에서는 아무 일도 하지 않습니다.
 * - 주소 끝에 유형을 적으면 그 유형이 나옵니다. 예: #/report/demo/scent
 *   (food · bar · scent · beauty · mood · fashion · desk · sleep · wellness · voucher)
 * - 상품은 실제 추천 상품(gaechwi_test_products.js)에서 나옵니다.
 */
(function () {
    'use strict';

    if (['', 'localhost', '127.0.0.1'].indexOf(window.location.hostname) < 0) {
        return;
    }

    // 유형을 적지 않거나 없는 유형이면 sleep. 원픽은 그 유형의 5~9만 원대(premium) 상품이고, 상품이 없는 유형은 담요로 대신합니다.
    window.GAECHWI_REPORT_DEMO = function (typeKey) {
        var key = window.GAECHWI_TEST_DATA.types[typeKey] ? typeKey : 'sleep';
        var picked = window.GAECHWI_PRODUCTS.PRODUCTS.filter(function (product) {
            return product.type === key && product.budgetTier === 'premium';
        })[0];
        return {
            to: '000',
            status: 'completed',
            budget: 'b4',
            friendResult: { typeKey: key, pickedProductId: picked ? picked.id : 'oh-2619215' }
        };
    };
})();
