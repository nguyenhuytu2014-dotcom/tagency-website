/* Video cover: chữ là HTML chạy theo giờ của video, nên sửa lời hoặc dịch EN không phải dựng lại phim.
   data-tu, data-den: giây bắt đầu và kết thúc của mỗi câu. */
(() => {
  const box = document.querySelector('[data-cover]'); if (!box) return;
  const v = box.querySelector('video'), nut = box.querySelector('.cv-dung');
  const cau = [...box.querySelectorAll('.cv-loi>[data-tu]')].map(e => ({ e, a: +e.dataset.tu, b: +e.dataset.den }));
  const mo = cau.find(c => c.e.tagName === 'H1');
  const hien = t => cau.forEach(c => c.e.classList.toggle('on', c.a > c.b ? (t >= c.a || t < c.b) : (t >= c.a && t < c.b)));
  hien(0);
  const tinh = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  if (tinh) { nut.hidden = true; return; }           // chỉ ảnh tĩnh và tiêu đề
  const nho = matchMedia('(max-width:760px)').matches ? '-dt' : '';
  v.muted = true; let tay = false;
  const chay = () => v.play().then(() => nut.classList.remove('nghi')).catch(() => nut.classList.add('nghi'));
  const nhip = () => { if (!v.paused) hien(v.currentTime); setTimeout(nhip, 80); };
  v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true });
  nut.addEventListener('click', () => { if (v.paused) { tay = false; chay(); } else { tay = true; v.pause(); nut.classList.add('nghi'); } nut.setAttribute('aria-label', v.paused ? 'Chạy video' : 'Dừng video'); });
  new IntersectionObserver(([x]) => { if (x.isIntersecting) { if (!tay && v.src) chay(); } else v.pause(); }, { threshold: .05 }).observe(box);
  window.COVER = { v, hien };
  // ảnh tĩnh hiện trước, trang tải xong mới tải video
  const tai = () => { v.src = v.dataset.nguon + nho + '.mp4'; if (!tay) chay(); nhip(); };
  document.readyState === 'complete' ? tai() : addEventListener('load', tai, { once: true });
})();
