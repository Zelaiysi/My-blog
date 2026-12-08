/**
 * 归档页交互：排序、多选标签筛选、多选排除、只看有标签、按年份折叠
 * 渐进增强：无 JS 时按 Hugo 默认倒序展示全部文章，控件隐藏。
 */
(function () {
  var root = document.querySelector('[data-archive]');
  if (!root) return;

  var sortBtn = document.querySelector('[data-sort-toggle]');
  var toolbar = document.querySelector('[data-archive-toolbar]');
  var includeWrap = document.querySelector('[data-filter-tags]');
  var excludeWrap = document.querySelector('[data-exclude-tags]');
  var taggedBtn = document.querySelector('[data-filter-tagged]');
  var resetBtn = document.querySelector('[data-filter-reset]');
  var emptyTip = document.querySelector('[data-archive-empty]');
  var KEY = 'archive-order';

  var includeSet = {};
  var excludeSet = {};
  var onlyTagged = false;

  function norm(value) {
    try { return decodeURIComponent(value); } catch (e) { return value; }
  }
  function tagsOf(item) {
    return (item.getAttribute('data-tags') || '').split(/\s+/).filter(Boolean).map(norm);
  }
  function chipsIn(wrap) {
    return wrap ? Array.prototype.slice.call(wrap.querySelectorAll('.chip')) : [];
  }
  function setOf(obj) { return Object.keys(obj); }

  /* ---------- 排序 ---------- */
  function currentOrder() {
    var param = new URLSearchParams(window.location.search).get('sort');
    if (param === 'asc' || param === 'desc') return param;
    try {
      var saved = window.localStorage.getItem(KEY);
      if (saved === 'asc' || saved === 'desc') return saved;
    } catch (e) { /* 忽略 */ }
    return 'desc';
  }

  function applyOrder(order) {
    var desc = order === 'desc';
    var groups = Array.prototype.slice.call(root.querySelectorAll('.year-group'));
    groups.sort(function (a, b) {
      var ya = parseInt(a.getAttribute('data-year'), 10) || 0;
      var yb = parseInt(b.getAttribute('data-year'), 10) || 0;
      return desc ? yb - ya : ya - yb;
    });
    groups.forEach(function (group) {
      var list = group.querySelector('.post-list');
      var items = Array.prototype.slice.call(list.querySelectorAll('.post-item'));
      items.sort(function (x, y) {
        var dx = x.querySelector('time').getAttribute('datetime') || '';
        var dy = y.querySelector('time').getAttribute('datetime') || '';
        return desc ? dy.localeCompare(dx) : dx.localeCompare(dy);
      });
      items.forEach(function (item) { list.appendChild(item); });
      root.appendChild(group);
    });
    if (sortBtn) {
      sortBtn.textContent = desc ? '时间 ↓ 倒序' : '时间 ↑ 正序';
      sortBtn.setAttribute('aria-pressed', String(!desc));
      sortBtn.setAttribute('data-order', order);
      sortBtn.hidden = false;
    }
    try { window.localStorage.setItem(KEY, order); } catch (e) {}
  }

  /* ---------- 筛选 ---------- */
  function filtersActive() {
    return setOf(includeSet).length > 0 || setOf(excludeSet).length > 0 || onlyTagged;
  }

  function syncChips(wrap, set) {
    chipsIn(wrap).forEach(function (chip) {
      var active = !!set[norm(chip.getAttribute('data-tag'))];
      chip.setAttribute('aria-pressed', String(active));
    });
    chipsIn(wrap).forEach(function (chip) {
      if (set[norm(chip.getAttribute('data-tag'))]) chip.classList.add('is-active');
      else chip.classList.remove('is-active');
    });
  }

  function applyFilters() {
    var inc = setOf(includeSet);
    var exc = setOf(excludeSet);
    var anyVisible = false;

    root.querySelectorAll('.year-group').forEach(function (group) {
      var visible = 0;
      group.querySelectorAll('.post-item').forEach(function (item) {
        var tags = tagsOf(item);
        var ok = true;
        if (inc.length && !inc.some(function (t) { return tags.indexOf(t) !== -1; })) ok = false;
        if (ok && exc.length && exc.some(function (t) { return tags.indexOf(t) !== -1; })) ok = false;
        if (ok && onlyTagged && tags.length === 0) ok = false;
        item.classList.toggle('is-hidden', !ok);
        if (ok) visible++;
      });

      group.classList.toggle('is-empty', visible === 0);
      if (visible > 0) anyVisible = true;
      if (filtersActive() && visible > 0) {
        group.classList.remove('is-collapsed');
        var title = group.querySelector('.year-title');
        if (title) title.setAttribute('aria-expanded', 'true');
      }
    });

    syncChips(includeWrap, includeSet);
    syncChips(excludeWrap, excludeSet);
    if (taggedBtn) {
      taggedBtn.setAttribute('aria-pressed', String(onlyTagged));
      taggedBtn.classList.toggle('is-active', onlyTagged);
    }
    if (emptyTip) emptyTip.hidden = anyVisible;
    if (resetBtn) resetBtn.hidden = !filtersActive();
  }

  function toggleFromWrap(wrap, set, chip) {
    var key = norm(chip.getAttribute('data-tag'));
    if (set[key]) delete set[key];
    else set[key] = true;
    // 同一个标签不能同时出现在“标签”和“排除”里
    var other = (wrap === includeWrap) ? excludeSet : includeSet;
    if (set[key] && other[key]) delete other[key];
    applyFilters();
  }

  /* ---------- URL 参数恢复 ---------- */
  function readParams() {
    var params = new URLSearchParams(window.location.search);
    ['tags', 'exclude'].forEach(function (name) {
      var raw = params.get(name);
      if (!raw) return;
      raw.split(',').forEach(function (v) {
        v = norm(v.trim());
        if (!v) return;
        if (name === 'tags') includeSet[v] = true;
        else excludeSet[v] = true;
      });
    });
  }

  /* ---------- 初始化 ---------- */
  chipsIn(includeWrap).forEach(function (chip) {
    chip.addEventListener('click', function () { toggleFromWrap(includeWrap, includeSet, chip); });
  });
  chipsIn(excludeWrap).forEach(function (chip) {
    chip.addEventListener('click', function () { toggleFromWrap(excludeWrap, excludeSet, chip); });
  });
  if (taggedBtn) {
    taggedBtn.addEventListener('click', function () {
      onlyTagged = !onlyTagged;
      applyFilters();
    });
  }
  if (sortBtn) {
    sortBtn.addEventListener('click', function () {
      applyOrder(sortBtn.getAttribute('data-order') === 'asc' ? 'desc' : 'asc');
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      includeSet = {};
      excludeSet = {};
      onlyTagged = false;
      applyFilters();
    });
  }

  root.querySelectorAll('.year-title').forEach(function (title) {
    title.setAttribute('role', 'button');
    title.setAttribute('tabindex', '0');
    title.setAttribute('aria-expanded', 'true');
  });
  root.addEventListener('click', function (e) {
    var title = e.target.closest('.year-title');
    if (!title) return;
    var group = title.closest('.year-group');
    if (!group) return;
    group.classList.toggle('is-collapsed');
    title.setAttribute('aria-expanded', String(!group.classList.contains('is-collapsed')));
  });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var title = e.target.closest('.year-title');
    if (!title) return;
    e.preventDefault();
    title.click();
  });

  readParams();
  applyOrder(currentOrder());
  applyFilters();
  if (toolbar) toolbar.hidden = false;
})();