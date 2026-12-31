/*
 * 내 무의식 알고리즘 해독기 · SVG 그림
 * 화면의 <img>와 저장용 캔버스가 같은 그림을 쓰도록 이미지 주소(data URL)로 내보냅니다.
 */
(function () {
    'use strict';

    /* ---------- 유형별 유리 오브와 프리즘 (430 × 120, 배경 투명) ---------- */

    function stop(offset, color, opacity) {
        return '<stop offset="' + offset + '" stop-color="' + color + '" stop-opacity="' + opacity + '"/>';
    }

    function sphere(x, y, r) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + r / 50 + ')">' +
            '<circle r="50" fill="url(#body)"/>' +
            '<path d="M-46 14C-20-6 14 40 47 8A48 48 0 0 1-46 14z" fill="url(#light)" fill-opacity=".55"/>' +
            '<circle r="49.4" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>' +
            '<ellipse cx="-17" cy="-25" rx="15" ry="8" transform="rotate(-35 -17 -25)" fill="#fff" fill-opacity=".8"/>' +
            '<path d="M22 37A43 43 0 0 0 42 9" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>';
    }

    // main: 오브의 색, accent: 빛의 색
    function orb(main, accent) {
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="860" height="240" viewBox="0 0 430 120"><defs>' +
                '<radialGradient id="body" cx=".36" cy=".28" r=".8">' + stop(0, '#FFFFFF', 0.95) + stop(0.45, main, 0.42) + stop(0.82, main, 0.8) + stop(1, '#FFFFFF', 0.85) + '</radialGradient>' +
                '<linearGradient id="light">' + stop(0, accent, 0.9) + stop(0.4, '#F6EFC9', 0.8) + stop(0.7, '#C4E6E6', 0.8) + stop(1, main, 0.9) + '</linearGradient>' +
                '<linearGradient id="beam">' + stop(0, '#FFFFFF', 0) + stop(0.3, accent, 0.5) + stop(0.55, '#F6EFC9', 0.5) + stop(0.75, '#C4E6E6', 0.45) + stop(1, main, 0) + '</linearGradient>' +
                '<linearGradient id="face" x1="0" y1="0" x2="1" y2="1">' + stop(0, '#FFFFFF', 0.85) + stop(0.5, accent, 0.35) + stop(1, main, 0.6) + '</linearGradient>' +
                '<filter id="soft" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>' +
                '<filter id="shadow" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#464A78" flood-opacity=".18"/></filter>' +
            '</defs>' +
            '<path d="M20 52L215 40 410 72v26L215 74 20 62z" fill="url(#beam)" filter="url(#soft)"/>' +
            '<g filter="url(#shadow)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round">' +
                '<path d="M126 28L158 86 98 90z" fill="url(#face)"/><path d="M126 28L158 86 170 72z" fill="#fff" fill-opacity=".5"/>' +
            '</g>' +
            '<g filter="url(#shadow)">' + sphere(216, 58, 46) + sphere(304, 74, 21) + '</g>' +
            sphere(280, 26, 7) + sphere(74, 44, 8) + sphere(352, 42, 5) +
            '</svg>'
        );
    }

    var types = {
        MOOD: orb('#B9B4E4', '#F3C6B4'),
        HEAL: orb('#F0C3AC', '#F7DFA8'),
        DETAIL: orb('#A9BCE2', '#D9C9EE'),
        SMART: orb('#A9D3D0', '#C6BFEA')
    };

    /* ---------- 라인 아이콘 (24 × 24) ---------- */

    var icons = {
        sparkle: ['M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z'],
        bolt: ['M13 2L4 14h7l-1 8 9-12h-7z'],
        trend: ['M3 17l6-6 4 4 8-9', 'M15 6h6v6'],
        users: ['M9 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z', 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20', 'M22 20v-1.5a4 4 0 0 0-3-3.9', 'M16 4.2a3.5 3.5 0 0 1 0 6.6'],
        gift: ['M4 12v8.5h16V12', 'M3 8h18v4H3z', 'M12 8v12.5', 'M12 8S10.5 3.5 8 3.5A2.2 2.2 0 0 0 8 8h4zM12 8s1.5-4.5 4-4.5A2.2 2.2 0 0 1 16 8h-4z'],
        refresh: ['M20 11a8 8 0 1 0-1.5 6', 'M20 5v6h-6'],
        check: ['M5 12.5l4.5 4.5L19 7.5']
    };

    window.GAECHWI_TEST_ART = { types: types, icons: icons };
})();
