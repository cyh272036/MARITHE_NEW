/* index6 시안 : 인덱스 탭 (PC = 흰 패널 왼쪽 벽 세로 탭 · 모바일 = 하단 상품 카드 위 가로 책갈피 탭 · style3.js 보다 먼저 실행)
   - 각 추천상품 섹션에 섹션 제목(WOMEN · MEN · KIDS · BABY · UNDERWEAR)으로 탭을 만들어 붙임
   - 현재 섹션 탭 = 흰색(패널과 한 덩어리) · 나머지는 반투명
   - 탭 누르면 제자리에서 해당 추천상품으로 바뀜 (style3.js 의 window.mfgJump · 페이드)
   - 애니메이션 : 섹션에 들어오면 탭이 차례로 밀려 나옴(--i = 순서) · 탭으로 바꿀 땐 .ix-keep 으로 생략 */
(function () {
  'use strict';
  var PC = window.matchMedia('(min-width: 1025px)').matches;   // PC = 패널 왼쪽 벽 세로 탭 / 모바일 = 하단 상품 카드 위 가로 책갈피 탭
  var looks = Array.prototype.slice.call(document.querySelectorAll('.fp-sec.look'));
  var names = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    return t ? t.textContent.replace('추천상품', '').trim() : '';
  });

  looks.forEach(function (sec, k) {
    var nav = document.createElement('nav');
    nav.className = 'ix-tabs';
    nav.setAttribute('aria-label', '추천상품 카테고리');
    nav.innerHTML = names.map(function (n, j) {
      return '<a href="#" class="ix-tab' + (j === k ? ' is-on' : '') + '" style="--i:' + j + '" data-go="' + j + '"' + (j === k ? ' aria-current="true"' : '') + '>' + n + '</a>';
    }).join('');
    var card = sec.querySelector('.pd-card');
    if (PC || !card) sec.appendChild(nav);
    else card.insertBefore(nav, card.firstChild);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]');
      if (!a) return;
      e.preventDefault();
      var j = +a.getAttribute('data-go');
      if (j !== k) swap(sec, looks[j]);
    });
  });

  /* 탭 클릭 : 위아래로 넘어가지 않고 제자리에서 바뀜 (index4 · index5 와 같은 방식) */
  var FADE = 600, busy = false;
  function swap(from, to) {
    if (busy || !window.mfgJump) return;
    busy = true;
    var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
    to.classList.add('ix-keep');
    from.classList.add('ix-hold');   // 사라지는 섹션의 탭은 페이드 끝날 때까지 그대로   // 탭으로 바꿀 땐 탭 등장 애니메이션 없이 그대로 (강조 탭만 바뀜)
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
      to.classList.remove('ix-keep');
      from.classList.remove('ix-hold');
      busy = false;
    }, FADE + 50);
  }
})();
