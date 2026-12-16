/* =========================================================
   상품 목록 페이지 (list4.html)
   - PRODUCTS 배열로 상품 카드를 그림 → 상품 8개 / 16개 뒤에 중간 배너(template) 자동 삽입
   - 카테고리 칩 · 카테고리 보기 패널 · 필터 · 정렬 · 보기 방식 · 이미지 넘김 · SIZE
   - 상단 메뉴 · 팝업 · 모바일 메뉴 · 푸터는 style3.js 가 담당
   ========================================================= */
(function () {
  'use strict';

  /* 상품 : style3.js 의 MFG_PRODUCTS (검색 팝업과 같은 데이터) 를 복사해서 씀 */
  var PRODUCTS = (window.MFG_PRODUCTS || []).map(function (p) { var o = {}; for (var k in p) o[k] = p[k]; return o; });
  // 시안용 : 위 12개를 반복해서 28개로 채움 (와이드 배너 위 한 줄 추가 · 실제 데이터 연결 시 삭제)
  for (var r = 0; PRODUCTS.length < 28; r++) {
    var base = PRODUCTS[r % 12], copy = {};
    for (var key in base) copy[key] = base[key];
    copy.badge = '';
    copy.copy = true;   // 반복 채운 카드 (검색 결과엔 안 나옴)
    PRODUCTS.push(copy);
  }
  PRODUCTS.forEach(function (p, i) { p.order = i; });   // 신상품순 = 배열 순서

  // 카테고리 보기 패널 : 탭(1단) → 목록(세부) · 첫 칸 '전체' 는 그 탭 전체
  var CATS = [
    { label: '전체상품', cat: '', subs: [] },
    { label: '아우터', cat: '아우터', subs: ['다운자켓 & 베스트', '가디건', '집업', '재킷', '코트', '점퍼'] },
    { label: '상의', cat: '상의', subs: ['티셔츠', '스웻셔츠 & 후디', '니트', '셔츠'] },
    { label: '하의', cat: '하의', subs: ['팬츠', '하프팬츠', '스커트 & 드레스'] },
    { label: '세트', cat: '세트', subs: [] },
    { label: '액세서리', cat: '액세서리', subs: ['슈즈', '백', '모자', '기타'] }
  ];
  var COLORS = { '화이트': '#f4f2ec', '그레이': '#a9a9a9', '차콜': '#444', '네이비': '#1f2a44', '블루': '#4a6c9b', '브라운': '#7a5a40' };
  var SIZES = ['XS', 'S', 'M', 'L', 'XL'];
  var WIDE_AFTER = 12;     // 와이드 배너 위치 (상품 몇 개 뒤)
  var SPLIT_AFTER = 20;   // 반반 배너 위치 (상품 몇 개 뒤)
  var SPLIT_COUNT = 6;    // 반반 배너 왼쪽에서 넘겨 볼 상품 수 (상품 목록 앞에서부터)

  var grid = document.getElementById('plGrid');
  if (!grid) return;
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var CHEV = '<svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg>';

  /* 상태 : 카테고리 · 세부 · 정렬 · 필터 */
  var state = { cat: '', sub: '', sort: 'new', colors: [], prices: [], onlySale: false, q: '' };
  // 검색 팝업 '전체보기' 로 들어오면 (list4.html?q=검색어) 그 검색 결과만 보여줌
  var qm = /[?&]q=([^&#]*)/.exec(location.search);
  if (qm) { try { state.q = decodeURIComponent(qm[1].replace(/\+/g, ' ')).trim(); } catch (e) {} }

  /* ---------- 상품 카드 ---------- */
  function card(p) {
    var li = document.createElement('li');
    li.className = 'pl-item';
    li.setAttribute('data-name', p.name);   // 최근 본 상품에서 찾을 때 씀
    var imgs = p.imgs.map(function () { return '<a href="#" tabindex="-1"><img alt="" loading="lazy" draggable="false"></a>'; }).join('');
    var dots = p.imgs.length > 1 ? '<span class="pl-dots">' + p.imgs.map(function (_, k) { return '<i' + (k ? '' : ' class="is-on"') + '></i>'; }).join('') + '</span>' : '';
    li.innerHTML =
      '<div class="pl-thumb">' +
        '<div class="pl-imgs">' + imgs + '</div>' + dots +
        '<div class="pl-sizes" role="group" aria-label="사이즈 선택"></div>' +
        '<button type="button" class="pl-size-btn" aria-expanded="false">SIZE' + CHEV + '</button>' +
        '<button type="button" class="pl-wish" aria-pressed="false" aria-label="위시리스트 담기"><svg viewBox="0 0 24 24"><path d="M6.5 4.25h11v16l-5.5-4-5.5 4z"/></svg></button>' +
      '</div>' +
      '<div class="pl-info"><a href="#" class="pl-name"></a><p class="pl-price"></p></div>';
    li.querySelectorAll('.pl-imgs img').forEach(function (im, k) { im.src = p.imgs[k]; });
    li.querySelector('.pl-name').textContent = p.name;
    var price = li.querySelector('.pl-price');
    if (p.sale < p.price) {
      price.innerHTML = '<del></del><em></em><strong></strong>';
      price.querySelector('del').textContent = won(p.price);
      price.querySelector('em').textContent = Math.round((1 - p.sale / p.price) * 100) + '%';
      price.querySelector('strong').textContent = won(p.sale);
    } else {
      price.innerHTML = '<strong></strong>';
      price.querySelector('strong').textContent = won(p.price);
    }
    // 사이즈 (시안 : 두 번째 상품마다 XS 품절)
    var sizes = li.querySelector('.pl-sizes');
    SIZES.forEach(function (sz) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = sz;
      if (sz === 'XS' && p.order % 2) { b.disabled = true; b.setAttribute('aria-label', sz + ' 품절'); }
      b.addEventListener('click', function () {
        closeSizes();
        toast(sz + ' 사이즈를 장바구니에 담았습니다. (시안)');
      });
      sizes.appendChild(b);
    });
    li.querySelector('.pl-size-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('is-size');
      closeSizes();
      li.classList.toggle('is-size', open);
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // 위시리스트 아이콘 (썸네일 우측 상단 · PC 는 호버 때 보임) : 누르면 헤더 위시리스트에 담김 / 빠짐
    var wish = li.querySelector('.pl-wish');
    wish.dataset.name = p.name;
    setWish(wish);
    wish.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!window.mfgWish) return;
      var on = window.mfgWish.toggle({ img: p.imgs[0], name: p.name, price: p.price, sale: p.sale });
      toast(on ? '위시리스트에 담았습니다.' : '위시리스트에서 뺐습니다.');
    });
    bindImgs(li);
    return li;
  }
  function setWish(btn) {
    var on = !!(window.mfgWish && window.mfgWish.has(btn.dataset.name));
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? '위시리스트에서 빼기' : '위시리스트 담기');
  }
  // 헤더 위시리스트 팝업에서 빼도 카드 아이콘이 같이 바뀜
  document.addEventListener('mfgwish', function () { grid.querySelectorAll('.pl-wish').forEach(setWish); });
  function closeSizes() {
    grid.querySelectorAll('.pl-item.is-size').forEach(function (it) {
      it.classList.remove('is-size');
      it.querySelector('.pl-size-btn').setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', function (e) { if (!e.target.closest('.pl-sizes')) closeSizes(); });

  /* 이미지 넘김 : PC = 마우스 가로 위치로 장 선택 · 벗어나면 첫 장 / 모바일 = 손가락으로 밀기 */
  function bindImgs(li) {
    var box = li.querySelector('.pl-imgs');
    var dots = li.querySelectorAll('.pl-dots i');
    var n = box.children.length;
    if (n < 2) return;
    var show = function (k) { box.scrollLeft = k * box.clientWidth; };
    box.addEventListener('scroll', function () {
      var k = Math.round(box.scrollLeft / Math.max(1, box.clientWidth));
      dots.forEach(function (d, j) { d.classList.toggle('is-on', j === k); });
    }, { passive: true });
    box.addEventListener('mousemove', function (e) {
      var r = box.getBoundingClientRect();
      show(Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n)));
    });
    box.addEventListener('mouseleave', function () { show(0); });
  }

  /* ---------- 목록 그리기 ---------- */
  var tplSplit = document.getElementById('tplSplit');
  var tplWide = document.getElementById('tplWide');
  var tplFeature = document.getElementById('tplFeature');
  function list() {
    var rows = PRODUCTS.filter(function (p) {
      if (state.cat === 'NEW' ? p.badge !== 'NEW' : (state.cat && p.cat !== state.cat)) return false;   // NEW = 신상품 뱃지
      if (state.sub && p.sub !== state.sub) return false;
      if (state.q && (p.copy || !window.mfgMatch(p, state.q))) return false;   // 검색 : 검색 팝업과 같은 방식 · 같은 개수
      if (state.colors.length && state.colors.indexOf(p.color) < 0) return false;
      if (state.onlySale && !(p.sale < p.price)) return false;
      if (state.prices.length && !state.prices.some(function (r) { return p.sale >= r[0] && p.sale <= r[1]; })) return false;
      return true;
    });
    var rate = function (p) { return 1 - p.sale / p.price; };
    var by = {
      'new': function (a, b) { return a.order - b.order; },
      low: function (a, b) { return a.sale - b.sale || a.order - b.order; },
      high: function (a, b) { return b.sale - a.sale || a.order - b.order; },
      sale: function (a, b) { return rate(b) - rate(a) || a.order - b.order; }
    };
    return rows.sort(by[state.sort]);
  }
  function render() {
    var rows = list();
    grid.innerHTML = '';
    // 피처 이미지 : 맨 위 오른쪽 2x2 칸 (상품이 4개 이상일 때만 · 앞 상품 4개가 왼쪽 2x2 를 채움)
    if (tplFeature && rows.length >= 4 && !state.q) grid.appendChild(tplFeature.content.cloneNode(true));
    rows.forEach(function (p, i) {
      var li = card(p);
      li.style.animationDelay = Math.min(i % 8, 7) * 40 + 'ms';
      grid.appendChild(li);
      if (i + 1 === WIDE_AFTER && tplWide) grid.appendChild(tplWide.content.cloneNode(true));
      if (i + 1 === SPLIT_AFTER && tplSplit) { grid.appendChild(tplSplit.content.cloneNode(true)); bindSplit(); }
    });
    document.querySelector('.pl-count strong').textContent = rows.length;
    document.querySelector('.pl-empty').hidden = rows.length > 0;
    // 제목 · 칩 · 하단 버튼 문구
    var subTxt = state.sub || (state.cat === 'NEW' ? '신상품' : (state.cat || '전체상품'));
    if (state.q) subTxt = '‘' + state.q + '’ 검색 결과';
    document.querySelector('.pl-title-main').textContent = state.q ? '' : '여성';
    document.querySelector('.pl-title-sub').textContent = subTxt;
    document.querySelectorAll('.pl-chips button').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-cat') === state.cat); });
    document.querySelector('.pl-cat-cur').textContent = subTxt;
    var nf = state.colors.length + state.prices.length + (state.onlySale ? 1 : 0);
    var nEl = document.querySelector('.pl-filter-n');
    nEl.hidden = !nf; nEl.textContent = nf;
  }

  /* 반반 배너 : 왼쪽 상품 슬라이드 (메인 스플릿 슬라이드와 같은 방식)
     - 앞뒤에 복제 1장씩 → 끝↔처음 끊김 없이 이어짐 (복제에 도착하면 진짜 위치로 몰래 이동)
     - 자동 넘김 SPLIT_DELAY (화면에 보일 때만 · 마우스 올리면 멈춤) · 화살표 · 끌기/밀기 */
  var SPLIT_DELAY = 3500;
  var splitTimer, splitIO;
  function bindSplit() {
    var sp = grid.querySelector('.pl-split:last-child');
    if (!sp) return;
    var items = PRODUCTS.filter(function (p) { return !p.copy; }).slice(0, SPLIT_COUNT);
    var N = items.length;
    if (!N) return;
    var box = sp.querySelector('.pl-split-box');
    var vp = sp.querySelector('.pl-split-vp');
    var track = sp.querySelector('.pl-split-track');
    var slide = function (p, clone) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="#" class="pl-split-img"><img alt="" draggable="false"></a><a href="#" class="pl-split-name"></a><p class="pl-split-price"></p>';
      var im = li.querySelector('img'); im.src = p.imgs[0]; im.alt = clone ? '' : p.name;
      li.querySelector('.pl-split-name').textContent = p.name;
      var price = li.querySelector('.pl-split-price');
      if (p.sale < p.price) {
        price.innerHTML = '<del></del><em></em><strong></strong>';
        price.querySelector('del').textContent = won(p.price);
        price.querySelector('em').textContent = Math.round((1 - p.sale / p.price) * 100) + '%';
        price.querySelector('strong').textContent = won(p.sale);
      } else {
        price.innerHTML = '<strong></strong>';
        price.querySelector('strong').textContent = won(p.price);
      }
      if (clone) { li.setAttribute('aria-hidden', 'true'); li.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; }); }
      track.appendChild(li);
    };
    if (N > 1) slide(items[N - 1], true);
    items.forEach(function (p) { slide(p); });
    if (N > 1) slide(items[0], true);
    var pos = N > 1 ? 1 : 0;   // 복제 포함 위치 (1 ~ N 이 진짜 상품)
    var paint = function (anim, dx) {
      track.classList.toggle('is-anim', !!anim);
      track.style.transform = 'translate3d(' + (-pos * vp.clientWidth + (dx || 0)) + 'px,0,0)';
    };
    var fix = function () {   // 복제 칸이면 진짜 칸으로 몰래 이동
      if (N < 2) return;
      if (pos <= 0) { pos = N + pos; paint(false); }
      else if (pos >= N + 1) { pos = pos - N; paint(false); }
    };
    var go = function (p) {
      if (N < 2) return;
      var step = p - pos;
      fix(); void track.offsetWidth;
      pos = Math.max(0, Math.min(N + 1, pos + step));
      paint(true);
    };
    track.addEventListener('transitionend', function (e) { if (e.target === track) fix(); });
    sp.querySelector('.pl-split-prev').addEventListener('click', function () { go(pos - 1); auto(); });
    sp.querySelector('.pl-split-next').addEventListener('click', function () { go(pos + 1); auto(); });
    if (N < 2) sp.querySelector('.pl-split-arrows').hidden = true;
    // 자동 넘김 : 화면에 보일 때만 · 마우스 올리면 멈춤
    var hover = false, seen = false, drag = null, moved = false;
    var auto = function () {
      clearInterval(splitTimer);
      splitTimer = setInterval(function () { if (seen && !hover && !drag && !document.hidden) go(pos + 1); }, SPLIT_DELAY);
    };
    box.addEventListener('mouseenter', function () { hover = true; });
    box.addEventListener('mouseleave', function () { hover = false; });
    if (splitIO) splitIO.disconnect();
    if ('IntersectionObserver' in window) {
      splitIO = new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: 0.3 });
      splitIO.observe(sp);
    } else seen = true;
    // 끌기 / 밀기 : 손을 따라 움직이다 놓으면 가까운 상품으로
    vp.addEventListener('pointerdown', function (e) {
      if ((e.pointerType === 'mouse' && e.button !== 0) || N < 2) return;
      fix();
      drag = { x: e.clientX, t: performance.now() }; moved = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      vp.classList.add('is-dragging');
      paint(false, dx);
    });
    var release = function (e) {
      if (!drag) return;
      var dx = (e && e.clientX != null ? e.clientX : drag.x) - drag.x;
      var v = Math.abs(dx) / Math.max(1, performance.now() - drag.t);
      drag = null;
      vp.classList.remove('is-dragging');
      if (!moved) return;
      if (Math.abs(dx) > vp.clientWidth * 0.2 || v > 0.5) go(pos + (dx < 0 ? 1 : -1)); else paint(true);
      auto();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', function () { release(null); });
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });
    vp.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    window.addEventListener('resize', function () { paint(false); });
    paint(false);
    auto();
  }

  function setCat(cat, sub) {
    state.cat = cat; state.sub = sub || ''; state.q = '';   // 카테고리를 고르면 검색은 풀림
    render();
    var top = document.querySelector('.pl-head').getBoundingClientRect().top + window.scrollY - 92;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  /* ---------- 카테고리 칩 ---------- */
  document.querySelectorAll('.pl-chips button').forEach(function (b) {
    b.addEventListener('click', function () {   // 선택된 칩을 한 번 더 누르면 전체로
      var c = b.getAttribute('data-cat');
      setCat(state.cat === c && !state.sub ? '' : c, '');
    });
  });

  /* ---------- 보기 방식 (기본 4열 / 촘촘히 6열 · 모바일 2열 / 3열) ---------- */
  document.querySelectorAll('.pl-view button').forEach(function (b, k, all) {
    b.addEventListener('click', function () {
      all.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      grid.classList.toggle('is-dense', b.getAttribute('data-view') === 'dense');
    });
  });

  /* ---------- 정렬 ---------- */
  var sortBtn = document.querySelector('.pl-sort-btn');
  var sortList = document.getElementById('plSortList');
  var setSortOpen = function (open) {
    sortList.classList.toggle('is-open', open);
    sortBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  sortBtn.addEventListener('click', function (e) { e.stopPropagation(); setSortOpen(!sortList.classList.contains('is-open')); });
  sortList.querySelectorAll('button').forEach(function (b, k, all) {
    b.addEventListener('click', function () {
      all.forEach(function (x) { x.classList.toggle('is-on', x === b); });
      state.sort = b.getAttribute('data-sort');
      sortBtn.querySelector('span').textContent = b.textContent;
      setSortOpen(false);
      render();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.pl-sort')) setSortOpen(false); });

  /* ---------- 필터 (오른쪽 패널) : 고른 뒤 '상품 보기' 로 적용 ---------- */
  var filter = document.getElementById('plFilter');
  var filterBtn = document.querySelector('.pl-filter-btn');
  var colorWrap = filter.querySelector('.pl-colors');
  Object.keys(COLORS).forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<i></i><span></span>';
    b.querySelector('i').style.background = COLORS[c];
    b.querySelector('span').textContent = c;
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
    colorWrap.appendChild(b);
  });
  var setFilter = function (open) {
    filter.classList.toggle('is-open', open);
    filter.setAttribute('aria-hidden', open ? 'false' : 'true');
    filterBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) {   // 지금 적용된 값으로 다시 표시
      colorWrap.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', state.colors.indexOf(b.textContent) > -1 ? 'true' : 'false');
      });
      filter.querySelectorAll('.pl-prices input[value]').forEach(function (inp) {
        inp.checked = state.prices.some(function (r) { return r.join('-') === inp.value; });
      });
      filter.querySelector('.pl-only-sale').checked = state.onlySale;
    }
  };
  filterBtn.addEventListener('click', function () { setFilter(true); });
  filter.querySelector('.pl-filter-x').addEventListener('click', function () { setFilter(false); filterBtn.focus(); });
  filter.querySelector('.pl-filter-dim').addEventListener('click', function () { setFilter(false); });
  filter.querySelector('.pl-filter-reset').addEventListener('click', function () {
    colorWrap.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    filter.querySelectorAll('input').forEach(function (inp) { inp.checked = false; });
  });
  filter.querySelector('.pl-filter-apply').addEventListener('click', function () {
    state.colors = Array.prototype.filter.call(colorWrap.querySelectorAll('button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; })
      .map(function (b) { return b.textContent; });
    state.prices = Array.prototype.filter.call(filter.querySelectorAll('.pl-prices input[value]'), function (inp) { return inp.checked; })
      .map(function (inp) { return inp.value.split('-').map(Number); });
    state.onlySale = filter.querySelector('.pl-only-sale').checked;
    setFilter(false);
    render();
  });

  /* ---------- 카테고리 보기 (하단 검정 버튼 → 패널) ---------- */
  var cat = document.getElementById('plCat');
  var catBtn = cat.querySelector('.pl-cat-btn');
  var catPanel = cat.querySelector('.pl-cat-panel');
  var catTabs = cat.querySelector('.pl-cat-tabs');
  var catList = cat.querySelector('.pl-cat-list');
  var catTab = 0;
  var renderCatList = function () {
    var t = CATS[catTab];
    catList.innerHTML = '';
    var items = [{ txt: t.cat ? t.label + ' 전체' : '전체상품', sub: '' }].concat(t.subs.map(function (s) { return { txt: s, sub: s }; }));
    items.forEach(function (it) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = it.txt;
      if (state.cat === t.cat && state.sub === it.sub) b.classList.add('is-on');
      b.addEventListener('click', function () { setCatOpen(false); setCat(t.cat, it.sub); });
      li.appendChild(b);
      catList.appendChild(li);
    });
    catTabs.querySelectorAll('button').forEach(function (b, k) {
      var on = k === catTab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) catTabs.scrollTo({ left: Math.max(0, b.offsetLeft - (catTabs.clientWidth - b.offsetWidth) / 2), behavior: 'smooth' });
    });
  };
  CATS.forEach(function (t, k) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.textContent = t.label;
    b.addEventListener('click', function () { catTab = k; renderCatList(); });
    catTabs.appendChild(b);
  });
  var setCatOpen = function (open) {
    if (open) {   // 지금 보고 있는 카테고리의 탭으로 열기
      catTab = Math.max(0, CATS.map(function (t) { return t.cat; }).indexOf(state.cat));
      renderCatList();
    }
    cat.classList.toggle('is-open', open);
    catPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
    catBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  catBtn.addEventListener('click', function (e) { e.stopPropagation(); setCatOpen(true); });
  cat.querySelector('.pl-cat-x').addEventListener('click', function () { setCatOpen(false); catBtn.focus(); });
  catPanel.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { if (cat.classList.contains('is-open')) setCatOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (cat.classList.contains('is-open')) setCatOpen(false);
    if (filter.classList.contains('is-open')) setFilter(false);
    setSortOpen(false); closeSizes();
  });
  // 푸터가 화면에 보이면 버튼 숨김
  var footer = document.getElementById('fpFooter');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var seen = en[0].isIntersecting;
      cat.classList.toggle('is-away', seen);
      if (seen) setCatOpen(false);
    }).observe(footer);
  }

  /* ---------- 페이지 번호 (시안 : 번호만 바뀌고 맨 위로) ---------- */
  var pages = Array.prototype.slice.call(document.querySelectorAll('.pl-pager button:not(.pl-pager-arrow)'));
  var arrows = Array.prototype.slice.call(document.querySelectorAll('.pl-pager-arrow'));
  var page = 0;
  var setPage = function (k) {
    page = Math.max(0, Math.min(pages.length - 1, k));
    pages.forEach(function (b, j) {
      b.classList.toggle('is-on', j === page);
      if (j === page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    arrows.forEach(function (a) {   // 처음 · 이전 = 첫 페이지에서 / 다음 · 마지막 = 끝 페이지에서 흐리게
      var g = a.getAttribute('data-go');
      a.disabled = (g === 'first' || g === 'prev') ? page === 0 : page === pages.length - 1;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  pages.forEach(function (b, k) { b.addEventListener('click', function () { setPage(k); }); });
  arrows.forEach(function (a) {
    a.addEventListener('click', function () {
      var g = a.getAttribute('data-go');
      setPage(g === 'first' ? 0 : g === 'last' ? pages.length - 1 : page + (g === 'prev' ? -1 : 1));
    });
  });

  /* ---------- 최근 본 상품 (화면에 붙어 다님) ----------
     PC = 오른쪽 세로 바 · 3개 보임 · 화살표로 한 칸씩 넘김 / 모바일 = 동그란 버튼 → 아래 시트
     시안 : 처음엔 샘플 5개 · 목록에서 상품 이미지 · 상품명을 누르면 맨 앞에 추가 (최대 RV_MAX 개) */
  var RV_MAX = 10, RV_PAGE = 3;
  var recent = PRODUCTS.filter(function (p) { return !p.copy; }).slice(0, 5);
  var rv = document.getElementById('rv');
  if (rv) {
    var rvList = rv.querySelector('.rv-list'), rvCards = rv.querySelector('.rv-cards');
    var rvUp = rv.querySelector('.rv-up'), rvDown = rv.querySelector('.rv-down');
    var rvFab = rv.querySelector('.rv-fab'), rvSheet = rv.querySelector('.rv-sheet');
    var rvTop = 0;
    var rvTip = rv.querySelector('.rv-bar > .rv-tip');
    var rvTipHide = function () { rvTip.classList.remove('is-on'); };
    var rvPrice = function (el, p, full) {   // full = 원가까지 / 아니면 할인율 + 판매가
      if (p.sale < p.price) {
        el.innerHTML = (full ? '<del></del>' : '') + '<em></em><strong></strong>';
        if (full) el.querySelector('del').textContent = won(p.price);
        el.querySelector('em').textContent = Math.round((1 - p.sale / p.price) * 100) + '%';
        el.querySelector('strong').textContent = won(p.sale);
      } else {
        el.innerHTML = '<strong></strong>';
        el.querySelector('strong').textContent = won(p.price);
      }
    };
    var rvRender = function () {
      var n = recent.length;
      rv.hidden = !n;
      rv.querySelectorAll('.rv-count').forEach(function (el) { el.textContent = n; });
      if (!n) return;
      // PC 세로 바 : 전부 그려 두고 한 칸씩 밀기 (--top = 맨 위에 보이는 순서)
      rvList.innerHTML = '';
      recent.forEach(function (p) {
        var li = document.createElement('li');
        li.innerHTML = '<a href="#" class="rv-thumb"><img alt=""></a>';
        li.querySelector('img').src = p.imgs[0];
        li.querySelector('a').setAttribute('aria-label', p.name);
        // 마우스 올리면 왼쪽에 상품명 · 가격 (바 안에서 그 상품 높이에 맞춤)
        li.addEventListener('mouseenter', function () {
          rvTip.querySelector('.rv-tip-name').textContent = p.name;
          rvPrice(rvTip.querySelector('.rv-tip-price'), p);
          var b = rv.querySelector('.rv-bar').getBoundingClientRect(), r = li.getBoundingClientRect();
          rvTip.style.top = (r.top - b.top + r.height / 2) + 'px';
          rvTip.classList.add('is-on');
        });
        li.addEventListener('mouseleave', rvTipHide);
        rvList.appendChild(li);
      });
      rvPaint();
      // 모바일 버튼 · 시트
      rvFab.querySelector('img').src = recent[0].imgs[0];
      rvCards.innerHTML = '';
      recent.forEach(function (p) {
        var li = document.createElement('li');
        li.innerHTML = '<a href="#"><span class="rv-card-img"><img alt=""></span><span class="rv-card-name"></span><span class="rv-card-price"></span></a>';
        li.querySelector('img').src = p.imgs[0];
        li.querySelector('.rv-card-name').textContent = p.name;
        rvPrice(li.querySelector('.rv-card-price'), p, true);
        rvCards.appendChild(li);
      });
    };
    var rvAdd = function (p) {
      recent = recent.filter(function (r) { return r.name !== p.name; });
      recent.unshift(p);
      if (recent.length > RV_MAX) recent.length = RV_MAX;
      rvTop = 0;
      rvRender();
    };
    // 화살표 : 한 칸씩
    function rvPaint() {
      var n = recent.length;
      rvTop = Math.max(0, Math.min(rvTop, n - RV_PAGE));
      rvList.style.setProperty('--top', rvTop);
      rvUp.hidden = rvDown.hidden = n <= RV_PAGE;
      rvUp.disabled = rvTop === 0;
      rvDown.disabled = rvTop + RV_PAGE >= n;
    }
    rvUp.addEventListener('click', function () { rvTipHide(); rvTop -= 1; rvPaint(); });
    rvDown.addEventListener('click', function () { rvTipHide(); rvTop += 1; rvPaint(); });
    // 목록에서 상품 이미지 · 상품명을 누르면 최근 본 상품 맨 앞으로
    grid.addEventListener('click', function (e) {
      var a = e.target.closest('.pl-imgs a, .pl-name');
      var li = a && a.closest('.pl-item');
      if (!li) return;
      var name = li.getAttribute('data-name');
      var p = PRODUCTS.filter(function (q) { return q.name === name; })[0];
      if (p) rvAdd(p);
    });
    // 모바일 시트 열기 / 닫기 (바깥 어두운 곳 · 닫기 · ESC)
    var rvOpen = function (open) {
      rvSheet.classList.toggle('is-open', open);
      rvFab.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    rvFab.addEventListener('click', function () { rvOpen(!rvSheet.classList.contains('is-open')); });
    rv.querySelector('.rv-dim').addEventListener('click', function () { rvOpen(false); });
    rv.querySelector('.rv-close').addEventListener('click', function () { rvOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') rvOpen(false); });
    rvRender();
  }

  /* ---------- 안내 문구 ---------- */
  var toastEl = document.querySelector('.pl-toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  render();
})();
