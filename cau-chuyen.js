/* Chuyển động cho hai trang: Về chúng tôi, Phong cách thiết kế. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const nhip = []; let cho = 0;
  const goi = () => { if (!cho) cho = requestAnimationFrame(() => { cho = 0; nhip.forEach(f => f()); }); };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi);

  // vật thể trong từng phong cách trôi ở độ sâu khác nhau khi cuộn
  const sx = $$('[data-sx]');
  if (!still) nhip.push(() => sx.forEach(s => {
    const r = s.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -innerHeight * .2) return;
    s.style.setProperty('--v', kep((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1).toFixed(3));
  }));

  // ảnh mở dần khi vào màn hình; ảnh đã thấy sẵn thì để yên
  if (!still) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vao'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.dn-ht li, .ve-vai li, .ve-qt ol > li').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) return; el.style.setProperty('--tre', [...el.parentElement.children].indexOf(el) % 3 * 90 + 'ms'); el.classList.add('hien'); io.observe(el); });
  }

  // hành trình: màn rộng thì cuộn dọc kéo hàng năm trượt ngang; màn nhỏ hoặc giảm chuyển động thì vuốt ngang
  const jn = $('[data-hanh-trinh]');
  if (jn) {
    const ray = $('.jn-ray', jn), nam = $$('.nm', ray), a = $$('[data-nam] a', jn), troi = $('[data-nam] i', jn);
    let chay = false, dai = 0, nay = -1, x = 0, raf = 0, bat = false;
    const do_ = () => {
      chay = !still && innerWidth > 900 && innerHeight >= 600; jn.classList.toggle('chay', chay);
      if (chay) { ray.scrollLeft = 0; dai = ray.scrollWidth - innerWidth; jn.style.height = jn.firstElementChild.offsetHeight + dai * .85 + 'px'; ray.removeAttribute('tabindex'); }
      else { jn.style.height = ''; ray.style.transform = ''; ray.tabIndex = 0; }
      nay = -1;
    };
    const dau = () => scrollY + jn.getBoundingClientRect().top - (innerHeight - jn.firstElementChild.offsetHeight);
    const ve = () => {
      raf = 0; let v;
      if (chay) {
        const dich = kep((scrollY - dau()) / (dai * .85)) * dai; x = bat ? x + (dich - x) * .16 : dich; bat = true;
        if (Math.abs(dich - x) < .4) x = dich; else raf = requestAnimationFrame(ve);
        ray.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`; v = x;
      } else v = ray.scrollLeft;
      let k = 0; nam.forEach((n, i) => { if (n.offsetLeft - nam[0].offsetLeft < v + innerWidth * .5) k = i; }); if (chay && x > dai - 4) k = nam.length - 1;
      if (k !== nay) { nay = k; a.forEach((t, i) => i === k ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); troi.style.transform = `translateX(${a[k].offsetLeft + a[k].offsetWidth / 2}px)`; }
    };
    const xin = () => { if (!raf) raf = requestAnimationFrame(ve); };
    const toi = (i, muot) => {
      const l = nam[i].offsetLeft - nam[0].offsetLeft, b = muot && !still ? 'smooth' : 'instant';
      if (chay) scrollTo({ top: dau() + Math.min(dai, Math.max(0, l - (innerWidth - nam[i].offsetWidth) / 2)) * .85 + 1, behavior: b }); else ray.scrollTo({ left: l - (innerWidth - nam[i].offsetWidth) / 2, behavior: b });
    };
    do_(); addEventListener('resize', () => { do_(); bat = false; xin(); }); addEventListener('load', () => { do_(); xin(); });
    nhip.push(() => { const r = jn.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) xin(); }); ray.addEventListener('scroll', () => { if (!chay) xin(); }, { passive: true });
    a.forEach((t, i) => t.addEventListener('click', e => { e.preventDefault(); toi(i, true); }));
    $$('a', ray).forEach(l => l.addEventListener('focus', () => { if (l.matches(':focus-visible')) { jn.firstElementChild.scrollLeft = 0; toi(nam.indexOf(l.closest('.nm')), false); } }));
    const m = location.hash.match(/^#nam-(\d+)$/); if (m) addEventListener('load', () => { const i = nam.findIndex(n => n.id === 'nam-' + m[1]); if (i >= 0) document.fonts.ready.then(() => setTimeout(() => { jn.scrollIntoView({ behavior: 'instant' }); do_(); toi(i, false); }, 120)); });
    xin();
  }

  // hai hàng logo: nút dừng
  const dung = $('[data-dung]');
  if (dung) dung.addEventListener('click', () => { const d = $('[data-truot]').classList.toggle('dung'); dung.setAttribute('aria-pressed', d); dung.textContent = d ? 'Cho chạy tiếp' : 'Dừng trượt'; });

  // chùm đồ vật ở trang Phong cách nghiêng theo con trỏ
  $$('[data-nghieng]').forEach(n => {
    if (still || !matchMedia('(hover:hover)').matches) return;
    addEventListener('pointermove', e => { n.style.setProperty('--x', (e.clientX / innerWidth - .5).toFixed(3)); n.style.setProperty('--y', (e.clientY / innerHeight - .5).toFixed(3)); }, { passive: true });
  });

  // tường ảnh đội ngũ: vùng nắng tự đi qua từng người, có con trỏ thì đi theo con trỏ
  const nang = $('[data-nang]');
  if (nang && !still) {
    let x = .7, y = .45, tx = x, ty = y, tay = 0, thay = true, t0 = performance.now();
    new IntersectionObserver(e => { thay = e[0].isIntersecting; if (thay) requestAnimationFrame(ve); }).observe(nang);
    nang.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = nang.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; tay = performance.now(); });
    let dang = 0;
    function ve(t) {
      if (!thay || dang === t) return; dang = t;
      if (t - tay > 2500) { const s = (t - t0) / 1000; tx = .64 + Math.sin(s * .33) * .28; ty = .48 + Math.sin(s * .51 + 1) * .26; }
      x += (tx - x) * .045; y += (ty - y) * .045;
      nang.style.setProperty('--mx', (x * 100).toFixed(2) + '%'); nang.style.setProperty('--my', (y * 100).toFixed(2) + '%'); requestAnimationFrame(ve);
    }
  }
  goi();
})();
