/* Trang Tài nguyên: thử file ngay trên trang (kịch bản, lịch Tết, dự toán, câu lệnh, LUT) và xem trước trang thật.
   Tìm, lọc, cổng để lại số điện thoại và bộ đếm vẫn do app.js lo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), list = $('.tk'), bar = $('.tf'); if (!list) return;
  const T = '/assets/tai-nguyen/thu/', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (btns, fn) => btns.forEach((b, i) => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b, i); }));

  /* đang tìm hoặc lọc thì cất phần mở đầu, kết quả nằm ngay dưới thanh tìm */
  const q = $('#rs-q'), chips = $$('.pchip[data-rs]'), topOf = () => list.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(bar).top);
  const loc = () => { main.classList.toggle('loc', !!q.value.trim() || !$('.pchip.active[data-rs=all]')); if (scrollY > topOf()) scrollTo({ top: topOf(), behavior: 'instant' }); };
  q.addEventListener('input', loc); chips.forEach(c => c.addEventListener('click', loc));
  addEventListener('scroll', () => bar.classList.toggle('dinh', scrollY > topOf() + 1), { passive: true });

  /* dải sổ gấp: kéo bằng chuột, vuốt, phím mũi tên hoặc hai nút */
  const gd = $('.gd-c'), nutGd = $$('.gd-b button');
  if (gd) {
    const muc = () => { nutGd[0].disabled = gd.scrollLeft < 8; nutGd[1].disabled = gd.scrollLeft > gd.scrollWidth - gd.clientWidth - 8; };
    nutGd.forEach((b, i) => b.addEventListener('click', () => {
      const ks = $$('.gd-k p').map(p => p.parentNode.offsetLeft + p.offsetLeft - $('.gd-k p').offsetLeft), x = gd.scrollLeft;
      const t = i ? ks.find(k => k > x + 24) : ks.reverse().find(k => k < x - 24);
      gd.scrollTo({ left: t === undefined ? (i ? gd.scrollWidth : 0) : t, behavior: still ? 'instant' : 'smooth' });
    }));
    gd.addEventListener('scroll', muc, { passive: true }); addEventListener('load', muc);
    let x0 = null, s0 = 0, keo = false;
    gd.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = gd.scrollLeft; keo = false; });
    addEventListener('pointermove', e => { if (x0 === null) return; if (!keo && Math.abs(e.clientX - x0) > 6) { keo = true; gd.classList.add('keo'); } if (keo) gd.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', () => { x0 = null; gd.classList.remove('keo'); setTimeout(() => { keo = false; }); });
    gd.addEventListener('dragstart', e => e.preventDefault());
    gd.addEventListener('click', e => {
      const a = e.target.closest('[data-mo]'); if (!a) return; if (keo) { e.preventDefault(); return; }
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open($(`.rs-card[data-s="${a.dataset.mo}"]`));
    });
  }

  /* một dòng kịch bản, một khung hình */
  const rows = $('.ts-r'), shots = $$('.ts-f img');
  pick($$('button', rows), (b, i) => { rows.style.setProperty('--i', i); shots.forEach((m, k) => { m.classList.toggle('on', k === i); k === i ? m.removeAttribute('aria-hidden') : m.setAttribute('aria-hidden', 'true'); }); });

  /* lịch Tết: đang trong mùa thì mở đúng ngày hôm nay */
  const cal = $('.rs-card.tl'), days = $$('.tl-g button', cal);
  pick(days, b => { ['d', 'y', 'k'].forEach(k => { $('.tl-' + k, cal).textContent = b.dataset[k]; }); days.forEach(x => { x.tabIndex = x === b ? 0 : -1; }); });
  $('.tl-g', cal).addEventListener('keydown', e => {
    const n = days[days.indexOf(document.activeElement) + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key] || 0)];
    if (/^Arrow/.test(e.key) && n) { e.preventDefault(); n.focus(); n.click(); }
  });
  const now = new Date(), nay = days.find(b => b.dataset.n === [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'));
  if (nay) { nay.click(); nay.classList.add('nay'); }

  /* dự toán: cùng công thức với file Excel, thành tiền = số lượng × đơn giá */
  const xl = $('.rs-card.xl'), sum = () => {
    let t = 0;
    $$('tbody tr', xl).forEach(r => { const f = $('select, input', r), v = Math.max(0, Math.floor(+f.value || 0)) * +r.dataset.g; t += v; $('.s', r).textContent = v.toLocaleString('vi-VN'); });
    $('output', xl).textContent = t.toLocaleString('vi-VN');
  };
  xl.addEventListener('input', sum);
  $$('.buoc', xl).forEach(s => { const i = $('input', s); $$('button', s).forEach((b, k) => b.addEventListener('click', () => { i.value = Math.min(20, Math.max(0, (+i.value || 0) + (k ? 1 : -1))); sum(); })); });

  /* câu lệnh: điền chỗ vàng rồi chép */
  const pm = $('.pm-t'), said = $('.pm-o');
  if (!CSS.supports('field-sizing', 'content')) $$('input', pm).forEach(i => i.addEventListener('input', () => { i.size = Math.max(2, i.value.length || i.placeholder.length); }));
  $('[data-chep]').addEventListener('click', async () => {
    const text = [...pm.childNodes].map(n => n.tagName === 'INPUT' ? n.value.trim() || '[' + n.placeholder + ']' : n.textContent).join('').replace(/\u00a0/g, ' '); // app.js chèn dấu cách cứng để không tách từ, lúc chép thì bỏ
    try { await navigator.clipboard.writeText(text); said.textContent = 'Đã chép. Dán vào công cụ AI bạn đang dùng.'; } catch (x) { said.textContent = 'Trình duyệt chưa cho chép tự động, bạn bôi đen câu lệnh để chép nhé.'; }
  });

  /* LUT và khung bố cục trên cùng một khung hình */
  const lv = $('.rs-card.lv'), man = $('.lv-m', lv), kinh = $('.lv-k', man);
  /* bấm nhanh nhiều lần thì chỉ ảnh của lần bấm cuối được hiện */
  const load = (img, src, done) => { img.cho = src; const n = new Image(); n.onload = () => { if (img.cho !== src) return; img.src = src; done && done(); }; n.src = src; };
  $('input', man).addEventListener('input', e => man.style.setProperty('--x', e.target.value + '%'));
  pick($$('.lv-c button', lv), b => load($('.lv-b', man), T + 'mau-' + b.dataset.m + '.webp', () => { $('.lv-p', man).textContent = $('b', b).textContent; }));
  pick($$('.lv-g button', lv), b => { if (!b.dataset.k) { kinh.cho = ''; kinh.hidden = true; return; } load(kinh, T + 'khung-' + b.dataset.k + '.png', () => { kinh.hidden = false; }); });

  /* xem trước trang thật; thanh thích, bình luận, chia sẻ của từng file nằm trong cửa sổ này */
  const box = document.createElement('dialog'); box.className = 'xt'; box.setAttribute('aria-labelledby', 'xt-h');
  box.innerHTML = '<div class="xt-p" role="group" tabindex="0" aria-label="Trang trong file"></div><div class="xt-i"><button type="button" class="xt-x" aria-label="Đóng"><span aria-hidden="true">×</span></button><h2 id="xt-h"></h2><p class="xt-m"></p><p class="mt"></p><div class="xt-d"></div><p class="xt-n">Để lại số điện thoại hoặc Zalo một lần là tải được cả kho.</p><div class="xt-g"></div></div>';
  document.body.append(box);
  let card = null;
  const shut = () => box.close();
  const open = c => {
    card = c; const ten = $('h3', c).textContent, id = c.dataset.s, link = $('h3 + p .tl-a', c);
    $('#xt-h', box).textContent = ten; $('.xt-m', box).textContent = $('h3 + p', c).textContent.replace(link ? link.textContent : '', '').trim(); $('.mt', box).textContent = $('.mt', c).textContent;
    $('.xt-p', box).innerHTML = Array.from({ length: +c.dataset.trang }, (_, i) => `<img src="${T + id}-${i + 1}.webp" alt="${ten}, trang ${i + 1}">`).join('');
    const d = $('.xt-d', box); d.textContent = '';
    $$('.rs-dl a[download]', c).forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (i ? 'line' : 'sun'); b.innerHTML = a.innerHTML.replace(/<\/?span>/g, ''); b.addEventListener('click', () => { shut(); a.click(); }); d.append(b); });
    const tr = $('.rs-dl a[href^="/tai-nguyen/"]', c), g = $('.xt-g', box); g.hidden = !tr && !link; g.textContent = '';
    [link && [link.getAttribute('href'), 'Đọc bài hướng dẫn'], tr && [tr.getAttribute('href'), 'Trang chi tiết của file này']].forEach(x => { if (!x) return; const a = document.createElement('a'); a.className = 'tl-a'; a.href = x[0]; a.textContent = x[1]; g.append(a); });
    let da; try { da = localStorage.getItem('tg_phone'); } catch (x) {} $('.xt-n', box).hidden = !!da;
    const soc = $('.soc', c); if (soc) $('.xt-i', box).append(soc);
    box.showModal(); $('.xt-p', box).scrollTop = 0; document.documentElement.style.overflow = 'hidden';
  };
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; const soc = $('.soc', box); if (soc && card) card.append(soc); });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.xt-x')) shut(); });
  $$('[data-xem]').forEach(b => b.addEventListener('click', () => open(b.closest('.rs-card'))));
  // chưa có tim, chưa có bình luận thì không hiện số 0, kể cả khi mạng chậm
  $$('.soc-like,.soc-cmt').forEach(b => { if ($('b', b)?.textContent === '0') b.hidden = true; });
})();
