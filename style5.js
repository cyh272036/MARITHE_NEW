/* index5 시안 : 추천상품 위 검은 띠 (PC 전용 · style3.js 보다 먼저 실행)
   - 각 추천상품 섹션에 '떠오르는 키워드' + 상품 박스(2개씩)를 만들어 넣음
   - 키워드는 아래 KEYWORDS 에서 수정 · 2.2초마다 하나씩 흰색으로 강조
   - 섹션 톤을 dark 로 바꿔 상단 메뉴가 흰색으로 보이게 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var KEYWORDS = ['Pants in Color', 'Caps &amp; Beanies', 'Ready For 2027', 'Soft Accessories', 'Field Jacket', 'Sleepwear', 'Denim Layering', 'Knit Season'];
  var looks = Array.prototype.slice.call(document.querySelectorAll('.fp-sec.look'));
  var lists = [];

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
      '<ul class="kw-list">' + KEYWORDS.map(function (w, j) {
        return '<li' + (j === (k * 2) % KEYWORDS.length ? ' class="is-on"' : '') + '><a href="#">' + w + (j < KEYWORDS.length - 1 ? ',' : '') + '</a></li>';
      }).join('') + '</ul></div>' +
      '<div class="kw-boxes">' + boxes + '</div>';
    sec.appendChild(band);
    lists.push(band.querySelector('.kw-list'));
  });

  // 키워드 강조가 하나씩 다음으로 (보이는 2줄 안에서만 돎)
  setInterval(function () {
    lists.forEach(function (ul) {
      var li = Array.prototype.slice.call(ul.children);
      var top = ul.getBoundingClientRect().bottom;
      var visible = li.filter(function (x) { return x.getBoundingClientRect().top < top - 4; });
      var cur = visible.findIndex(function (x) { return x.classList.contains('is-on'); });
      li.forEach(function (x) { x.classList.remove('is-on'); });
      if (visible.length) visible[(cur + 1) % visible.length].classList.add('is-on');
    });
  }, 2200);
})();
