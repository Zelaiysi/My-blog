/**
 * 归档页交互：排序、标签筛选、排除标签、只看有标签、按年份折叠
 * 渐进增强：无 JS 时按 Hugo 默认倒序展示，控件隐藏。
 */
(function () {
  var root = document.querySelector('[data-archive]');
  if (!root) return;

  var sortBtn = document.querySelector('[data-sort-toggle]');
  var includeSel = document.querySelector('[data-filter-tag]');
  var excludeSel = document.querySelector('[data-exclude-tag]');
  var taggedOnly = document.querySelector('[data-filter-tagged]');
  var resetBtn = document.querySelector('[data-filter-reset]');
  var emptyTip = document.querySelector('[data-archive-empty]');
  var KEY = 'archive-order';

  function tagsOf(item) {
    return (item.getAttribute('data-tags') || '').split(/\s+/).filter(Boolean);
  }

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

  /* ---------- 筛选与折叠 ---------- */
  function filtersActive() {
    return (includeSel && includeSel.value) ||
      (excludeSel && excludeSel.value) ||
      (taggedOnly && taggedOnly.checked);
  }

  function applyFilters() {
    var include = includeSel ? includeSel.value : '';
    var exclude = excludeSel ? excludeSel.value : '';
    var onlyTagged = taggedOnly ? taggedOnly.checked : false;
    var anyVisible = false;

    root.querySelectorAll('.year-group').forEach(function (group) {
      var visible = 0;
      group.querySelectorAll('.post-item').forEach(function (item) {
        var tags = tagsOf(item);
        var ok = true;
        if (include && tags.indexOf(include) === -1) ok = false;
        if (exclude && tags.indexOf(exclude) !== -1) ok = false;
        if (onlyTagged && tags.length === 0) ok = false;
        item.classList.toggle('is-hidden', !ok);
        if (ok) visible++;
      });

      group.classList.toggle('is-empty', visible === 0);
      if (visible > 0) anyVisible = true;

      // 有筛选条件时自动展开有结果的年份组
      if (filtersActive() && visible > 0) {
        group.classList.remove('is-collapsed');
        var title = group.querySelector('.year-title');
        if (title) title.setAttribute('aria-expanded', 'true');
      }
    });

    if (emptyTip) emptyTip.hidden = anyVisible;
    if (resetBtn) resetBtn.hidden = !filtersActive();
  }

  /* ---------- 事件绑定 ---------- */
  if (sortBtn) {
    sortBtn.addEventListener('click', function () {
      applyOrder(sortBtn.getAttribute('data-order') === 'asc' ? 'desc' : 'asc');
    });
  }

  [includeSel, excludeSel, taggedOnly].forEach(function (el) {
    if (el) el.addEventListener('change', applyFilters);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (includeSel) includeSel.value = '';
      if (excludeSel) excludeSel.value = '';
      if (taggedOnly) taggedOnly.checked = false;
      applyFilters();
    });
  }

  // 点击年份标题折叠/展开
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

  // 初始化：给年份标题补上可折叠语义（仅在本页有 JS 时生效）
  root.querySelectorAll('.year-title').forEach(function (title) {
    title.setAttribute('role', 'button');
    title.setAttribute('tabindex', '0');
    title.setAttribute('aria-expanded', 'true');
  });

  applyOrder(currentOrder());
  applyFilters();
})();