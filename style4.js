/* index4 시안 : 추천상품 5개 카테고리 가로 아코디언 (PC 전용)
   - 각 추천상품 섹션 안에 패널 5개(WOMEN ~ UNDERWEAR)를 만듦 · 패널 사진 = 각 섹션의 PC 사진
   - 현재 섹션 패널이 넓게 + 그 섹션의 상품 카드(.pd-card)를 넓은 패널 안으로 옮김
   - 좁은 패널 누르면 : 그 자리에서 넓어짐(0.8s) → 해당 섹션으로 바로 이동(style3.js 의 window.mfgJump)
     섹션마다 패널 배치가 같아서 이동해도 화면이 그대로 이어져 보임 · 스크롤은 그대로 한 칸씩 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  if (!looks.length) return;

  var data = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    var img = s.querySelector('.fp-bg img');
    return {
      name: t ? t.textContent.replace('추천상품', '').trim() : '',
      src: img ? img.getAttribute('src') : '',
      pos: img ? (img.style.objectPosition || '') : ''
    };
  });

  var GROW = 800, busy = false;

  looks.forEach(function (sec, k) {
    sec.setAttribute('data-tone', 'light');   // 흰 배경 → 상단 메뉴 검정
    var wrap = document.createElement('div');
    wrap.className = 'ac4';
    var panels = data.map(function (d, j) {
      var p = document.createElement('div');
      p.className = 'ac4-panel' + (j === k ? ' is-on' : '');
      p.innerHTML =
        '<img src="' + d.src + '" alt=""' + (d.pos ? ' style="object-position:' + d.pos + '"' : '') + '>' +
        '<div class="ac4-info"><span class="ac4-num">' + (j < 9 ? '0' : '') + (j + 1) + '</span><strong class="ac4-name">' + d.name + '</strong></div>';
      if (j !== k) {
        p.setAttribute('role', 'button');
        p.setAttribute('tabindex', '0');
        p.setAttribute('aria-label', d.name + ' 추천상품 보기');
        var open = function () { grow(panels, j, looks[j]); };
        p.addEventListener('click', open);
        p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      }
      wrap.appendChild(p);
      return p;
    });
    var card = sec.querySelector('.pd-card');
    if (card) panels[k].appendChild(card);
    sec.appendChild(wrap);
    sec._ac4 = { panels: panels, k: k };
  });

  function grow(panels, j, to) {
    if (busy || !window.mfgJump) return;
    busy = true;
    panels.forEach(function (p, i) { p.classList.toggle('is-on', i === j); });
    setTimeout(function () {
      window.mfgJump(slides.indexOf(to));
      // 떠난 섹션은 원래 상태로 되돌려 둠 (다음에 스크롤로 왔을 때 제 카테고리가 넓게)
      looks.forEach(function (s) {
        var a = s._ac4;
        if (a) a.panels.forEach(function (p, i) { p.classList.toggle('is-on', i === a.k); });
      });
      busy = false;
    }, GROW);
  }
})();
