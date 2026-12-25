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

  // mặt trời nhô lên ở chân phần khách hàng
  const moc = $('[data-moc]');
  if (moc) nhip.push(() => {
    const r = moc.getBoundingClientRect(); if (r.top > innerHeight * 1.6 || r.bottom < -900) return;
    moc.style.setProperty('--len', 62 - (still ? 1 : kep((innerHeight * 1.25 - r.top) / (innerHeight * .95))) * 56 + '%');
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

  // ---- hai hàng logo: nút dừng cho người không muốn thấy chuyển động
  const dung = $('[data-dung]');
  if (dung) dung.addEventListener('click', () => {
    const d = $('[data-truot]').classList.toggle('dung'); dung.setAttribute('aria-pressed', d); dung.textContent = d ? 'Cho chạy tiếp' : 'Dừng trượt';
  });

  // ---- dự án tiêu biểu: trang sau phủ lên trang trước. --k: phần của trang đang xem, --phu: đã bị trang sau che bao nhiêu
  const chong = $('[data-chong]');
  if (chong && !still && innerHeight >= 560) {
    chong.classList.add('chay');
    const ray = $$('.tb-ray', chong), tb = ray.map(r => $('.tb', r)), muc = $$('.tb-muc a', chong), so = $('.cs-70', chong);
    const kt = tb.map(() => ({ k: 0, p: 0, a: -1, b: -1 })); let H, hd, tops, raf = 0;
    const do_ = () => { const c = tb[0].offsetHeight; hd = parseFloat(getComputedStyle(tb[0]).top); H = c; tops = ray.map(r => r.offsetTop); };
    const ve = () => {
      raf = 0; const y = -chong.getBoundingClientRect().top; let con = false, xem = 0;
      kt.forEach((s, i) => {
        const vao = y + hd - tops[i], k = kep((vao + H * .55) / (H * .95)), p = i < tb.length - 1 ? kep((y + hd - tops[i + 1] + H) / H) : 0;
        if (vao > -H * .5) xem = i;
        s.k += (k - s.k) * .2; s.p = p; if (Math.abs(k - s.k) < .002) s.k = k; else con = true;
        if (s.k !== s.a) { tb[i].style.setProperty('--k', s.k.toFixed(4)); s.a = s.k; if (so && i === tb.length - 1) so.textContent = Math.round(kep(s.k / .7) * 70); }
        if (s.p !== s.b) { tb[i].style.setProperty('--phu', s.p.toFixed(3)); s.b = s.p; tb[i].style.visibility = s.p >= 1 ? 'hidden' : ''; }
      });
      muc.forEach((m, i) => i === xem ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current'));
      if (con) raf = requestAnimationFrame(ve);
    };
    do_(); new ResizeObserver(() => { do_(); ve(); }).observe(chong);
    nhip.push(() => { const r = chong.getBoundingClientRect(); if (r.top < innerHeight * 1.5 && r.bottom > -innerHeight && !raf) raf = requestAnimationFrame(ve); });
    // bấm nhãn màu hoặc đi bằng phím Tab: tới đúng lúc trang đó mở đủ
    const den = (i, muot) => scrollTo({ top: scrollY + chong.getBoundingClientRect().top + tops[i] - hd + H * .45, behavior: muot ? 'smooth' : 'instant' });
    muc.forEach((m, i) => m.addEventListener('click', e => { e.preventDefault(); den(i, false); }));
    tb.forEach((t, i) => $('.tb-link', t).addEventListener('focus', e => { if (e.target.matches(':focus-visible')) den(i, false); }));
  }

  // ---- phong cách: dải đang rê vào thì mở rộng
  const pt = $('[data-pt]');
  if (pt) {
    const li = $$('li', pt), mo = l => li.forEach(x => x.classList.toggle('mo', x === l)); mo(li[0]);
    li.forEach(l => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mo(l); }); l.addEventListener('focusin', () => mo(l)); });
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
