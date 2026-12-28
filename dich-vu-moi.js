// Trang Dịch vụ: màn mở sáng từng mảnh, bảng nối việc cần làm với dịch vụ
(() => {
  const yen = matchMedia('(prefers-reduced-motion:reduce)').matches, m = document.querySelector('.sv-m');
  if (m) {
    const nav = m.querySelector('.sv-i'), a = [...nav.querySelectorAll('a')], lop = [...m.querySelectorAll('.lop')], k = m.querySelector('.sv-k'); let i = 0, giu = false, thay = true, hen = 0;
    const dat = () => { clearTimeout(hen); if (!yen && thay && !giu) hen = setTimeout(() => mo((i + 1) % 6), 2800); };
    const mo = n => { i = n; a.forEach((x, j) => x.classList.toggle('mo', j === n)); lop.forEach((x, j) => x.classList.toggle('mo', j === n)); dat(); };
    const nam = g => { giu = g; nav.classList.toggle('giu', g); dat(); };
    a.forEach((x, j) => { x.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { nam(true); mo(j); } }); x.addEventListener('focus', () => { nam(true); mo(j); }); x.addEventListener('blur', () => nam(false)); });
    nav.addEventListener('pointerleave', () => nam(false));
    new IntersectionObserver(([e]) => { thay = e.isIntersecting; dat(); }, { threshold: .15 }).observe(m);
    if (!yen && matchMedia('(hover:hover) and (min-width:761px)').matches) m.addEventListener('pointermove', e => { k.style.setProperty('--px', (-(e.clientX / innerWidth - .5) * 22).toFixed(1) + 'px'); k.style.setProperty('--py', (-(e.clientY / innerHeight - .5) * 14).toFixed(1) + 'px'); });
  }
  const b = document.querySelector('[data-noi]');
  if (b) {
    const vb = b.querySelector('.vb'), svg = b.querySelector('.vd'), L = [...b.querySelectorAll('.vl>li')], R = [...b.querySelectorAll('.vr>li')]; let nay = 0;
    const ve = () => {
      const o = vb.getBoundingClientRect(); let s = '';
      L.forEach((l, i) => { const r = l.getBoundingClientRect(), x = r.right - o.left + 14, y = r.top + r.height / 2 - o.top; s += `<circle data-i="${i}" cx="${x}" cy="${y}" r="4"/>`;
        l.dataset.no.split(' ').forEach(k => { const q = R.find(e => e.dataset.k === k).getBoundingClientRect(), u = q.left - o.left - 12, v = q.top + q.height / 2 - o.top, g = (u - x) * .5; s += `<path data-i="${i}" pathLength="1" d="M${x} ${y}C${x + g} ${y} ${u - g} ${v} ${u} ${v}"/>`; }); });
      svg.innerHTML = s; to();
    };
    const to = () => { L.forEach((l, i) => l.classList.toggle('mo', i === nay)); const n = L[nay].dataset.no.split(' '); R.forEach(r => r.classList.toggle('mo', n.includes(r.dataset.k))); svg.querySelectorAll('[data-i]').forEach(p => p.classList.toggle('mo', +p.dataset.i === nay)); };
    L.forEach((l, i) => { const f = () => { if (nay !== i) { nay = i; to(); } }; l.addEventListener('pointerenter', f); l.addEventListener('focusin', f); l.addEventListener('click', e => { if (!e.target.closest('a') && getComputedStyle(svg).display !== 'none') l.querySelector('a').click(); }); });
    new ResizeObserver(ve).observe(vb); document.fonts?.ready.then(ve);
  }
})();
