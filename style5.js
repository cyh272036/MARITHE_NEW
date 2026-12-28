/* index5 시안 : 추천상품 위 검은 띠 (PC 전용 · style3.js 보다 먼저 실행)
   - 각 추천상품 섹션에 '떠오르는 키워드' + 상품 박스(2개씩)를 만들어 넣음
   - 키워드 = 카테고리(여성 · 남성 · 키즈 · 베이비 · 언더웨어) · 현재 섹션 키워드만 흰색
   - 키워드 누르면 해당 추천상품 배너(섹션)로 이동 (style3.js 의 window.mfgGo)
   - 섹션 톤을 dark 로 바꿔 상단 메뉴가 흰색으로 보이게 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var KO = { WOMEN: '여성', MEN: '남성', KIDS: '키즈', BABY: '베이비', UNDERWEAR: '언더웨어' };   // 키워드 이름 (제목 영문 → 한글)
  var looks = Array.prototype.slice.call(document.querySelectorAll('.fp-sec.look'));
  var names = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    var en = t ? t.textContent.replace('추천상품', '').trim() : '';
    return KO[en] || en;
  });

  looks.forEach(function (sec, k) {
    sec.setAttribute('data-tone', 'dark');
    var items = Array.prototype.slice.call(sec.querySelectorAll('.pd-list > li'));
    var boxes = '';
    for (var i = 0; i < items.length; i += 2) {
      boxes += '<div class="kw-box">' + items.slice(i, i + 2).map(function (li) { return li.innerHTML; }).join('') + '</div>';
    }
    var band = document.createElement('div');
    band.className = 'kw-band';
    band.innerHTML =
      '<div class="kw-txt"><p class="kw-label">떠오르는 키워드</p>' +
      '<ul class="kw-list">' + names.map(function (n, j) {
        return '<li' + (j === k ? ' class="is-on"' : '') + '><a href="#" data-go="' + j + '"' + (j === k ? ' aria-current="true"' : '') + '>' + n + (j < names.length - 1 ? ',' : '') + '</a></li>';
      }).join('') + '</ul></div>' +
      '<div class="kw-boxes">' + boxes + '</div>';
    sec.appendChild(band);

    band.querySelector('.kw-list').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]');
      if (!a) return;
      e.preventDefault();
      var j = +a.getAttribute('data-go');
      if (j === k || !window.mfgGo) return;
      var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
      window.mfgGo(slides.indexOf(looks[j]));
    });
  });
})();
