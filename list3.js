/* =========================================================
   상품 목록 페이지 (list3.html)
   - PRODUCTS 배열로 상품 카드를 그림 → 상품 8개 / 16개 뒤에 중간 배너(template) 자동 삽입
   - 카테고리 칩 · 카테고리 보기 패널 · 필터 · 정렬 · 보기 방식 · 이미지 넘김 · SIZE
   - 상단 메뉴 · 팝업 · 모바일 메뉴 · 푸터는 style3.js 가 담당
   ========================================================= */
(function () {
  'use strict';

  /* 상품 (시안용 임시 데이터 · 이름/가격 임시)
     imgs  : 첫 장 = 목록 이미지, 나머지 = 넘겨 보는 이미지
     cat   : 1단 카테고리 (칩 · 패널 탭과 같은 이름) / sub : 세부 카테고리 (패널 목록과 같은 이름)
     color : 필터 컬러 이름 (COLORS 의 키) / badge : 이미지 왼쪽 위 작은 글씨 (없으면 비움) */
  var PRODUCTS = [
    { imgs: ['img/W_THUMB_01.jpg', 'img/W.jpg'], name: 'CLASSIC LOGO WOOL CARDIGAN charcoal', price: 159000, sale: 151050, cat: '아우터', sub: '가디건', color: '차콜', badge: 'NEW' },
    { imgs: ['img/PD01.jpg', 'img/main01.jpg'], name: 'CLASSIC LOGO LONG SLEEVE T-SHIRT white', price: 69000, sale: 55200, cat: '상의', sub: '티셔츠', color: '화이트' },
    { imgs: ['img/W_THUMB_02.jpg', 'img/main09.jpg'], name: 'COTTON WIDE CHINO PANTS khaki brown', price: 129000, sale: 122550, cat: '하의', sub: '팬츠', color: '브라운', badge: 'NEW' },
    { imgs: ['img/PD04.jpg', 'img/main05.jpg'], name: 'CLASSIC LOGO EMBROIDERY SWEATSHIRT navy', price: 109000, sale: 76300, cat: '상의', sub: '스웻셔츠 & 후디', color: '네이비' },
    { imgs: ['img/D_THUMB_02.jpg', 'img/D.jpg'], name: 'SIDE PANEL FLARE DENIM PANTS blue', price: 149000, sale: 149000, cat: '하의', sub: '팬츠', color: '블루', badge: 'NEW' },
    { imgs: ['img/PD02.jpg', 'img/main04.jpg'], name: 'STRIPE LOGO SHIRT blue', price: 119000, sale: 83300, cat: '상의', sub: '셔츠', color: '블루' },
    { imgs: ['img/M_THUMB_01.jpg', 'img/M.jpg'], name: 'STRIPE LOGO HOODIE ZIP-UP grey', price: 139000, sale: 132050, cat: '아우터', sub: '집업', color: '그레이' },
    { imgs: ['img/PD03.jpg', 'img/main02.jpg'], name: 'SWEAT LONG SKIRT navy', price: 99000, sale: 79200, cat: '하의', sub: '스커트 & 드레스', color: '네이비' },
    { imgs: ['img/W_THUMB_03.jpg', 'img/W.jpg'], name: 'CLASSIC LOGO LONG SLEEVE T-SHIRT ivory', price: 69000, sale: 69000, cat: '상의', sub: '티셔츠', color: '화이트' },
    { imgs: ['img/PD05.jpg', 'img/main05.jpg'], name: 'LOGO HALF ZIP-UP SWEATSHIRT brown', price: 129000, sale: 103200, cat: '상의', sub: '스웻셔츠 & 후디', color: '브라운' },
    { imgs: ['img/M_THUMB_02.jpg', 'img/main08.jpg'], name: 'COTTON WIDE CHINO PANTS navy', price: 129000, sale: 122550, cat: '하의', sub: '팬츠', color: '네이비' },
    { imgs: ['img/PD04.jpg', 'img/main01.jpg'], name: 'LOGO KNIT CARDIGAN navy', price: 149000, sale: 119200, cat: '아우터', sub: '가디건', color: '네이비' }
  ];
  // 시안용 : 위 12개를 반복해서 24개로 채움 (실제 데이터 연결 시 삭제)
  for (var r = 0; PRODUCTS.length < 24; r++) {
    var base = PRODUCTS[r % 12], copy = {};
    for (var key in base) copy[key] = base[key];
    copy.badge = '';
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
  var EDIT_AFTER = 16;   // 에디토리얼 위치 (상품 몇 개 뒤)

  var grid = document.getElementById('plGrid');
  if (!grid) return;
  var won = function (n) { return n.toLocaleString('ko-KR') + '원'; };
  var CHEV = '<svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg>';

  /* 상태 : 카테고리 · 세부 · 정렬 · 필터 */
  var state = { cat: '', sub: '', sort: 'new', colors: [], prices: [], onlySale: false };

  /* ---------- 상품 카드 ---------- */
  function card(p) {
    var li = document.createElement('li');
    li.className = 'pl-item';
    var imgs = p.imgs.map(function () { return '<a href="#" tabindex="-1"><img alt="" loading="lazy" draggable="false"></a>'; }).join('');
    var dots = p.imgs.length > 1 ? '<span class="pl-dots">' + p.imgs.map(function (_, k) { return '<i' + (k ? '' : ' class="is-on"') + '></i>'; }).join('') + '</span>' : '';
    li.innerHTML =
      '<div class="pl-thumb">' +
        '<div class="pl-imgs">' + imgs + '</div>' + dots +
        '<span class="pl-badge"></span>' +
        '<div class="pl-sizes" role="group" aria-label="사이즈 선택"></div>' +
        '<button type="button" class="pl-size-btn" aria-expanded="false">SIZE' + CHEV + '</button>' +
      '</div>' +
      '<div class="pl-info"><a href="#" class="pl-name"></a><p class="pl-price"></p></div>';
    li.querySelectorAll('.pl-imgs img').forEach(function (im, k) { im.src = p.imgs[k]; });
    li.querySelector('.pl-badge').textContent = p.badge || '';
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
    bindImgs(li);
    return li;
  }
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
  var tplEdit = document.getElementById('tplEdit');
  var tplFeature = document.getElementById('tplFeature');
  function list() {
    var rows = PRODUCTS.filter(function (p) {
      if (state.cat === 'NEW' ? p.badge !== 'NEW' : (state.cat && p.cat !== state.cat)) return false;   // NEW = 신상품 뱃지
      if (state.sub && p.sub !== state.sub) return false;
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
    if (tplFeature && rows.length >= 4) grid.appendChild(tplFeature.content.cloneNode(true));
    rows.forEach(function (p, i) {
      var li = card(p);
      li.style.animationDelay = Math.min(i % 8, 7) * 40 + 'ms';
      grid.appendChild(li);
      if (i + 1 === EDIT_AFTER && tplEdit) { grid.appendChild(tplEdit.content.cloneNode(true)); bindEdit(); }
    });
    document.querySelector('.pl-count strong').textContent = rows.length;
    document.querySelector('.pl-empty').hidden = rows.length > 0;
    // 제목 · 칩 · 하단 버튼 문구
    var subTxt = state.sub || (state.cat === 'NEW' ? '신상품' : (state.cat || '전체상품'));
    document.querySelector('.pl-title-sub').textContent = subTxt;
    document.querySelectorAll('.pl-chips button').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-cat') === state.cat); });
    document.querySelector('.pl-cat-cur').textContent = subTxt;
    var nf = state.colors.length + state.prices.length + (state.onlySale ? 1 : 0);
    var nEl = document.querySelector('.pl-filter-n');
    nEl.hidden = !nf; nEl.textContent = nf;
  }

  /* 에디토리얼 : 오른쪽 = 지금 룩 크게 / 왼쪽 아래 = 룩 썸네일 줄
     - 화살표 · 썸네일 클릭 · 좌우로 밀기(마우스 · 손가락)로 넘김, 끝 ↔ 처음 이어짐
     - 큰 룩만 제자리에서 살짝 사라졌다가 다음 이미지로 나타남 (자동 넘김 없음) */
  function bindEdit() {
    var ed = grid.querySelector('.pl-edit:last-child');
    if (!ed) return;
    var looks = Array.prototype.map.call(ed.querySelectorAll('.pl-edit-looks li'), function (li) {
      var spots = Array.prototype.map.call(li.querySelectorAll('i'), function (i) {   // 옷마다 + 버튼
        return { x: +i.getAttribute('data-x'), y: +i.getAttribute('data-y'), name: i.getAttribute('data-name'), price: i.getAttribute('data-price'), href: i.getAttribute('data-href') || '#' };
      });
      return { img: li.getAttribute('data-img'), name: li.getAttribute('data-name'), price: li.getAttribute('data-price'), spots: spots };
    });
    var N = looks.length;
    if (!N) return;
    var stage = ed.querySelector('.pl-edit-stage');
    var cap = ed.querySelector('.pl-edit-cap');
    var cur = 0, capT, swapT;
    looks.forEach(function (lk) { new Image().src = lk.img; });   // 미리 불러와서 바뀔 때 깜빡임 없게
    // 큰 룩 자리 (지금 룩 하나)
    var slots = [0].map(function (d) {
      var el = document.createElement('div');
      el.className = 'pl-edit-look ' + (d === 0 ? 'is-cur' : d < 0 ? 'is-prev' : 'is-next');
      el.innerHTML = '<img alt="" draggable="false">';
      if (d) el.setAttribute('aria-hidden', 'true');
      el.addEventListener('click', function () { if (!moved && d) go(cur + d); });
      stage.appendChild(el);
      return { d: d, el: el, img: el.querySelector('img') };
    });
    // 옷마다 + 버튼 : 지금 룩 위에 그림 · 누르면(PC 는 올려도) 상품명 · 가격 태그 → 누르면 상품으로
    var PLUS = '<svg viewBox="0 0 12 12"><path d="M6 1.5v9M1.5 6h9"/></svg>';
    var closeHot = function (except) {
      ed.querySelectorAll('.pl-hot.is-open').forEach(function (h) {
        if (h === except) return;
        h.classList.remove('is-open'); h.querySelector('.pl-hot-btn').setAttribute('aria-expanded', 'false');
      });
    };
    var drawHot = function (el, lk) {
      el.querySelectorAll('.pl-hot').forEach(function (h) { h.remove(); });
      (lk.spots || []).forEach(function (s) {
        var h = document.createElement('div');
        h.className = 'pl-hot' + (s.x > 55 ? ' is-left' : '');   // 오른쪽 옷은 태그를 왼쪽으로
        h.style.left = s.x + '%'; h.style.top = s.y + '%';
        h.innerHTML = '<button type="button" class="pl-hot-btn" aria-expanded="false">' + PLUS + '</button>' +
          '<a class="pl-hot-tag"><b></b><span></span></a>';
        var btn = h.querySelector('.pl-hot-btn'), tag = h.querySelector('.pl-hot-tag');
        btn.setAttribute('aria-label', s.name + ' 상품 보기');
        tag.href = s.href;
        tag.querySelector('b').textContent = s.name;
        tag.querySelector('span').textContent = s.price;
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var open = !h.classList.contains('is-open');
          closeHot(h);
          h.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        h.addEventListener('pointerdown', function (e) { e.stopPropagation(); });   // + · 태그 누를 땐 밀기로 안 넘어가게
        el.appendChild(h);
      });
    };
    document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.pl-hot')) closeHot(); });
    // which : 'side' = 양옆만 / 'cur' = 가운데만 / 없으면 전부
    // 왼쪽 아래 썸네일 줄 : 전체 룩 가로 나열 · 지금 룩 = 아래 검정 줄 · 누르면 그 룩으로
    var thumbs = document.createElement('ul');
    thumbs.className = 'pl-edit-thumbs';
    var tBtns = looks.map(function (lk, k) {
      var li = document.createElement('li');
      li.innerHTML = '<button type="button"><img alt="" draggable="false"></button>';
      var b = li.querySelector('button');
      b.querySelector('img').src = lk.img;
      b.setAttribute('aria-label', (k + 1) + '번째 룩 : ' + lk.name);
      b.addEventListener('click', function () { if (k !== cur) go(k); });
      thumbs.appendChild(li);
      return b;
    });
    ed.appendChild(thumbs);
    var markThumb = function () {
      tBtns.forEach(function (b, k) {
        var on = k === cur;
        b.classList.toggle('is-on', on);
        if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      // 지금 썸네일이 줄 안에 보이게 (줄 안에서만 옆으로 스크롤)
      var b = tBtns[cur].parentNode;
      thumbs.scrollTo({ left: b.offsetLeft - (thumbs.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    };
    var fill = function (which) {
      slots.forEach(function (s) {
        if (which === 'side' && !s.d) return;
        if (which === 'cur' && s.d) return;
        var lk = looks[((cur + s.d) % N + N) % N];
        s.img.src = lk.img;
        s.img.alt = s.d ? '' : lk.name;
        if (!s.d) drawHot(s.el, lk);
      });
    };
    var paint = function (first) {
      clearTimeout(swapT);
      markThumb();
      if (first) { fill(); return; }
      stage.classList.add('is-swap');                  // 큰 룩만 살짝 사라짐
      swapT = setTimeout(function () {
        fill('cur');
        stage.classList.remove('is-swap');             // 다음 이미지로 나타남
      }, 350);
    };
    var setCap = function (first) {
      var lk = looks[cur];
      var apply = function () {
        cap.querySelector('.pl-edit-name').textContent = lk.name;
        cap.querySelector('.pl-edit-price').textContent = lk.price;
        cap.classList.remove('is-out');
      };
      clearTimeout(capT);
      if (first) { apply(); return; }
      cap.classList.add('is-out');
      capT = setTimeout(apply, 350);
    };
    var go = function (k) {
      cur = ((k % N) + N) % N;
      paint();
      setCap();
    };
    ed.querySelector('.pl-edit-prev').addEventListener('click', function () { go(cur - 1); });
    ed.querySelector('.pl-edit-next').addEventListener('click', function () { go(cur + 1); });

    // 좌우로 밀기 : 40px 이상 밀면 넘김 (밀고 난 직후의 클릭은 무시)
    var sx = null, moved = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      sx = e.clientX; moved = false;
    });
    stage.addEventListener('pointermove', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 8) moved = true; });
    var end = function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      setTimeout(function () { moved = false; }, 0);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', function () { sx = null; moved = false; });

    paint(true);
    setCap(true);
  }

  function setCat(cat, sub) {
    state.cat = cat; state.sub = sub || '';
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
  var arrows = document.querySelectorAll('.pl-pager-arrow');
  var page = 0;
  var setPage = function (k) {
    page = Math.max(0, Math.min(pages.length - 1, k));
    pages.forEach(function (b, j) {
      b.classList.toggle('is-on', j === page);
      if (j === page) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    arrows[0].disabled = page === 0;
    arrows[1].disabled = page === pages.length - 1;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  pages.forEach(function (b, k) { b.addEventListener('click', function () { setPage(k); }); });
  arrows[0].addEventListener('click', function () { setPage(page - 1); });
  arrows[1].addEventListener('click', function () { setPage(page + 1); });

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
