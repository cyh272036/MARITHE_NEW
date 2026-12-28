/* index4 시안 : 추천상품 카드 위 탭 (PC)
   - 각 카드에 탭 5개(WOMEN 01 ~ UNDERWEAR 05)를 자동으로 넣고, 현재 섹션 탭을 켬
   - 탭 누르면 해당 추천상품 섹션으로 이동 (style3.js 의 window.mfgGo) */
(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  if (!looks.length) return;

  var names = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    return t ? t.textContent.replace('추천상품', '').trim() : '';
  });

  looks.forEach(function (sec, k) {
    var card = sec.querySelector('.pd-card');
    if (!card) return;
    var nav = document.createElement('nav');
    nav.className = 'pd-tabs';
    nav.setAttribute('aria-label', '추천상품 카테고리');
    names.forEach(function (n, j) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pd-tab' + (j === k ? ' is-on' : '');
      b.innerHTML = '<span>' + n + '</span><i>' + String(j + 1).padStart(2, '0') + '</i>';
      if (j === k) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        if (j !== k && window.mfgGo) window.mfgGo(slides.indexOf(looks[j]));
      });
      nav.appendChild(b);
    });
    card.insertBefore(nav, card.firstChild);

    var head = card.querySelector('.pd-head');
    if (head) {
      var eb = document.createElement('span');
      eb.className = 'pd-eyebrow';
      eb.textContent = 'Recommended for you';
      head.insertBefore(eb, head.firstChild);
    }
  });
})();
