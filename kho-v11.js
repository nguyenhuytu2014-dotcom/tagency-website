/* Trang Kho tài nguyên: chọn việc thì mặt trời bay tới nhóm file, tìm một lần ra cả file, bài và nguồn, xem trước trang thật.
   Cổng để lại số điện thoại và bộ đếm lượt tải do app.js lo; khung đọc bài tại chỗ do kho.js lo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], id = s => document.getElementById(s);
  const main = id('main'), kh = $('.kh'); if (!kh) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9%/:.]+/g, ' ').trim();
  const still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width:901px)'), split = matchMedia('(min-width:1001px)');
  const track = o => window.__tgSend && window.__tgSend(o);
  const lam = () => still.matches ? 'instant' : 'smooth';

  /* ---------- dữ liệu lấy từ chính trang ---------- */
  const T = '/assets/tai-nguyen/thu/';
  const files = $$('.kw').map(el => ({ el, s: el.dataset.s, t: $('h3', el).textContent, d: $('h3+p', el).textContent, m: $('.mt span', el).textContent, v: el.closest('.kv').dataset.v, k: el.dataset.k, dl: $$('.rs-dl a[download]', el) }));
  const bai = $$('.kb-l li').map(el => ({ el, h: $('a', el).getAttribute('href'), t: $('b', el).textContent, k: $('small span', el).textContent, i: $('img', el).getAttribute('src') }));
  const nguon = $$('.kn-n li').map(el => ({ el, h: $('a', el).href, t: $('b', el).firstChild.textContent, d: $('p', el).textContent, k: $('h3', el.closest('.kn-n')).textContent }));
  const byS = s => files.find(f => f.s === s);
  [...files, ...bai, ...nguon].forEach(x => { x.nt = ' ' + norm(x.t) + ' '; x.nk = ' ' + norm(x.el.dataset.b ? x.k : '') + ' '; x.n = ' ' + norm([x.t, x.d, x.k, x.m, ...(x.dl || []).map(a => a.textContent)].filter(Boolean).join(' ')) + ' '; });

  /* ---------- cảnh kho: mặt trời bay tới việc đang chọn ---------- */
  const canh = $$('.kh-s picture'), nut = $$('.kh-v button'), sun = $('.kh-m'), svg = $('.kh-p'), nhan = $('.kh-t');
  const nap = v => { const p = canh.find(x => x.dataset.v === v); if (!p || p.dataset.xong) return p; p.dataset.xong = 1; $$('[data-srcset]', p).forEach(x => { x.srcset = x.dataset.srcset; }); const i = $('img', p); if (i.dataset.src) i.src = i.dataset.src; return p; };
  let dang = 'all';
  const chon = (v, tuTim) => {
    if (v === dang) return; dang = v; const p = nap(v), im = $('img', p);
    const doi = () => { if (dang !== v) return; canh.forEach(x => x.classList.toggle('on', x === p)); };
    im.complete && im.naturalWidth ? doi() : (im.decode ? im.decode().then(doi, doi) : doi());
    kh.dataset.v = v; sun.classList.remove('bay'); void sun.offsetWidth; if (!still.matches) sun.classList.add('bay');
    nut.forEach(b => b.setAttribute('aria-expanded', String(!tuTim && b.dataset.v === v)));
    if (nhan) nhan.hidden = true; if (v !== 'all') xep(v);
  };
  /* tên file nằm trên khay của nó; chỗ nào chật thì tự dạt ra để không đè nhau, không đè chữ và nút */
  const xep = v => {
    const cs = getComputedStyle(kh), l = parseFloat(cs.getPropertyValue('--l')), t = parseFloat(cs.getPropertyValue('--t')); if (!wide.matches || isNaN(l) || isNaN(t)) return;
    const W = kh.clientWidth, H = kh.clientHeight, trai = $('.kh-v').getBoundingClientRect().right + 14, R = $('.rail'), r = R && R.getBoundingClientRect();
    const ds = $$('#f-' + v + ' li').map(li => { li.style.removeProperty('--dx'); li.style.removeProperty('--dy'); const x = li.offsetLeft + l, y = li.offsetTop + t, w = li.offsetWidth, h = li.offsetHeight, c = li.className === 'kh-x'; return { li, c, w, h, x: c ? x - w / 2 : x, y: c ? y - h / 2 : y, x0: x, y0: y }; });
    for (let n = 0; n < 80; n++) {
      let yen = true;
      ds.forEach((a, i) => { if (a.c) return;
        ds.forEach((b, j) => { if (i === j) return; const ox = (a.w + b.w) / 2 + 8 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 8 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) return; yen = false; const d = oy / 2 + .5; a.y += a.y < b.y || (a.y === b.y && i < j) ? -d : d; if (!b.c) b.y += b.y > a.y ? d : -d; });
        let p = W - 14; if (r && r.width && a.y + a.h / 2 > r.top + scrollY - 8 && a.y - a.h / 2 < r.bottom + scrollY + 8) p = r.left - 10;
        a.x = Math.max(trai + a.w / 2, Math.min(p - a.w / 2, a.x)); a.y = Math.max(100 + a.h / 2, Math.min(H - 84 - a.h / 2, a.y)); });
      if (yen) break;
    }
    ds.forEach(a => { if (a.c) return; a.li.style.setProperty('--dx', Math.round(a.x - a.x0) + 'px'); a.li.style.setProperty('--dy', Math.round(a.y - a.y0) + 'px'); });
  };
  addEventListener('resize', () => { const b = nut.find(x => x.getAttribute('aria-expanded') === 'true'); if (b) xep(b.dataset.v); });
  nut.forEach(b => {
    b.addEventListener('click', () => { const cu = b.getBoundingClientRect().top; const v = b.getAttribute('aria-expanded') === 'true' ? 'all' : b.dataset.v; if (v === dang && v !== 'all') nut.forEach(x => x.setAttribute('aria-expanded', String(x === b))); if (v !== 'all' && !wide.matches) id('f-' + v).style.setProperty('--anh', `url(/assets/kho/can-${v}-m.webp)`);
      chon(v); if (v !== 'all') track({ e: 'xem', l: 'viec-' + v });
      const lech = b.getBoundingClientRect().top - cu; if (!wide.matches && Math.abs(lech) > 1) scrollBy({ top: lech, behavior: 'instant' }); /* việc mở trước đó gấp lại thì hàng vừa chạm vẫn ở nguyên dưới ngón tay */ });
    ['pointerenter', 'focus'].forEach(n => b.addEventListener(n, () => nap(b.dataset.v), { passive: true }));
  });
  addEventListener('load', () => (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => { if (wide.matches && !(navigator.connection || {}).saveData) nut.forEach(b => nap(b.dataset.v)); /* điện thoại chỉ tải cảnh khi chạm vào việc, đỡ tốn dữ liệu */ }));
  const ve = JSON.parse(id('kh-o').textContent), hinh = {};
  ve.forEach(o => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'), f = byS(o.s); p.setAttribute('points', o.g); svg.append(p); hinh[o.s] = p;
    p.addEventListener('click', () => mo(o.s));
    p.addEventListener('pointerenter', () => { if (dang === o.v) return; const q = o.g.split(' ').map(a => a.split(',').map(Number)); nhan.textContent = f.el.dataset.ngan; nhan.style.left = q.reduce((a, b) => a + b[0], 0) / q.length + '%'; nhan.style.top = q.reduce((a, b) => a + b[1], 0) / q.length + '%'; nhan.hidden = false; });
    p.addEventListener('pointerleave', () => { nhan.hidden = true; });
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let cho = 0; kh.addEventListener('pointermove', e => { if (cho || still.matches || !wide.matches) return; cho = requestAnimationFrame(() => { cho = 0; kh.style.setProperty('--px', ((.5 - e.clientX / innerWidth) * 16).toFixed(1) + 'px'); kh.style.setProperty('--py', ((.5 - e.clientY / innerHeight) * 12).toFixed(1) + 'px'); }); }, { passive: true });
  }

  /* ---------- tìm: không cần gõ dấu, hiểu các tên gọi khác nhau của cùng một thứ ---------- */
  const NHOM = [
    ['bao gia', 'chi phi', 'du toan', 'du tru', 'ngan sach', 'kinh phi', 'bao nhieu', 'gia ca', 'gia'],
    ['year end party', 'yep', 'tat nien', 'gala', 'tong ket', 'tiec', 'cuoi nam'],
    ['tet', 'nam moi', 'chuc tet', 'tan nien'],
    ['cau lenh', 'prompt', 'chatgpt', 'claude', 'gemini', 'ai'],
    ['tiktok', 'reels', 'shorts', 'video ngan', 'video doc'],
    ['nhan dien', 'logo', 'branding', 'brand', 'bo nhan dien'],
    ['ho so nang luc', 'profile', 'gioi thieu cong ty', 'nang luc'],
    ['lut', 'chinh mau', 'color grading', 'color', 'mau sac', 'mau phim', 'grading', 'cube'],
    ['storyboard', 'phan canh', 'shotlist'],
    ['kich ban', 'script', 'loi binh'],
    ['nhac', 'am thanh', 'sfx', 'audio', 'music'],
    ['font', 'phong chu', 'kieu chu'],
    ['icon', 'bieu tuong', 'minh hoa'],
    ['anh', 'hinh anh', 'stock', 'photo'],
    ['animation', 'hoat hinh', 'motion', '2d', '3d'],
    ['khung bo cuc', 'bo cuc', 'luoi', 'grid', 'layout'],
    ['safe zone', 'vung an toan', 'an toan'],
    ['nghiem thu', 'ban giao', 'thanh toan'],
    ['website', 'landing page', 'web'],
    ['lich', 'ke hoach', 'calendar'],
    ['checklist', 'danh sach viec']
  ];
  const BO = new Set('mau file tai cho cach lam cua va la gi mien phi toi can tim xin nhu the nao ve co cac nhung mot free template'.split(' '));
  const phanTich = q => {
    let r = ' ' + norm(q) + ' '; const can = [], go = [];
    if (/màu/i.test(q)) { can.push(NHOM[7]); go.push('mau'); r = r.replace(/ (chinh mau|mau phim|mau sac|mau) /, ' '); }
    NHOM.forEach(g => { let co = false; g.forEach(t => { while (r.includes(' ' + t + ' ')) { r = r.replace(' ' + t + ' ', ' '); go.push(t); co = true; } }); if (co && !can.includes(g)) can.push(g); });
    let tu = r.trim().split(/\s+/).filter(Boolean); const loc = tu.filter(t => !BO.has(t) && t.length > 1);
    return { can, go, tu: loc.length || can.length ? loc : tu };
  };
  const nho = { gia: / gia (?!y)/ };
  const co = (n, t) => nho[t] ? nho[t].test(n) : n.includes(' ' + t + ' ') || (t.length > 3 && n.includes(' ' + t));
  const cham = (x, p) => {
    let d = 0, thieu = 0;
    for (const g of p.can) { const a = g.some(t => co(x.nt, t)), b = a || g.some(t => co(x.n, t)); if (!b) { thieu++; continue; } d += (a ? 6 : 2) + (g.some(t => co(x.nk, t)) ? 3 : 0); }
    for (const t of p.tu) { if (co(x.nt, t)) d += 4; else if (co(x.n, t)) d += 1.5; else thieu++; }
    for (const t of p.go) d += co(x.nt, t) ? 3 : co(x.n, t) ? 1 : 0;
    return [d, thieu];
  };
  const tim = q => {
    const p = phanTich(q), het = p.can.length + p.tu.length, r = { f: [], b: [], n: [], tong: 0 }; if (!het) return r;
    const c = [files, bai, nguon].map(ds => ds.map((x, i) => [...cham(x, p), i, x])), it = Math.min(...c.flat().map(a => a[1])); if (it >= het) return r;
    ['f', 'b', 'n'].forEach((k, j) => { r[k] = c[j].filter(a => a[1] === it && a[0]).sort((a, b) => b[0] - a[0] || a[2] - b[2]).map(a => a[3]); }); r.tong = r.f.length + r.b.length + r.n.length; r.gan = it > 0; return r;
  };
  const GOI = ['báo giá', 'lịch Tết', 'tất niên', 'kịch bản TikTok', 'LUT màu', 'hồ sơ năng lực', 'logo', 'nhạc nền'];
  const goi = () => `<div class="goi">${GOI.map(g => `<button type="button" data-goi="${g}">${g}</button>`).join('')}</div>`;

  /* ô tìm trên cảnh: kết quả hiện ngay bên dưới, mặt trời bay tới nhóm có file khớp nhất */
  const o1 = id('tim'), o2 = id('tim2'), ra = $('.kh-r'), bao = id('tim-bao'), kq = id('kq'), bar = $('.tf'), kt = $('.kt');
  const dong = () => { ra.hidden = true; };
  const goiY = () => {
    const q = o1.value.trim(); Object.values(hinh).forEach(p => p.classList.remove('trung'));
    if (!q) { ra.innerHTML = '<p>Thử một trong các từ này:</p>' + goi(); ra.hidden = document.activeElement !== o1; bao.textContent = ''; if (dang !== 'all' && !nut.some(b => b.getAttribute('aria-expanded') === 'true')) chon('all'); return; }
    const r = tim(q), top = [...r.f.slice(0, 4).map(f => `<a href="#xem-${f.s}" data-mo="${f.s}"><img src="/assets/kho/file/${f.s}.webp" alt=""><span><b>${esc(f.t)}</b><small>File mẫu, ${esc(f.dl.map(a => a.lastChild.textContent).join(' và '))}</small></span></a>`),
      ...r.b.slice(0, r.f.length > 2 ? 2 : 4).map(b => `<a href="${b.h}"><img src="${b.i}" alt=""><span><b>${esc(b.t)}</b><small>Bài hướng dẫn</small></span></a>`),
      ...(r.f.length + r.b.length < 4 ? r.n.slice(0, 4).map(n => `<a href="${n.h}" target="_blank" rel="noopener nofollow"><img src="/assets/favicon.svg" alt="" style="visibility:hidden"><span><b>${esc(n.t)}</b><small>${esc(n.k)}, mở tab mới</small></span></a>`) : [])];
    ra.innerHTML = r.tong ? top.join('') + `<button type="button" class="het">Xem cả ${r.tong} kết quả</button>` : `<p>Chưa có “${esc(q)}” trong kho. Thử từ khác:</p>` + goi();
    ra.hidden = false; ra.scrollTop = 0; bao.textContent = r.tong ? `${r.tong} kết quả` : 'Chưa có kết quả';
    if (r.f.length) { chon(r.f[0].v, true); r.f.forEach(f => hinh[f.s].classList.add('trung')); }
  };
  let hen; const cham1 = f => { clearTimeout(hen); hen = setTimeout(f, 130); };
  o1.addEventListener('input', () => cham1(goiY)); o1.addEventListener('focus', goiY);
  o1.form.addEventListener('submit', e => { e.preventDefault(); if (o1.value.trim()) xemHet(o1.value.trim()); });
  o1.form.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!ra.hidden) e.preventDefault(); o1.focus(); dong(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || ra.hidden) return; const ds = $$('a,button', ra), i = ds.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    e.preventDefault(); (i < 0 ? o1 : ds[Math.min(i, ds.length - 1)]).focus();
  });
  document.addEventListener('pointerdown', e => { if (!o1.form.contains(e.target)) dong(); });
  o1.form.addEventListener('focusout', e => { if (e.relatedTarget && !o1.form.contains(e.relatedTarget)) dong(); });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goi]'); if (g) { const t = g.closest('.kq') ? o2 : o1; t.value = g.dataset.goi; t.focus(); t === o1 ? goiY() : ve2(); return; }
    if (e.target.closest('.kh-r .het')) xemHet(o1.value.trim());
    if (e.target.closest('.kh-r a')) dong();
  });

  /* xem hết: cả trang thành danh sách kết quả ngay dưới thanh tìm */
  const dau = () => kt.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(bar).top);
  const to = (t, p) => { const w = [...new Set([...p.tu, ...p.can.flat()])].filter(x => x.length > 1).sort((a, b) => b.length - a.length); const g = [...t], n = g.map(c => norm(c) || ' ').join(''); if (n.length !== g.length) return esc(t); const d = new Uint8Array(g.length); w.forEach(x => { for (let i = n.indexOf(x); i > -1; i = n.indexOf(x, i + 1)) { const c = i + x.length; if ((i === 0 || n[i - 1] === ' ') && (c >= n.length || n[c] === ' ' || !/[a-z0-9]/.test(n[c]))) d.fill(1, i, c); } }); let s = '', m = 0; g.forEach((c, i) => { if (d[i] && !m) { s += '<mark>'; m = 1; } if (!d[i] && m) { s += '</mark>'; m = 0; } s += esc(c); }); return s + (m ? '</mark>' : ''); };
  const ve2 = () => {
    const q = o2.value.trim(), r = tim(q), p = phanTich(q); main.classList.toggle('tim', !!q); kq.hidden = !q; chip(q ? '' : hien);
    try { history.replaceState(history.state, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch (x) {}
    if (!q) return;
    const K = kq.firstElementChild;
    if (!r.tong) { K.innerHTML = `<div class="khong"><h2>Kho chưa có “${esc(q)}”</h2><p>Thử một từ ngắn hơn, hoặc nhắn fanpage TAGENCY để chúng tôi chỉ file gần nhất.</p>${goi()}<a class="btn sun" href="https://m.me/61592981587992" target="_blank" rel="noopener">Nhắn fanpage</a></div>`; }
    else {
      const f = r.f.map(x => `<li class="kw" data-s="${x.s}"><a class="kw-t" href="#xem-${x.s}" data-mo="${x.s}" tabindex="-1" aria-hidden="true"><img src="/assets/kho/file/${x.s}.webp" alt=""></a><div class="kw-n"><h3><a href="#xem-${x.s}" data-mo="${x.s}">${to(x.t, p)}</a></h3><p>${esc(x.d)}</p><p class="mt"><span>${esc(x.m)}</span><button type="button" class="tl-a" data-mo="${x.s}">Xem trước<span class="sr"> ${esc(x.t)}</span></button></p></div><div class="rs-dl">${x.dl.map((a, i) => `<button type="button" class="btn line" data-tai="${x.s}" data-i="${i}">${a.innerHTML}</button>`).join('')}</div></li>`).join('');
      const b = r.b.map(x => `<li><a href="${x.h}"><img src="${x.i}" alt=""><span><b>${to(x.t, p)}</b><small>${esc(x.k)}</small></span></a></li>`).join('');
      const n = r.n.map(x => `<li><a class="ng" href="${x.h}" target="_blank" rel="noopener nofollow"><b>${to(x.t, p)}</b><small>${esc(x.d)}</small></a></li>`).join('');
      K.innerHTML = `<h2>${r.tong} kết quả ${r.gan ? 'gần với' : 'cho'} “${esc(q)}”</h2>` + (f ? `<div><h3 class="muc">File mẫu, ${r.f.length}</h3><ul>${f}</ul></div>` : '') + (b || n ? `<div>${b ? `<h3 class="muc">Bài hướng dẫn, ${r.b.length}</h3><ul class="ds2">${b}</ul>` : ''}${n ? `<h3 class="muc">Nguồn miễn phí, ${r.n.length}</h3><ul class="ds2">${n}</ul>` : ''}</div>` : '');
    }
    bao.textContent = r.tong ? `${r.tong} kết quả` : 'Chưa có kết quả';
    if (scrollY > dau()) scrollTo({ top: dau(), behavior: 'instant' });
  };
  const xemHet = q => { dong(); o2.value = q; ve2(); scrollTo({ top: dau(), behavior: lam() }); };
  o2.addEventListener('input', () => cham1(ve2)); o2.addEventListener('search', ve2);
  o2.addEventListener('keydown', e => { if (e.key === 'Escape' && o2.value) { o2.value = ''; ve2(); } });
  main.addEventListener('click', e => { const b = e.target.closest('[data-tai]'); if (b) byS(b.dataset.tai).dl[+b.dataset.i].click(); });

  /* tìm bằng giọng nói, chỉ hiện khi trình duyệt hỗ trợ */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('.kh-mic');
  if (SR) { mic.hidden = false; let r; mic.addEventListener('click', () => { if (r) { r.stop(); return; } r = new SR(); r.lang = 'vi-VN'; r.interimResults = true; mic.classList.add('nghe'); r.onresult = e => { o1.value = [...e.results].map(x => x[0].transcript).join(' ').replace(/[.?!]$/, ''); goiY(); }; r.onend = r.onerror = () => { r = null; mic.classList.remove('nghe'); o1.focus(); }; r.start(); }); }

  /* ---------- thanh tìm và cảnh cận đi theo phần đang đọc ---------- */
  const chips = $$('.tf .pchip'), kv = $$('.kv'), can = $$('.ks-g img'), khu = [...kv, id('bai-huong-dan'), id('nguon-mien-phi'), id('hoi-dap')];
  let hien = '';
  const chip = v => chips.forEach(c => { const a = c.dataset.v === v; if (a !== c.classList.contains('active')) { c.classList.toggle('active', a); a ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'); if (a && c.parentNode.scrollWidth > c.parentNode.clientWidth) c.parentNode.scrollTo({ left: c.offsetLeft - c.parentNode.offsetLeft - 40, behavior: lam() }); } });
  const napCan = i => { const m = can[i]; if (m && !m.getAttribute('src')) m.src = m.dataset.src; return m; };
  const soi = i => { const m = napCan(i), doi = () => { if (hien === m.dataset.v) can.forEach(x => x.classList.toggle('on', x === m)); }; m.complete && m.naturalWidth ? doi() : m.addEventListener('load', doi, { once: true }); napCan(i + 1); };
  const theo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const s = e.target, i = kv.indexOf(s); hien = i > -1 ? s.dataset.v : ({ 'bai-huong-dan': 'bai', 'nguon-mien-phi': 'nguon' })[s.id] || ''; if (!main.classList.contains('tim')) chip(hien); if (i > -1 && split.matches) soi(i); }), { rootMargin: '-42% 0px -57% 0px' });
  khu.forEach(s => theo.observe(s));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && split.matches) { o.disconnect(); napCan(0); if (!hien) { hien = kv[0].dataset.v; } if (kv.some(k => k.dataset.v === hien) && !can.some(m => m.classList.contains('on'))) soi(kv.findIndex(k => k.dataset.v === hien)); } }, { rootMargin: '500px' }).observe($('.ks'));
  new IntersectionObserver(e => { if (e[0].isIntersecting) { hien = ''; chip(''); } }, { rootMargin: '0px 0px -70% 0px' }).observe(kh);
  addEventListener('scroll', () => bar.classList.toggle('dinh', scrollY > dau() + 1), { passive: true });
  chips.forEach(c => c.addEventListener('click', () => { if (o2.value) { o2.value = ''; ve2(); } }));

  /* ---------- bài hướng dẫn: lọc theo chủ đề ---------- */
  const lb = $('.kb-l'), cb = $$('.kb-c .pchip'), het = id('b-het');
  cb.forEach(c => c.addEventListener('click', () => { const g = c.dataset.b; cb.forEach(x => { x.classList.toggle('active', x === c); x.setAttribute('aria-pressed', String(x === c)); }); lb.classList.toggle('gon', g === 'all' && !het.hidden); if (g !== 'all') lb.classList.remove('gon'); bai.forEach(b => { b.el.hidden = g !== 'all' && !b.el.dataset.b.split(' ').includes(g); }); het.style.display = g === 'all' ? '' : 'none'; }));
  het.addEventListener('click', () => { const n = $('.dai a', lb); lb.classList.remove('gon'); het.hidden = true; n && n.focus({ preventScroll: true }); });

  /* ---------- 30 nguồn: chọn loại ---------- */
  const cn = $$('.kn-l button'), gn = $$('.kn-n'), loai = g => { cn.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === g))); gn.forEach(n => { n.hidden = n.dataset.g !== g; }); };
  cn.forEach(b => b.addEventListener('click', () => loai(b.dataset.g))); loai(cn[0].dataset.g);

  /* ---------- còn mấy ngày tới Tết, lượt tải thật ---------- */
  const tet = $('.kv-p .tet'), con = Math.ceil((new Date(2027, 1, 6) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  if (tet && con > 0 && con < 120) { tet.textContent = ` Còn ${con} ngày.`; tet.hidden = false; }
  fetch('/api/hot').then(r => r.ok ? r.json() : null).then(d => { if (d && d.c) files.forEach(f => { const n = d.c[f.s]; if (n >= 20) $('.mt span', f.el).append(`, ${n} lượt tải trong 30 ngày qua`); }); }).catch(() => {});

  /* ---------- xem trước: ảnh bìa (nếu có), rồi trang thật của file ---------- */
  const box = document.createElement('dialog'); box.className = 'xt'; box.setAttribute('aria-labelledby', 'xt-h');
  box.innerHTML = '<div class="xt-p" role="group" tabindex="0" aria-label="Trang trong file"></div><div class="xt-i"><button type="button" class="xt-x" aria-label="Đóng"><span aria-hidden="true">×</span></button><h2 id="xt-h"></h2><p class="xt-m"></p><p class="mt"></p><div class="xt-d"></div><p class="xt-n">Để lại số điện thoại hoặc Zalo một lần là tải được cả kho.</p><div class="xt-g"></div></div>';
  document.body.append(box);
  const mo = s => {
    const f = byS(s); if (!f) return; const el = f.el, d = $('.xt-d', box), g = $('.xt-g', box), n = +el.dataset.n;
    $('#xt-h', box).textContent = f.t; $('.xt-m', box).textContent = f.d; $('.mt', box).textContent = f.dl.map(a => a.lastChild.textContent).join(', ') + ', ' + $('.mt span', el).textContent;
    $('.xt-p', box).innerHTML = (el.dataset.bia ? `<img src="${el.dataset.bia}" alt="Ảnh bìa ${esc(f.t)}" width="900" height="720">` : '') + Array.from({ length: n }, (_, i) => `<img src="${T + s}-${i + 1}.webp" alt="${esc(f.t)}, trang xem trước ${i + 1}">`).join('');
    d.textContent = ''; f.dl.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (i ? 'line' : 'sun'); b.textContent = 'Tải ' + a.lastChild.textContent; b.addEventListener('click', () => { box.close(); a.click(); }); d.append(b); });
    const bd = el.dataset.gd && bai.find(b => b.h === el.dataset.gd);
    g.innerHTML = (bd ? `<a class="tl-a" href="${bd.h}">${esc(bd.t)}</a>` : '') + (el.dataset.ct ? `<a class="tl-a" href="${el.dataset.ct}">Trang chi tiết của file này</a>` : ''); g.hidden = !g.innerHTML;
    let da; try { da = localStorage.getItem('tg_phone'); } catch (x) {} $('.xt-n', box).hidden = !!da;
    if (!box.open) box.showModal(); $('.xt-p', box).scrollTop = 0; document.documentElement.style.overflow = 'hidden'; track({ e: 'xem', l: 'tn-' + s });
  };
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.xt-x')) box.close(); });
  document.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; const a = e.target.closest('[data-mo]'); if (a) { e.preventDefault(); mo(a.dataset.mo); } });

  /* ---------- đường dẫn cũ và ?q= vẫn chạy ---------- */
  const neo = () => {
    const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
    if (h.startsWith('xem-')) { mo(h.slice(4)); return; }
    const t = id(h); if (!t || !main.contains(t)) return; if (o2.value) { o2.value = ''; ve2(); t.scrollIntoView(); }
    const v = t.closest('.kv'); if (v) chon(v.dataset.v);
    const r = t.closest('.kw'); if (r) { $$('.kw.nhin').forEach(x => x.classList.remove('nhin')); r.classList.add('nhin'); }
  };
  addEventListener('hashchange', neo); neo();
  const q = new URLSearchParams(location.search).get('q'); if (q) { o1.value = q; dong(); xemHet(q); }
})();
