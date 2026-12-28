/* Chế độ đọc bài: nền sáng / nền tối, cỡ chữ, mục lục theo chỗ đang đọc. Nhớ lựa chọn trên máy người đọc. */
(function () {
  const goc = document.documentElement; if (!goc.hasAttribute('data-doc')) return;
  const nho = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ve = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const SANG = ve('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>');
  const TOI = ve('<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z"/>');
  const CO = [.9, 1, 1.12, 1.25];
  const toi = () => goc.dataset.nen === 'toi';

  // thanh chọn ngay dưới tiêu đề
  const thanh = document.createElement('div'); thanh.className = 'doc-tuy';
  thanh.innerHTML = '<div class="doc-nhom" role="group" aria-label="Màu nền khi đọc"><button type="button" data-nen="sang">' + SANG + 'Sáng</button><button type="button" data-nen="toi">' + TOI + 'Tối</button></div>' +
    '<div class="doc-nhom" role="group" aria-label="Cỡ chữ"><button type="button" data-co="-1" aria-label="Giảm cỡ chữ">A-</button><button type="button" data-co="1" aria-label="Tăng cỡ chữ">A+</button></div>';
  const hero = document.querySelector('.art-hero>.wrap'), h1 = document.querySelector('main h1');
  if (hero) hero.append(thanh); else if (h1) (h1.nextElementSibling || h1).after(thanh);

  // nút nhỏ trên đầu trang, đổi được khi đang đọc giữa bài
  const nut = document.createElement('button'); nut.type = 'button'; nut.className = 'doc-nut';
  const hd = document.querySelector('.hd-inner');
  if (hd) hd.insertBefore(nut, hd.querySelector('.hd-cta') || hd.querySelector('.burger'));

  const mau = document.querySelector('meta[name=theme-color]');
  const hien = () => {
    thanh.querySelectorAll('[data-nen]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.nen === 'toi') === toi()));
    nut.innerHTML = toi() ? SANG : TOI;
    nut.setAttribute('aria-label', toi() ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'); nut.title = nut.getAttribute('aria-label');
    if (mau) mau.content = toi() ? '#141b16' : '#ffffff';
  };
  const doi = t => { if (t) goc.dataset.nen = 'toi'; else delete goc.dataset.nen; nho('tg_doc', t ? 'toi' : 'sang'); hien(); };
  nut.addEventListener('click', () => doi(!toi()));

  let co = Math.max(0, CO.indexOf(+(goc.style.getPropertyValue('--co') || 1)));
  const datCo = () => thanh.querySelectorAll('[data-co]').forEach(b => { b.disabled = b.dataset.co < 0 ? co === 0 : co === CO.length - 1; });
  thanh.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nen) return doi(b.dataset.nen === 'toi');
    co = Math.min(CO.length - 1, Math.max(0, co + +b.dataset.co)); goc.style.setProperty('--co', CO[co]); nho('tg_co', CO[co]); datCo();
  });
  hien(); datCo();

  // vạch tiến độ + mục đang đọc
  const bai = document.querySelector('article.prose'), dau = document.querySelector('.site-header'); if (!bai || !dau) return;
  const vach = document.createElement('span'); vach.className = 'doc-tien'; vach.setAttribute('aria-hidden', 'true'); dau.append(vach);
  const muc = [...bai.querySelectorAll('.toc a[href^="#"]')].map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter(x => x[1]);
  let cho = 0, cu = null;
  const cuon = () => {
    cho = 0; const het = bai.getBoundingClientRect().bottom + scrollY - innerHeight;
    vach.style.transform = 'scaleX(' + Math.min(1, scrollY / Math.max(1, het)) + ')';
    let nay = null; for (const [a, h] of muc) if (h.getBoundingClientRect().top < innerHeight * .35) nay = a;
    if (nay !== cu) { if (cu) { cu.classList.remove('dang'); cu.removeAttribute('aria-current'); } if (nay) { nay.classList.add('dang'); nay.setAttribute('aria-current', 'location'); } cu = nay; }
  };
  const goi = () => { if (!cho) cho = requestAnimationFrame(cuon); };
  addEventListener('scroll', goi, { passive: true }); addEventListener('resize', goi); cuon();
})();
