// Hai màn 3D trang chủ: chữ T và mặt trời. Video dựng bằng Blender, chỉ chạy khi nằm trong màn hình.
(() => {
  const yen = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const kep = x => Math.max(0, Math.min(1, x)), em = (a, b, x) => { x = kep((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const t = document.querySelector('[data-chu-t]');
  if (t) {
    const nho = matchMedia('(max-width:760px)').matches, S = nho ? 480 : 960, v = t.querySelector('video'); if (nho) v.src = v.getAttribute('src').replace('.mp4', '-m.mp4');
    t.querySelectorAll('canvas').forEach(c => { c.width = c.height = S; });
    const [m, a, b] = [...t.querySelectorAll('canvas')].map(c => c.getContext('2d')), li = [...t.querySelectorAll('.cht-b li')];
    const ve = n => { const w = n.videoWidth || n.naturalWidth, h = n.videoHeight || n.naturalHeight; if (!w) return; a.drawImage(n, 0, 0, h, h, 0, 0, S, S); b.drawImage(n, h, 0, h, h, 0, 0, S, S); m.drawImage(n, 2 * h, 0, h, h, 0, 0, S, S); };
    const anh = new Image(); let chay = false, daVe = false; for (const c of [m, b]) { c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); }
    anh.onload = () => { if (!daVe) ve(anh); }; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); t.classList.add('gan'); anh.src = v.getAttribute('src').replace(/(-m)?\.mp4/, '.webp').replace('/video/', '/man3d/'); } }, { rootMargin: '1100px' }).observe(t);
    const khung = () => {
      if (!chay) return;
      if (v.readyState > 1) { ve(v); daVe = true; const p = v.currentTime / (v.duration || 8), tat = 1 - em(.93, 1, p); li.forEach((l, i) => l.style.setProperty('--k', (em(.02 + .29 * i, .3 + .29 * i, p) * tat).toFixed(3))); }
      v.requestVideoFrameCallback ? v.requestVideoFrameCallback(khung) : requestAnimationFrame(khung);
    };
    if (!yen) new IntersectionObserver(([e]) => { const c = chay; chay = e.isIntersecting; t.classList.toggle('chay', chay); if (chay && !c) { v.play().catch(() => {}); khung(); } else if (!chay) v.pause(); }, { rootMargin: '120px' }).observe(t);
  }
  const m = document.querySelector('[data-mat-troi]');
  if (m) {
    const v = m.querySelector('video'), k = m.querySelector('.mtr-k');
    const l = m.querySelector('.lap'); if (yen) { v.remove(); l.remove(); }
    if (!yen) {
    m.classList.add('cho'); let xong = false, cho = 0;
    const cuon = () => { cho = 0; const r = m.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const p = kep((innerHeight - r.top) / (innerHeight * .86)); k.style.setProperty('--no', (1 - (1 - p) ** 2).toFixed(4)); };
    addEventListener('scroll', () => { cho ||= requestAnimationFrame(cuon); }, { passive: true }); addEventListener('resize', cuon); cuon();
    v.addEventListener('error', () => v.remove());
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting || xong) return; xong = true; o.disconnect(); v.play().catch(e => { if (e.name === 'AbortError') v.addEventListener('canplay', () => v.play().catch(() => v.remove()), { once: true }); else v.remove(); }); setTimeout(() => m.classList.remove('cho'), 950); }, { threshold: .45 }).observe(m);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { v.preload = 'auto'; o.disconnect(); } }, { rootMargin: '900px' }).observe(m);
    // mặt trời lên xong thì chuyển êm sang vòng ánh sáng lặp kín 8 giây, chỉ chạy khi còn trong màn hình
    let thay = false, het = false; const lap = () => { if (het && thay) l.play().then(() => l.classList.add('len')).catch(() => {}); else l.pause(); };
    v.addEventListener('timeupdate', () => { if (!het && v.currentTime > .4) { l.preload = 'auto'; } }); v.addEventListener('ended', () => { het = true; lap(); });
    new IntersectionObserver(([e]) => { thay = e.isIntersecting; m.classList.toggle('thay', thay); lap(); }, { threshold: .02 }).observe(m);
    }
  }
  // phần AI: chạm vào một việc thì hình đổi theo; không ai chạm thì tự chuyển sau 4,2 giây
  const q = document.querySelector('[data-ai-quat]');
  if (q) {
    const li = [...q.querySelectorAll('li')], h = [...q.querySelectorAll('.aiq-h img')], u = q.querySelector('ul'); let i = 0, giu = false, thay = false, hen = 0;
    const dat = () => { clearTimeout(hen); if (!yen && thay && !giu) hen = setTimeout(() => mo((i + 1) % li.length), 4200); };
    const mo = k => { i = k; li.forEach((l, j) => l.classList.toggle('mo', j === k)); h.forEach((a, j) => a.classList.toggle('mo', j === k)); dat(); };
    const nam = g => { giu = g; q.classList.toggle('giu', g); dat(); };
    li.forEach((l, j) => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { nam(true); mo(j); } }); l.addEventListener('focusin', () => { nam(true); mo(j); }); });
    u.addEventListener('pointerleave', () => nam(false)); u.addEventListener('focusout', () => nam(false));
    new IntersectionObserver(([e]) => { thay = e.isIntersecting; dat(); }, { threshold: .3 }).observe(q);
  }
  // ứng dụng AI: vệt nắng quét từ bản thô sang bản xong, xong thì sang ứng dụng kế tiếp; kéo tay để tự so
  const g = document.querySelector('[data-aih]');
  if (g) {
    const k = g.querySelector('.aih-k'), c = [...g.querySelectorAll('.aih-c')], li = [...g.querySelectorAll('li')], ul = g.querySelector('ul'); let i = 0, t0 = 0, chay = false, keo = false;
    const dat = q => k.style.setProperty('--q', (q * 100).toFixed(2) + '%');
    const mo = n => { i = n; t0 = 0; c.forEach((x, a) => x.classList.toggle('mo', a === n)); li.forEach((x, a) => { x.classList.toggle('mo', a === n); x.firstChild.setAttribute('aria-pressed', a === n); }); if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: li[n].offsetLeft - 20, behavior: yen ? 'auto' : 'smooth' }); if (yen) dat(.62); };
    const khung = t => { if (!chay) return; if (!keo) { t0 ||= t; const s = (t - t0) / 1000; dat(em(.7, 3.1, s)); li[i].style.setProperty('--p', kep(s / 5.6).toFixed(3)); if (s > 5.6) mo((i + 1) % c.length); } requestAnimationFrame(khung); };
    li.forEach((x, n) => x.addEventListener('click', () => mo(n)));
    const ke = e => { const r = k.getBoundingClientRect(); dat(kep((e.clientX - r.left) / r.width)); };
    k.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || keo) { keo = true; ke(e); } }); k.addEventListener('pointerdown', e => { keo = true; ke(e); }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) k.addEventListener(n, () => { if (keo) { keo = false; t0 = performance.now() - 3100; } });
    k.style.touchAction = 'pan-y';
    if (yen) mo(0); else new IntersectionObserver(([e]) => { const a = chay; chay = e.isIntersecting; if (chay && !a) { t0 = 0; requestAnimationFrame(khung); } }, { threshold: .25 }).observe(k);
  }
})();
