/* SeatPlan - classroom seating chart. */
(function (root) {
  'use strict';

  var MIN_ROWS = 1, MAX_ROWS = 10, MIN_COLS = 1, MAX_COLS = 10;

  function parseNames(text) {
    if (!text) return [];
    return text.split(/\r?\n/).map(function (line) {
      return line.replace(/\s+/g, ' ').trim();
    }).filter(function (line) { return line.length > 0; });
  }

  function buildSeats(names, count) {
    var seats = [], i;
    for (i = 0; i < count; i++) seats.push(names[i] || null);
    return seats;
  }

  function swap(seats, a, b) {
    var out = seats.slice();
    if (a < 0 || b < 0 || a >= out.length || b >= out.length || a === b) return out;
    var tmp = out[a];
    out[a] = out[b];
    out[b] = tmp;
    return out;
  }

  /* Shuffles the students between the seats that are already taken,
     so empty seats stay where they are. */
  function shuffleSeats(seats, random) {
    var rnd = random || Math.random;
    var out = seats.slice();
    var taken = [];
    out.forEach(function (name, i) { if (name) taken.push(i); });
    for (var k = taken.length - 1; k > 0; k--) {
      var j = Math.floor(rnd() * (k + 1));
      var tmp = out[taken[k]];
      out[taken[k]] = out[taken[j]];
      out[taken[j]] = tmp;
    }
    return out;
  }

  function countSeats(seats) {
    return seats.filter(function (s) { return !!s; }).length;
  }

  function resize(seats, count) {
    var out = seats.slice(0, count);
    while (out.length < count) out.push(null);
    return out;
  }

  var Api = {
    MIN_ROWS: MIN_ROWS, MAX_ROWS: MAX_ROWS, MIN_COLS: MIN_COLS, MAX_COLS: MAX_COLS,
    parseNames: parseNames, buildSeats: buildSeats, swap: swap,
    shuffleSeats: shuffleSeats, countSeats: countSeats, resize: resize
  };
  root.SeatPlan = Api;
  if (typeof module !== 'undefined' && module.exports) module.exports = Api;

  if (typeof document === 'undefined') return;
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('grid')) return;
    start();
  });

  var TEXT = {
    ar: {
      name: 'مقاعد', tag: 'توزيع مقاعد الفصل', students: 'الطلاب',
      placeholder: 'اسم في كل سطر',
      namesHint: 'الصق أسماء الطلاب، اسم واحد في كل سطر.',
      rows: 'صفوف', cols: 'أعمدة', shuffle: 'خلط المقاعد', print: 'طباعة',
      clear: 'مسح', board: 'السبورة', tapHint: 'اضغط على مقعدين لتبديل الطالبين.',
      byline: 'إنشاء أحمد سيد', lang: 'EN', dir: 'rtl',
      shuffled: 'تم خلط المقاعد', cleared: 'تم مسح المقاعد', empty: 'مقعد فاضي'
    },
    en: {
      name: 'SeatPlan', tag: 'Classroom seating chart', students: 'Students',
      placeholder: 'One name per line',
      namesHint: 'Paste the class list, one name per line.',
      rows: 'Rows', cols: 'Columns', shuffle: 'Shuffle seats', print: 'Print',
      clear: 'Clear', board: 'Board', tapHint: 'Tap two seats to swap the students.',
      byline: 'Built by Ahmed Sayed', lang: 'ع', dir: 'ltr',
      shuffled: 'Seats shuffled', cleared: 'Seats cleared', empty: 'Empty seat'
    }
  };

  var state = { lang: 'ar', rows: 4, cols: 5, names: '', seats: [] };
  var selected = -1;
  var STORE = 'seatplan.v1';
  var lastSwapped = -1;

  function $(id) { return document.getElementById(id); }
  function t() { return TEXT[state.lang]; }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        lang: state.lang, rows: state.rows, cols: state.cols,
        names: state.names, seats: state.seats
      }));
    } catch (e) { /* private mode */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return false;
      var saved = JSON.parse(raw);
      if (saved.lang === 'ar' || saved.lang === 'en') state.lang = saved.lang;
      if (typeof saved.rows === 'number') state.rows = clamp(saved.rows, MIN_ROWS, MAX_ROWS);
      if (typeof saved.cols === 'number') state.cols = clamp(saved.cols, MIN_COLS, MAX_COLS);
      if (typeof saved.names === 'string') state.names = saved.names;
      if (Array.isArray(saved.seats)) state.seats = saved.seats;
      return true;
    } catch (e) { return false; }
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function start() {
    load();
    if (!state.seats.length) {
      state.seats = buildSeats(parseNames(state.names), state.rows * state.cols);
    }
    $('names').value = state.names;
    bind();
    renderAll();
  }

  function bind() {
    $('langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      save(); renderAll();
    });
    $('names').addEventListener('input', function () {
      state.names = $('names').value;
      state.seats = buildSeats(parseNames(state.names), state.rows * state.cols);
      selected = -1;
      save(); renderAll();
    });
    $('rowsMinus').addEventListener('click', function () { setSize(state.rows - 1, state.cols); });
    $('rowsPlus').addEventListener('click', function () { setSize(state.rows + 1, state.cols); });
    $('colsMinus').addEventListener('click', function () { setSize(state.rows, state.cols - 1); });
    $('colsPlus').addEventListener('click', function () { setSize(state.rows, state.cols + 1); });
    $('shuffleBtn').addEventListener('click', function () {
      state.seats = shuffleSeats(state.seats);
      selected = -1; lastSwapped = -1;
      save(); renderAll(); toast(t().shuffled);
    });
    $('printBtn').addEventListener('click', function () { root.print(); });
    $('clearBtn').addEventListener('click', function () {
      state.seats = state.seats.map(function () { return null; });
      selected = -1; lastSwapped = -1;
      save(); renderAll(); toast(t().cleared);
    });
  }

  function setSize(rows, cols) {
    rows = clamp(rows, MIN_ROWS, MAX_ROWS);
    cols = clamp(cols, MIN_COLS, MAX_COLS);
    if (rows === state.rows && cols === state.cols) return;
    var names = state.seats.filter(function (s) { return !!s; });
    state.rows = rows; state.cols = cols;
    state.seats = buildSeats(names, rows * cols);
    selected = -1; lastSwapped = -1;
    save(); renderAll();
  }

  function pickSeat(index) {
    if (selected === -1) {
      selected = index;
      renderGrid();
      return;
    }
    if (selected === index) {
      selected = -1;
      renderGrid();
      return;
    }
    state.seats = swap(state.seats, selected, index);
    lastSwapped = index;
    selected = -1;
    save();
    renderGrid();
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1500);
  }

  function renderAll() {
    var tr = t();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = tr.dir;
    $('appName').textContent = tr.name;
    $('appTag').textContent = tr.tag;
    $('langBtn').textContent = tr.lang;
    $('studentsTitle').textContent = tr.students;
    $('names').placeholder = tr.placeholder;
    $('namesHint').textContent = tr.namesHint;
    $('rowsLabel').textContent = tr.rows;
    $('colsLabel').textContent = tr.cols;
    $('shuffleBtn').textContent = tr.shuffle;
    $('printBtn').textContent = tr.print;
    $('clearBtn').textContent = tr.clear;
    $('boardLabel').textContent = tr.board;
    $('tapHint').textContent = tr.tapHint;
    $('byline').textContent = tr.byline;
    $('studentCount').textContent = String(parseNames(state.names).length);
    $('rowsValue').textContent = String(state.rows);
    $('colsValue').textContent = String(state.cols);
    renderGrid();
  }

  function renderGrid() {
    var grid = $('grid');
    grid.style.gridTemplateColumns = 'repeat(' + state.cols + ', minmax(0, 1fr))';
    var html = '';
    for (var i = 0; i < state.seats.length; i++) {
      var name = state.seats[i];
      var cls = 'seat';
      if (!name) cls += ' is-empty';
      if (i === selected) cls += ' is-selected';
      if (i === lastSwapped) cls += ' is-swapped';
      html += '<button type="button" class="' + cls + '" data-i="' + i + '"' +
        ' aria-label="' + (name ? name : t().empty) + '">' +
        '<span class="n">' + (i + 1) + '</span>' +
        '<span>' + (name ? escapeHtml(name) : '—') + '</span>' +
        '</button>';
    }
    grid.innerHTML = html;
    Array.prototype.forEach.call(grid.querySelectorAll('.seat'), function (el) {
      el.addEventListener('click', function () {
        pickSeat(parseInt(el.getAttribute('data-i'), 10));
      });
    });
    lastSwapped = -1;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})(typeof window !== 'undefined' ? window : this);
