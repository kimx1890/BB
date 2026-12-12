/* 주간 캘린더(WEEKLY VIEW) + ARCHIVE 목록 — 모두 meetings.js 목록을 근거로 링크를 정합니다.
   · 기본(3주 보기): 지난주·이번 주·다음 주 3칸, 요일 범위까지
   · 1년 보기: 그 해 52주를 한 화면에, 칸마다 그 주 월요일 날짜 */
(function () {
  var STORE_KEY = 'bb-week-view';
  var SMALL_OFFSETS = [-7, 0, 7];
  var WD = '일월화수목금토';
  var MEETINGS = (window.__MEETINGS || []).filter(function (mt) { return mt && mt.date && mt.page; });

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

  // ── 3주 보기: 페이지에 있는 3칸을 링크/현재/자료없음으로 ──
  var smallCells = smallList.querySelectorAll('.week-cell');
  SMALL_OFFSETS.forEach(function (offset, i) {
    var cell = smallCells[i];
    if (!cell) return;
    var d = mondayOf(offset);
    // 달 묶음 색: 1·4·7·10월 A / 2·5·8·11월 B / 3·6·9·12월 C (그 주 월요일 기준)
    cell.classList.add(['mg-a', 'mg-b', 'mg-c'][d.getUTCMonth() % 3]);
    if (offset === 0) { cell.setAttribute('aria-current', 'page'); return; }   // 지금 보는 주 — 링크 아님
    var href = hrefFor(d);
    if (!href) { cell.classList.add('is-empty'); return; }                      // 자료 없음 — 링크 아님
    var a = document.createElement('a');
    a.className = cell.className + ' is-link';
    a.href = href;
    a.innerHTML = cell.innerHTML;   // 라벨·날짜·범위를 지금 모양 그대로
    cell.parentNode.replaceChild(a, cell);
  });

  // ── 1년 보기: 그 해 월요일 52칸 ──
  var first = new Date(Date.UTC(year, 0, 1));
  first.setUTCDate(first.getUTCDate() + ((8 - first.getUTCDay()) % 7));        // 그 해 첫 월요일
  var last = new Date(Date.UTC(year, 11, 31));
  last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() + 6) % 7));           // 그 해 마지막 월요일

  var yearWrap = document.createElement('div');
  yearWrap.className = 'week-year-wrap';
  yearWrap.hidden = true;
  var grid = document.createElement('div');
  grid.className = 'week-year';
  grid.setAttribute('aria-label', year + '년 52주 달력');

  var prevMonth = -1;
  for (var d = first; d <= last; d.setUTCDate(d.getUTCDate() + 7)) {
    var mo = new Date(d);
    var su = new Date(d); su.setUTCDate(su.getUTCDate() + 6);   // 그 주 일요일
    var isCurrent = iso(mo) === iso(base);
    var isPast = mo < base;
    var hasPage = !!hrefFor(mo);
    var href = isCurrent ? null : hrefFor(mo);
    var label = long(mo) + ' — ' + long(su) + (hasPage ? ' · 회의자료 있음' : '');

    var el = document.createElement(href ? 'a' : 'div');
    // 달 묶음 색: 1·4·7·10월 A / 2·5·8·11월 B / 3·6·9·12월 C
    var monthGroup = ['mg-a', 'mg-b', 'mg-c'][mo.getUTCMonth() % 3];
    el.className = 'wk-y ' + monthGroup + (isCurrent ? ' is-current' : '') + (isPast && !isCurrent ? ' is-past' : '') + (hasPage ? ' has-material' : '');
    el.title = label;
    if (href) { el.href = href; el.setAttribute('aria-label', label); }
    if (isCurrent) el.setAttribute('aria-current', 'page');

    var monthMark = mo.getUTCMonth() !== prevMonth ? (mo.getUTCMonth() + 1) + '월' : '';
    prevMonth = mo.getUTCMonth();
    el.innerHTML = '<span class="wk-m">' + monthMark + '</span>' +
      '<span class="wk-d">' + short(mo) + '</span>' +
      (hasPage ? '<span class="wk-dot" aria-hidden="true"></span>' : '');
    grid.appendChild(el);
  }

  var legend = document.createElement('p');
  legend.className = 'week-year-legend';
  legend.innerHTML = '<span class="wk-dot" aria-hidden="true"></span>' + year + '년 · 점이 있는 주는 회의자료가 있습니다';

  yearWrap.appendChild(grid);
  yearWrap.appendChild(legend);
  smallList.parentNode.insertBefore(yearWrap, smallList.nextSibling);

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
      if (mt.date === here) {
        return '<div class="item"><span>' + dateText + '</span><span>지금 보고 있는 회의</span></div>';
      }
      var name = (mt.label || '').split('/ ')[1] || '회의 자료';
      return '<div class="item"><span>' + dateText + '</span><a class="arch-link" href="' +
        new URL(mt.page, root).href + '">' + name + ' · 지난 회의 보기 →</a></div>';
    }).join('');
  }

  // ── 보기 전환 (선택은 이 브라우저에 기억) ──
  var head = timeline.querySelector('.week-timeline-head');
  var sw = document.createElement('div');
  sw.className = 'week-view-switch';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', '주간 달력 보기 방식');
  var buttons = {};
  [['small', '3주 보기', '지난주·이번 주·다음 주'], ['year', '1년 보기', year + '년 52주 한 화면']].forEach(function (b) {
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

  function setView(view, save) {
    timeline.setAttribute('data-view', view);
    buttons.small.setAttribute('aria-pressed', String(view === 'small'));
    buttons.year.setAttribute('aria-pressed', String(view === 'year'));
    yearWrap.hidden = view !== 'year';
    if (save) { try { localStorage.setItem(STORE_KEY, view); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) {}
  setView(saved === 'year' ? 'year' : 'small', false);
})();
