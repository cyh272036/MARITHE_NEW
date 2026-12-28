/* index5 시안 : 추천상품 스택 (PC 전용 · style3.js 보다 먼저 실행)
   - PC 로 열면 추천상품 섹션 5개(.look)를 한 섹션(.stack5)으로 합침 → 모바일은 그대로
   - 이미지 · 제목 · 상품은 원래 .look 섹션 마크업에서 가져옴 (index3 과 같은 곳에서 수정)
   - 휠/키보드 한 칸 = 다음 룩 (style3.js 의 window.mfgStep 훅) · 처음/마지막 룩에서는 섹션 이동 */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var looks = Array.prototype.slice.call(document.querySelectorAll('.fp-sec.look'));
  if (!looks.length) return;

  var SVG_MORE = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5L8 6l-3.5 3.5"/></svg>';
  var data = looks.map(function (s) {
    var img = s.querySelector('.fp-bg img');
    var title = s.querySelector('.pd-title');
    var more = s.querySelector('.pd-more');
    var list = s.querySelector('.pd-list');
    var t = title ? title.textContent.trim() : '';
    return {
      src: img ? img.getAttribute('src') : '',
      pos: img ? img.style.objectPosition : '',
      title: t,
      cat: t.replace('추천상품', '').trim(),
      href: more ? more.getAttribute('href') : '#',
      list: list ? list.outerHTML : ''
    };
  });

  var sec = document.createElement('section');
  sec.className = 'fp-sec stack5';
  sec.setAttribute('data-tone', 'light');
  sec.innerHTML =
    '<div class="st-outline" aria-hidden="true">GIRBAUD</div>' +
    '<div class="st-side">' +
      '<p class="st-label">RECOMMENDED</p>' +
      '<ul class="st-cats">' + data.map(function (d, i) { return '<li><button type="button" data-i="' + i + '">' + d.cat + '</button></li>'; }).join('') + '</ul>' +
      '<p class="st-count"><b>01</b> / ' + String(data.length).padStart(2, '0') + '</p>' +
    '</div>' +
    '<div class="st-stage">' + data.map(function (d, i) {
      return '<a class="st-card" href="' + d.href + '" data-i="' + i + '"><img src="' + d.src + '" alt="" style="object-position:' + d.pos + '"><span class="st-card-t">' + d.title + '</span></a>';
    }).join('') + '</div>' +
    '<div class="st-prods">' + data.map(function (d) {
      return '<div class="st-set"><p class="st-set-t">' + d.title + '</p>' + d.list + '<a class="st-more" href="' + d.href + '">상품 전체보기 ' + SVG_MORE + '</a></div>';
    }).join('') + '</div>';

  looks[0].parentNode.insertBefore(sec, looks[0]);
  looks.forEach(function (s) { s.parentNode.removeChild(s); });

  var cards = Array.prototype.slice.call(sec.querySelectorAll('.st-card'));
  var cats = Array.prototype.slice.call(sec.querySelectorAll('.st-cats button'));
  var sets = Array.prototype.slice.call(sec.querySelectorAll('.st-set'));
  var countEl = sec.querySelector('.st-count b');
  var stage = sec.querySelector('.st-stage');
  var N = data.length, step = 0, last = 0;
  var GAP = 46, SHRINK = .14, SHOW = 4;   // 뒤 이미지 간격 · 한 칸마다 줄어드는 비율 · 뒤로 보이는 개수

  function layout() {
    var H = stage.offsetWidth * 10 / 16;   // 맨 앞 이미지 높이
    cards.forEach(function (c, i) {
      var d = i - step, t, o = 1;
      if (d < 0) { t = 'translate3d(0,160px,0) scale(1.25)'; o = 0; }       // 지나간 룩 : 앞으로 커지며 사라짐
      else {
        var s = 1 - SHRINK * d;
        var up = H * (1 - s) + d * GAP;                                    // 윗선이 GAP 씩 위로 쌓이게
        t = 'translate3d(0,' + (-up).toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
        if (d > SHOW) o = 0;
      }
      c.style.transform = t;
      c.style.opacity = o;
      c.style.zIndex = d < 0 ? 60 : 50 - d;
      c.style.pointerEvents = d === 0 ? 'auto' : 'none';
    });
    cats.forEach(function (b, i) { b.classList.toggle('is-on', i === step); });
    sets.forEach(function (st, i) { st.classList.toggle('is-on', i === step); });
    countEl.textContent = String(step + 1).padStart(2, '0');
  }
  function setStep(n) { step = Math.max(0, Math.min(N - 1, n)); layout(); }

  // 휠 · 키보드 : 이 섹션에서는 룩을 먼저 넘김
  window.mfgStep = function (dir, cur) {
    if (cur !== sec) return false;
    var n = step + dir;
    if (n < 0 || n >= N) return false;                 // 처음/마지막 → 섹션 이동
    var now = performance.now();
    if (now - last < 650) return true;                 // 너무 빠른 연속 입력은 무시
    last = now;
    setStep(n);
    return true;
  };
  cats.forEach(function (b) { b.addEventListener('click', function () { setStep(+b.getAttribute('data-i')); }); });
  window.addEventListener('resize', layout);
  layout();
})();
