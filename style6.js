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

  /* PC : 사진에 마우스 올리면 커서 옆에 설명 박스 (컬렉션 이름 ↗ + 한 줄 설명) · 박스는 커서를 부드럽게 따라옴
     - 사진 누르면 해당 '상품 전체보기' 링크로 이동 (링크가 # 이면 이동 없음) · 문구는 여기서 수정 */
  var DESC = {
    WOMEN: ['SHEEP COLLECTION', '포근한 양털 무드의 니트 · 스웨트 컬렉션'],
    MEN: ['STRIPE COLLECTION', '산뜻한 스트라이프 후드와 와이드 팬츠'],
    KIDS: ['DENIM COLLECTION', '헤리티지 데님을 키즈 사이즈로'],
    BABY: ['BABY COLLECTION', '부드러운 소재의 집업 · 맨투맨 세트'],
    UNDERWEAR: ['UNDERWEAR COLLECTION', '매일 편안한 캐미솔과 팬티']
  };
  if (PC && window.matchMedia('(hover: hover)').matches) looks.forEach(function (sec, k) {
    var d = DESC[names[k]] || [names[k], ''];
    var more = sec.querySelector('.pd-more');
    var tip = document.createElement('div');
    tip.className = 'ix-tip';
    tip.setAttribute('aria-hidden', 'true');
    tip.innerHTML = '<div class="ix-tip-in"><strong>' + d[0] + ' <svg viewBox="0 0 12 12"><path d="M3 9L9 3M4 3h5v5"/></svg></strong>' + (d[1] ? '<span>' + d[1] + '</span>' : '') + '</div>';
    sec.appendChild(tip);
    var nav = sec.querySelector('.ix-tabs');
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, on = false;
    function inPhoto(e) {
      if (e.target.closest('.pd-card, .ix-tabs, a, button')) return false;
      return nav ? e.clientX < nav.getBoundingClientRect().left : true;
    }
    function loop() {
      cx += (tx - cx) * .09; cy += (ty - cy) * .09;   // 따라오는 부드러움 (작을수록 느리고 부드럽게)
      tip.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      raf = (on || Math.abs(tx - cx) > .5 || Math.abs(ty - cy) > .5) ? requestAnimationFrame(loop) : 0;
    }
    sec.addEventListener('mousemove', function (e) {
      var r = sec.getBoundingClientRect();
      var w = tip.offsetWidth, h = tip.offsetHeight, lim = (nav ? nav.getBoundingClientRect().left : r.right) - r.left;
      tx = Math.min(e.clientX - r.left + 18, lim - w - 12);   // 탭 · 패널 쪽으로 넘어가지 않게
      ty = Math.min(e.clientY - r.top + 18, r.height - h - 12);
      var show = inPhoto(e);
      if (show && !on) { cx = tx; cy = ty; }
      on = show;
      sec.classList.toggle('ix-tip-on', on);
      if (!raf) raf = requestAnimationFrame(loop);
    });
    sec.addEventListener('mouseleave', function () { on = false; sec.classList.remove('ix-tip-on'); });
    sec.addEventListener('click', function (e) {
      if (!inPhoto(e) || !more) return;
      var href = more.getAttribute('href');
      if (href && href !== '#') location.href = href;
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
