/* Chuyển động trang chủ. Cảnh 3D ở phong-chieu.js, phần chung của web ở app.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // ---- vào khung hình: chỉ những thứ còn nằm dưới màn hình lúc mở trang
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vao'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.pc-dau, .pc-man .reel-box, .gp li, .ng ul, .ai-chu, .ck-khung li, .dg-col').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const i = [...el.parentElement.children].indexOf(el); if (el.tagName === 'LI') el.style.setProperty('--tre', (i % 2) * 90 + 'ms');
      el.classList.add('hien'); io.observe(el);
    });
  }

  // ---- những thứ chạy theo tay cuộn, gom một nhịp vẽ
  const nhip = [];
  let cho = 0;
  const chay = () => { cho = 0; nhip.forEach(f => f()); };
  const goi = () => { if (!cho) cho = requestAnimationFrame(chay); };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi);

  // mặt trời ở chân tường logo: càng lên cao, logo càng sáng, gần sáng trước
  const moc = $('[data-moc]'), logos = $$('[data-logo] li');
  if (moc) nhip.push(() => {
    const r = moc.getBoundingClientRect(); if (r.top > innerHeight * 1.6 || r.bottom < -900) return;
    const p = still ? 1 : kep((innerHeight * 1.25 - r.top) / (innerHeight * .95));
    moc.style.setProperty('--len', 62 - p * 56 + '%');
    const cx = innerWidth / 2, cy = r.top + 60, reach = 180 + p * 900;
    const pos = logos.map(l => l.getBoundingClientRect());
    logos.forEach((l, i) => { const b = pos[i], d = Math.hypot(b.left + b.width / 2 - cx, (b.top + b.height / 2 - cy) * 1.1); l.style.setProperty('--s', (.3 + .7 * kep(1.5 - d / reach)).toFixed(3)); });
  });

  // mặt trời mọc sau khung đặt lịch
  const bm = $('[data-binh-minh]');
  if (bm) nhip.push(() => {
    const r = bm.parentElement.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < 0) return;
    const p = still ? 1 : kep((innerHeight - r.top) / (r.height + innerHeight * .1));
    bm.style.setProperty('--len', 88 - p * 46 + '%');
  });

  // quy trình: mặt trời trượt trên dải cong, tới đâu bước đó sáng
  const qt = $('[data-quy-trinh]');
  if (qt) {
    const svg = $('.qt-dai', qt), troi = $('.qt-troi', qt), buoc = $$('[data-buoc]', qt), ds = $('.qt', qt);
    const ns = 'http://www.w3.org/2000/svg'; let duong, W, H, hang;
    const ve = () => {
      const b = qt.getBoundingClientRect(), d = ds.getBoundingClientRect(); W = b.width; H = b.height; hang = d.top - b.top;
      if (innerWidth <= 760) { duong = null; return; }
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
      const y = hang + 4;
      for (let i = 0; i < 8; i++) {
        const o = i * 9, x = W * .86 + i * W * .011, p = document.createElementNS(ns, 'path');
        p.setAttribute('d', `M-20 ${y + 26 + i * 1.5} C ${W * .34} ${y + 14 + o * .4} ${W * .6} ${y - 20 + o * .7} ${W * .74 + o * .8} ${y - 110 + o} S ${x} ${y - 330} ${x + 6} -40`);
        svg.append(p); if (!i) duong = p;
      }
    };
    const dat = () => {
      const r = qt.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
      const p = still ? 1 : kep((innerHeight * .72 - r.top) / (r.height * .82));
      let x, y;
      if (duong) { const q = duong.getPointAtLength(duong.getTotalLength() * (.02 + p * .8)); x = q.x; y = q.y; }
      else { const d = ds.getBoundingClientRect(); x = d.left - r.left + 11.5; y = hang + d.height * p; }
      troi.style.transform = `translate(${x}px,${y}px)`;
      buoc.forEach((b, i) => {
        const c = b.getBoundingClientRect();
        b.classList.toggle('sang', still || (duong ? x > c.left - r.left + (i % 2) * c.width * .4 : y > c.top - r.top + 8));
      });
    };
    ve(); new ResizeObserver(() => { ve(); dat(); }).observe(qt); nhip.push(dat);
  }

  // ---- bình phong: các tấm gấp khúc, tấm ở giữa mở phẳng và đủ sáng
  const bp = $('[data-binh-phong]');
  if (bp && !still) {
    const ul = $('ul', bp), li = $$('li', ul), N = li.length, tin = $('.bp-tin'), san = document.createElement('div');
    bp.classList.add('gap'); san.className = 'bp-san'; li.forEach(l => { l.style.width = ''; san.append(l); }); 
    // giữ đúng cấu trúc danh sách cho trình đọc màn hình
    san.setAttribute('role', 'list'); li.forEach(l => l.setAttribute('role', 'listitem')); ul.setAttribute('role', 'presentation'); ul.append(san);
    let w, buocPx, vw, nay = -1;
    const do_ = () => { vw = bp.clientWidth; san.style.width = vw + 'px'; w = li.map(l => l.offsetWidth); buocPx = Math.min(vw * .62, 560); ul.style.width = vw + buocPx * (N - 1) + 'px'; };
    const ve = () => {
      const c = bp.scrollLeft / buocPx, i0 = kep(Math.floor(c), 0, N - 1), f = c - i0;
      // độ sâu mép tấm: mép chẵn sát trước, mép lẻ lùi sau; càng xa giữa càng gấp
      const sau = e => { const d = Math.abs(e - .5 - c), m = kep((d - .35) / 1.15); return (e % 2 ? -1 : 0) * m * m * (3 - 2 * m) * Math.min(330, vw * .3); };
      const rong = i => { const a = sau(i), b = sau(i + 1), z = b - a; return { a, z, x: Math.sqrt(Math.max(1, w[i] * w[i] - z * z)) }; };
      const g = li.map((_, i) => rong(i));
      // tâm tấm thứ c nằm giữa màn hình, các tấm khác nối mép nhau sang hai bên
      const giua = i => g[i].x / 2; let x = -giua(i0) - f * (giua(i0) + (g[i0 + 1] ? giua(i0 + 1) : giua(i0)));
      const X = []; X[i0] = x; for (let i = i0 + 1; i < N; i++) X[i] = X[i - 1] + g[i - 1].x; for (let i = i0 - 1; i >= 0; i--) X[i] = X[i + 1] - g[i].x;
      li.forEach((l, i) => {
        const an = X[i] > vw * 1.1 || X[i] + g[i].x < -vw * 1.1; l.style.visibility = an ? 'hidden' : ''; if (an) return;
        const goc = -Math.atan2(g[i].z, g[i].x), d = Math.abs(i - c);
        l.style.transform = `translate3d(${X[i].toFixed(1)}px,0,${g[i].a.toFixed(1)}px) rotateY(${goc.toFixed(4)}rad)`;
        l.style.setProperty('--toi', kep((d - .3) * .5, 0, goc > 0 ? .62 : .44).toFixed(3));
      });
      const m = kep(Math.round(c), 0, N - 1);
      if (m !== nay) {
        const dau = nay < 0; nay = m; const d = li[m].dataset, a = $('a', li[m]);
        const ghi = () => { const t = $('h3 a', tin); t.textContent = d.ten; t.href = a.getAttribute('href'); $('p b', tin).textContent = d.viec + '.'; $('p span', tin).textContent = d.ta; tin.classList.remove('doi'); };
        if (dau) ghi(); else { tin.classList.add('doi'); clearTimeout(ve.t); ve.t = setTimeout(ghi, 150); }
      }
    };
    let r = 0; const xin = () => { if (!r) r = requestAnimationFrame(() => { r = 0; ve(); }); };
    const toi = (i, muot = true) => bp.scrollTo({ left: kep(i, 0, N - 1) * buocPx, behavior: muot ? 'smooth' : 'instant' });
    do_(); toi(1, false); ve();
    bp.addEventListener('scroll', xin, { passive: true });
    new ResizeObserver(() => { const g = Math.max(0, nay); do_(); toi(g, false); ve(); }).observe(bp);
    $$('.bp-nut button').forEach(b => b.addEventListener('click', () => toi((nay + +b.dataset.di + N) % N)));
    bp.addEventListener('keydown', e => { if (e.target !== bp) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); toi(nay + k); } });
    li.forEach((l, i) => $('a', l).addEventListener('focus', () => { if (l.matches(':focus-within') && $('a', l).matches(':focus-visible')) toi(i); }));
    // kéo bằng chuột, có đà; cảm ứng dùng cuộn ngang sẵn có
    let keo = null;
    bp.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; keo = { x: e.clientX, s: bp.scrollLeft, v: 0, px: e.clientX, di: false }; });
    addEventListener('pointermove', e => { if (!keo) return; const dx = e.clientX - keo.x; if (Math.abs(dx) > 5) { keo.di = true; bp.classList.add('keo'); } keo.v = e.clientX - keo.px; keo.px = e.clientX; bp.scrollLeft = keo.s - dx * 1.3; });
    addEventListener('pointerup', () => { if (!keo) return; bp.classList.remove('keo'); if (keo.di) { const v = keo.v; toi(Math.round((bp.scrollLeft - v * 12) / buocPx)); } const di = keo.di; keo = null; if (di) bp.dataset.vuaKeo = 1, setTimeout(() => delete bp.dataset.vuaKeo, 30); });
    bp.addEventListener('click', e => { if (bp.dataset.vuaKeo) e.preventDefault(); }, true);
    // cuộn dọc đẩy nhẹ bình phong, chỉ khi người xem chưa tự chạm vào
    let cham = false; ['pointerdown', 'keydown', 'wheel'].forEach(t => bp.addEventListener(t, e => { if (t !== 'wheel' || Math.abs(e.deltaX) > Math.abs(e.deltaY)) cham = true; }, { passive: true }));
    $('.bp-nut').addEventListener('click', () => { cham = true; });
    nhip.push(() => { if (cham) return; const b = bp.getBoundingClientRect(); if (b.top > innerHeight || b.bottom < 0) return; bp.scrollLeft = buocPx * (.35 + 2.1 * kep((innerHeight - b.top) / (innerHeight + b.height))); });
  }

  // ---- dịch vụ: ảnh mở ra như vòng sáng, bám theo con trỏ
  const dv = $('[data-dich-vu]');
  if (dv && matchMedia('(hover:hover) and (min-width:901px)').matches) {
    const hang = $$('li', dv); let mx = 0, my = 0, x = 0, y = 0, raf = 0;
    const di = () => { x += (mx - x) * .16; y += (my - y) * .16; dv.style.setProperty('--mx', x.toFixed(1) + 'px'); dv.style.setProperty('--my', y.toFixed(1) + 'px'); raf = Math.abs(mx - x) + Math.abs(my - y) > .4 ? requestAnimationFrame(di) : 0; };
    const chon = l => hang.forEach(h => h.classList.toggle('o', h === l));
    dv.addEventListener('pointermove', e => {
      const b = dv.getBoundingClientRect(), dau = !$('.o', dv); mx = b.width * .575 + (e.clientX - b.left - b.width / 2) * .08; my = e.clientY - b.top;
      if (dau || still) { x = mx; y = my; dv.style.setProperty('--mx', x + 'px'); dv.style.setProperty('--my', y + 'px'); } chon(e.target.closest('li')); if (!raf) raf = requestAnimationFrame(di);
    });
    dv.addEventListener('pointerleave', () => chon(null));
    hang.forEach(l => { l.addEventListener('focusin', () => { if (!l.querySelector(':focus-visible')) return; x = mx = dv.clientWidth * .575; y = my = l.offsetTop + l.offsetHeight / 2; dv.style.setProperty('--mx', x + 'px'); dv.style.setProperty('--my', y + 'px'); chon(l); }); l.addEventListener('focusout', () => chon(null)); });
  }
  chay();
})();
