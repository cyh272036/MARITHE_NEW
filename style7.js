/* index7 시안 : 추천상품 = 왼쪽 룩 사진 + 오른쪽 상품 2×2 (PC 전용)
   - 각 추천상품 섹션에 제목(여성 추천상품) · 전체보기 · 카테고리 이동 줄 · 상품 그리드를 만들어 넣음
   - 카테고리 누르면 위아래로 넘어가지 않고 제자리에서 바뀜 (style3.js 의 window.mfgJump · 페이드) */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  if (!looks.length) return;

  // 카테고리 한글 이름 (섹션 제목 → 제목 문구) · 여기서 수정
  var KO = { WOMEN: '여성', MEN: '남성', KIDS: '키즈', BABY: '베이비', UNDERWEAR: '언더웨어' };
  var keys = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    return t ? t.textContent.replace('추천상품', '').trim() : '';
  });

  looks.forEach(function (sec, k) {
    var more = sec.querySelector('.pd-more');
    var items = Array.prototype.slice.call(sec.querySelectorAll('.pd-list > li')).slice(0, 4);

    var head = document.createElement('div');
    head.className = 'l7-head';
    head.innerHTML =
      '<nav class="l7-cats" aria-label="추천상품 카테고리">' + keys.map(function (n, j) {
        return '<a href="#" data-go="' + j + '"' + (j === k ? ' class="is-on" aria-current="true"' : '') + '>' + n + '</a>';
      }).join('') + '</nav>';
    sec.appendChild(head);

    // 오른쪽 : 제목 + 전체보기 / 상품 2×2
    var side = document.createElement('div');
    side.className = 'l7-side';
    side.innerHTML =
      '<div class="l7-top"><strong class="l7-title">' + (KO[keys[k]] || keys[k]) + ' 추천상품</strong>' +
      '<a href="' + (more ? more.getAttribute('href') : '#') + '" class="l7-more">전체보기</a></div>' +
      '<ul class="l7-grid">' + items.map(function (li) { return '<li>' + li.innerHTML + '</li>'; }).join('') + '</ul>';
    sec.appendChild(side);

    head.querySelector('.l7-cats').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]');
      if (!a) return;
      e.preventDefault();
      var j = +a.getAttribute('data-go');
      if (j !== k) swap(sec, looks[j]);
    });
  });

  var FADE = 600, busy = false;
  function swap(from, to) {
    if (busy || !window.mfgJump) return;
    busy = true;
    window.mfgJump(slides.indexOf(to));
    var z = from.style.zIndex;
    from.style.zIndex = '0';
    from.style.transform = 'translate3d(0,0,0)';
    from.style.visibility = 'visible';
    from.style.setProperty('--dim', '0');
    to.style.transition = 'none';
    to.style.opacity = '0';
    void to.offsetWidth;
    to.style.transition = 'opacity ' + FADE + 'ms ease';
    to.style.opacity = '1';
    setTimeout(function () {
      from.style.zIndex = z;
      from.style.visibility = 'hidden';
      to.style.transition = '';
      to.style.opacity = '';
      busy = false;
    }, FADE + 50);
  }
})();
