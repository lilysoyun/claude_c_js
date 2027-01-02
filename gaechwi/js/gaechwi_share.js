// 공유 주소(/r/유형)를 연 사람을 # 뒤의 결과 값과 함께 테스트 페이지로 보냅니다. 뒤로 가기에 이 페이지가 남지 않습니다.
(function () {
    'use strict';

    var link = document.querySelector('.share-link');
    link.hash = window.location.hash;
    window.location.replace(link.href);
})();
