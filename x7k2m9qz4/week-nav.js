/* 주간 캘린더(WEEKLY VIEW) + 학사일정 1년 보기 + ARCHIVE 목록
   ─ 3주 보기·1년 보기 달력 칸은 2026-12-12 이전(커밋 b860525) 모습 그대로입니다.
   · 기본(3주 보기): 지난주·이번 주·다음 주 3칸, 칸 아래에 그 주 학사일정
   · 학사일정 1년 보기: 3주 보기 옆의 [2026] [2027] 버튼으로 그 해 12개월 학사일정
   · 회의자료가 있는 주는 날짜 배지에 점이 붙고, 누르면 그 주 회의자료로 갑니다.
   학사일정 원문은 academic-calendar.js(window.__ACADEMIC)에 있습니다. */
(function () {
  var STORE_KEY = 'bb-week-view';
  var STORE_YEAR = 'bb-year-view';
  var SMALL_OFFSETS = [-7, 0, 7];
  var WD = '일월화수목금토';
  var MEETINGS = (window.__MEETINGS || []).filter(function (mt) { return mt && mt.date && mt.page; });
  var ACAD = window.__ACADEMIC || {};
  var YEARS = Object.keys(ACAD).filter(function (y) { return ACAD[y] && ACAD[y].items && ACAD[y].items.length; }).sort();

  // ── 상단 고정 머리글 높이를 재어 앵커 여백(--hdr-h)에 넘깁니다 ──
  //    머리글이 모바일에서 여러 줄로 늘어나도 #overview·#voc 같은 이동 지점이 가리지 않게.
  var hdr = document.querySelector('header');
  function syncHeaderHeight() {
    if (!hdr) return;
    document.documentElement.style.setProperty('--hdr-h', hdr.offsetHeight + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);
  window.addEventListener('orientationchange', syncHeaderHeight);
  if (window.ResizeObserver) { try { new ResizeObserver(syncHeaderHeight).observe(hdr); } catch (e) {} }
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    try { document.fonts.ready.then(syncHeaderHeight); } catch (e) {}
  }

  var section = document.getElementById('overview');
  var timeline = document.querySelector('.week-timeline');
  var smallList = timeline && timeline.querySelector('.week-list');
  if (!section || !timeline || !smallList) return;

  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(section.getAttribute('data-meeting-date') || '');
  if (!m) return;

  var base = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  base.setUTCDate(base.getUTCDate() - ((base.getUTCDay() + 6) % 7)); // 그 주 월요일
  var year = base.getUTCFullYear();

  var self = document.currentScript;
  var root;
  try { root = new URL('.', self && self.src ? self.src : location.href); }
  catch (e) { root = new URL('.', location.href); }

  var pad = function (n) { return String(n).padStart(2, '0'); };
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function parseIso(s) {
    var p = s.split('-');
    return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  }
  function mondayOfIso(s) {
    var d = parseIso(s);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d;
  }
  function short(d) { return pad(d.getUTCMonth() + 1) + '.' + pad(d.getUTCDate()); }
  function long(d) {
    return (d.getUTCFullYear() !== year ? d.getUTCFullYear() + '년 ' : '') +
      (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일(' + WD[d.getUTCDay()] + ')';
  }
  function mondayOf(offset) { var d = new Date(base); d.setUTCDate(d.getUTCDate() + offset); return d; }
  function hrefFor(d) {
    var key = iso(d);
    for (var i = 0; i < MEETINGS.length; i++) {
      if (MEETINGS[i].date === key) return new URL(MEETINGS[i].page, root).href;
    }
    return null;
  }

  // ── 학사일정: 날짜(시작일)를 그 주 월요일로 묶습니다 ──
  var ALL_ITEMS = [];
  YEARS.forEach(function (y) {
    ACAD[y].items.forEach(function (it) {
      ALL_ITEMS.push({ y: y, start: it.start, date: it.date, title: it.title });
    });
  });
  ALL_ITEMS.sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });
  var WEEK_ITEMS = {};
  ALL_ITEMS.forEach(function (it) {
    var k = iso(mondayOfIso(it.start));
    (WEEK_ITEMS[k] || (WEEK_ITEMS[k] = [])).push(it);
  });
  // 연도별 월 → 주(월요일) 목록
  function mondaysOfMonth(y, mo) {
    var d = new Date(Date.UTC(y, mo, 1));
    var dow = (d.getUTCDay() + 6) % 7;                 // 0=월 … 6=일
    if (dow) d.setUTCDate(d.getUTCDate() + (7 - dow)); // 그 달 첫 월요일
    var out = [];
    while (d.getUTCMonth() === mo) { out.push(new Date(d)); d.setUTCDate(d.getUTCDate() + 7); }
    return out;
  }

  // ── 3주 보기: 페이지에 있는 3칸을 링크/현재/자료없음으로 ──
  var smallCells = smallList.querySelectorAll('.week-cell');
  SMALL_OFFSETS.forEach(function (offset, i) {
    var cell = smallCells[i];
    if (!cell) return;
    var d = mondayOf(offset);
    var weekEnd = new Date(d); weekEnd.setUTCDate(weekEnd.getUTCDate() + 6);
    var items = WEEK_ITEMS[iso(d)] || [];
    if (items.length) {
      var ac = document.createElement('div');
      ac.className = 'week-ac';
      ac.innerHTML = '<span class="week-ac-h">학사일정</span>' + items.map(function (it) {
        return '<span class="week-ac-it"><b>' + it.date + '</b> ' + it.title + '</span>';
      }).join('');
      cell.appendChild(ac);
    }
    if (offset === 0) { cell.setAttribute('aria-current', 'page'); return; }   // 지금 보는 주 — 링크 아님
    var href = hrefFor(d);
    if (!href) { cell.classList.add('is-empty'); return; }                      // 자료 없음 — 링크 아님
    var a = document.createElement('a');
    a.className = cell.className + ' is-link';
    a.href = href;
    a.innerHTML = cell.innerHTML;   // 라벨·날짜·범위·학사일정을 지금 모양 그대로
    cell.parentNode.replaceChild(a, cell);
  });

  // ── 3주 보기 옆 연도 버튼 + 학사일정 1년 보기 ──
  var row = document.createElement('div');
  row.className = 'cal-row';
  var main = document.createElement('div');
  main.className = 'cal-main';
  smallList.parentNode.insertBefore(row, smallList);
  main.appendChild(smallList);
  row.appendChild(main);

  var panels = {};
  function buildYearPanel(y) {
    var wrap = document.createElement('div');
    wrap.className = 'ac-year-wrap';
    wrap.hidden = true;
    var grid = document.createElement('div');
    grid.className = 'ac-year';
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', ACAD[y].label + ' 학사일정');

    for (var mo = 0; mo < 12; mo++) {
      var sec = document.createElement('section');
      sec.className = 'ac-m';
      var h = document.createElement('h3');
      h.className = 'ac-h';
      h.textContent = (mo + 1) + '월';
      sec.appendChild(h);

      var ol = document.createElement('ol');
      ol.className = 'ac-weeks';
      mondaysOfMonth(+y, mo).forEach(function (mon) {
        var items = WEEK_ITEMS[iso(mon)] || [];
        var isCurrent = iso(mon) === iso(base);
        var matUrl = hrefFor(mon);            // 그 주 회의자료 (현재 주는 링크 없이 점만)
        var href = isCurrent ? null : matUrl;
        var li = document.createElement('li');
        li.className = 'ac-week' + (items.length ? '' : ' is-empty') +
          (isCurrent ? ' is-current' : '') + (matUrl ? ' has-mat' : '');
        if (isCurrent) li.setAttribute('aria-current', 'date');

        var badge;
        if (href) {
          badge = document.createElement('a');
          badge.href = href;
          badge.setAttribute('aria-label', long(mon) + ' 주 회의자료 보기');
        } else {
          badge = document.createElement('span');
        }
        badge.className = 'ac-badge';
        badge.textContent = String(mon.getUTCDate());
        li.appendChild(badge);

        var box = document.createElement('div');
        box.className = 'ac-its';
        items.forEach(function (it) {
          var p = document.createElement('p');
          p.className = 'ac-it';
          var dt = document.createElement('span');
          dt.className = 'ac-d';
          dt.textContent = it.date;
          var nm = document.createElement('span');
          nm.className = 'ac-n';
          nm.textContent = it.title;
          p.appendChild(dt);
          p.appendChild(nm);
          box.appendChild(p);
        });
        li.appendChild(box);
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      grid.appendChild(sec);
    }

    var legend = document.createElement('p');
    legend.className = 'ac-legend';
    legend.innerHTML = '<span class="ac-legend-dot" aria-hidden="true"></span>' + y + '년 · 동그라미 숫자는 그 주 월요일 · ' +
      '점이 있는 주는 회의자료가 있습니다 · 학사일정은 학교 홈페이지 기준';
    wrap.appendChild(grid);
    wrap.appendChild(legend);
    return wrap;
  }

  // 연도 버튼은 3주 보기 캘린더 오른쪽 옆, 한 줄로 나란히
  var rail = document.createElement('div');
  rail.className = 'cal-rail';
  rail.setAttribute('role', 'group');
  rail.setAttribute('aria-label', '학사일정 1년 보기 연도');
  var yearButtons = {};
  YEARS.forEach(function (y) {
    var panel = buildYearPanel(y);
    panels[y] = panel;
    main.appendChild(panel);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-year-btn';
    btn.textContent = y;
    btn.title = ACAD[y].label + ' 학사일정 1년 보기';
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      var sameYear = currentView === 'year' && currentYear === y;
      if (sameYear) { setView('small', true); return; }   // 같은 연도를 다시 누르면 3주 보기로
      setYear(y);
      setView('year', true);
    });
    rail.appendChild(btn);
    yearButtons[y] = btn;
  });
  row.appendChild(rail);

  // ── ARCHIVE 목록: meetings.js 기준 ──
  var archiveList = document.getElementById('archive-list');
  if (archiveList && MEETINGS.length) {
    var here = iso(base);
    archiveList.innerHTML = MEETINGS.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    }).map(function (mt) {
      var p = mt.date.split('-');
      var dd = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
      var dateText = p[0] + '. ' + p[1] + '. ' + p[2] + ' / ' + WD[dd.getUTCDay()] + '요일';
      var href = new URL(mt.page, root).href;
      // 날짜 자체가 그 회의 보고서로 가는 링크, 오른쪽은 링크 없는 골자 요약
      var note = mt.summary || (mt.label || '').split('/ ')[1] || '회의 자료';
      return '<div class="item"><a class="arch-link" href="' + href + '"' +
        (mt.date === here ? ' aria-current="page"' : '') + '>' + dateText +
        '</a><span>' + note + '</span></div>';
    }).join('');
  }

  // ── 보기 전환 (선택은 이 브라우저에 기억) ──
  var head = timeline.querySelector('.week-timeline-head');
  var sw = document.createElement('div');
  sw.className = 'week-view-switch';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', '주간 달력 보기 방식');
  var buttons = {};
  [['small', '3주 보기', '지난주·이번 주·다음 주'], ['year', '1년 보기', '학사일정 12개월']].forEach(function (b) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = b[1];
    btn.title = b[2];
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () { setView(b[0], true); });
    sw.appendChild(btn);
    buttons[b[0]] = btn;
  });
  if (head) {
    var yearLabel = head.querySelector('.year');
    if (yearLabel) yearLabel.style.marginLeft = 'auto';
    head.appendChild(sw);
  } else {
    timeline.insertBefore(sw, smallList);
  }

  var currentView = 'small';
  var currentYear = YEARS.indexOf(String(year)) !== -1 ? String(year) : (YEARS[YEARS.length - 1] || String(year));

  function setYear(y) {
    if (!panels[y]) return;
    currentYear = y;
    YEARS.forEach(function (k) { panels[k].hidden = !(currentView === 'year' && k === y); });
    if (head) {
      var yl = head.querySelector('.year');
      if (yl) yl.textContent = (ACAD[y] && ACAD[y].label) ? ACAD[y].label : y;
    }
  }

  function setView(view, save) {
    currentView = view;
    timeline.setAttribute('data-view', view);
    buttons.small.setAttribute('aria-pressed', String(view === 'small'));
    buttons.year.setAttribute('aria-pressed', String(view === 'year'));
    YEARS.forEach(function (k) {
      panels[k].hidden = !(view === 'year' && k === currentYear);
      yearButtons[k].setAttribute('aria-pressed', String(view === 'year' && k === currentYear));
    });
    if (head) {
      var yl = head.querySelector('.year');
      if (yl) yl.textContent = view === 'year' ? ((ACAD[currentYear] || {}).label || currentYear) : String(year);
    }
    if (save) {
      try { localStorage.setItem(STORE_KEY, view); localStorage.setItem(STORE_YEAR, currentYear); } catch (e) {}
    }
  }

  var savedYear = null;
  try { savedYear = localStorage.getItem(STORE_YEAR); } catch (e) {}
  if (savedYear && panels[savedYear]) currentYear = savedYear;
  var saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) {}
  setView(saved === 'year' ? 'year' : 'small', false);
})();
