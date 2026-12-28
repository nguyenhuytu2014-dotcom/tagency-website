// Trang Về chúng tôi: núi trôi theo cuộn, bốn nơi ghi hình, chữ sáng dần, mặt trời đi qua sáu mốc
(() => {
  const yen = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
  const m = $('[data-gt-m]'), n = $('[data-gt-n]'), h = $('[data-gt-h]'); if (!h) return;
  if (n) {
    const b = $$('button', n), f = $$('figure', n); let i = 0, giu = false, thay = false, hen;
    const dat = () => { clearTimeout(hen); if (thay && !giu && !yen) hen = setTimeout(() => mo((i + 1) % b.length), 3200); };
    const mo = k => { i = k; b.forEach((x, j) => x.classList.toggle('mo', j === k)); f.forEach((x, j) => x.classList.toggle('mo', j === k)); dat(); };
    b.forEach((x, j) => { x.onclick = () => { giu = true; mo(j); }; x.onpointerenter = e => { if (e.pointerType === 'mouse') { giu = true; mo(j); } }; x.onpointerleave = () => { giu = false; dat(); }; });
    new IntersectionObserver(([e]) => { thay = e.isIntersecting; dat(); }, { threshold: .2 }).observe(n); mo(0);
  }
  // tầm nhìn, sứ mệnh: từng chữ sáng lên khi cuộn tới
  const chu = yen ? [] : $$('.gt-v p').map(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); return [p, $$('span', p)]; });
  const anh = $$('.anh img', h), li = $$('li', h), nut = $$('nav button', h), sun = $('.cung i', h), cung = $('.cung', h); let cu = 0, cho = false;
  const ve = () => {
    cho = false; const H = innerHeight;
    if (m && !yen) m.style.setProperty('--c', Math.min(1, scrollY / H).toFixed(3));
    for (const [p, s] of chu) { const r = p.getBoundingClientRect(), t = (H * .86 - r.top) / (H * .42 + r.height * .5); s.forEach((x, i) => x.classList.toggle('s', i / s.length < t)); }
    const r = h.getBoundingClientRect(), t = Math.max(0, Math.min(1, -r.top / (r.height - H))), k = Math.min(5, Math.floor(t * 6)), x = .06 + t * .88, y = 2 * x * (1 - x) * (-100) + (116 * ((1 - x) ** 2 + x * x));
    sun.style.transform = `translate(${(x * cung.offsetWidth).toFixed(1)}px,${(y / 120 * cung.offsetHeight).toFixed(1)}px)`;
    if (k !== cu) { [anh, li, nut].forEach(a => a.forEach((e, j) => e.classList.toggle('mo', j === k))); cu = k; }
  };
  const goi = () => { if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi); ve();
  nut.forEach((b, i) => b.onclick = () => { const r = h.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .5) / 6, behavior: yen ? 'auto' : 'smooth' }); });
})();
