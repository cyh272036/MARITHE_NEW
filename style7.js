/* index7 시안 : 추천상품 = 왼쪽 큰 컬렉션 목록 + 오른쪽 세로 이미지 열 (PC 전용 · style3.js 다음에 실행)
   - 추천상품 섹션 5개 위에 고정 레이어(.ix7)를 하나 깔고, 섹션이 화면에 있는 만큼만 보이게 잘라냄(clip-path · 매 프레임)
     → 들어올 때/나갈 때는 섹션과 같이 밀려 들어오고 나가며, 구간 안에서는 레이어가 그대로라 목록 · 이미지 열만 움직임
   - 구간에 들어오면 : 현재 사진이 화면 전체 → 오른쪽 이미지 열 크기로 줄어들고 목록이 나타남
   - 컬렉션 이름 / 오른쪽 사진 누르면 해당 섹션으로 이동 (style3.js 의 window.mfgGo) */
(function () {
  'use strict';
  if (!window.matchMedia('(min-width: 1025px)').matches) return;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  if (!looks.length) return;

  // 컬렉션 이름 · 작은 정보 (섹션 제목 → 이름) · 여기서 수정
  var NAMES = {
    WOMEN: ['Sheep Collection', 'WOMEN<br>2026 FW'],
    MEN: ['Stripe Collection', 'MEN<br>2026 FW'],
    KIDS: ['Denim Collection', 'KIDS<br>2026 FW'],
    BABY: ['Baby Bear Collection', 'BABY<br>2026 FW'],
    UNDERWEAR: ['Logo Label Collection', 'UNDERWEAR<br>2026 FW']
  };

  var data = looks.map(function (s) {
    s.setAttribute('data-tone', 'light');
    var t = s.querySelector('.pd-title');
    var key = t ? t.textContent.replace('추천상품', '').trim() : '';
    var img = s.querySelector('.fp-bg img');
    var more = s.querySelector('.pd-more');
    return {
      name: (NAMES[key] || [key])[0], meta: (NAMES[key] || ['', key])[1],
      src: img ? img.getAttribute('src') : '', pos: img ? img.style.objectPosition : '',
      items: Array.prototype.slice.call(s.querySelectorAll('.pd-list > li')).slice(0, 4).map(function (li) { return li.innerHTML; }).join(''),
      more: more ? more.getAttribute('href') : '#'
    };
  });

  var ov = document.createElement('div');
  ov.className = 'ix7';
  ov.setAttribute('aria-label', '추천 컬렉션');
  ov.innerHTML =
    '<div class="ix7-rail"><span>MARITHÉ + FRANÇOIS GIRBAUD</span><span>RECOMMENDED</span><span>2026 FW COLLECTION</span></div>' +
    '<ul class="ix7-list">' + data.map(function (d, j) {
      return '<li><a href="#" data-go="' + j + '">' + d.name + '</a><span class="ix7-meta">' + d.meta + '</span></li>';
    }).join('') + '</ul>' +
    '<div class="ix7-shop"><div class="ix7-items"></div><a href="#" class="ix7-more">상품 전체보기 ›</a></div>' +
    '<div class="ix7-col"><div class="ix7-track">' + data.map(function (d, j) {
      return '<div class="ix7-img" data-go="' + j + '"><img src="' + d.src + '" alt=""' + (d.pos ? ' style="object-position:' + d.pos + '"' : '') + '></div>';
    }).join('') + '</div></div>' +
    '<div class="ix7-full"><img src="" alt=""></div>';
  document.body.appendChild(ov);

  var lis = Array.prototype.slice.call(ov.querySelectorAll('.ix7-list li'));
  var imgs = Array.prototype.slice.call(ov.querySelectorAll('.ix7-img'));
  var track = ov.querySelector('.ix7-track');
  var shop = ov.querySelector('.ix7-shop');
  var items = ov.querySelector('.ix7-items');
  var more = ov.querySelector('.ix7-more');
  var full = ov.querySelector('.ix7-full');
  var fullImg = full.querySelector('img');

  ov.addEventListener('click', function (e) {
    var a = e.target.closest('[data-go]');
    if (!a) return;
    e.preventDefault();
    var j = +a.getAttribute('data-go');
    if (j !== cur && window.mfgGo) window.mfgGo(slides.indexOf(looks[j]));
  });

  // 이미지 열 : 현재 사진이 화면 세로 가운데
  function trackY(k) {
    var h = imgs[0].offsetHeight, gap = parseFloat(getComputedStyle(track).rowGap) || 24;
    return track.parentNode.clientHeight / 2 - (k * (h + gap) + h / 2);   // 이미지 열(상단 메뉴 아래 영역) 세로 가운데
  }

  var cur = -1;
  function setCur(k, instant) {
    if (k === cur) return;
    cur = k;
    lis.forEach(function (li, j) { li.classList.toggle('is-on', j === k); });
    imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === k); });
    if (instant) { track.style.transition = 'none'; }
    track.style.transform = 'translate3d(0,' + trackY(k).toFixed(1) + 'px,0)';
    if (instant) { void track.offsetWidth; track.style.transition = ''; }
    items.innerHTML = data[k].items;
    more.setAttribute('href', data[k].more);
    shop.classList.remove('is-swap'); void shop.offsetWidth; shop.classList.add('is-swap');
  }

  // 들어올 때 : 화면 전체 사진 → 오른쪽 열의 현재 사진 자리로 줄어듦
  var introT1, introT2;
  function intro(k) {
    clearTimeout(introT1); clearTimeout(introT2);
    fullImg.src = data[k].src;
    fullImg.style.objectPosition = data[k].pos || '';
    full.style.transition = 'none';
    full.style.clipPath = 'inset(0 0 0 0)';
    full.style.opacity = '1';
    ov.classList.add('is-intro');
    void full.offsetWidth;
    introT1 = setTimeout(function () {
      var r = imgs[k].getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
      full.style.transition = 'clip-path 1s cubic-bezier(.65, 0, .25, 1)';
      full.style.clipPath = 'inset(' + r.top + 'px ' + (W - r.right) + 'px ' + (H - r.bottom) + 'px ' + r.left + 'px)';
      ov.classList.remove('is-intro');
      introT2 = setTimeout(function () {
        full.style.transition = 'opacity .35s ease';
        full.style.opacity = '0';
      }, 1000);
    }, 750);
  }

  // 매 프레임 : 추천상품 구간이 화면에 보이는 만큼 레이어를 잘라 보여줌 + 현재 섹션 확인
  var first = looks[0], last = looks[looks.length - 1];
  var after = slides[slides.indexOf(last) + 1] || null;
  var wasIn = false;
  function frame() {
    var H = window.innerHeight;
    var top = Math.max(0, first.getBoundingClientRect().top);
    var bottom = after ? Math.max(0, H - after.getBoundingClientRect().top) : 0;
    var vis = top < H - 1 && bottom < H - 1;
    ov.style.clipPath = vis ? 'inset(' + top.toFixed(1) + 'px 0 ' + bottom.toFixed(1) + 'px 0)' : 'inset(100% 0 0 0)';
    var act = document.querySelector('.fp-sec.is-active');
    var k = looks.indexOf(act);
    var inLooks = k > -1;
    ov.classList.toggle('is-on', inLooks && vis);
    if (inLooks) {
      if (!wasIn) { setCur(k, true); intro(k); }
      else setCur(k);
    }
    wasIn = inLooks;
    requestAnimationFrame(frame);
  }
  setCur(0, true);
  requestAnimationFrame(frame);
  window.addEventListener('resize', function () { var k = cur; cur = -1; setCur(k < 0 ? 0 : k, true); });
})();
