/* Trang /profile: lật trang, chuyển phần, toàn màn hình, phóng to trên điện thoại. Không có JS vẫn cuộn xem được. */
(() => {
  const $ = s => document.querySelector(s);
  const view = $('.pf-view'), track = $('.pf-track'); if (!track) return;
  const pages = [...track.children], chaps = [...document.querySelectorAll('.pf-chaps a')], bar = $('.pf-chaps');
  const prev = $('.pf-prev'), next = $('.pf-next'), count = $('.pf-count'), full = $('.pf-full');
  const phone0 = matchMedia('(max-width:900px)'), phone = { matches: false }, calm = matchMedia('(prefers-reduced-motion:reduce)');
  let cur = 0;
  const warm = i => { const im = pages[i] && pages[i].querySelector('img'); if (im) im.loading = 'eager'; };
  const paint = i => {
    cur = i; count.textContent = (i + 1) + ' / ' + pages.length;
    prev.disabled = i === 0; next.disabled = i === pages.length - 1;
    let on = chaps[0]; chaps.forEach(c => { if (+c.dataset.i <= i) on = c; });
    chaps.forEach(c => { c.classList.toggle('on', c === on); if (c === on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
    bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    if (!phone.matches) { warm(i + 1); warm(i + 2); }
  };
  const go = (i, jump) => {
    i = Math.max(0, Math.min(pages.length - 1, i)); warm(i);
    if (phone.matches) pages[i].scrollIntoView({ block: 'start' });
    else track.scrollTo({ left: i * track.clientWidth, behavior: jump || calm.matches ? 'auto' : 'smooth' });
    paint(i);
  };
  let t;
  track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { if (!phone.matches) paint(Math.round(track.scrollLeft / track.clientWidth)); }, 120); }, { passive: true });
  // Điện thoại: đánh dấu phần đang đọc khi cuộn dọc
  const io = new IntersectionObserver(es => { if (phone.matches) es.forEach(e => { if (e.isIntersecting) paint(pages.indexOf(e.target)); }); }, { rootMargin: '-45% 0px -54% 0px' });
  pages.forEach(p => io.observe(p));
  prev.onclick = () => go(cur - 1); next.onclick = () => go(cur + 1);
  chaps.forEach(c => c.addEventListener('click', e => { e.preventDefault(); go(+c.dataset.i, true); history.replaceState(null, '', c.hash); }));
  document.addEventListener('keydown', e => {
    if (phone.matches || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const r = view.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight - 200) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  const toggle = () => document.fullscreenElement ? document.exitFullscreen() : view.requestFullscreen && view.requestFullscreen();
  if (!view.requestFullscreen) full.hidden = true;
  full.onclick = toggle;
  const keep = () => { if (!phone.matches) track.scrollTo({ left: cur * track.clientWidth, behavior: 'auto' }); };
  document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình'; requestAnimationFrame(keep); });
  addEventListener('resize', keep);
  const zoom = $('.pf-zoom'), big = zoom.querySelector('img');
  track.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (!phone0.matches && view.requestFullscreen) { e.preventDefault(); toggle(); return; }
    if (!zoom.showModal) return; // trình duyệt cũ: mở thẳng ảnh lớn
    e.preventDefault(); big.src = a.href; big.alt = a.querySelector('img').alt; zoom.showModal(); zoom.querySelector('.pf-pan').scrollLeft = 0;
  });
  zoom.querySelector('.pf-close').onclick = () => zoom.close();
  $('[data-pf-dl]').addEventListener('click', e => { if (window.__tgSend) window.__tgSend({ e: 'tai-file', l: e.currentTarget.getAttribute('href').split('/').pop() }); });
  const at = chaps.find(c => c.hash === location.hash);
  if (at && !phone.matches) { go(+at.dataset.i, true); view.scrollIntoView(); } else paint(0);
})();
