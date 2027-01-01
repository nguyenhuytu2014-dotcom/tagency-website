// Trang AI Marketing: chuyển bước của bài đăng mẫu
(() => {
  const ban = document.querySelector('.aim-ban'); if (!ban) return;
  const tab = [...ban.querySelectorAll('[role=tab]')], trang = [...ban.querySelectorAll('[role=tabpanel]')];
  const mo = (i, focus) => {
    ban.dataset.buoc = i;
    tab.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    trang.forEach((p, k) => { p.hidden = k !== i; });
    if (focus) tab[i].focus();
  };
  tab.forEach((t, i) => {
    t.addEventListener('click', () => mo(i));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); mo((i + d + tab.length) % tab.length, true); }
    });
  });
})();

// Phim mở đầu: chiếu một lần khi màn đầu hiện ra, xong thì đứng yên ở khung cuối. Không chiếu được thì ảnh cuối hiện lên thay
(() => {
  const mo = document.getElementById('aim-mo'); if (!mo || !mo.classList.contains('cho')) return;
  const v = document.createElement('video'), nut = document.createElement('button');
  const hinh = { dung: '<path d="M3 2h4v12H3zM9 2h4v12H9z"/>', chay: '<path d="M4 2l10 6-10 6z"/>', lai: '<path d="M8 2a6 6 0 1 1-5.7 4.1l1.9.6A4 4 0 1 0 8 4v2.6L4 3.3 8 0z"/>' };
  const ten = (k, chu) => { nut.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${hinh[k]}</svg>${chu}`; };
  const anh = () => { mo.classList.remove('cho'); };
  const hong = () => { anh(); v.remove(); nut.remove(); };
  v.className = 'aim-phimmo'; v.muted = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.src = matchMedia('(max-width:900px)').matches ? '/assets/video/ai-mo-dau-dt.mp4' : '/assets/video/ai-mo-dau.mp4';
  v.onerror = hong;
  nut.type = 'button'; nut.className = 'aim-lai'; ten('dung', 'Dừng phim');
  nut.onclick = () => { if (v.ended) { mo.classList.add('cho'); v.currentTime = 0; v.play(); } else if (v.paused) v.play(); else v.pause(); };
  v.onplay = () => ten('dung', 'Dừng phim');
  v.onpause = () => { if (!v.ended) ten('chay', 'Xem tiếp'); };
  // mặt trời lên đủ (giây 6,2) thì nền quanh phim cũng sáng theo
  v.ontimeupdate = () => { if (v.currentTime > 6.2) anh(); };
  v.onended = () => { anh(); ten('lai', 'Xem lại'); };
  const canh = mo.querySelector('.aim-canh'); canh.append(v);
  let cho;
  const chieu = () => { cho = setTimeout(() => { if (v.currentTime === 0) hong(); }, 4000); v.play().then(() => mo.append(nut), hong); };
  new IntersectionObserver((d, o) => { if (d[0].isIntersecting) { o.disconnect(); chieu(); } }, { threshold: .35 }).observe(canh);
})();
