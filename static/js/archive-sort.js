/**
 * 归档页排序：时间倒序 / 正序切换（渐进增强）
 * 无 JS 时页面按 Hugo 默认（倒序）展示，排序按钮默认隐藏。
 */
(function () {
  var root = document.querySelector('[data-archive]');
  var btn = document.querySelector('[data-sort-toggle]');
  if (!root || !btn) return;

  var KEY = 'archive-order';

  function currentOrder() {
    var param = new URLSearchParams(window.location.search).get('sort');
    if (param === 'asc' || param === 'desc') return param;
    try {
      var saved = window.localStorage.getItem(KEY);
      if (saved === 'asc' || saved === 'desc') return saved;
    } catch (e) { /* 隐私模式忽略 */ }
    return 'desc';
  }

  function apply(order) {
    var desc = order === 'desc';
    var groups = Array.prototype.slice.call(root.querySelectorAll('.year-group'));
    groups.sort(function (a, b) {
      var ya = parseInt(a.getAttribute('data-year'), 10);
      var yb = parseInt(b.getAttribute('data-year'), 10);
      return desc ? yb - ya : ya - yb;
    });

    groups.forEach(function (group) {
      var list = group.querySelector('.post-list');
      var items = Array.prototype.slice.call(list.querySelectorAll('.post-item'));
      items.sort(function (x, y) {
        var dx = x.querySelector('time').getAttribute('datetime');
        var dy = y.querySelector('time').getAttribute('datetime');
        return desc ? dy.localeCompare(dx) : dx.localeCompare(dy);
      });
      items.forEach(function (item) { list.appendChild(item); });
      root.appendChild(group);
    });

    btn.textContent = desc ? '时间 ↓ 倒序' : '时间 ↑ 正序';
    btn.setAttribute('aria-pressed', String(!desc));
    btn.setAttribute('data-order', order);
    try { window.localStorage.setItem(KEY, order); } catch (e) {}
  }

  apply(currentOrder());
  btn.hidden = false;
  btn.addEventListener('click', function () {
    apply(btn.getAttribute('data-order') === 'asc' ? 'desc' : 'asc');
  });
})();