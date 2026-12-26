/* Kho tài nguyên v5: bộ công cụ theo việc, tìm kiếm nổi theo cuộn, xem nhanh, mở khóa tải bằng SĐT một lần.
   - SĐT lưu trên máy (tg_phone, dùng chung với app.js) và gửi về Google Sheet qua TG_API, nguồn "tai-ve".
   - Nút tải nằm trong .rs-dl nên app.js tự đếm sự kiện "tai" vào /api/t.
   - Theo dõi fanpage chỉ là lời mời, không bắt buộc (Facebook cấm bắt like để nhận quà). */
(() => {
  const K = document.querySelector('.k5'); if (!K) return;
  const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FB = 'https://www.facebook.com/profile.php?id=61592981587992', MS = 'https://m.me/61592981587992';
  const live = !(/\.pages\.dev$/.test(location.hostname) || location.protocol === 'file:' || navigator.webdriver);
  const track = o => { if (!live) return; try { const v = localStorage.getItem('tg-vid'); if (!v) return; const b = JSON.stringify({ v, p: location.pathname, ...o }); navigator.sendBeacon ? navigator.sendBeacon('/api/t', b) : fetch('/api/t', { method: 'POST', body: b, keepalive: true }); } catch (x) {} };
  let TEL = ''; try { TEL = localStorage.getItem('tg_phone') || ''; } catch (x) {}
  const okTel = v => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.\-()]/g, ''));

  /* ---------- dữ liệu lấy từ HTML ---------- */
  const kits = $$('.kit'), folds = $$('.fold');
  const items = $$('.kit .it'), F = items.map(li => ({
    s: li.dataset.s, li, kit: li.closest('.kit').dataset.k, t: li.querySelector('h3').textContent, d: li.querySelector('p').textContent,
    m: li.dataset.m, f: li.dataset.f, n: li.dataset.n, g: li.dataset.g, cat: li.dataset.cat, dl: li.querySelector('.rs-dl')
  }));
  const byS = s => F.find(f => f.s === s);
  /* ảnh trong assets được giữ ở máy người xem 7 ngày: đổi ảnh nào thì tăng số bản của ảnh đó */
  const SB = 'mau-storyboard-6-khung', v2 = c => c ? '?v=2' : '';
  const bia = (s, k) => `assets/tai-nguyen/bia/${s}-${k}.webp` + v2(k === 'k6' || s === SB), trang = s => `assets/tai-nguyen/${s}.webp` + v2(s === SB);
  const artTitle = href => { const a = $$('#a-l a').find(x => x.getAttribute('href') === href); return a ? a.querySelector('b').textContent : 'Đọc bài hướng dẫn'; };

  /* ---------- thông báo nhỏ ---------- */
  let tt; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); };

  /* ---------- mở khóa tải ---------- */
  const LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#33402a" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const DL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M6 11l6 6 6-6M5 20h14"/></svg>';
  const follow = `<a class="kfb" href="${FB}" target="_blank" rel="noopener"><span class="fi" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21z"/></svg></span><span><b>Theo dõi fanpage TAGENCY</b>Mỗi tuần có file mẫu mới. Bấm Thích để không bỏ lỡ.</span><span class="arr" aria-hidden="true">↗</span></a>`;
  const links = f => [...f.dl.querySelectorAll('a')].map(a => ({ h: a.getAttribute('href'), l: a.textContent.trim() }));
  const gates = new Set();
  const renderGate = (el, o) => {
    el._o = o; gates.add(el); const f = o.f;
    if (TEL) {
      if (f) {
        el.innerHTML = `<div class="dlok"><span class="done"><i aria-hidden="true">✓</i>Đã mở khóa toàn bộ kho</span><div class="rs-dl dlbs" data-res="${esc(f.t)}">` +
          links(f).map((a, i) => `<a class="dlb${i ? ' alt' : ''}" href="${a.h}" download>${i ? '' : DL}${esc(a.l)}</a>`).join('') + `</div>${follow}</div>`;
      } else {
        const fs = F.filter(x => x.kit === o.kit);
        el.innerHTML = `<b>Tải cả bộ, miễn phí</b><div class="flist">` + fs.map(x => `<div class="fl"><span class="nm">${esc(x.t)}</span><span class="rs-dl" data-res="${esc(x.t)}">` +
          links(x).map(a => `<a href="${a.h}" download>${esc(a.l.replace(/^Tải\s*/, ''))}</a>`).join('') + `</span></div>`).join('') + `</div>${follow}`;
      }
      return;
    }
    el.innerHTML = `<form class="unl" novalidate><b>${f ? 'Tải ngay, miễn phí' : 'Tải cả bộ, miễn phí'}</b>` +
      `<div class="row2"><input name="tel" type="tel" autocomplete="tel" inputmode="tel" placeholder="Số điện thoại của bạn" aria-label="Số điện thoại" required><button class="btn">Mở nút tải</button></div>` +
      `<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">` +
      `<span class="err" role="alert"></span><span class="why">${LOCK}Chỉ cần một lần cho cả kho. TAGENCY không chia sẻ số của bạn.</span>` +
      (f ? `<span class="code">Không muốn để số? Nhắn fanpage mã <a href="${MS}?ref=tai-${f.m.toLowerCase()}&text=${encodeURIComponent('Gửi mình file ' + f.t + ' (mã ' + f.m + ')')}" target="_blank" rel="noopener">${f.m}</a></span>` : '') + `</form>`;
    const fm = el.querySelector('form');
    fm.onsubmit = e => {
      e.preventDefault(); const v = fm.tel.value.trim();
      if (!okTel(v)) { fm.querySelector('.err').textContent = 'Số điện thoại chưa đúng, ví dụ 0912 345 678.'; fm.tel.focus(); return; }
      if (fm.website.value) return;
      if (window.TG_API) fetch(window.TG_API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ type: 'lead', source: 'tai-ve', phone: v, name: 'Mở khóa kho tài nguyên', service: f ? f.t : 'Bộ ' + o.name, page: location.pathname.slice(1) }) }).catch(() => {});
      TEL = v; try { localStorage.setItem('tg_phone', v); } catch (x) {}
      gates.forEach(g => g.isConnected && renderGate(g, g._o)); markCards();
      const first = el.querySelector('.rs-dl a'); first && first.focus();
      toast('Đã mở khóa cả kho. Bấm nút tải để nhận file.');
    };
  };
  const markCards = () => { if (TEL) $$('.k5 .it .go').forEach(g => { g.textContent = 'Xem và tải ngay ↓'; g.classList.add('open'); }); };

  /* ---------- bộ công cụ ---------- */
  let cur = kits[0].dataset.k;
  const show = id => {
    const k = kits.find(x => x.dataset.k === id) || kits[0]; cur = k.dataset.k;
    kits.forEach(x => x.hidden = x !== k); folds.forEach(b => b.setAttribute('aria-selected', b.dataset.k === cur));
    $('s-n').textContent = k.dataset.svc; $('s-l').href = k.dataset.svch; $('s-i').src = k.dataset.img;
    $('mb-t').textContent = k.querySelector('h2').textContent.replace('Bộ công cụ', 'Bộ') + ': ' + k.querySelectorAll('.it').length + ' file';
    const b = k.querySelector('.bubble'); if (!b._o) renderGate(b, { kit: cur, name: b.dataset.name });
    clearSearch(true);
  };
  const toSheet = () => document.querySelector('.sheet').scrollIntoView({ behavior: 'smooth' });
  folds.forEach(b => b.addEventListener('click', e => { e.preventDefault(); show(b.dataset.k); history.replaceState(null, '', '#' + b.getAttribute('href').slice(1)); toSheet(); }));
  $('ask').parentElement.querySelector('.ask').addEventListener('keydown', e => {
    const i = folds.indexOf(document.activeElement); if (i < 0) return;
    const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) { e.preventDefault(); folds[(i + n + folds.length) % folds.length].focus(); }
  });

  /* ---------- tìm kiếm ---------- */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const arts = $$('#a-l li a').map(a => ({ h: a.getAttribute('href'), t: a.querySelector('b').textContent, c: a.querySelector('small').textContent }));
  const srcs = $$('#s-l2 li a').map(a => ({ h: a.href, t: a.querySelector('b').textContent, k: a.querySelector('.skn').textContent, d: a.querySelector('.sd').textContent }));
  const bars = $$('.ksr'), qis = bars.map(b => b.querySelector('.qi'));
  const clearSearch = keep => { $('res').hidden = true; if (!keep) qis.forEach(q => q.value = ''); kits.forEach(x => x.hidden = x.dataset.k !== cur); };
  const search = v => {
    const q = norm(v.trim()); if (!q) { clearSearch(); return; }
    const words = q.split(/\s+/), hit = s => { const n = norm(s); return words.every(w => n.includes(w)); };
    const fs = F.filter(f => hit(f.t + ' ' + f.d + ' ' + f.cat)), ls = arts.filter(a => hit(a.t + ' ' + a.c)), ss = srcs.filter(s => hit(s.t + ' ' + s.k + ' ' + s.d));
    kits.forEach(x => x.hidden = true); $('res').hidden = false;
    $('r-h').textContent = 'Kết quả cho "' + v.trim() + '"'; $('r-n').textContent = `${fs.length} file mẫu · ${ls.length} bài hướng dẫn · ${ss.length} nguồn miễn phí`;
    let h = '';
    if (fs.length) h += `<ol class="ksteps grid">${fs.map(f => { const c = f.li.cloneNode(true); c.removeAttribute('id'); c.querySelector('.rs-dl').remove(); return c.outerHTML; }).join('')}</ol>`;
    if (ls.length) h += `<h3>Bài hướng dẫn</h3><div class="ls">${ls.map(a => `<a href="${a.h}">${esc(a.t)}<small>${esc(a.c)}</small></a>`).join('')}</div>`;
    if (ss.length) h += `<h3>Nguồn miễn phí</h3><div class="ls">${ss.map(s => `<a href="${s.h}" target="_blank" rel="noopener nofollow">${esc(s.t)}<small>${esc(s.k)}</small></a>`).join('')}</div>`;
    if (!h) h = `<div class="empty"><b>Chưa có tài nguyên khớp "${esc(v.trim())}".</b><p>Nhắn TAGENCY điều bạn cần, ê-kíp sẽ gợi ý hoặc soạn thêm.</p><a class="btn" href="${MS}" target="_blank" rel="noopener">Nhắn fanpage</a></div>`;
    $('r-b').innerHTML = h; markCards();
  };
  let tm;
  qis.forEach(q => q.addEventListener('input', () => { qis.forEach(o => { if (o !== q) o.value = q.value; }); clearTimeout(tm); tm = setTimeout(() => search(q.value), 160); }));
  bars.forEach(b => b.addEventListener('submit', e => { e.preventDefault(); search(b.querySelector('.qi').value); toSheet(); b.querySelector('.qi').blur(); }));
  $('r-x').addEventListener('click', () => clearSearch());
  $('sugg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; qis.forEach(q => q.value = b.textContent); search(b.textContent); toSheet(); });
  // chữ gợi ý tự gõ
  const TIPS = ['Tìm mẫu kịch bản phim 90 giây…', 'Tìm LUT màu cho phim doanh nghiệp…', 'Tìm khung bố cục video dọc 9:16…', 'Tìm câu lệnh AI viết bài fanpage…', 'Tìm font tiếng Việt miễn phí…'];
  const phs = bars.map(b => b.querySelector('.ph'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) phs.forEach(p => p.textContent = TIPS[0]);
  else { let ti = 0, ci = 0, del = false; const tick = () => { const t = TIPS[ti]; ci += del ? -1 : 1; phs.forEach(p => p.textContent = t.slice(0, ci)); let d = del ? 28 : 55; if (!del && ci >= t.length) { del = true; d = 1600; } else if (del && ci <= 0) { del = false; ti = (ti + 1) % TIPS.length; d = 300; } setTimeout(tick, d); }; tick(); }
  // nút + và giọng nói
  bars.forEach(b => b.querySelector('.plus').addEventListener('click', () => { if (b.id === 'sr2') $('cats').classList.toggle('on'); else $('ask').scrollIntoView({ behavior: 'smooth' }); }));
  $('cats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('cats').classList.remove('on'); show(b.dataset.k); toSheet(); });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) bars.forEach(b => { const m = b.querySelector('.mic'); m.hidden = false; m.addEventListener('click', () => { const r = new SR(); r.lang = 'vi-VN'; m.classList.add('rec'); r.onresult = e => { const v = e.results[0][0].transcript; qis.forEach(q => q.value = v); search(v); toSheet(); }; r.onend = () => m.classList.remove('rec'); r.start(); }); });
  // thanh tìm kiếm chạy theo khi cuộn (nằm ngay dưới thanh menu)
  const hd = document.querySelector('.site-header'), fsr = $('fsr');
  new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; if (on && hd) fsr.style.top = (hd.getBoundingClientRect().bottom + 8) + 'px'; fsr.classList.toggle('on', on); if (!on) $('cats').classList.remove('on'); }).observe($('sr'));

  /* ---------- xem nhanh ---------- */
  let qi = 0, lastFocus = null;
  const qv = $('qv');
  const open = s => {
    const i = F.findIndex(f => f.s === s); if (i < 0) return; qi = i; const f = F[i];
    if (qv.hidden) lastFocus = document.activeElement;
    $('q-cv').src = bia(s, 'k6'); $('q-cv').alt = 'Ảnh xem trước ' + f.t;
    $('q-img').src = trang(s); $('q-img').alt = 'Trang đầu ' + f.t;
    $('q-c').textContent = f.cat; $('q-t').textContent = f.t; $('q-d').textContent = f.d; $('q-f').textContent = f.n + ' · ' + f.f;
    $('q-l').href = f.g; $('q-l').textContent = artTitle(f.g);
    renderGate($('q-g'), { f });
    const rel = F.filter(x => x.kit === f.kit && x.s !== s); const more = (rel.length >= 2 ? rel : rel.concat(F.filter(x => x.kit !== f.kit))).slice(0, 3);
    $('q-rel').innerHTML = more.map(x => `<button type="button" data-s="${x.s}"><img src="${bia(x.s, 'k5')}" alt="" width="600" height="480" loading="lazy">${esc(x.t)}</button>`).join('');
    qv.hidden = false; document.documentElement.style.overflow = 'hidden'; qv.querySelector('.qbox').scrollTop = 0; $('q-x').focus({ preventScroll: true });
    history.replaceState(null, '', '#xem-' + s); track({ e: 'xem', l: 'tn-' + s });
  };
  const close = () => { if (qv.hidden) return; qv.hidden = true; document.documentElement.style.overflow = ''; history.replaceState(null, '', location.pathname + location.search); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };
  K.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#xem-"]'); if (!a) return; e.preventDefault(); open(a.getAttribute('href').slice(5));
  });
  $('q-x').addEventListener('click', close); qv.addEventListener('click', e => { if (e.target === qv) close(); });
  $('q-l').addEventListener('click', () => close()); // bài hướng dẫn mở trong khung đọc của kho.js
  document.addEventListener('keydown', e => {
    if (qv.hidden) return;
    if (e.key === 'Escape' && !document.querySelector('.kx:not([hidden])')) close();
    if (e.key === 'Tab') { const f = $$('button,a[href],input', qv).filter(x => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  $('q-rel').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(b.dataset.s); });
  $('q-prev').addEventListener('click', () => open(F[(qi + F.length - 1) % F.length].s));
  $('q-next').addEventListener('click', () => open(F[(qi + 1) % F.length].s));

  /* ---------- thanh dưới trên điện thoại ---------- */
  $('mb-b').addEventListener('click', () => { const b = kits.find(x => x.dataset.k === cur).querySelector('.bubble'); b.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { const t = b.querySelector('input,a'); t && t.focus({ preventScroll: true }); }, 450); });
  addEventListener('scroll', () => {
    const k = kits.find(x => x.dataset.k === cur), b = k.querySelector('.bubble').getBoundingClientRect(), s = document.querySelector('.sheet').getBoundingClientRect();
    $('mbar').classList.toggle('on', s.top < innerHeight * .4 && s.bottom > innerHeight && !(b.top < innerHeight && b.bottom > 0) && $('res').hidden);
  }, { passive: true });

  /* ---------- bài hướng dẫn: lọc + xem thêm ---------- */
  const al = $$('#a-l li'), PER = 12; let ag = 'all', shown = PER;
  const drawA = () => { const fit = al.filter(li => ag === 'all' || li.dataset.g.split(' ').includes(ag)); al.forEach(li => li.hidden = true); fit.slice(0, shown).forEach(li => li.hidden = false); const r = fit.length - shown; $('a-m').hidden = r <= 0; $('a-m').textContent = `Xem thêm ${r} bài`; };
  $('a-ch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ag = b.dataset.g; shown = PER; $$('#a-ch button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawA(); });
  $('a-m').addEventListener('click', () => { shown += 100; drawA(); }); drawA();
  const sl = $$('#s-l2 li'), SPER = 9; let sg = 'all', sshown = SPER;
  const drawS = () => { const fit = sl.filter(li => sg === 'all' || li.dataset.g === sg); sl.forEach(li => li.hidden = true); fit.slice(0, sshown).forEach(li => li.hidden = false); const r = fit.length - sshown; $('s-m').hidden = r <= 0; $('s-m').textContent = `Xem thêm ${r} nguồn`; };
  $('s-ch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sg = b.dataset.g; sshown = SPER; $$('#s-ch button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawS(); });
  $('s-m').addEventListener('click', () => { sshown += 100; drawS(); }); drawS();

  /* ---------- được tải nhiều: số thật từ bộ đếm, chỉ hiện số khi đủ lớn ---------- */
  fetch('/api/hot').then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !d.c) return; const n = s => d.c[s] || 0, MIN = 20;
    const ol = $('hot'), lis = $$('li', ol), all = F.map(f => f.s).filter(s => n(s) >= MIN).sort((a, b) => n(b) - n(a));
    if (all.length >= 3) {
      $('hot-s').textContent = '30 ngày qua';
      const top = all.slice(0, 6); ol.innerHTML = top.map(s => { const f = byS(s); return `<li data-s="${s}"><a href="#xem-${s}"><img src="${bia(s, 'k5')}" alt="" width="600" height="480" loading="lazy"><span><b>${esc(f.t)}</b><small class="hc">↓ ${n(s).toLocaleString('vi-VN')} lượt tải</small></span></a></li>`; }).join('');
    }
    $$('.dlc[data-c]').forEach(x => { const v = n(x.dataset.c); if (v >= MIN) x.textContent = '↓ ' + v.toLocaleString('vi-VN') + ' lượt tải'; });
  }).catch(() => {});

  /* ---------- đường dẫn cũ và đường dẫn trực tiếp ---------- */
  const OLD = { 'kich-ban': 'phim', 'lut-mau': 'phim', 'quay-dung': 'phim', 'khung-bo-cuc': 'mxh', 'tu-duy-thiet-ke': 'brand', 'ky-nang-ai': 'ai' };
  const route = () => {
    const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
    if (h.startsWith('xem-')) { const f = byS(h.slice(4)); if (f) { show(f.kit); open(f.s); } return; }
    if (h.startsWith('tn-')) { const f = byS(h.slice(3)); if (f) { show(f.kit); setTimeout(() => f.li.scrollIntoView({ block: 'center' }), 60); } return; }
    const k = kits.find(x => x.id === h); if (k) { show(k.dataset.k); setTimeout(() => k.scrollIntoView(), 60); return; }
    if (OLD[h]) { show(OLD[h]); setTimeout(toSheet, 60); }
  };
  show(cur); markCards(); route(); addEventListener('hashchange', route);
})();
