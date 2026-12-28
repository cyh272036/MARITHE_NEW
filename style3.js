/* =========================================================
   Holiday Gift Guide — 풀페이지 (한 번 스크롤 = 한 섹션)
   - 스프링 물리로 매 프레임 위치 계산 → 입력 잠금 없이 부드럽게 이어짐
   - 휠 / 트랙패드 / 키보드 / 터치(손가락 따라옴) 지원
   - 섹션 도착(is-active) 시 상품 카드가 위로 올라오는 애니메이션은 CSS(.reveal)
   ========================================================= */
(function () {
  'use strict';

  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var SN = slides.length;
  // 섹션(.fp-sec)이 없는 일반 페이지(상품 목록 등) = 보통 스크롤 · 헤더/팝업/모바일 메뉴/푸터만 동작
  var FP = SN > 0;

  var OMEGA = 7.8;      // 스프링 세기 : 높을수록 빠름 (약 0.6초 안착)
  var PARALLAX = 0.3;   // 뒤로 밀려나는 섹션 이동 비율
  var DIM = 0.35;       // 뒤로 밀려나는 섹션 어둡기

  var sIndex = 0, sPos = 0, sVel = 0;
  var raf = 0, lastT = 0, dragging = false, ready = false;

  // 푸터 : 마지막 섹션 다음 한 칸(MAX)으로 취급 → 그 칸에서는 푸터가 올라오고 마지막 섹션은 푸터 높이만큼 위로
  var footer = document.getElementById('fpFooter');
  var MAX = SN - 1 + (footer ? 1 : 0);

  function paint() {
    if (!FP) return;
    var h = window.innerHeight;
    var p = Math.min(sPos, SN - 1);                                   // 섹션 계산용 위치
    var f = footer ? Math.max(0, Math.min(1, sPos - (SN - 1))) : 0;   // 푸터 올라온 정도 0~1
    var fh = footer ? footer.offsetHeight : 0;
    var secIdx = Math.min(sIndex, SN - 1);
    if (footer) footer.style.transform = 'translate3d(0,' + ((1 - f) * fh).toFixed(2) + 'px,0)';
    slides.forEach(function (s, i) {
      var rel = i - p, y, dim = 0;
      if (rel >= 0) {
        y = Math.min(rel, 1) * h;               // 아래에서 올라오는 섹션
      } else {
        var r = Math.max(rel, -1);
        y = r * h * PARALLAX;                   // 위로 밀려나는 섹션 : 느리게 + 어둡게
        dim = -r * DIM;
      }
      if (i === SN - 1) y -= f * fh;            // 푸터가 올라오는 만큼 마지막 섹션을 위로 밀기
      s.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
      s.style.setProperty('--dim', dim.toFixed(3));
      s.style.visibility = (rel >= 1 || rel <= -1) ? 'hidden' : 'visible';
      // 도착 판정 : 목표 섹션이 화면에 거의 다 들어왔을 때 → 상품 카드 올라오기 시작
      s.classList.toggle('is-arrived', ready && !dragging && i === secIdx && Math.abs(p - secIdx) < 0.08);
    });
    updateTone();
  }

  // 로고 색 : 화면 맨 위를 덮고 있는 섹션의 data-tone 기준 (dark = 흰 로고 / light = 검정 로고)
  var toneIdx = -1;
  function updateTone() {
    var idx = Math.max(0, Math.min(SN - 1, Math.round(sPos)));
    if (idx === toneIdx) return;
    toneIdx = idx;
    document.body.classList.toggle('tone-light', slides[idx].dataset.tone === 'light');
    document.body.classList.toggle('hd-util-ink', slides[idx].classList.contains('look'));   // 추천상품 흰 칸(PC 오른쪽) 위 메뉴는 검정
  }

  function tick(now) {
    var dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    if (!dragging) {
      var acc = OMEGA * OMEGA * (sIndex - sPos) - 2 * OMEGA * sVel;
      sVel += acc * dt;
      sPos += sVel * dt;
      if (Math.abs(sIndex - sPos) < 0.0004 && Math.abs(sVel) < 0.002) {
        sPos = sIndex; sVel = 0; paint(); raf = 0; return;
      }
    }
    paint();
    raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (raf) return;
    lastT = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function setActive() {
    var idx = Math.min(sIndex, SN - 1);       // 푸터 칸에서는 마지막 섹션을 현재 섹션으로
    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
  }
  function resize() {
    var h = window.innerHeight;                 // 모바일 주소창까지 고려한 실제 높이
    slides.forEach(function (s, i) { s.style.height = h + 'px'; s.style.zIndex = i + 1; });
    paint();
  }
  function go(i) {
    var next = Math.max(0, Math.min(MAX, i));
    if (next === sIndex) return;
    closeMega();                                // 섹션이 넘어가면 펼친 메뉴 닫기
    sIndex = next;
    setActive();
    kick();
  }
  window.mfgGo = function (i) { if (FP) go(i); };   // 다른 시안(index4 탭 등)에서 섹션 이동용
  // 애니메이션 없이 바로 그 섹션으로 (index4 탭 : 제자리에서 바뀌는 효과용)
  window.mfgJump = function (i) {
    if (!FP) return;
    var n = Math.max(0, Math.min(MAX, i));
    closeMega();
    sIndex = n; sPos = n; sVel = 0;
    setActive(); paint();
  };

  /* 휠 : 마우스 휠은 한 칸에 바로 이동 / 트랙패드는 한 번 쓸어올림 = 한 섹션 */
  var wLast = 0, wPrev = 0, wUsed = false, wAcc = 0;
  window.addEventListener('wheel', function (e) {
    if (!FP) return;
    e.preventDefault();
    var now = performance.now();
    var d = Math.abs(e.deltaY);
    var fresh = (now - wLast) > 160 || d > wPrev * 1.6 + 4;
    wLast = now; wPrev = d;
    if (fresh) { wUsed = false; wAcc = 0; }

    var isWheel = e.deltaMode === 1 || (d >= 50 && Number.isInteger(e.deltaY));
    var dir = e.deltaY > 0 ? 1 : -1;
    var canStep = Math.abs(sIndex + dir - sPos) <= 1.35;   // 화면보다 1칸 넘게 앞서가지 않게

    if (isWheel) { if (canStep) go(sIndex + dir); return; }
    if (wUsed) return;
    wAcc += e.deltaY;
    if (Math.abs(wAcc) > 14 && canStep) { wUsed = true; go(sIndex + dir); }
  }, { passive: false });

  /* 키보드 */
  document.addEventListener('keydown', function (e) {
    if (!FP) return;
    // 입력칸(로그인 등)에서 타이핑할 때는 섹션 이동 안 함 (스페이스 · 방향키가 막히지 않게)
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (['ArrowDown', 'PageDown', ' '].indexOf(e.key) > -1) { e.preventDefault(); go(sIndex + 1); }
    if (['ArrowUp', 'PageUp'].indexOf(e.key) > -1) { e.preventDefault(); go(sIndex - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(MAX);
  });

  /* 터치 : 섹션이 손가락을 따라오고, 놓으면 속도를 이어받아 안착 */
  var vt = null;
  window.addEventListener('touchstart', function (e) {
    if (!FP) return;
    var t = e.touches[0];
    vt = { x: t.clientX, y: t.clientY, pos: sPos, from: sIndex, axis: null, lastY: t.clientY, lastT: performance.now(), v: 0 };
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (!vt) return;
    var t = e.touches[0];
    var dx = t.clientX - vt.x, dy = t.clientY - vt.y;
    if (!vt.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      vt.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    }
    if (vt.axis !== 'y') return;
    dragging = true;
    var h = window.innerHeight;
    var p = vt.pos - dy / h;
    if (p < 0) p *= 0.3;                                   // 처음/끝에서 고무줄 저항
    if (p > MAX) p = MAX + (p - MAX) * 0.3;
    sPos = p;
    var now = performance.now();
    var dtt = Math.max(1, now - vt.lastT);
    vt.v = (-(t.clientY - vt.lastY) / h) / (dtt / 1000) * 0.6 + vt.v * 0.4;
    vt.lastY = t.clientY; vt.lastT = now;
    kick();
  }, { passive: true });
  window.addEventListener('touchend', function () {
    if (!vt) return;
    if (vt.axis === 'y') {
      dragging = false;
      var target = Math.round(sPos + vt.v * 0.18);
      target = Math.max(vt.from - 1, Math.min(vt.from + 1, target));
      sVel = vt.v;
      sIndex = Math.max(0, Math.min(MAX, target));
      setActive();
      kick();
    }
    vt = null;
  });

  window.addEventListener('resize', resize);

  /* 히어로 슬라이드 (르라보 메인 레퍼런스)
     - 현재 탭의 진행 바가 다 차면(animationend) 다음 슬라이드로 → 바와 넘김 타이밍이 항상 일치
     - 탭 클릭/Enter 로 바로 이동, 히어로를 벗어나면 일시정지 */
  var hero = document.querySelector('.hero');
  if (hero) {
    var HERO_DELAY = 5;   // 슬라이드 한 장 노출 시간(초)
    hero.style.setProperty('--hero-delay', HERO_DELAY + 's');
    var hSlides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var hTabs = Array.prototype.slice.call(hero.querySelectorAll('.hero-tab'));
    var hCur = 0;

    var setHero = function (i) {
      hCur = (i + hTabs.length) % hTabs.length;
      hSlides.forEach(function (s, k) { s.classList.toggle('is-on', k === hCur); });
      hTabs.forEach(function (t, k) {
        t.classList.toggle('is-on', k === hCur);
        t.setAttribute('aria-selected', k === hCur ? 'true' : 'false');
      });
    };

    hTabs.forEach(function (t, k) {
      t.addEventListener('click', function (e) {
        if (k === hCur) return;               // 현재 탭은 안의 '자세히 보기' 링크가 동작
        e.preventDefault();
        setHero(k);
      });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHero(k); }
      });
      t.querySelector('.hero-tab-bar i').addEventListener('animationend', function () {
        if (k === hCur) setHero(hCur + 1);
      });
    });

    // 히어로 섹션이 화면에 없을 때는 진행 바(= 자동 넘김) 일시정지
    var syncPause = function () { hero.classList.toggle('is-paused', !hero.classList.contains('is-active')); };
    new MutationObserver(syncPause).observe(hero, { attributes: true, attributeFilter: ['class'] });
    syncPause();
  }

  /* 히어로 (새 버전) : 풀화면 사진 + 왼쪽 텍스트 + 하단 썸네일
     - 썸네일은 각 슬라이드의 PC 이미지로 자동 생성
     - 5초마다 자동 넘김 (히어로가 화면에 있을 때만), 썸네일 클릭/Enter 로 이동 */
  var hero2 = document.querySelector('.hero2');
  if (hero2) {
    var H2_DELAY = 5000;
    var h2Slides = Array.prototype.slice.call(hero2.querySelectorAll('.h2-slide'));
    var h2Wrap = hero2.querySelector('.h2-thumbs');
    var h2Cur = 0, h2Timer;

    var h2Thumbs = h2Slides.map(function (s, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'h2-thumb';
      b.setAttribute('role', 'tab');
      var num = (k + 1 < 10 ? '0' : '') + (k + 1);
      b.setAttribute('aria-label', num + '번 슬라이드');
      var box = document.createElement('span');
      box.className = 'h2-thumb-img';
      var im = document.createElement('img');
      im.src = s.querySelector('img').getAttribute('src');
      im.alt = '';
      box.appendChild(im);
      var label = document.createElement('span');
      label.className = 'h2-thumb-num';
      label.textContent = '[' + num + ']';
      b.appendChild(box);
      b.appendChild(label);
      b.addEventListener('click', function () { setH2(k); h2Auto(); });
      h2Wrap.appendChild(b);
      return b;
    });

    var setH2 = function (i) {
      h2Cur = (i + h2Slides.length) % h2Slides.length;
      h2Slides.forEach(function (s, k) { s.classList.toggle('is-on', k === h2Cur); });
      h2Thumbs.forEach(function (t, k) {
        t.classList.toggle('is-on', k === h2Cur);
        t.setAttribute('aria-selected', k === h2Cur ? 'true' : 'false');
      });
      // 모바일 : 썸네일 줄이 화면보다 길면 현재 썸네일이 보이게 옆으로 이동
      if (h2Wrap.scrollWidth > h2Wrap.clientWidth) {
        h2Wrap.scrollTo({ left: Math.max(0, h2Thumbs[h2Cur].offsetLeft - 22), behavior: 'smooth' });
      }
    };
    var h2Auto = function () {
      clearInterval(h2Timer);
      h2Timer = setInterval(function () {
        if (hero2.classList.contains('is-active') && !document.hidden) setH2(h2Cur + 1);
      }, H2_DELAY);
    };
    setH2(0);
    h2Auto();
  }

  /* 전체 메뉴 (메가 메뉴)
     - data-mega 가 있는 메뉴에 마우스를 올리거나 키보드로 이동하면 펼침
     - 헤더 밖으로 나가거나, 펼칠 패널이 없는 메뉴로 옮기면 닫힘 */
  var hd = document.querySelector('.fp-hd');
  var gnbLinks = Array.prototype.slice.call(document.querySelectorAll('.fp-gnb a'));
  var megaTimer;
  function openMega(link) {
    clearTimeout(megaTimer);
    var id = link && link.getAttribute('data-mega');
    var panel = id && document.getElementById(id);
    if (!panel || !panel.classList.contains('is-open')) resetSub(document);   // 새로 열 때는 단계 펼침 초기화
    document.querySelectorAll('.mega').forEach(function (m) { m.classList.toggle('is-open', m === panel); });
    gnbLinks.forEach(function (a) {
      var on = !!panel && a === link;
      a.classList.toggle('is-on', on);
      if (a.hasAttribute('data-mega')) a.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    hd.classList.toggle('is-mega', !!panel);
  }
  // 단계별 펼침 : 같은 단의 다른 항목은 닫고, 하위가 있으면 열기
  function resetSub(root) {
    root.querySelectorAll('.mega .has-sub.is-open').forEach(function (li) { li.classList.remove('is-open'); });
  }
  document.querySelectorAll('.mega li > a').forEach(function (a) {
    var li = a.parentNode;
    var pick = function () {
      Array.prototype.forEach.call(li.parentNode.children, function (sib) {
        if (sib !== li) { sib.classList.remove('is-open'); resetSub(sib); }
      });
      if (li.classList.contains('has-sub')) li.classList.add('is-open');
    };
    a.addEventListener('mouseenter', pick);
    a.addEventListener('focus', pick);
  });
  function closeMega() {
    if (!hd) return;
    clearTimeout(megaTimer);
    openMega(null);
  }
  if (hd) {
    gnbLinks.forEach(function (a) {
      a.addEventListener('mouseenter', function () { openMega(a); });
      a.addEventListener('focus', function () { openMega(a); });
    });
    hd.addEventListener('mouseleave', function () { megaTimer = setTimeout(closeMega, 120); });
    hd.addEventListener('mouseenter', function () { clearTimeout(megaTimer); });
    hd.addEventListener('focusout', function (e) { if (!hd.contains(e.relatedTarget)) closeMega(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMega(); });
    // 펼친 메뉴 위에서 휠을 굴려도 섹션이 넘어가지 않게
    hd.addEventListener('wheel', function (e) { if (hd.classList.contains('is-mega')) e.stopPropagation(); }, { passive: true });
  }

  /* 헤더 팝업 (찜하기 · 로그인 · 장바구니)
     - hd-pop-btn 클릭으로 열고 닫기 (한 번에 하나만), 바깥 클릭 · ESC 로 닫기
     - 꼭지(--caret)는 누른 버튼 가운데로 자동 맞춤 */
  var popBtns = Array.prototype.slice.call(document.querySelectorAll('.hd-pop-btn'));
  var popOf = function (btn) { return document.getElementById(btn.getAttribute('aria-controls')); };
  function setPop(btn, open) {
    var target = open ? popOf(btn) : null;   // 버튼 여러 개가 같은 팝업을 열 수 있음 (장바구니 : PC 글자 / 모바일 아이콘)
    popBtns.forEach(function (b) {
      var p = popOf(b);
      p.classList.toggle('is-open', p === target);
      var on = open && b === btn;
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    // 검색 팝업 (+ 모바일 장바구니 팝업) 은 헤더도 흰 배경
    var solid = !!open && (btn.getAttribute('aria-controls') === 'searchPop'
      || (btn.getAttribute('aria-controls') === 'cartPop' && window.innerWidth <= 1024));
    hd.classList.toggle('is-solid', solid);
    if (!open) return;
    closeMega();
    var p = popOf(btn);
    var pr = p.getBoundingClientRect(), br = btn.getBoundingClientRect();
    p.style.setProperty('--caret', Math.round(pr.right - (br.left + br.width / 2) - 6) + 'px');
    var first = p.querySelector('.lp-input, .sp-input');
    if (first) setTimeout(function () { first.focus(); }, 50);
  }
  function closePops() { if (popBtns.length) setPop(null, false); }
  popBtns.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      setPop(b, !popOf(b).classList.contains('is-open'));
    });
    // 팝업 위에서 휠을 굴려도 섹션이 넘어가지 않게
    ['wheel', 'touchstart', 'touchmove', 'touchend'].forEach(function (ev) {   // 모바일 터치 스크롤도 동일
      popOf(b).addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    // 팝업 안 클릭은 닫힘 처리로 넘기지 않음 (수량 변경 등으로 목록이 다시 그려져도 열린 채 유지)
    popOf(b).addEventListener('click', function (e) { e.stopPropagation(); });
  });
  document.addEventListener('click', closePops);
  document.addEventListener('keydown', function (e) {
    var open = popBtns.filter(function (b) { return popOf(b).classList.contains('is-open'); })[0];
    if (e.key === 'Escape' && open) { closePops(); open.focus(); }
  });
  // 메뉴에 마우스를 올려 메가 메뉴가 열리면 팝업은 닫기
  gnbLinks.forEach(function (a) { a.addEventListener('mouseenter', closePops); });

  /* 로그인 : 디자인 시안 → 아무 데도 전송하지 않고 안내 문구만 표시 */
  var lpForm = document.querySelector('.lp-form');
  if (lpForm) lpForm.addEventListener('submit', function (e) {
    e.preventDefault();
    lpForm.querySelector('.lp-note').textContent = '디자인 시안이라 실제 로그인은 되지 않습니다.';
  });

  /* 찜하기 · 장바구니 : 시안용 샘플 상품 (여기 배열을 고치면 목록이 바뀜) */
  var WISH = [
    { img: 'img/PD01.jpg', name: 'CLASSIC LOGO LONG SLEEVE T-SHIRT white', price: 69000, sale: 55200 },
    { img: 'img/PD02.jpg', name: 'STRIPE LOGO SHIRT blue', price: 119000, sale: 83300 },
    { img: 'img/PD05.jpg', name: 'LOGO HALF ZIP-UP SWEATSHIRT brown', price: 129000, sale: 103200 },
    { img: 'img/PD04.jpg', name: 'CLASSIC LOGO EMBROIDERY SWEATSHIRT navy', price: 109000, sale: 76300 },
    { img: 'img/PD03.jpg', name: 'SWEAT LONG SKIRT navy', price: 99000, sale: 79200 }
  ];
  // 시안용 : 찜 20개 상황 확인 → 위 5개 상품을 반복해서 20개로 채움 (실제 데이터 연결 시 삭제)
  while (WISH.length < 20) WISH.push(WISH[WISH.length % 5]);
  var CART = [
    { img: 'img/PD04.jpg', name: 'CLASSIC LOGO EMBROIDERY SWEATSHIRT navy', price: 109000, sale: 76300, qty: 1 },
    { img: 'img/PD03.jpg', name: 'SWEAT LONG SKIRT navy', price: 99000, sale: 79200, qty: 1 }
  ];
  var won = function (n) { return '₩' + n.toLocaleString('ko-KR'); };
  var ICON_X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_HEART = '<svg viewBox="0 0 24 24"><path d="M6.5 4.25h11v16l-5.5-4-5.5 4z"/></svg>';

  // 상품 한 줄 (텍스트는 textContent 로 넣음)
  function popItem(it, extra) {
    var li = document.createElement('li');
    li.className = 'pop-item';
    li.innerHTML = '<a href="#" class="pop-thumb"><img alt=""></a>' +
      '<div class="pop-info"><a href="#" class="pop-name"></a><span class="pop-price"></span><div class="pop-sub"></div></div>';
    li.querySelector('img').src = it.img;
    li.querySelector('.pop-name').textContent = it.name;
    // 가격 : 원가(취소선) + 할인율 + 할인가 (수량만큼 곱한 금액)
    var n = it.qty || 1;
    var pp = li.querySelector('.pop-price');
    pp.innerHTML = '<del></del><span><em></em><strong></strong></span>';
    pp.querySelector('del').textContent = won(it.price * n);
    pp.querySelector('em').textContent = Math.round((1 - it.sale / it.price) * 100) + '%';
    pp.querySelector('strong').textContent = won(it.sale * n);
    extra(li);
    return li;
  }
  var WISH_MAX = 5;
  var CART_URL = '#';   // 장바구니 페이지 주소 (페이지가 생기면 여기에 입력)
  function renderWish() {
    var list = document.querySelector('.wish-list');
    if (!list) return;
    list.innerHTML = '';
    // 팝업에는 최근 찜한 5개까지만 (나머지는 '위시리스트 전체보기'에서) · 목록은 팝업 안에서 스크롤
    WISH.slice(0, WISH_MAX).forEach(function (it, i) {
      list.appendChild(popItem(it, function (li) {
        li.querySelector('.pop-sub').innerHTML = '<button type="button" class="pop-link">장바구니 담기</button>';
        li.querySelector('.pop-link').addEventListener('click', function () {
          var inCart = CART.filter(function (c) { return c.name === it.name; })[0];
          if (inCart) inCart.qty += 1; else CART.push({ img: it.img, name: it.name, price: it.price, sale: it.sale, qty: 1 });
          renderCart();
          // 담은 뒤 : 장바구니 페이지로 가는 링크로 바뀜 (주소는 CART_URL)
          var go = document.createElement('a');
          go.href = CART_URL; go.className = 'pop-link';
          go.textContent = '장바구니 보러가기';
          this.replaceWith(go);
        });
        li.insertAdjacentHTML('beforeend', '<button type="button" class="pop-x pop-x--heart" aria-label="위시리스트에서 삭제">' + ICON_HEART + '</button>');
        li.querySelector('.pop-x').addEventListener('click', function () { WISH.splice(i, 1); renderWish(); });
      }));
    });
    document.querySelector('.wish-empty').hidden = WISH.length > 0;
    document.querySelectorAll('.wish-count').forEach(function (el) { el.textContent = WISH.length; });
    var all = document.querySelector('.wish-all');
    if (all) all.textContent = '위시리스트 전체보기' + (WISH.length > WISH_MAX ? ' (' + WISH.length + ')' : '');
    document.dispatchEvent(new Event('mfgwish'));   // 상품 목록 카드의 위시리스트 아이콘 상태 맞춤
  }
  /* 상품 목록(list3.js) 카드에서 위시리스트 담기 / 빼기 (시안 : 새로고침하면 처음 상태) */
  window.mfgWish = {
    has: function (name) { return WISH.some(function (w) { return w.name === name; }); },
    toggle: function (it) {
      var on = !this.has(it.name);
      if (on) WISH.unshift({ img: it.img, name: it.name, price: it.price, sale: it.sale });
      else for (var k = WISH.length - 1; k >= 0; k--) if (WISH[k].name === it.name) WISH.splice(k, 1);
      renderWish();
      return on;
    }
  };
  function renderCart() {
    var list = document.querySelector('.cart-list');
    if (!list) return;
    list.innerHTML = '';
    var total = 0, saleTotal = 0, count = 0;   // 원가 합 · 할인가 합 · 수량
    CART.forEach(function (it, i) {
      total += it.price * it.qty; saleTotal += it.sale * it.qty; count += it.qty;
      list.appendChild(popItem(it, function (li) {
        li.querySelector('.pop-sub').innerHTML = '<div class="pop-qty"><button type="button" aria-label="수량 줄이기">−</button><span></span><button type="button" aria-label="수량 늘리기">+</button></div>';
        var q = li.querySelectorAll('.pop-qty button');
        li.querySelector('.pop-qty span').textContent = it.qty;
        q[0].disabled = it.qty <= 1;
        q[0].addEventListener('click', function () { it.qty = Math.max(1, it.qty - 1); renderCart(); });
        q[1].addEventListener('click', function () { it.qty += 1; renderCart(); });
        li.insertAdjacentHTML('beforeend', '<button type="button" class="pop-x" aria-label="삭제">' + ICON_X + '</button>');
        li.querySelector('.pop-x').addEventListener('click', function () { CART.splice(i, 1); renderCart(); });
      }));
    });
    document.querySelector('.cart-empty').hidden = CART.length > 0;
    document.querySelector('.cart-total').textContent = won(saleTotal);
    document.querySelectorAll('.cart-count').forEach(function (el) { el.textContent = count; });
    var order = document.querySelector('.cart-order');
    if (order) order.disabled = !CART.length;
  }
  var orderBtn = document.querySelector('.cart-order');
  if (orderBtn) orderBtn.addEventListener('click', function () {
    document.querySelector('.cart-note').textContent = '디자인 시안이라 실제 주문은 되지 않습니다.';
  });
  renderWish();
  renderCart();
  /* 상품 (시안용 임시 데이터 · 이름/가격 임시) : 검색 팝업 · 상품 목록(list3.js)이 같이 씀
     imgs  : 첫 장 = 목록 이미지, 나머지 = 넘겨 보는 이미지
     cat   : 1단 카테고리 (칩 · 패널 탭과 같은 이름) / sub : 세부 카테고리 (패널 목록과 같은 이름)
     color : 필터 컬러 이름 (COLORS 의 키) / badge : 이미지 왼쪽 위 작은 글씨 (없으면 비움)
     tags  : 한글 검색어 (한글로도 찾아짐) */
  var MFG_PRODUCTS = window.MFG_PRODUCTS = [
    { imgs: ['img/W_THUMB_01.jpg', 'img/W.jpg'], name: 'CLASSIC LOGO WOOL CARDIGAN charcoal', price: 159000, sale: 151050, cat: '아우터', sub: '가디건', color: '차콜', badge: 'NEW', tags: '로고 울 가디건 차콜 아우터' },
    { imgs: ['img/PD01.jpg', 'img/main01.jpg'], name: 'CLASSIC LOGO LONG SLEEVE T-SHIRT white', price: 69000, sale: 55200, cat: '상의', sub: '티셔츠', color: '화이트', tags: '로고 티셔츠 긴팔 롱슬리브 화이트' },
    { imgs: ['img/W_THUMB_02.jpg', 'img/main09.jpg'], name: 'COTTON WIDE CHINO PANTS khaki brown', price: 129000, sale: 122550, cat: '하의', sub: '팬츠', color: '브라운', badge: 'NEW', tags: '코튼 와이드 치노 팬츠 바지 카키 브라운' },
    { imgs: ['img/PD04.jpg', 'img/main05.jpg'], name: 'CLASSIC LOGO EMBROIDERY SWEATSHIRT navy', price: 109000, sale: 76300, cat: '상의', sub: '스웻셔츠 & 후디', color: '네이비', tags: '스웻셔츠 맨투맨 로고 자수 네이비' },
    { imgs: ['img/D_THUMB_02.jpg', 'img/D.jpg'], name: 'SIDE PANEL FLARE DENIM PANTS blue', price: 149000, sale: 149000, cat: '하의', sub: '팬츠', color: '블루', badge: 'NEW', tags: '사이드 패널 플레어 데님 팬츠 청바지 블루' },
    { imgs: ['img/PD02.jpg', 'img/main04.jpg'], name: 'STRIPE LOGO SHIRT blue', price: 119000, sale: 83300, cat: '상의', sub: '셔츠', color: '블루', tags: '스트라이프 셔츠 로고 블루' },
    { imgs: ['img/M_THUMB_01.jpg', 'img/M.jpg'], name: 'STRIPE LOGO HOODIE ZIP-UP grey', price: 139000, sale: 132050, cat: '아우터', sub: '집업', color: '그레이', tags: '스트라이프 로고 후드 집업 그레이' },
    { imgs: ['img/PD03.jpg', 'img/main02.jpg'], name: 'SWEAT LONG SKIRT navy', price: 99000, sale: 79200, cat: '하의', sub: '스커트 & 드레스', color: '네이비', tags: '스웻 롱 스커트 네이비' },
    { imgs: ['img/W_THUMB_03.jpg', 'img/W.jpg'], name: 'CLASSIC LOGO LONG SLEEVE T-SHIRT ivory', price: 69000, sale: 69000, cat: '상의', sub: '티셔츠', color: '화이트', tags: '로고 티셔츠 긴팔 롱슬리브 아이보리 화이트' },
    { imgs: ['img/PD05.jpg', 'img/main05.jpg'], name: 'LOGO HALF ZIP-UP SWEATSHIRT brown', price: 129000, sale: 103200, cat: '상의', sub: '스웻셔츠 & 후디', color: '브라운', tags: '스웻셔츠 하프 집업 반집업 로고 브라운' },
    { imgs: ['img/M_THUMB_02.jpg', 'img/main08.jpg'], name: 'COTTON WIDE CHINO PANTS navy', price: 129000, sale: 122550, cat: '하의', sub: '팬츠', color: '네이비', tags: '코튼 와이드 치노 팬츠 바지 네이비' },
    { imgs: ['img/PD04.jpg', 'img/main01.jpg'], name: 'LOGO KNIT CARDIGAN navy', price: 149000, sale: 119200, cat: '아우터', sub: '가디건', color: '네이비', tags: '로고 니트 가디건 네이비 아우터' }
  ];
  // 검색 : 띄어쓰기로 나눈 단어가 모두 들어간 상품 (상품명 · 분류 · 색상 · 한글 검색어)
  window.mfgMatch = function (p, q) {
    var hay = (p.name + ' ' + p.cat + ' ' + p.sub + ' ' + p.color + ' ' + (p.tags || '')).toLowerCase();
    return String(q).trim().toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
  };
  /* 검색 팝업 : 입력하면 위 상품에서 바로 거름 (상품 목록 페이지 검색 결과와 같은 개수) */
  var spInput = document.querySelector('.sp-input');
  if (spInput) {
    var spGrid = document.querySelector('.sp-grid');
    var spTitle = document.querySelector('.sp-result-title');
    var spEmpty = document.querySelector('.sp-empty');
    var spAll = document.querySelector('.sp-all');   // 결과 2개 이상 → 전체보기
    var renderSearch = function () {
      var q = spInput.value.trim().toLowerCase();
      var hits = q ? MFG_PRODUCTS.filter(function (it) { return window.mfgMatch(it, q); }) : MFG_PRODUCTS.slice(0, 5);   // 검색어 없을 땐 최근 본 상품(시안 : 앞 5개)
      spTitle.textContent = q ? '‘' + spInput.value.trim() + '’ 검색 결과 ' + hits.length + '개' : '최근 본 상품';
      spGrid.innerHTML = '';
      hits.forEach(function (it) {
        var li = document.createElement('li');
        li.innerHTML = '<a href="#"><span class="sp-img"><img alt=""></span><span class="sp-name"></span></a>';
        li.querySelector('img').src = it.imgs[0];
        li.querySelector('.sp-name').textContent = it.name;
        spGrid.appendChild(li);
      });
      spEmpty.hidden = hits.length > 0;
      if (spAll) {
        spAll.hidden = !(q && hits.length >= 2);
        spAll.href = 'list3.html?q=' + encodeURIComponent(spInput.value.trim());
      }
    };
    // 최근 검색어 : 시안용 샘플로 시작 (새로고침하면 처음으로 돌아감)
    var RECENT = ['네이비', '스웻셔츠', '로고 티셔츠'];
    var RECENT_MAX = 8;
    var recentWrap = document.querySelector('.sp-recent');
    var recentEmpty = document.querySelector('.sp-recent-empty');
    var runSearch = function (word) {         // 검색어 넣고 결과 보여주기 + 최근 검색어 맨 앞에 추가
      spInput.value = word;
      renderSearch();
      addRecent(word);
      spInput.focus();
    };
    var addRecent = function (word) {
      word = word.trim();
      if (!word) return;
      RECENT = [word].concat(RECENT.filter(function (w) { return w !== word; })).slice(0, RECENT_MAX);
      renderRecent();
    };
    var renderRecent = function () {
      recentWrap.innerHTML = '';
      RECENT.forEach(function (w, i) {
        var chip = document.createElement('span');
        chip.className = 'sp-chip';
        chip.innerHTML = '<button type="button" class="sp-chip-txt"></button><button type="button" class="sp-chip-x">×</button>';
        chip.firstChild.textContent = w;
        chip.lastChild.setAttribute('aria-label', w + ' 삭제');
        chip.firstChild.addEventListener('click', function () { runSearch(w); });
        chip.lastChild.addEventListener('click', function () { RECENT.splice(i, 1); renderRecent(); });
        recentWrap.appendChild(chip);
      });
      recentEmpty.hidden = RECENT.length > 0;
      recentWrap.hidden = !RECENT.length;
      document.querySelector('.sp-clear').hidden = !RECENT.length;
    };
    document.querySelector('.sp-clear').addEventListener('click', function () { RECENT = []; renderRecent(); });

    spInput.addEventListener('input', renderSearch);
    document.querySelector('.sp-form').addEventListener('submit', function (e) { e.preventDefault(); runSearch(spInput.value); });
    document.querySelectorAll('.sp-reco button').forEach(function (b) {
      b.addEventListener('click', function () { runSearch(b.textContent); });
    });
    renderRecent();
    renderSearch();
  }

  /* 모바일 전체 메뉴 (햄버거)
     - 탭 = MNAV_TABS / 내용은 연결된 PC 메가 메뉴(.mega)를 읽어서 만듦
       · only    : 그 항목의 하위만 보여줌 (예: 베이비 = KIDS 메뉴의 '베이비 (0~24개월)' 아래)
       · exclude : 그 항목은 빼고 보여줌 (예: 키즈 탭에서 베이비 제외)
       · 바로가기(2열) = 하위가 없는 항목 + 콜라보 목록 (최대 4개)
       · 카테고리(펼침) = 하위가 있는 항목
     - banners : 탭별 배너 [이미지, 문구] */
  var MNAV_TABS = [
    { label: '여성', panel: 'megaWomen',
      banners: [['img/main01.jpg', '클래식 니트 데일리 룩'], ['img/main05.jpg', '라운지웨어 컬렉션']] },
    { label: '남성', panel: 'megaMen',
      banners: [['img/main04.jpg', '아카이브 스트라이프'], ['img/main02.jpg', '데님 추천 상품']] },
    { label: '키즈 & 베이비', panel: 'megaKids',          // PC 처럼 키즈 · 리틀키즈 · 베이비를 한 탭에
      banners: [['img/main06.jpg', '키즈 데님 데일리'], ['img/main07.jpg', '베어 플리스 컬렉션']] },
    { label: '데님', panel: 'megaDenim',
      banners: [['img/main02.jpg', '데님 추천 상품'], ['img/main06.jpg', '키즈 데님']] },
    { label: '언더웨어', panel: 'megaUnderwear',
      banners: [['img/main03.jpg', '언더웨어 추천 상품'], ['img/main05.jpg', '라운지웨어 컬렉션']] }
  ];
  var mnav = document.getElementById('mnav');
  var mnavBtn = document.querySelector('.fp-menu');
  if (mnav && mnavBtn) {
    var CHEV_R = '<svg class="mnav-chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
    var CHEV_D = '<svg class="mnav-chev" viewBox="0 0 24 24"><path d="M5 9l7 7 7-7"/></svg>';
    var mTabs = mnav.querySelector('.mnav-tabs');
    var mBody = mnav.querySelector('.mnav-body');
    var labelOf = function (li) { return li.querySelector(':scope > a').textContent.trim(); };
    var kidsOf = function (li) {            // 하위 단의 li 목록
      var col = li.querySelector(':scope > .mega-col > ul');
      return col ? Array.prototype.slice.call(col.children) : [];
    };
    var link = function (text, cls) {
      var a = document.createElement('a');
      a.href = '#';
      if (cls) a.className = cls;
      a.textContent = text;
      return a;
    };

    var renderTab = function (ti) {
      var tab = MNAV_TABS[ti];
      var panel = document.getElementById(tab.panel);
      if (!panel) return;
      mBody.innerHTML = '';
      // 배너
      var cards = document.createElement('div');
      cards.className = 'mnav-cards';
      (tab.banners || []).forEach(function (b) {
        var a = document.createElement('a');
        a.href = '#'; a.className = 'mnav-card';
        a.innerHTML = '<img alt=""><span></span>';
        a.querySelector('img').src = b[0];
        a.querySelector('span').textContent = b[1];
        cards.appendChild(a);
      });
      if (cards.children.length) mBody.appendChild(cards);
      // 바로가기 2열
      var tops = Array.prototype.slice.call(panel.querySelectorAll('.mega-cat > li'));
      if (tab.only) {                         // 그 항목의 하위만
        var base = tops.filter(function (li) { return labelOf(li) === tab.only; })[0];
        tops = base ? kidsOf(base) : [];
      }
      if (tab.exclude) tops = tops.filter(function (li) { return labelOf(li) !== tab.exclude; });
      // 바로가기 2열 = 고정 목록 (모든 탭 공통)
      var collab = ['GO YOUN-JUNG', 'VERNON', 'NA YOUNG FAMILY', 'CHA JUNG WON', 'MAGAZINE', 'CURATION'];
      var quick = document.createElement('div');
      quick.className = 'mnav-quick';
      collab.forEach(function (t) {
        var a = link('');
        a.innerHTML = '<span></span>';
        a.querySelector('span').textContent = t;
        quick.appendChild(a);
      });
      mBody.appendChild(quick);
      // 카테고리 펼침 목록
      var acc = document.createElement('div');
      acc.className = 'mnav-acc';
      tops.forEach(function (li) {
        var item = document.createElement('div');
        item.className = 'mnav-item';
        if (!li.classList.contains('has-sub')) {   // 하위 없는 항목(신상품·전체상품·세트 등) = 그냥 링크 한 줄
          var row = link(labelOf(li), 'mnav-row');
          row.href = li.querySelector(':scope > a').getAttribute('href') || '#';   // PC 메뉴의 링크 주소를 그대로
          item.appendChild(row);
          acc.appendChild(item);
          return;
        }
        item.innerHTML = '<button type="button" class="mnav-row" aria-expanded="false"><span></span>' + CHEV_D + '</button><div class="mnav-panel"></div>';
        item.querySelector('.mnav-row span').textContent = labelOf(li);
        var box = item.querySelector('.mnav-panel');
        kidsOf(li).forEach(function (k) {
          var sub = kidsOf(k);
          if (!sub.length) { box.appendChild(link(labelOf(k))); return; }
          // 3단이 있으면 : 항목 이름 + 화살표 → 누르면 아래에 작은 글씨로 펼쳐짐
          var g = document.createElement('div');
          g.className = 'mnav-group';
          g.innerHTML = '<button type="button" class="mnav-group-btn" aria-expanded="false"><span></span>' + CHEV_D + '</button><div></div>';
          g.querySelector('span').textContent = labelOf(k);
          sub.forEach(function (s) { g.querySelector('div').appendChild(link(labelOf(s))); });
          g.querySelector('.mnav-group-btn').addEventListener('click', function () {
            var open = g.classList.toggle('is-open');
            this.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
          box.appendChild(g);
        });
        item.querySelector('.mnav-row').addEventListener('click', function () {
          var open = item.classList.toggle('is-open');
          this.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        acc.appendChild(item);
      });
      mBody.appendChild(acc);
      mTabs.querySelectorAll('button').forEach(function (b, k) {
        var on = k === ti;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      mnav.scrollTop = 0;
      mnav.scrollLeft = 0;                    // 가로로 밀린 채 남지 않게
    };
    mnav.addEventListener('scroll', function () { if (mnav.scrollLeft) mnav.scrollLeft = 0; });   // 메뉴는 가로로 움직이지 않음

    MNAV_TABS.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = t.label;
      b.addEventListener('click', function () { renderTab(i); });
      mTabs.appendChild(b);
    });
    renderTab(0);

    var setMnav = function (open) {
      mnav.classList.toggle('is-open', open);
      mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
      mnavBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) closePops();
    };
    mnavBtn.addEventListener('click', function (e) { e.stopPropagation(); setMnav(true); });
    mnav.querySelector('.mnav-close').addEventListener('click', function () { setMnav(false); mnavBtn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('is-open')) setMnav(false); });
    // 메뉴 안에서의 스크롤 · 터치 · 클릭은 페이지(섹션 이동 · 팝업 닫기)로 넘기지 않음
    ['wheel', 'touchstart', 'touchmove', 'touchend', 'click'].forEach(function (ev) {
      mnav.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    // 검색 : 메뉴를 닫고 검색 팝업을 그 검색어로 열기
    mnav.querySelector('.mnav-search').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = this.querySelector('input').value.trim();
      setMnav(false);
      var sBtn = document.querySelector('[aria-controls="searchPop"]');
      if (!sBtn || !spInput) return;
      setPop(sBtn, true);
      spInput.value = q;
      document.querySelector('.sp-form').dispatchEvent(new Event('submit', { cancelable: true }));
    });
  }

  /* 상단 띠 배너 : 4초마다 제자리에서 다음 문구로 바뀜 (사라졌다가 나타남 · CSS) · 마우스를 올리면 멈춤
     - 목록 페이지 : 페이지를 내리면 띠가 올라가고 상단 메뉴가 위로 붙음 (--sy = 스크롤 양, 최대 띠 높이) */
  var strip = document.querySelector('.top-strip');
  if (strip) {
    var stItems = Array.prototype.slice.call(strip.querySelectorAll('.top-strip-list li'));
    var stCur = 0, stHover = false, stTimer;
    stItems.forEach(function (li, k) { li.classList.toggle('is-on', k === 0); if (k) li.setAttribute('aria-hidden', 'true'); });
    var stGo = function (n) {
      if (stItems.length < 2) return;
      n = (n + stItems.length) % stItems.length;
      stItems.forEach(function (li, k) {
        li.classList.toggle('is-on', k === n);
        if (k === n) li.removeAttribute('aria-hidden'); else li.setAttribute('aria-hidden', 'true');
      });
      stCur = n;
    };
    var stAuto = function () {
      clearInterval(stTimer);
      stTimer = setInterval(function () { if (!stHover && !document.hidden) stGo(stCur + 1); }, 4000);
    };
    strip.addEventListener('mouseenter', function () { stHover = true; });
    strip.addEventListener('mouseleave', function () { stHover = false; });
    stAuto();
    if (!FP) {
      var syRaf = 0;
      var setSy = function () {
        syRaf = 0;
        document.documentElement.style.setProperty('--sy', Math.min(window.scrollY, strip.offsetHeight) + 'px');
      };
      window.addEventListener('scroll', function () { if (!syRaf) syRaf = requestAnimationFrame(setSy); }, { passive: true });
      setSy();
    }
  }

  /* 메인 팝업 : 0.5초 뒤에 나타남 (메인에만 · #mainPop 이 있을 때)
     - 슬라이드 : 좌우 화살표 · 스와이프/드래그 (자동 넘김 없음) · 처음 · 마지막 장에서 멈춤 (화살표 연하게) · 1/5 카운터
     - 닫기 / 오늘 하루 보지 않기(시안이라 저장 안 함 · 새로고침하면 다시 뜸) / 모바일 바깥 어두운 곳 / ESC 로 닫힘
     - 팝업 위에서 휠 · 터치를 해도 섹션이 넘어가지 않게 막음 */
  var mpop = document.getElementById('mainPop');
  if (mpop) {
    var mpTrack = mpop.querySelector('.mpop-track');
    var mpSlides = Array.prototype.slice.call(mpTrack.children);
    var mpN = mpSlides.length, mpCur = 0, mpPos = 0;
    var mpNum = mpop.querySelector('.mpop-count b');
    mpop.querySelector('.mpop-count i').textContent = mpN;
    if (mpN < 2) { mpop.querySelector('.mpop-prev').hidden = true; mpop.querySelector('.mpop-next').hidden = true; }
    // 처음 / 마지막 장에서 멈춤 (이어지지 않음) · 더 갈 수 없는 쪽 화살표는 연하게
    var mpPrev = mpop.querySelector('.mpop-prev'), mpNext = mpop.querySelector('.mpop-next');
    var mpPaint = function (anim, dx) {
      mpTrack.classList.toggle('is-anim', !!anim);
      mpTrack.style.transform = 'translateX(calc(' + (-mpCur * 100) + '% + ' + (dx || 0) + 'px))';
    };
    var mpArrows = function () {
      mpPrev.disabled = mpCur === 0;
      mpNext.disabled = mpCur === mpN - 1;
    };
    var mpGo = function (n) {
      if (mpN < 2) return;
      mpCur = Math.max(0, Math.min(mpN - 1, n));
      mpPaint(true);
      mpNum.textContent = mpCur + 1;
      mpArrows();
      mpSlides.forEach(function (s, k) { if (k === mpCur) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    };
    var mpSnap = function () {};
    mpArrows();
    mpPrev.addEventListener('click', function () { mpGo(mpCur - 1); });
    mpNext.addEventListener('click', function () { mpGo(mpCur + 1); });
    // 스와이프 / 드래그 : 40px 이상 밀면 넘어감
    var mpView = mpop.querySelector('.mpop-view'), mpX0 = null, mpDx = 0, mpMoved = false;
    mpView.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.mpop-arrow') || mpN < 2) return;
      mpSnap();
      mpX0 = e.clientX; mpDx = 0; mpMoved = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (mpX0 === null) return;
      mpDx = e.clientX - mpX0;
      if ((mpCur === 0 && mpDx > 0) || (mpCur === mpN - 1 && mpDx < 0)) mpDx /= 3;   // 끝에서는 덜 밀림
      if (Math.abs(mpDx) > 5) { mpMoved = true; mpPaint(false, mpDx); }
    });
    window.addEventListener('pointerup', function () {
      if (mpX0 === null) return;
      mpX0 = null;
      if (mpDx < -40) mpGo(mpCur + 1); else if (mpDx > 40) mpGo(mpCur - 1); else mpPaint(true);
    });
    mpTrack.addEventListener('click', function (e) {   // 시안 : 링크 이동 없음 (드래그 후 클릭도 무시)
      e.preventDefault();
      mpMoved = false;
    });
    mpTrack.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var mpopClose = function () {
      mpop.classList.remove('is-open');
      mpop.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('has-mpop');
    };
    ['wheel', 'touchstart', 'touchmove', 'click', 'mousedown'].forEach(function (ev) {
      mpop.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    mpop.querySelector('.mpop-close').addEventListener('click', mpopClose);
    mpop.querySelector('.mpop-today').addEventListener('click', mpopClose);
    mpop.querySelector('.mpop-dim').addEventListener('click', mpopClose);
    document.addEventListener('keydown', function (e) {
      if (!mpop.classList.contains('is-open')) return;
      if (e.key === 'Escape') mpopClose();
    });
    mpPaint(false);
    setTimeout(function () {
      mpop.classList.add('is-open');
      mpop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('has-mpop');
    }, 500);
  }

  /* 푸터 : INFORMATION 을 누르면 회사 정보 펼침/접기
     - 푸터 높이가 바뀌므로 위치 다시 계산 */
  var ftInfoBtn = document.querySelector('.ft-info-btn');
  if (ftInfoBtn) ftInfoBtn.addEventListener('click', function () {
    var open = document.getElementById('fpFooter').classList.toggle('is-info-open');
    ftInfoBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    paint();
  });

  /* 스플릿 상품 슬라이드
     - 앞뒤에 복제 1장씩 붙여 끝↔처음이 끊김 없이 이어짐 (복제에 도착하면 진짜 위치로 몰래 이동)
     - 자동 넘김(섹션이 보일 때만, 마우스 올리면 멈춤) · 화살표 · 도트 · 드래그/스와이프 */
  var ss = document.getElementById('splitSlider');
  if (ss) {
    var SS_DELAY = 3500;
    var vp = ss.querySelector('.ss-viewport');
    var track = ss.querySelector('.ss-track');
    var items = Array.prototype.slice.call(track.children);
    var N = items.length;
    var first = items[0].cloneNode(true), last = items[N - 1].cloneNode(true);
    first.setAttribute('aria-hidden', 'true'); last.setAttribute('aria-hidden', 'true');
    track.appendChild(first);
    track.insertBefore(last, items[0]);
    var pos = 1;                       // 복제 포함 트랙 위치 (1 ~ N 이 진짜 상품)
    var dotsWrap = ss.querySelector('.ss-dots');
    items.forEach(function (_, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', (k + 1) + '번째 카테고리');
      b.addEventListener('click', function () { ssGoTo(k + 1); ssAuto(); });
      dotsWrap.appendChild(b);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);
    // 진행 바의 검정 막대 : 왼쪽에서부터 현재 칸까지 점점 길어짐 (1칸 → 2칸 → … · 마지막 다음엔 1칸으로 줄어듦)
    var bar = document.createElement('i');
    bar.className = 'ss-bar';
    dotsWrap.appendChild(bar);

    var ssPaint = function (anim, offsetPx) {
      track.classList.toggle('is-anim', !!anim);
      var w = vp.clientWidth;
      track.style.transform = 'translate3d(' + (-pos * w + (offsetPx || 0)) + 'px,0,0)';
      var real = ((pos - 1) % N + N) % N;
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === real); });
      bar.style.transform = 'scaleX(' + ((real + 1) / N) + ')';
    };
    // 복제 칸(0 / N+1)에 있으면 진짜 칸으로 몰래 이동
    var ssFix = function () {
      if (pos <= 0) { pos = N + pos; ssPaint(false); }          // 앞 복제 → 마지막 진짜
      else if (pos >= N + 1) { pos = pos - N; ssPaint(false); } // 뒤 복제 → 첫 진짜
    };
    // 이동 : 먼저 복제 칸을 정리하고 나서 한 칸씩 → 빠르게 연타하거나 transitionend 가 빠져도
    //        트랙 밖(빈 화면)으로 나가지 않음
    var ssGo = function (p) {
      var step = p - pos;
      ssFix();
      void track.offsetWidth;                                  // 몰래 이동을 먼저 반영
      pos = Math.max(0, Math.min(N + 1, pos + step));
      ssPaint(true);
    };
    var ssGoTo = function (p) { ssFix(); void track.offsetWidth; pos = p; ssPaint(true); };   // 도트 : 정해진 칸으로
    track.addEventListener('transitionend', function (e) {
      if (e.target !== track) return;
      ssFix();
    });

    ss.querySelector('.ss-arrow--prev').addEventListener('click', function () { ssGo(pos - 1); ssAuto(); });
    ss.querySelector('.ss-arrow--next').addEventListener('click', function () { ssGo(pos + 1); ssAuto(); });

    // 자동 넘김
    var ssTimer, ssHover = false, ssSec = ss.closest('.fp-sec');
    var ssAuto = function () {
      clearInterval(ssTimer);
      ssTimer = setInterval(function () {
        if (ssSec.classList.contains('is-arrived') && !ssHover && !ssDrag && !document.hidden) ssGo(pos + 1);
      }, SS_DELAY);
    };
    ss.addEventListener('mouseenter', function () { ssHover = true; });
    ss.addEventListener('mouseleave', function () { ssHover = false; });

    // 드래그 / 스와이프 : 손을 따라 움직이다가 놓으면 가까운 상품으로
    var ssDrag = null, ssMoved = false;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      ssFix();                                                 // 복제 칸에서 끌기 시작해도 옆이 비지 않게
      ssDrag = { x: e.clientX, t: performance.now() };
      ssMoved = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!ssDrag) return;
      var dx = e.clientX - ssDrag.x;
      if (!ssMoved && Math.abs(dx) < 6) return;
      ssMoved = true;
      vp.classList.add('is-dragging');
      ssPaint(false, dx);
    });
    var ssRelease = function (e) {
      if (!ssDrag) return;
      var dx = (e && e.clientX != null ? e.clientX : ssDrag.x) - ssDrag.x;
      var v = Math.abs(dx) / Math.max(1, performance.now() - ssDrag.t);
      ssDrag = null;
      vp.classList.remove('is-dragging');
      if (!ssMoved) return;
      if (Math.abs(dx) > vp.clientWidth * 0.2 || v > 0.5) ssGo(pos + (dx < 0 ? 1 : -1));
      else ssPaint(true);
      ssAuto();
    };
    // 마우스로 끌 때 브라우저 기본 '링크 끌기'가 시작되면 드래그가 끊김 → 막음
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    window.addEventListener('pointerup', ssRelease);
    window.addEventListener('pointercancel', function () { ssRelease(null); });
    // 끌고 난 직후 클릭은 상품 링크로 이동하지 않게
    vp.addEventListener('click', function (e) { if (ssMoved) { e.preventDefault(); ssMoved = false; } }, true);

    window.addEventListener('resize', function () { ssPaint(false); });
    ssPaint(false);
    ssAuto();
  }

  /* 모바일 상품 카드 닫기 (X) */
  document.querySelectorAll('.pd-close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.closest('.pd-card').classList.add('is-closed');
    });
  });

  if (!FP) return;
  /* 시작 : #s3 처럼 해시로 시작 섹션 지정 가능 */
  var m = location.hash.match(/^#s(\d+)$/);
  if (m) sIndex = Math.max(0, Math.min(SN - 1, +m[1] - 1));
  sPos = sIndex;
  ready = false;
  resize();
  // 첫 화면도 상품이 올라오는 애니메이션이 보이도록 화면을 한 번 그린 뒤에 도착 처리
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { setActive(); ready = true; paint(); });
  });
})();

/* index3 전용 (body.v3) : 추천상품 사진 아래 카테고리 인덱스 (PC)
   - 각 추천상품 섹션에 WOMEN ~ UNDERWEAR 링크를 넣고 현재 카테고리에 밑줄
   - 누르면 위아래로 넘어가지 않고 제자리에서 바뀜 (window.mfgJump + 페이드) */
(function () {
  'use strict';
  if (!document.body.classList.contains('v3') || !window.matchMedia('(min-width: 1025px)').matches) return;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.fp-sec'));
  var looks = slides.filter(function (s) { return s.classList.contains('look'); });
  var keys = looks.map(function (s) {
    var t = s.querySelector('.pd-title');
    return t ? t.textContent.replace('추천상품', '').trim() : '';
  });
  looks.forEach(function (sec, k) {
    var nav = document.createElement('nav');
    nav.className = 'l3-cats';
    nav.setAttribute('aria-label', '추천상품 카테고리');
    nav.innerHTML = keys.map(function (n, j) {
      return '<a href="#" data-go="' + j + '"' + (j === k ? ' class="is-on" aria-current="true"' : '') + '>' + n + '</a>';
    }).join('');
    sec.appendChild(nav);
    nav.addEventListener('click', function (e) {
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