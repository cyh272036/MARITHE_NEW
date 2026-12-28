/* index4 시안 : 추천상품 카드 위 탭 (PC)
   - 각 카드에 탭 5개(WOMEN ~ UNDERWEAR)를 자동으로 넣고, 현재 섹션 탭을 켬
   - 탭 누르면 제자리에서 해당 추천상품 섹션으로 바뀜 (style3.js 의 window.mfgJump · 페이드) */
(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  if (!looks.length) return;

  var names = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    return t ? t.textContent.replace('추천상품', '').trim() : '';
  });

  /* 탭 클릭 : 위아래로 넘어가지 않고 제자리에서 바뀜
     - 바로 그 섹션으로 이동(mfgJump) → 이전 섹션을 아래에 잠깐 깔아두고 새 섹션을 페이드인
     - 카드 틀 · 탭 위치는 섹션마다 같아서 사진과 상품만 바뀌어 보임 · 스크롤은 그대로 한 칸씩 */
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

  looks.forEach(function (sec, k) {
    var card = sec.querySelector('.pd-card');
    if (!card) return;
    var nav = document.createElement('nav');
    nav.className = 'pd-tabs';
    nav.setAttribute('aria-label', '추천상품 카테고리');
    names.forEach(function (n, j) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pd-tab' + (j === k ? ' is-on' : '') + (j === k - 1 ? ' nx-on' : '');   // nx-on = 현재 탭 바로 왼쪽
      b.textContent = n;
      if (j === k) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        if (j !== k) swap(looks[k], looks[j]);
      });
      nav.appendChild(b);
    });
    card.insertBefore(nav, card.firstChild);
  });
})();

/* index4 메인 배너 : 아코디언 패널 (PC)
   - 흰 배경이라 상단 메뉴를 검정으로(섹션 톤 light)
   - 패널 누르면 그 패널이 넓어짐 = 숨겨둔 썸네일 버튼을 대신 눌러 style3.js 의 자동 넘김과 같이 움직임 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var hero = document.querySelector('.v4 .hero2');
  if (!hero) return;
  hero.setAttribute('data-tone', 'light');
  if (document.querySelector('.fp-sec') === hero) document.body.classList.add('tone-light');   // 첫 화면이면 바로 검정 메뉴 (style3.js 가 이미 톤을 정한 뒤라)
  var slides = Array.prototype.slice.call(hero.querySelectorAll('.h2-slide'));
  slides.forEach(function (s, k) {
    s.addEventListener('click', function (e) {
      if (s.classList.contains('is-on')) return;
      e.preventDefault();
      var t = hero.querySelectorAll('.h2-thumb')[k];
      if (t) t.click();
    });
  });
})();