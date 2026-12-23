/* Kho tài nguyên: giữ người xem ở lại trang.
   - Bấm thẻ tài nguyên: mở cửa sổ xem trước + tải ngay, kèm tài nguyên cùng chuyên mục.
   - Bấm bài học / "Đọc hướng dẫn": mở khung đọc ngay trên trang (tải nội dung bài, không chuyển trang).
   - Khối cuối trang: đăng ký nhận tài nguyên mới (SĐT/Zalo về Google Sheet, nguồn "kho-dang-ky"). */
(() => {
  const main = document.getElementById('main'); if (!main) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const live = !(/\.pages\.dev$/.test(location.hostname) || location.protocol === 'file:' || navigator.webdriver);
  const track = (o) => { if (!live) return; try { let v = localStorage.getItem('tg-vid'); if (!v) return; const b = JSON.stringify({ v, p: location.pathname, ...o }); navigator.sendBeacon ? navigator.sendBeacon('/api/t', b) : fetch('/api/t', { method: 'POST', body: b, keepalive: true }); } catch (x) {} };
  const origLink = href => [...document.querySelectorAll('.rs-dl a[download]')].find(a => a.getAttribute('href') === href && !a.closest('.kx'));
  const dlClick = e => { const a = e.target.closest('.kx .rs-dl a[download]'); if (!a) return; const o = origLink(a.getAttribute('href')); if (o) { e.preventDefault(); o.click(); } };

  /* ---------- khung chung ---------- */
  const box = document.createElement('div'); box.className = 'kx'; box.hidden = true;
  box.innerHTML = '<div class="kx-panel" role="dialog" aria-modal="true" aria-label="Xem tài nguyên"><button type="button" class="kx-x" aria-label="Đóng">×</button><div class="kx-in"></div></div>';
  document.body.append(box);
  const inner = box.querySelector('.kx-in'), panel = box.querySelector('.kx-panel');
  let opened = false, lastFocus = null;
  const open = (html, mode) => {
    inner.innerHTML = html; panel.className = 'kx-panel ' + mode; panel.scrollTop = 0;
    if (!opened) { lastFocus = document.activeElement; history.pushState({ kx: 1 }, ''); opened = true; }
    box.hidden = false; document.documentElement.classList.add('kx-lock'); box.querySelector('.kx-x').focus({ preventScroll: true });
  };
  const close = (fromPop) => {
    if (!opened) return; box.hidden = true; inner.innerHTML = ''; document.documentElement.classList.remove('kx-lock'); opened = false;
    if (!fromPop) history.back(); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  };
  addEventListener('popstate', () => { if (opened) close(true); });
  box.querySelector('.kx-x').addEventListener('click', () => close());
  box.addEventListener('click', e => { if (e.target === box) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened && !document.querySelector('.dl-gate:not([hidden])')) close(); });
  box.addEventListener('click', dlClick);

  /* ---------- xem trước tài nguyên ---------- */
  const cards = [...document.querySelectorAll('.lib-card')];
  const preview = card => {
    const img = card.querySelector('.lib-th img'), cat = card.querySelector('.lib-body small').textContent, h = card.querySelector('h3').textContent;
    const p = card.querySelector('.lib-body p').textContent, guide = card.querySelector('.lib-th').getAttribute('href');
    const dl = card.querySelector('.rs-dl').outerHTML, cs = card.dataset.c.split(' ');
    const rel = cards.filter(c => c !== card && c.dataset.c.split(' ').some(x => cs.includes(x))).slice(0, 3);
    const more = (rel.length ? rel : cards.filter(c => c !== card).slice(0, 3)).map(c => `<button type="button" class="kx-rel" data-id="${c.id}"><img src="${c.querySelector('.lib-th img').getAttribute('src')}" alt="" loading="lazy"><span><small>${esc(c.querySelector('.lib-body small').textContent)}</small>${esc(c.querySelector('h3').textContent)}</span></button>`).join('');
    open(`<div class="kx-pv"><div class="kx-img"><img src="${img.getAttribute('src')}" alt="${esc(h)}"></div><div class="kx-info"><span class="kicker">${esc(cat)} · MIỄN PHÍ</span><h2>${esc(h)}</h2><p>${esc(p)}</p>${dl}` +
      (/^goc-sang-tao-/.test(guide) ? `<button type="button" class="btn line kx-read" data-href="${guide}">Đọc hướng dẫn sử dụng</button>` : '') +
      `<small class="kx-note">Tài liệu TAGENCY tự soạn · dùng miễn phí, vui lòng ghi nguồn khi chia sẻ lại.</small></div></div><div class="kx-more"><b>Cùng chuyên mục</b><div>${more}</div></div>`, 'pv');
    if (card.id) track({ e: 'xem', l: card.id });
  };
  cards.forEach(c => c.querySelectorAll('.lib-th, h3 a').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); preview(c); })));
  box.addEventListener('click', e => { const r = e.target.closest('.kx-rel'); if (r) { const c = document.getElementById(r.dataset.id); c && preview(c); } });

  /* ---------- khung đọc bài ngay trên trang ---------- */
  const cache = {};
  const read = async href => {
    const slug = href.split('#')[0].replace(/\.html$/, '');
    open('<div class="kx-load">Đang mở bài…</div>', 'rd');
    try {
      const html = cache[slug] || (cache[slug] = await (await fetch(slug + (location.protocol === 'file:' || /localhost/.test(location.host) ? '.html' : ''))).text());
      const d = new DOMParser().parseFromString(html, 'text/html');
      const art = d.querySelector('article.prose'); if (!art) throw 0;
      art.querySelectorAll('.art-cta, script').forEach(n => n.remove());
      const kick = d.querySelector('.art-hero .kicker'), h1 = d.querySelector('.art-hero h1'), lead = d.querySelector('.art-hero .lead'), cover = d.querySelector('.art-cover img');
      const rel = [...d.querySelectorAll('.sec.tint .art-card')].slice(0, 3).map(a => `<button type="button" class="kx-rel kx-go" data-href="${a.getAttribute('href')}"><img src="${a.querySelector('img').getAttribute('src')}" alt="" loading="lazy"><span><small>${esc(a.querySelector('.cc-tag').textContent)}</small>${esc(a.querySelector('h3').textContent)}</span></button>`).join('');
      if (!opened) return;
      inner.innerHTML = `<header class="kx-hd">${kick ? `<span class="kicker">${kick.textContent}</span>` : ''}<h2>${h1 ? h1.textContent : ''}</h2>${lead ? `<p class="lead">${lead.textContent}</p>` : ''}</header>` +
        (cover ? `<div class="kx-cover"><img src="${cover.getAttribute('src')}" alt=""></div>` : '') + `<article class="prose kx-prose">${art.innerHTML}</article>` +
        `<div class="kx-end"><div class="art-cta dark"><h3>Cần TAGENCY làm cùng?</h3><p>Gửi nhu cầu, chúng tôi tư vấn miễn phí buổi đầu và gửi báo giá sơ bộ.</p><button type="button" class="btn sun kx-consult">Để lại thông tin tư vấn</button></div>` +
        (rel ? `<div class="kx-more"><b>Đọc tiếp</b><div>${rel}</div></div>` : '') + `<p class="kx-full"><a href="${slug}" target="_blank" rel="noopener">Mở bài trong tab mới ↗</a></p></div>`;
      panel.scrollTop = 0;
      track({ p: '/' + slug, r: location.href, s: 0 });
    } catch (x) { if (opened) inner.innerHTML = `<div class="kx-load">Chưa mở được bài. <a href="${slug}" target="_blank" rel="noopener">Mở trong tab mới ↗</a></div>`; }
  };
  const isArt = a => { const h = a.getAttribute('href') || ''; return /^goc-sang-tao-[a-z0-9-]+(\.html)?(#.*)?$/.test(h); };
  main.addEventListener('click', e => {
    if (e.defaultPrevented) return; const a = e.target.closest('a[href]'); if (!a || a.closest('.kx') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (isArt(a)) { e.preventDefault(); read(a.getAttribute('href')); }
  });
  box.addEventListener('click', e => {
    const r = e.target.closest('.kx-read, .kx-go'); if (r) { read(r.dataset.href); return; }
    if (e.target.closest('.kx-consult')) { close(); setTimeout(() => { const f = document.getElementById('dat-lich'); f && f.scrollIntoView({ behavior: 'smooth' }); }, 80); return; }
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const h = a.getAttribute('href');
    if (isArt(a)) { e.preventDefault(); read(h); }
    else if (/^#/.test(h)) { e.preventDefault(); const t = panel.querySelector(h); t && t.scrollIntoView({ behavior: 'smooth' }); }
    else if (/^(lien-he|#dat-lich)/.test(h)) { e.preventDefault(); close(); setTimeout(() => { const f = document.getElementById('dat-lich'); f && f.scrollIntoView({ behavior: 'smooth' }); }, 80); }
    else if (!/^(tel:|mailto:|https?:)/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- đăng ký nhận tài nguyên mới (cuối trang) ---------- */
  const sub = document.querySelector('.kho-sub form'); if (!sub) return;
  const ok = v => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.-]/g, ''));
  sub.addEventListener('submit', e => {
    e.preventDefault(); const v = sub.phone.value.trim(), err = sub.querySelector('.f-err'), okm = sub.querySelector('.f-ok');
    if (!ok(v)) { err.hidden = false; sub.phone.focus(); return; } err.hidden = true;
    if (sub.website.value) return;
    const topics = [...sub.querySelectorAll('input[name=topic]:checked')].map(i => i.value).join(', ') || 'Tất cả';
    if (window.TG_API) fetch(window.TG_API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ type: 'lead', source: 'kho-dang-ky', phone: v, name: 'Đăng ký nhận tài nguyên mới', service: topics, page: location.pathname.slice(1) }) }).catch(() => {});
    try { localStorage.setItem('tg_phone', v); } catch (x) {}
    okm.hidden = false; sub.querySelector('button[type=submit]').disabled = true;
  });
  document.querySelectorAll('[data-kho-cat]').forEach(b => b.addEventListener('click', () => {
    const c = document.querySelector('.lib-bar .pchip[data-c="' + b.dataset.khoCat + '"]'); if (c) { c.click(); document.querySelector('.lib-bar').scrollIntoView({ behavior: 'smooth' }); }
  }));
})();
