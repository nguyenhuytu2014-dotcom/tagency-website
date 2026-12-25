/* Chuyển động cho ba trang: Hành trình, Đội ngũ, Phong cách thiết kế. */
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
    $$('.hn-ds li, .hn-pola img, .dn-ht li, .dn-vai li').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) return; el.style.setProperty('--tre', [...el.parentElement.children].indexOf(el) % 3 * 90 + 'ms'); el.classList.add('hien'); io.observe(el); });
  }

  // thanh năm: mặt trời đứng trên năm đang xem
  const nam = $('[data-nam]');
  if (nam) {
    const a = $$('a', nam), muc = a.map(x => $(x.getAttribute('href'))), hop = $('.wrap', nam), troi = $('i', nam); let nay = -1;
    const xem = () => {
      let k = 0; muc.forEach((m, i) => { if (m.getBoundingClientRect().top < innerHeight * .4) k = i; }); if (k === nay) return; nay = k;
      a.forEach((x, i) => i === k ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
      troi.style.transform = `translateX(${a[k].offsetLeft + a[k].offsetWidth / 2}px)`;
      hop.scrollTo({ left: a[k].offsetLeft - hop.clientWidth / 2 + 40, behavior: still ? 'instant' : 'smooth' });
    };
    nhip.push(xem); addEventListener('resize', () => { nay = -1; });
  }

  // khối số 10 và mặt trời nghiêng theo con trỏ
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
