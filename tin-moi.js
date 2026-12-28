// Trang Tin tức: lọc chuyên mục, reel xem thử khi rê chuột, trình xem reel dọc
(() => {
  const yen = matchMedia('(prefers-reduced-motion:reduce)').matches, $$ = (s, g = document) => [...g.querySelectorAll(s)], $ = (s, g = document) => g.querySelector(s);
  const tt = $('[data-tt]'), x = $('.tt-x'); if (!x) return;
  if (tt) {
  const nut = $$('.loc button', tt), bai = $$('.dong .ti', tt);
  nut.forEach(b => b.onclick = () => { const c = b.dataset.loc; nut.forEach(n => { n.classList.toggle('mo', n === b); n.setAttribute('aria-pressed', n === b); }); tt.classList.toggle('dang', !!c); bai.forEach(a => a.hidden = !!c && a.dataset.c !== c); const y = tt.getBoundingClientRect().top; if (y < -40) scrollTo({ top: scrollY + y - 60, behavior: yen ? 'auto' : 'smooth' }); });
  }
  const ray = $('.ray'), di = n => ray.scrollBy({ left: n * innerWidth * .7, behavior: yen ? 'auto' : 'smooth' }); $('[data-lui]').onclick = () => di(-1); $('[data-toi]').onclick = () => di(1);
  // xem thử
  const thu = a => { let v = $('video', a); if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = a.getAttribute('href'); v.onplaying = () => a.classList.add('chay'); $('img', a).after(v); } v.play().catch(() => {}); }, nghi = a => { const v = $('video', a); if (v) { v.pause(); a.classList.remove('chay'); } };
  const R = $$('a.rl[data-reel]'), chuot = matchMedia('(hover:hover)').matches;
  if (chuot) R.forEach(a => { a.addEventListener('pointerenter', () => thu(a)); a.addEventListener('pointerleave', () => nghi(a)); });
  // hai video hậu trường và clip mưa núi tự chạy khi vào khung hình
  if (!yen && $('.tt-h [data-tu]')) new IntersectionObserver(es => es.forEach(e => { const t = e.target; if (t.tagName === 'VIDEO') e.isIntersecting ? t.play().catch(() => {}) : t.pause(); else e.isIntersecting ? thu(t) : nghi(t); }), { threshold: .4 }).observe($('.tt-h [data-tu]'));
  if (!yen) { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? thu(e.target) : nghi(e.target)), { threshold: .6 }); $$('.hv-r').forEach(a => io.observe(a)); if (!chuot) $$('.chen .rl:first-child').forEach(a => io.observe(a)); }
  // trình xem dọc
  const cot = $('.cot', x), o = $$('[data-r]', x), tieng = $('.tieng', x); let cam = true;
  const io = new IntersectionObserver(es => es.forEach(e => { const v = $('video', e.target); if (e.isIntersecting && x.open) { if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } if (!v.src) v.src = v.dataset.src; v.muted = cam; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else { v.pause(); } }), { root: cot, threshold: .6 }); o.forEach(d => io.observe(d));
  const mo = i => { $$('[data-poster]', x).forEach((v, k) => { if (Math.abs(k - i) < 4) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } }); x.showModal(); document.documentElement.style.overflow = 'hidden'; cot.scrollTo({ top: o[i].offsetTop, behavior: 'instant' }); const v = $('video', o[i]); if (!v.src) v.src = v.dataset.src; v.muted = cam; v.play().catch(() => {}); };
  R.forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); mo(+a.dataset.reel); }));
  $('.dong-x', x).onclick = () => x.close(); x.addEventListener('close', () => { document.documentElement.style.overflow = ''; $$('video', x).forEach(v => v.pause()); });
  tieng.onclick = () => { cam = !cam; tieng.textContent = cam ? 'Bật tiếng' : 'Tắt tiếng'; tieng.setAttribute('aria-pressed', !cam); $$('video', x).forEach(v => v.muted = cam); };
  $$('video', x).forEach(v => v.onclick = () => v.paused ? v.play() : v.pause()); cot.onclick = e => { if (e.target.dataset.r) x.close(); };
  x.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); cot.scrollBy({ top: d * cot.clientHeight, behavior: yen ? 'auto' : 'smooth' }); } });
})();
