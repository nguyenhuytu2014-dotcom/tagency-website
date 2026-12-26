// Trang AI Marketing: chuyển bước của bài đăng mẫu
(() => {
  const ban = document.querySelector('.aim-ban'); if (!ban) return;
  const tab = [...ban.querySelectorAll('[role=tab]')], trang = [...ban.querySelectorAll('[role=tabpanel]')];
  const mo = (i, focus) => {
    ban.dataset.buoc = i;
    tab.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    trang.forEach((p, k) => { p.hidden = k !== i; });
    if (focus) tab[i].focus();
  };
  tab.forEach((t, i) => {
    t.addEventListener('click', () => mo(i));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); mo((i + d + tab.length) % tab.length, true); }
    });
  });
})();
