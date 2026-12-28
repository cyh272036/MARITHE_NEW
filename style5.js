/* index5 시안 : 추천상품 위 검은 띠 (PC 전용 · style3.js 보다 먼저 실행)
   - 각 추천상품 섹션에 '떠오르는 키워드' + 상품 박스(2개씩)를 만들어 넣음
   - 키워드 = 섹션별 컬렉션 이름(영문) · 현재 섹션 키워드만 흰색
   - 키워드 누르면 제자리에서 해당 추천상품 배너로 바뀜 (style3.js 의 window.mfgJump · 페이드)
   - 섹션 톤을 dark 로 바꿔 상단 메뉴가 흰색으로 보이게 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  // 키워드 이름 (섹션 제목 → 키워드) · 여기서 수정
  var KO = { WOMEN: 'SHEEP COLLECTION', MEN: 'STRIPE COLLECTION', KIDS: 'DENIM COLLECTION', BABY: 'BABY COLLECTION', UNDERWEAR: 'UNDERWEAR COLLECTION' };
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
      '<div class="kw-txt"><p class="kw-label">RECOMMENDED</p>' +
      '<ul class="kw-list">' + names.map(function (n, j) {
        return '<li' + (j === k ? ' class="is-on"' : '') + '><a href="#" data-go="' + j + '"' + (j === k ? ' aria-current="true"' : '') + '>' + n + (j < names.length - 1 ? ',' : '') + '</a></li>' + (j === 2 ? '<li class="kw-br" aria-hidden="true"></li>' : '');   // 3개 · 2개로 줄바꿈
      }).join('') + '</ul></div>' +
      '<div class="kw-boxes">' + boxes + '</div>';
    sec.appendChild(band);

    band.querySelector('.kw-list').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-go]');
      if (!a) return;
      e.preventDefault();
      var j = +a.getAttribute('data-go');
      if (j !== k) swap(sec, looks[j]);
    });
  });

  /* 키워드 클릭 : 위아래로 넘어가지 않고 제자리에서 바뀜
     - 바로 그 섹션으로 이동(style3.js 의 mfgJump) → 이전 섹션을 아래에 잠깐 깔아두고 새 섹션을 페이드인
     - 검은 띠는 섹션마다 같은 자리라 이미지 · 상품 · 강조 키워드만 바뀌어 보임 · 스크롤은 그대로 한 칸씩 */
  var FADE = 600, busy = false;
  function swap(from, to) {
    if (busy || !window.mfgJump) return;
    busy = true;
    var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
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
