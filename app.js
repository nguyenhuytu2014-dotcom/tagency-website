// Phim đặt ngay trên web: màn hình nhỏ hoặc mạng tiết kiệm thì dùng bản 720p
function tgVideo(goc, ten) {
  const c = navigator.connection || {}, nho = innerWidth < 900 || c.saveData || /2g|3g/.test(c.effectiveType || '');
  const v = document.createElement('video');
  v.controls = v.playsInline = v.autoplay = true; v.setAttribute('aria-label', ten); v.src = goc + (nho ? '-720' : '-1080') + '.mp4';
  const p = v.play(); if (p) p.catch(() => {});
  return v;
}
/* TAGENCY website v3 */
/* Nguồn lead (14/12/2026, chặng 78): ghi UTM + trang đích đầu tiên + referrer vào máy người xem (first-touch,
   có UTM mới thì cập nhật), gắn kèm mọi lead để tách nguồn theo kênh và trang. Không cookie, không IP. */
window.__tgAttr = (() => {
  const F = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
  let a = {};
  try {
    const q = new URLSearchParams(location.search);
    const cur = {}; F.forEach(k => { const v = q.get(k); if (v) cur[k] = v.slice(0, 100); });
    try { a = JSON.parse(localStorage.getItem('tg-attr') || '{}'); } catch (x) { a = {}; }
    if (Object.keys(cur).length || !a.landing_page) {
      a = { ...cur, landing_page: location.pathname.slice(0, 200), referrer: (document.referrer || '').slice(0, 300) };
      try { localStorage.setItem('tg-attr', JSON.stringify(a)); } catch (x) {}
    }
  } catch (x) {}
  return () => ({ ...a });
})();
window.__tgAttrText = () => { const a = window.__tgAttr(); const p = [a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(' / ');
  return 'Nguồn: ' + (p || 'trực tiếp hoặc tìm kiếm tự nhiên') + (a.landing_page ? ' | Trang vào đầu tiên: ' + a.landing_page : '') + (a.referrer ? ' | Từ: ' + a.referrer : ''); };
/* Bản tiếng Anh (/en/, 14/12/2026): nút đổi ngôn ngữ + chữ giao diện theo html lang */
window.TG_EN = document.documentElement.lang === 'en';
(() => {
  const VI2EN = { '/': '/en/', '/dich-vu': '/en/services', '/gioi-thieu': '/en/about', '/lien-he': '/en/contact' };
  const path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  let href, label, hl;
  if (window.TG_EN) { const back = Object.keys(VI2EN).find(k => VI2EN[k] === path || VI2EN[k] === path + '/'); href = back || '/'; label = 'VI'; hl = 'vi'; }
  else { href = VI2EN[path] || '/en/'; label = 'EN'; hl = 'en'; }
  if (document.querySelector('.lang-sw')) return;
  const cta = document.querySelector('.site-header .hd-cta'); if (!cta) return;
  const a = document.createElement('a'); a.className = 'lang-sw'; a.href = href; a.hreflang = hl; a.lang = hl; a.textContent = label;
  a.setAttribute('aria-label', window.TG_EN ? 'Xem bản tiếng Việt' : 'English version');
  cta.parentNode.insertBefore(a, cta);
})();
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mobile = () => matchMedia('(max-width:1024px)').matches;

  // header shadow + back-to-top
  const header = $('.site-header'), top = $('.totop'), rail = $('.rail');
  const onScroll = () => {
    const y = scrollY;
    rail && rail.classList.toggle('show', y > 420);
    header && header.classList.toggle('scrolled', y > 10);
    top && top.classList.toggle('show', y > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top && top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // mobile drawer
  const burger = $('.burger'), nav = $('#nav');
  const closeNav = () => { nav.classList.remove('open'); header.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  burger && burger.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); header.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // mega menu: click toggles (mobile accordion, desktop keyboard/touch)
  $$('.has-mega > .mega-tg').forEach(btn => btn.addEventListener('click', () => {
    const li = btn.parentElement, open = !li.classList.contains('open');
    $$('.has-mega.open').forEach(o => { if (o !== li) { o.classList.remove('open'); $('.mega-tg', o).setAttribute('aria-expanded', 'false'); } });
    li.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
  }));
  document.addEventListener('click', e => {
    if (!mobile() && !e.target.closest('.has-mega')) $$('.has-mega.open').forEach(o => { o.classList.remove('open'); $('.mega-tg', o).setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    $$('.has-mega.open').forEach(o => o.classList.remove('open'));
    if (nav && nav.classList.contains('open')) closeNav();
    if (document.activeElement && document.activeElement.closest('.mega')) document.activeElement.blur();
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { if (mobile()) closeNav(); }));

  // carousel
  // carousel dự án: slide ở giữa nổi bật, hai bên mờ
  const car = $('#case-car');
  if (car) {
    const slides = $$('.slide', car);
    let cur = 0;
    const center = s => s.offsetLeft - car.offsetLeft + s.offsetWidth / 2;
    const mark = () => {
      const mid = car.scrollLeft + car.clientWidth / 2;
      let best = 0, d = Infinity;
      slides.forEach((s, i) => { const x = Math.abs(center(s) - mid); if (x < d) { d = x; best = i; } });
      cur = best; slides.forEach((s, i) => s.classList.toggle('active', i === best));
    };
    const go = i => {
      cur = (i + slides.length) % slides.length;
      car.scrollTo({ left: center(slides[cur]) - car.clientWidth / 2, behavior: 'smooth' });
    };
    car.classList.add('ready'); mark();
    car.addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    $$('.car-foot .car-btn').forEach(b => b.addEventListener('click', () => go(cur + +b.dataset.dir)));
    slides.forEach((s, i) => s.addEventListener('click', e => { if (i !== cur) { e.preventDefault(); go(i); } }));
    car.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  }

  // nút cuộn ngang dùng chung (dải giải pháp)
  $$('.sc-btn').forEach(b => b.addEventListener('click', () => {
    const t = $(b.dataset.target); if (!t) return;
    const dir = +b.dataset.dir, max = t.scrollWidth - t.clientWidth - 4;
    const step = (t.firstElementChild ? t.firstElementChild.getBoundingClientRect().width : 320);
    if (dir > 0 && t.scrollLeft >= max) t.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && t.scrollLeft <= 4) t.scrollTo({ left: max, behavior: 'smooth' });
    else t.scrollBy({ left: dir * step, behavior: 'smooth' });
  }));

  // project filters
  const chips = $$('.chip'), status = $('#filter-status');
  chips.forEach(ch => ch.addEventListener('click', () => {
    const f = ch.dataset.f; let n = 0;
    chips.forEach(c => { const on = c === ch; c.classList.toggle('active', on); c.setAttribute('aria-pressed', String(on)); });
    $$('.nw-all .nw-item').forEach(c => { const show = f === 'all' || c.dataset.source === f; c.classList.toggle('hide', !show); if (show) n++; });
    $$('.art-grid .art-card').forEach(card => { const show = f === 'all' || card.dataset.cat === f; card.classList.toggle('hide', !show); if (show) n++; });
    $$('.case-grid .case-card').forEach(card => {
      const show = f === 'all' || card.dataset.cat.split(' ').includes(f);
      card.classList.toggle('hide', !show); if (show) n++;
    });
    if (status) status.textContent = `Đang hiển thị ${n} dự án`;
  }));

  // thời gian tương đối cho tin tức
  $$('time[datetime]').forEach(t => {
    const d = new Date(t.getAttribute('datetime')); if (isNaN(d)) return;
    const m = Math.max(1, Math.round((Date.now() - d) / 60000));
    if (window.TG_EN) { t.textContent = m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 43200 ? `${Math.round(m / 1440)} days ago` : d.toLocaleDateString('en-GB'); return; }
    t.textContent = m < 60 ? `${m} phút trước` : m < 1440 ? `${Math.round(m / 60)} giờ trước` : m < 43200 ? `${Math.round(m / 1440)} ngày trước` : d.toLocaleDateString('vi-VN');
  });

  // showreel
  const rb = $('.reel-play'), rv = $('#reel-video');
  // Máy tính: đoạn ngắn không tiếng chạy nền khi khung showreel vào màn hình
  if (rv && rv.dataset.xem && innerWidth > 900 && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection || {}).saveData) {
    let n; new IntersectionObserver(e => {
      if (rb.classList.contains('gone')) { if (n) n.remove(); return; }
      if (!e[0].isIntersecting) { if (n) n.pause(); return; }
      if (!n) { n = document.createElement('video'); n.className = 'reel-nen'; n.muted = n.loop = n.playsInline = true; n.setAttribute('aria-hidden', 'true'); n.tabIndex = -1; n.src = rv.dataset.xem; n.addEventListener('playing', () => n.classList.add('chay'), { once: true }); rv.before(n); }
      n.play().catch(() => {});
    }, { threshold: .25 }).observe(rb.parentElement);
  }
  if (rb && rv) rb.addEventListener('click', () => {
    if (rv.dataset.mp4) {
      const v = tgVideo(rv.dataset.mp4, 'Showreel TAGENCY 2026'); rb.classList.add('gone'); rb.parentElement.classList.add('playing');
      const n = rb.parentElement.querySelector('.reel-nen'); if (n) n.remove();
      rv.append(v); rv.classList.add('on'); $$('.reel-poster').forEach(ps => ps.classList.add('gone')); v.focus(); return;
    }
    const id = (rv.dataset.src || '').match(/embed\/([\w-]{11})/), watch = id ? 'https://www.youtube.com/watch?v=' + id[1] : '';
    // Lỗi 153: YouTube cần biết trang nhúng (Referer). Trang chạy trong khung xem trước hoặc file cục bộ thì mở thẳng YouTube.
    let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
    if (watch && (framed || location.protocol === 'file:')) { window.open(watch, '_blank', 'noopener'); return; }
    rb.classList.add('gone'); rb.parentElement.classList.add('playing');
    if (id) {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + id[1] + '?autoplay=1&rel=0&playsinline=1&origin=' + encodeURIComponent(location.origin);
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = 'Showreel TAGENCY';
      rv.appendChild(f); rv.classList.add('on');
    } else { rv.controls = true; rv.play(); }
    $$('.reel-poster').forEach(ps => ps.classList.add('gone'));
  });

  // thanh liên hệ dính đáy màn hình điện thoại: Gọi · Zalo · Báo giá
  if (!document.querySelector('.mbar')) {
    const bq = document.querySelector('#dat-lich') ? '#dat-lich' : (document.querySelector('article .art-cta') ? '#bao-gia' : (window.TG_EN ? '/en/contact' : 'lien-he'));
    const cta = document.querySelector('article .art-cta'); if (cta && bq === '#bao-gia') cta.id = 'bao-gia';
    const mb = document.createElement('nav'); mb.className = 'mbar'; mb.setAttribute('aria-label', window.TG_EN ? 'Quick contact' : 'Liên hệ nhanh');
    mb.innerHTML = window.TG_EN
      ? '<a href="tel:+84369222331">Call</a><a href="https://zalo.me/0369222331" target="_blank" rel="noopener">Zalo</a><a class="mb-q" href="' + bq + '">Get a quote</a>'
      : '<a href="tel:0369222331">Gọi ngay</a><a href="https://zalo.me/0369222331" target="_blank" rel="noopener">Nhắn Zalo</a><a class="mb-q" href="' + bq + '">Báo giá 24h</a>';
    document.body.appendChild(mb); document.body.classList.add('has-mbar');
  }

  // câu chuyện thành công (carousel trung tâm, vòng lặp)
  const sg = $('.story-stage');
  if (sg) {
    const tr = $('.story-track', sg), ss = $$('.st', tr), N = ss.length / 3, dots = $$('.story-dots i');
    const tt = $('.story-title'), td = $('.story-desc'), tc = $('.story-cat');
    let cur = N, timer;
    ss.forEach((s, k) => { if (k < N || k >= 2 * N) { s.tabIndex = -1; s.setAttribute('aria-hidden', 'true'); } });
    const place = anim => {
      const s = ss[cur]; tr.style.transition = anim ? '' : 'none';
      tr.style.transform = `translateX(${sg.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)}px)`;
      if (!anim) { void tr.offsetWidth; tr.style.transition = ''; }
    };
    const mark = () => {
      ss.forEach((s, k) => { s.classList.toggle('active', k === cur); s.classList.toggle('prev', k === cur - 1); s.classList.toggle('next', k === cur + 1); });
      dots.forEach((d, k) => d.classList.toggle('on', k === cur % N));
    };
    const info = () => {
      const a = ss[cur]; tc.textContent = a.dataset.cat; tt.textContent = a.dataset.title; td.textContent = a.dataset.desc;
      [tt, td, tc].forEach(x => { x.classList.remove('swap'); void x.offsetWidth; x.classList.add('swap'); });
    };
    const go = n => {
      cur = n; mark(); info(); place(true);
      clearTimeout(go.t);
      go.t = setTimeout(() => { if (cur < N || cur >= 2 * N) { cur = N + (cur % N); mark(); place(false); } }, 900);
    };
    const auto = () => { clearInterval(timer); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(cur + 1), 6000); };
    $('.story-btn.prev').addEventListener('click', () => { go(cur - 1); auto(); });
    $('.story-btn.next').addEventListener('click', () => { go(cur + 1); auto(); });
    ss.forEach((s, k) => s.addEventListener('click', ev => { if (k !== cur) { ev.preventDefault(); go(k); auto(); } }));
    dots.forEach((d, k) => d.addEventListener('click', () => { go(N + k); auto(); }));
    sg.addEventListener('mouseenter', () => clearInterval(timer)); sg.addEventListener('mouseleave', auto);
    addEventListener('resize', () => place(false)); addEventListener('load', () => place(false));
    mark(); info(); place(false); auto();
  }

  // solutions sticky nav highlight
  const solLinks = $$('.sol-nav a');
  if (solLinks.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) solLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('.sol-detail').forEach(s => io.observe(s));
  }

  // reveal on scroll
  const targets = $$('.sec-head, .case-card, .cl-marquee, .ai-orbit, .ind-row, .ind-side, .fw-group, .ai-card, .ai-side, .consult-form, .val, .art-card, .art-row, .svc-card, .need, .scope, .cs-block, .consult-in, .sd-in, .steps li, .solx-intro, .solx-col, .case-gallery figure');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t, i) => { if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('reveal'); t.style.transitionDelay = (i % 6) * 60 + 'ms'; io.observe(t); } });
    // bỏ delay sau khi hiện để hover không bị trễ
    document.addEventListener('transitionend', e => { const t = e.target; if (t.classList && t.classList.contains('reveal') && t.classList.contains('in')) { t.classList.remove('reveal', 'in'); t.style.transitionDelay = ''; } });
  }

  // biểu mẫu đặt lịch: gửi về data-endpoint nếu có, không thì mở ứng dụng email
  const goi = new URLSearchParams(location.search).get('goi');
  $$('form.brief').forEach(form => {
    if (goi && form.message) form.message.value = `Tôi quan tâm giải pháp ${goi}. `;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('.f-err', form), ok = $('.f-ok', form), btn = $('button[type=submit]', form); let bad = [];
      $$('[required]', form).forEach(el => { const good = el.type === 'checkbox' ? el.checked : el.value.trim() !== ''; el.classList.toggle('invalid', !good); if (!good) bad.push(el); });
      if (form.email && form.email.value && !form.email.checkValidity()) { form.email.classList.add('invalid'); bad.push(form.email); }
      if (bad.length) { err.hidden = true; void err.offsetWidth; err.hidden = false; err.textContent = bad.some(el => el.type === 'checkbox') ? (window.TG_EN ? 'Please tick the consent box so TAGENCY can contact you.' : 'Bạn tick vào ô đồng ý để TAGENCY liên hệ tư vấn nhé.') : (window.TG_EN ? 'Please fill in all fields marked * and check your email.' : 'Vui lòng điền đủ các mục có dấu * và kiểm tra email.'); bad[0].focus(); return; }
      err.hidden = true;
      const d = Object.fromEntries(new FormData(form));
      d.page = window.TG_EN ? location.pathname : (location.pathname.split('/').pop() || 'index.html'); if (window.TG_EN) d.lang = 'en'; d.time = new Date().toISOString(); Object.assign(d, window.__tgAttr());
      const mail = () => {
        const subject = `[Đặt lịch] ${d.service} - ${d.company || d.name}`;
        const body = `Họ tên: ${d.name}\nCông ty: ${d.company || ''}\nĐiện thoại: ${d.phone}\nEmail: ${d.email || ''}\nDịch vụ: ${d.service}\nTrang: ${d.page}\n${window.__tgAttrText()}\n\n${d.message}`;
        location.href = `mailto:agencymedia.t@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        ok.hidden = false; ok.textContent = window.TG_EN ? 'Your email app is open with your details - press Send to finish.' : 'Đã mở ứng dụng email với nội dung bạn điền - hãy bấm Gửi để hoàn tất.';
      };
      const ep = form.dataset.endpoint || window.TG_API; d.type = 'lead'; d.source = 'form'; d.message = (d.message || '') + '\n[' + window.__tgAttrText() + ']';
      if (!ep) return mail();
      btn.disabled = true;
      fetch(ep, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(d) })
        .then(() => { form.reset(); ok.hidden = false; ok.textContent = window.TG_EN ? 'Thank you - TAGENCY will be in touch soon.' : 'Đã nhận thông tin. TAGENCY sẽ liên hệ với bạn sớm.'; })
        .catch(mail).finally(() => { btn.disabled = false; });
    });
  });

  // ô prompt AI: gõ chữ lần lượt các câu mẫu
  $$('.ai-type').forEach(el => {
    const list = (el.dataset.text || '').split('|'); let i = 0, n = 0, del = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = list[0]; return; }
    const tick = () => {
      const t = list[i]; n += del ? -1 : 1; el.textContent = t.slice(0, n);
      let wait = del ? 22 : 48;
      if (!del && n === t.length) { del = true; wait = 1600; }
      else if (del && n === 0) { del = false; i = (i + 1) % list.length; wait = 350; }
      setTimeout(tick, wait);
    };
    tick();
  });
})();


/* v6: dự án theo sản phẩm + gói AI */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- Dự án: lọc theo dòng sản phẩm ----
  const shelves = $$('.pr-shelf');
  if (shelves.length) {
    const chips = $$('.pchip[data-sp]'), tiles = $$('.pr-tile'), st = $('#pr-status');
    const show = (sp, scroll) => {
      if (!chips.some(c => c.dataset.sp === sp)) sp = 'all';
      chips.forEach(c => { const on = c.dataset.sp === sp; c.classList.toggle('active', on); c.setAttribute('aria-pressed', String(on)); });
      tiles.forEach(t => t.classList.toggle('on', t.dataset.sp === sp));
      shelves.forEach(s => { const on = sp === 'all' || s.dataset.sp === sp; s.classList.toggle('hide', !on); s.classList.toggle('only', on && sp !== 'all'); });
      const chip = chips.find(c => c.dataset.sp === sp);
      chip && chip.scrollIntoView({ block: 'nearest', inline: 'center' });
      if (st) st.textContent = sp === 'all' ? 'Đang xem tất cả sản phẩm' : 'Đang xem: ' + chip.textContent.trim();
      if (scroll) { const t = sp === 'all' ? $('.pr-shelves') : $('#sp-' + sp); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    chips.forEach(c => c.addEventListener('click', () => {
      const sp = c.dataset.sp;
      history.replaceState(null, '', sp === 'all' ? location.pathname : '#sp-' + sp);
      show(sp, true);
    }));
    tiles.forEach(t => t.addEventListener('click', e => {
      e.preventDefault(); history.replaceState(null, '', '#sp-' + t.dataset.sp); show(t.dataset.sp, true);
    }));
    const fromHash = () => { const m = location.hash.match(/^#sp-([\w-]+)$/); if (m) show(m[1], true); };
    addEventListener('hashchange', fromHash);
    fromHash();
  }

  // ---- Gói AI: mở hộp ----
  const openPack = (card, on = true) => {
    const btn = $('.pk-open', card), box = $('.pk-in', card);
    card.classList.toggle('open', on); box.hidden = !on;
    btn.setAttribute('aria-expanded', String(on));
    $('.pk-open-t', btn).textContent = on ? 'Thu gọn' : 'Xem chi tiết gói';
  };
  $$('.pk-card').forEach(card => $('.pk-open', card).addEventListener('click', () => openPack(card, !card.classList.contains('open'))));
  const hashPack = () => { let c = null; try { c = location.hash && $(location.hash + '.pk-card'); } catch (e) {} if (c) { openPack(c); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  addEventListener('hashchange', hashPack); hashPack();

  // nút "Tôi muốn gói này" -> điền sẵn form
  $$('[data-want]').forEach(a => a.addEventListener('click', () => {
    const f = $('#dat-lich form'); if (!f) return;
    const sel = f.querySelector('select[name=service]'), msg = f.querySelector('textarea[name=message]');
    if (sel) [...sel.options].forEach(o => { if (o.text === 'Tích hợp AI vào marketing') sel.value = o.value; });
    if (msg) { const line = 'Tôi quan tâm: ' + a.dataset.want + '.'; if (!msg.value.includes(line)) msg.value = (line + ' ' + msg.value).trim(); }
    setTimeout(() => { const n = f.querySelector('input[name=name]'); n && n.focus({ preventScroll: true }); }, 700);
  }));

  // ---- Quiz chọn gói ----
  const qz = $('#qz');
  if (qz) {
    const qs = $$('.qz-q', qz), res = $('.qz-r', qz); let score = {}, step = 0;
    const go = i => { qs.forEach((q, k) => q.hidden = k !== i); res.hidden = i < qs.length; };
    $$('.qz-opts button', qz).forEach(b => b.addEventListener('click', () => {
      b.dataset.s.split(',').forEach(p => { const [k, v] = p.split(':'); score[k] = (score[k] || 0) + +v; });
      step++;
      if (step < qs.length) { go(step); $('button', qs[step]).focus(); return; }
      const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0];
      const card = $('#goi-' + best);
      $('.qz-name', res).textContent = $('.pk-name', card).textContent;
      $('.qz-hook', res).textContent = $('h3', card).textContent;
      const g = $('.qz-go', res); g.href = '#goi-' + best;
      g.onclick = e => { e.preventDefault(); openPack(card); card.scrollIntoView({ behavior: 'smooth', block: 'start' }); card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse'); };
      go(qs.length); $('.qz-name', res).setAttribute('tabindex', '-1'); $('.qz-name', res).focus();
    }));
    $('.qz-reset', qz).addEventListener('click', () => { score = {}; step = 0; go(0); });
  }
})();

/* v6.1: mega menu Dịch vụ - rê chuột/focus để đổi tab */
(() => {
  document.querySelectorAll('.svm').forEach(m => {
    const tabs = [...m.querySelectorAll('.svm-tab')], panels = [...m.querySelectorAll('.svm-panel')];
    const act = id => { tabs.forEach(t => t.classList.toggle('on', t.dataset.svm === id)); panels.forEach(p => p.classList.toggle('on', p.dataset.svm === id)); };
    tabs.forEach(t => { t.addEventListener('mouseenter', () => act(t.dataset.svm)); t.addEventListener('focus', () => act(t.dataset.svm)); });
  });
})();

/* v6.3: Tagi AI - trợ lý tư vấn tự động (kịch bản, chạy trên trình duyệt) */
(() => {
  if (window.TG_EN) return; // Tagi chỉ nói tiếng Việt: không bật trên bản tiếng Anh
  const PHONE = '0369 222 331', TEL = 'tel:0369222331', ZALO = 'https://zalo.me/0369222331', MAIL = 'agencymedia.t@gmail.com';
  const AV = '/assets/tagi-avatar.webp';
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

  const MENU = [['Làm phim doanh nghiệp', 'phim'], ['Animation & mascot', 'anim'], ['Nhận diện, ấn phẩm', 'thietke'], ['Hình ảnh sự kiện', 'sukien'], ['Thiết kế website', 'web'], ['Gói AI marketing', 'ai'], ['Chi phí thế nào?', 'gia'], ['Gặp người tư vấn', 'lead']];
  const NEXT = [['Chi phí thế nào?', 'gia'], ['Quy trình làm việc', 'quytrinh'], ['Để lại số điện thoại', 'lead'], ['Hỏi việc khác', 'menu']];
  const KB = {
    phim: { k: ['phim', 'tvc', 'video', 'quay', 'ky niem', 'thanh lap', 'phong su', 'tai lieu', 'gioi thieu cong ty'],
      a: 'TAGENCY làm <b>TVC, phim giới thiệu doanh nghiệp, phim kỷ niệm thành lập, phim tài liệu và video sự kiện</b>. Case gần nhất: <a href="du-an-mai-viet">phim 6 năm Mai Việt Land</a>, <a href="du-an-cwd">phim tài liệu CWD</a>. Xem chi tiết tại <a href="dich-vu-phim">Phim thương hiệu</a>.' },
    anim: { k: ['animation', 'hoat hinh', 'motion', 'mascot', 'nhan vat', 'explainer', 'dao tao', 'elearning', 'linh vat'],
      a: 'Mảng mạnh của TAGENCY: <b>phim hoạt hình 2D, motion graphics, mascot và hệ nhân vật</b>. Ví dụ: <a href="du-an-vatm">30 phim đào tạo cho VATM</a>, <a href="du-an-bidv">8 phim văn hóa BIDV</a>, <a href="du-an-fecon">mascot FECON</a>.' },
    thietke: { k: ['logo', 'nhan dien', 'thiet ke', 'catalogue', 'brochure', 'ho so nang luc', 'bao cao thuong nien', 'an pham', 'so tay', 'key visual', 'guideline'],
      a: 'Bên mình thiết kế <b>nhận diện, hồ sơ năng lực, catalogue, báo cáo thường niên, sổ tay văn hóa và key visual</b>. Tham khảo: <a href="du-an-vnp">nhận diện Vietnam Post Logistics</a>, <a href="du-an-kdi">catalogue KDI</a>. Xem tất cả theo loại sản phẩm tại <a href="du-an">trang Dự án</a>.' },
    sukien: { k: ['su kien', 'backdrop', 'san khau', 'led', 'standee', 'hoi nghi', 'le', 'gala', 'tat nien', 'year end'],
      a: 'Với sự kiện, TAGENCY làm trọn <b>key visual, backdrop, standee, nội dung LED, video mở màn và video tổng kết</b>. Ví dụ: <a href="du-an-nikko">Hotel Nikko</a>, <a href="du-an-vaba">VABA CUP</a>. Bạn nhớ báo ngày diễn ra sự kiện để mình xếp lịch nhé.' },
    web: { k: ['web', 'website', 'landing', 'trang', 'seo'],
      a: 'Mình làm <b>website giới thiệu doanh nghiệp, landing page chiến dịch, website dự án và trang portfolio</b>, có sẵn biểu mẫu thu khách. Xem <a href="dich-vu-thiet-ke-website">Thiết kế website</a>.' },
    ai: { k: ['ai', 'chatgpt', 'gpt', 'claude', 'gemini', 'tu dong', 'chatbot', 'prompt'],
      a: 'TAGENCY có <b>6 gói AI</b>: AI Mirror (ChatGPT nói gì về công ty bạn), Brand Voice, Mascot Live, Ký ức chuyển động, Studio không máy quay, Cỗ máy nội dung 30 ngày. <a href="ai-marketing#goi-ai">Mở các gói AI</a> - có cả bản soi AI miễn phí.' },
    gia: { k: ['gia', 'chi phi', 'bao nhieu', 'bao gia', 'ngan sach', 'tien', 'phi'],
      a: 'Chi phí phụ thuộc vào <b>loại sản phẩm, độ dài, số bối cảnh và thời gian cần bàn giao</b>, nên TAGENCY không đưa giá chung chung. Buổi trao đổi đầu tiên <b>miễn phí</b>; sau khi nắm brief, bên mình gửi báo giá chi tiết theo từng hạng mục. Bạn có thể cho mình biết ngân sách dự kiến để được tư vấn phương án phù hợp.' },
    quytrinh: { k: ['quy trinh', 'bao lau', 'thoi gian', 'tien do', 'lam the nao', 'cac buoc'],
      a: 'Quy trình <b>T·A·G</b> 6 bước: lắng nghe brief → định vị thông điệp → concept hình ảnh → kịch bản & storyboard → sản xuất & hậu kỳ → bàn giao. Thời gian tùy hạng mục, sẽ được chốt cùng mốc duyệt ngay từ đầu. <a href="gioi-thieu#quy-trinh">Xem quy trình</a>.' },
    duan: { k: ['du an', 'portfolio', 'khach hang', 'da lam', 'case', 'mau'],
      a: 'Bạn xem các dự án đã chia theo từng loại sản phẩm tại <a href="du-an">trang Dự án</a> - phim, animation, mascot, nhận diện, ấn phẩm, sự kiện… Phim và video có trên <a href="https://www.youtube.com/@tmediaagency8888" target="_blank" rel="noopener">kênh YouTube</a>.' },
    lienhe: { k: ['lien he', 'sdt', 'so dien thoai', 'hotline', 'zalo', 'email', 'dia chi', 'goi'],
      a: `Bạn gọi hoặc nhắn Zalo <a href="${TEL}">${PHONE}</a>, email <a href="mailto:${MAIL}">${MAIL}</a>. Hoặc để lại số, TAGENCY sẽ gọi lại.` },
    chao: { k: ['xin chao', 'chao', 'hello', 'hi', 'alo'], a: 'Chào bạn! Bạn đang cần làm sản phẩm hình ảnh nào để mình tư vấn đúng hướng?' },
  };

  let step = null, lead = {};
  const fab = document.createElement('button');
  fab.className = 'tagi-fab'; fab.type = 'button'; fab.setAttribute('aria-label', 'Chat với Tagi AI');
  fab.innerHTML = `<img src="${AV}" alt=""><i></i><span>Hỏi Tagi AI</span>`;
  const win = document.createElement('section');
  win.className = 'tagi-win'; win.setAttribute('aria-label', 'Chat với Tagi AI'); win.setAttribute('role', 'dialog');
  win.innerHTML = `<div class="tg-top"><img src="${AV}" alt=""><div><b>Tagi AI</b><small>Trợ lý tư vấn của TAGENCY</small></div><button type="button" class="tg-x" aria-label="Đóng">×</button></div>
<div class="tg-body" aria-live="polite"></div>
<form class="tg-in"><input type="text" placeholder="Nhập câu hỏi của bạn…" aria-label="Câu hỏi" autocomplete="off"><button type="submit" aria-label="Gửi"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
<p class="tg-note">Tagi trả lời tự động · Báo giá chính thức do TAGENCY gửi sau khi trao đổi</p>`;
  document.body.append(fab, win);
  const body = win.querySelector('.tg-body'), form = win.querySelector('.tg-in'), input = form.querySelector('input');

  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const say = (html, who = 'bot') => { const m = document.createElement('div'); m.className = 'tg-m ' + who; if (who === 'me') m.textContent = html; else m.innerHTML = html; body.append(m); scroll(); return m; };
  const chips = list => { const c = document.createElement('div'); c.className = 'tg-chips'; list.forEach(([t, v]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { c.remove(); say(t, 'me'); route(v); }; c.append(b); }); body.append(c); scroll(); };
  const bot = (html, next) => new Promise(r => { const t = say('<i></i><i></i><i></i>'); t.classList.add('typing'); setTimeout(() => { t.remove(); say(html); next && chips(next); r(); }, 550); });

  const route = v => {
    if (v === 'goform') { close(); document.querySelector('#dat-lich').scrollIntoView({ behavior: 'smooth' }); return; }
    if (v === 'zalo') { window.open(ZALO, '_blank', 'noopener'); return; }
    if (v === 'menu') return bot('Bạn muốn tìm hiểu thêm về mảng nào?', MENU);
    if (v === 'lead') { step = 'name'; lead = {}; return bot('Tuyệt! Cho mình xin <b>tên của bạn</b> nhé.'); }
    const it = KB[v]; if (it) return bot(it.a, v === 'gia' ? [['Để lại số điện thoại', 'lead'], ['Quy trình làm việc', 'quytrinh'], ['Hỏi việc khác', 'menu']] : NEXT);
  };
  const match = text => {
    const t = ' ' + norm(text) + ' '; let best = null, sc = 0;
    for (const [id, it] of Object.entries(KB)) { let s = 0; it.k.forEach(k => { if (t.includes(' ' + k + ' ') || (k.length > 3 && t.includes(k))) s += k.length; }); if (s > sc) { sc = s; best = id; } }
    return best;
  };
  const finishLead = () => {
    step = null;
    const msg = `Khách chat Tagi AI - ${lead.name}, SĐT ${lead.phone}. Nhu cầu: ${lead.need}`;
    if (window.TG_API) {
      fetch(window.TG_API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ type: 'lead', source: 'tagi', name: lead.name, phone: lead.phone, message: lead.need + '\n[' + window.__tgAttrText() + ']', service: 'Chat Tagi AI', page: location.pathname.split('/').pop() || 'index.html', ...window.__tgAttr() }) })
        .then(() => bot(`Cảm ơn ${lead.name}! TAGENCY đã nhận thông tin và sẽ gọi lại cho bạn sớm. Cần gấp, bạn gọi <a href="${TEL}">${PHONE}</a> nhé.`, [['Hỏi việc khác', 'menu']]))
        .catch(() => bot(`Mạng đang chập chờn, bạn gọi <a href="${TEL}">${PHONE}</a> hoặc nhắn <a href="${ZALO}" target="_blank" rel="noopener">Zalo</a> giúp mình nhé.`));
      return;
    }
    const f = document.querySelector('#dat-lich form.brief');
    if (f) {
      f.querySelector('[name=name]').value = lead.name; f.querySelector('[name=phone]').value = lead.phone;
      f.querySelector('[name=message]').value = lead.need;
      bot(`Cảm ơn ${lead.name}! Mình đã điền sẵn thông tin vào form <b>Đặt lịch trao đổi</b> - bạn chỉ cần bấm gửi. Hoặc gọi ngay <a href="${TEL}">${PHONE}</a>.`, [['Tới form đặt lịch', 'goform'], ['Nhắn Zalo', 'zalo']]);
    } else {
      bot(`Cảm ơn ${lead.name}! Bấm nút dưới để gửi thông tin cho TAGENCY qua email, hoặc nhắn Zalo <a href="${ZALO}" target="_blank" rel="noopener">${PHONE}</a>.`);
      const c = document.createElement('div'); c.className = 'tg-chips';
      c.innerHTML = `<a href="mailto:${MAIL}?subject=${encodeURIComponent('Tư vấn từ Tagi AI - ' + lead.name)}&body=${encodeURIComponent(msg)}">Gửi email</a><a href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a>`;
      setTimeout(() => { body.append(c); scroll(); }, 600);
    }
  };
  const handle = text => {
    if (step === 'name') { lead.name = text.trim().slice(0, 60); step = 'phone'; return bot(`Chào ${lead.name}! Số điện thoại để TAGENCY gọi lại là gì?`); }
    if (step === 'phone') {
      const p = text.replace(/[^\d+]/g, '');
      if (p.length < 9) return bot('Số này hình như chưa đúng, bạn nhập lại giúp mình nhé (ví dụ 09xx xxx xxx).');
      lead.phone = p; step = 'need'; return bot('Bạn mô tả ngắn nhu cầu nhé: làm gì, dùng vào dịp nào, cần khi nào?');
    }
    if (step === 'need') { lead.need = text.trim().slice(0, 500); return finishLead(); }
    const id = match(text);
    if (id) return route(id);
    bot(`Câu này để người của TAGENCY trả lời sẽ chính xác hơn. Bạn gọi/Zalo <a href="${TEL}">${PHONE}</a> hoặc để lại số để được gọi lại nhé.`, [['Để lại số điện thoại', 'lead'], ['Xem các dịch vụ', 'menu']]);
  };

  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; say(v, 'me'); input.value = ''; handle(v); });
  let started = false;
  const openWin = () => {
    win.classList.add('open'); fab.classList.add('hide');
    if (!started) { started = true; say('Xin chào! Mình là <b>Tagi</b> - trợ lý AI của TAGENCY 👋<br>Bạn đang cần làm gì để mình gợi ý đúng dịch vụ và dự án mẫu?'); chips(MENU); }
    setTimeout(() => input.focus(), 250);
  };
  function close() { win.classList.remove('open'); fab.classList.remove('hide'); }
  fab.addEventListener('click', openWin);
  win.querySelector('.tg-x').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && win.classList.contains('open')) close(); });
  document.querySelectorAll('[data-tagi-open]').forEach(b => b.addEventListener('click', openWin));
})();

/* v6.4: ẩn ảnh ngoài (báo, YouTube) nếu không tải được */
document.querySelectorAll('img[referrerpolicy="no-referrer"]').forEach(i => {
  const drop = () => i.remove();
  if (i.complete && !i.naturalWidth) drop(); else i.addEventListener('error', drop);
});

/* v6.7: lọc chuyên mục trang Tin tức */
(() => {
  const chips = [...document.querySelectorAll('.pchip[data-nx]')]; if (!chips.length) return;
  const cards = [...document.querySelectorAll('.nx-card')];
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.nx;
    chips.forEach(x => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    cards.forEach(k => k.classList.toggle('hide', f !== 'all' && k.dataset.cat !== f));
  }));
})();

/* v7.7: mọi lần mở trang mới đều bắt đầu từ đầu trang (trừ khi có #mục) */
(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const toTop = () => { if (location.hash) return; window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
  toTop(); document.addEventListener('DOMContentLoaded', toTop); addEventListener('load', toTop); addEventListener('pageshow', toTop);
})();

/* v7: thả tim + bình luận (Tin tức, Tài nguyên). Lưu vào Google Sheet qua window.TG_API; chưa có API thì chạy chế độ xem thử (localStorage). */
(() => {
  const API = window.TG_API || '';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
               set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let jn = 0;
  const jsonp = params => new Promise((ok, no) => {
    const cb = '__tg' + (++jn) + Date.now(), s = document.createElement('script');
    window[cb] = d => { ok(d); delete window[cb]; s.remove(); };
    s.onerror = () => { no(); delete window[cb]; s.remove(); };
    s.src = API + '?' + new URLSearchParams({ ...params, callback: cb }); document.head.append(s);
    setTimeout(() => { if (window[cb]) { no(); window[cb] = () => { delete window[cb]; }; s.remove(); } }, 9000);  // Apps Script trả lời muộn vẫn gọi hàm: để hàm rỗng, tránh lỗi console
  });
  const post = params => fetch(API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(params) });
  const liked = id => ls.get('tg-liked', {})[id];
  const setLiked = (id, v) => { const m = ls.get('tg-liked', {}); if (v) m[id] = 1; else delete m[id]; ls.set('tg-liked', m); };
  const localCmts = id => ls.get('tg-cmt-' + id, []);
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n);
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  const BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';

  // số liệu cho mọi phần tử cần đếm
  const ids = [...new Set([...$$('[data-soc-id]').map(e => e.dataset.socId), ...$$('.soc').map(e => e.dataset.id)])];
  const stats = {};
  ids.forEach(id => stats[id] = { likes: liked(id) && !API ? 1 : 0, comments: API ? 0 : localCmts(id).length });
  const paint = () => {
    $$('[data-soc-id]').forEach(el => {
      const s = stats[el.dataset.socId]; if (!s) return;
      let m = $('.soc-mini', el); if (!m) { m = document.createElement('span'); m.className = 'soc-mini'; (el.querySelector('.nx-tx, .rs-body, .dg-tx') || el).append(m); }
      m.innerHTML = `<i class="${liked(el.dataset.socId) ? 'on' : ''}">${HEART}${fmt(s.likes)}</i><i>${BUBBLE}${fmt(s.comments)}</i>`;
      m.hidden = !s.likes && !s.comments && !liked(el.dataset.socId);  // 0 tim, 0 bình luận thì ẩn, tránh bằng chứng xã hội ngược
    });
    $$('.soc').forEach(w => {
      const s = stats[w.dataset.id]; if (!s) return;
      const l = $('.soc-like b', w), c = $('.soc-cmt b', w); if (l) l.textContent = fmt(s.likes); if (c) c.textContent = fmt(s.comments);
    const lb = $('.soc-like', w), cb = $('.soc-cmt', w); if (lb) lb.hidden = !s.likes; if (cb) cb.hidden = !s.comments;
    });
  };
  const loadStats = () => jsonp({ type: 'stats', ids: ids.join(',') }).then(d => {
    if (d && d.stats) Object.entries(d.stats).forEach(([k, v]) => stats[k] = v); paint();
  }).catch(() => {});
  if (API && ids.length) {  // chỉ gọi Apps Script khi khách cuộn gần tới phần thả tim/bình luận: trang mở nhanh hơn
    const els = $$('[data-soc-id], .soc');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); loadStats(); } }, { rootMargin: '600px 0px' });
      els.forEach(e => io.observe(e));
    } else loadStats();
  }

  // thanh tương tác đầy đủ
  $$('.soc').forEach(w => {
    const id = w.dataset.id, url = w.dataset.url || location.href.split('#')[0];
    w.innerHTML = `<div class="soc-bar">
<button type="button" class="soc-like" aria-pressed="false">${HEART}<span>Thích</span><b>0</b></button>
<button type="button" class="soc-cmt" aria-expanded="false">${BUBBLE}<span>Bình luận</span><b>0</b></button>
<div class="soc-share"><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Chia sẻ Facebook</a><button type="button" class="soc-copy">Sao chép link</button></div></div>
<div class="soc-box" hidden><ul class="soc-list"></ul>
<form class="soc-form" novalidate><img src="/assets/tagi-avatar.webp" alt="" width="36" height="36"><div class="soc-fields">
<input name="name" maxlength="60" placeholder="Tên của bạn" autocomplete="name"><textarea name="text" rows="2" maxlength="1000" placeholder="Viết bình luận…" required></textarea>
<input name="website" tabindex="-1" autocomplete="off" class="soc-hp" aria-hidden="true"><div class="soc-row"><small class="soc-note"></small><button type="submit">Gửi</button></div></div></form></div>`;
    const like = $('.soc-like', w), cbtn = $('.soc-cmt', w), box = $('.soc-box', w), list = $('.soc-list', w), form = $('.soc-form', w), note = $('.soc-note', w);
    if (!API) note.textContent = 'Chế độ xem thử: tim và bình luận chỉ lưu trên máy bạn.';
    const sync = () => { const on = !!liked(id); like.classList.toggle('on', on); like.setAttribute('aria-pressed', String(on)); };
    sync();
    like.addEventListener('click', () => {
      const on = !liked(id); setLiked(id, on); stats[id].likes = Math.max(0, stats[id].likes + (on ? 1 : -1)); sync(); paint();
      like.classList.remove('pop'); void like.offsetWidth; like.classList.add('pop');
      if (API) post({ type: 'like', id, delta: on ? 1 : -1 }).catch(() => {});
    });
    const item = (c, pending) => `<li${pending ? ' class="pending"' : ''}><span class="soc-av">${esc((c.name || 'B')[0].toUpperCase())}</span><div><b>${esc(c.name || 'Bạn đọc')}</b>${pending ? '<em>' + pending + '</em>' : ''}<p>${esc(c.text)}</p></div></li>`;
    let loaded = false;
    const load = () => {
      if (loaded) return; loaded = true;
      const mine = localCmts(id);
      if (!API) { list.innerHTML = mine.map(c => item(c, 'chỉ trên máy bạn')).join('') || '<li class="soc-empty">Chưa có bình luận. Hãy là người đầu tiên!</li>'; return; }
      list.innerHTML = '<li class="soc-empty">Đang tải bình luận…</li>';
      jsonp({ type: 'comments', id }).then(d => {
        const arr = (d && d.comments) || [];
        list.innerHTML = arr.map(c => item(c)).join('') + mine.filter(m => m.pending).map(c => item(c, 'chờ duyệt')).join('') || '<li class="soc-empty">Chưa có bình luận. Hãy là người đầu tiên!</li>';
      }).catch(() => { list.innerHTML = '<li class="soc-empty">Chưa tải được bình luận.</li>'; });
    };
    cbtn.addEventListener('click', () => { const open = box.hidden; box.hidden = !open; cbtn.setAttribute('aria-expanded', String(open)); if (open) { load(); setTimeout(() => form.text.focus(), 50); } });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const text = form.text.value.trim(), name = form.name.value.trim() || 'Bạn đọc';
      if (text.length < 2) { form.text.focus(); return; }
      if (form.website.value) return;
      const c = { name, text, time: Date.now(), pending: !!API };
      const mine = localCmts(id); mine.push(c); ls.set('tg-cmt-' + id, mine);
      list.querySelector('.soc-empty')?.remove();
      list.insertAdjacentHTML('beforeend', item(c, API ? 'chờ duyệt' : 'chỉ trên máy bạn'));
      form.text.value = '';
      if (API) { post({ type: 'comment', id, name, text, page: location.pathname.split('/').pop() }).catch(() => {}); note.textContent = 'Cảm ơn bạn! Bình luận sẽ hiển thị sau khi được duyệt.'; }
      else { stats[id].comments++; paint(); }
    });
    $('.soc-copy', w).addEventListener('click', e => {
      const b = e.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { b.textContent = 'Đã sao chép ✓'; }, () => { b.textContent = url; });
      setTimeout(() => { b.textContent = 'Sao chép link'; }, 2200);
    });
  });
  paint();
})();

/* v7: lọc + tìm trang Tài nguyên */
(() => {
  const chips = [...document.querySelectorAll('.pchip[data-rs]')]; if (!chips.length) return;
  const items = [...document.querySelectorAll('.rs-card[data-cat]')], q = document.getElementById('rs-q'), empty = document.querySelector('.rs-empty');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  items.forEach(k => k._t = norm(k.textContent));
  let cur = 'all';
  const apply = () => {
    const words = q ? norm(q.value.trim()).split(/\s+/).filter(Boolean) : []; let n = 0;
    items.forEach(k => { const show = (cur === 'all' || k.dataset.cat === cur) && words.every(w => k._t.includes(w)); k.classList.toggle('hide', !show); if (show) n++; });
    if (empty) empty.hidden = n > 0;
  };
  chips.forEach(c => c.addEventListener('click', () => {
    cur = c.dataset.rs;
    chips.forEach(x => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    apply();
  }));
  q && q.addEventListener('input', apply);
})();

/* v8: Kho tài nguyên kiểu thư viện - lọc chuyên mục + tìm kiếm + lời mời tư vấn theo chuyên mục */
(() => {
  const bar = document.querySelector('.lib-bar'); if (!bar) return;
  const chips = [...bar.querySelectorAll('.pchip[data-c]')], items = [...document.querySelectorAll('.lib-card[data-c], .kr[data-c], .kho-hoc .art-card[data-c]')];
  const secs = [...document.querySelectorAll('[data-sec]')], q = document.getElementById('lib-q'), empty = document.querySelector('.lib-empty');
  const cta = document.querySelector('.lib-cta'), ctaP = cta && cta.querySelector('p'), ctaA = cta && cta.querySelector('a');
  const T = {
    kb: ['Phim thương hiệu', 'Cần người viết kịch bản và sản xuất trọn gói? TAGENCY tư vấn miễn phí buổi đầu và gửi báo giá sơ bộ.'],
    lut: ['Phim thương hiệu', 'Muốn phim doanh nghiệp có màu riêng của thương hiệu? TAGENCY quay, dựng và chỉnh màu trọn gói.'],
    qd: ['Phim thương hiệu', 'Đang chuẩn bị làm phim doanh nghiệp, TVC hay phim kỷ niệm? Gửi nhu cầu, TAGENCY tư vấn miễn phí và gửi báo giá sơ bộ.'],
    bocuc: ['Thiết kế thương hiệu', 'Cần bộ nhận diện, ấn phẩm hay nội dung mạng xã hội đồng bộ? TAGENCY tư vấn và báo giá sơ bộ.'],
    tk: ['Thiết kế thương hiệu', 'Cần bộ nhận diện, hồ sơ năng lực hay key visual? Gửi nhu cầu để TAGENCY tư vấn và báo giá sơ bộ.'],
    ai: ['Tích hợp AI vào marketing', 'Muốn đưa AI vào quy trình marketing của doanh nghiệp? TAGENCY tư vấn miễn phí buổi đầu.']
  };
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  items.forEach(el => { el._t = norm(el.textContent); el._c = el.dataset.c.split(' '); });
  let cur = 'all';
  const apply = () => {
    const words = q ? norm(q.value.trim()).split(/\s+/).filter(Boolean) : []; let n = 0;
    items.forEach(el => { const show = (cur === 'all' || el._c.includes(cur)) && words.every(w => el._t.includes(w)); el.classList.toggle('hide', !show); if (show) n++; });
    secs.forEach(sec => sec.classList.toggle('hide', !sec.querySelector('[data-c]:not(.hide):not(.pchip)')));
    if (empty) empty.hidden = n > 0;
    if (cta) { const t = T[cur]; cta.hidden = !t; if (t) { ctaP.textContent = t[1]; ctaA.dataset.hocWant = t[0]; } }
  };
  const pick = (c, scroll) => {
    cur = c.dataset.c;
    chips.forEach(x => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    apply();
    if (c.dataset.slug) history.replaceState(null, '', '#' + c.dataset.slug); else if (scroll !== false) history.replaceState(null, '', location.pathname);
    if (scroll) { const top = bar.getBoundingClientRect().top + scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hd')) || 80); if (scrollY > top) scrollTo({ top, behavior: 'smooth' }); }
  };
  chips.forEach(c => c.addEventListener('click', () => pick(c, true)));
  q && q.addEventListener('input', apply);
  const fromHash = () => { const h = location.hash.slice(1); const c = h && chips.find(x => x.dataset.slug === h); if (c) { pick(c, false); bar.scrollIntoView({ block: 'start' }); } };
  addEventListener('hashchange', fromHash); fromHash();
  ctaA && ctaA.addEventListener('click', () => {
    const f = document.querySelector('#dat-lich form'); if (!f) return;
    const sel = f.querySelector('select[name=service]'), msg = f.querySelector('textarea[name=message]'), sv = ctaA.dataset.hocWant;
    if (sel) [...sel.options].forEach(o => { if (o.text === sv) sel.value = o.value; });
    if (msg && !msg.value) msg.value = 'Tôi xem Kho tài nguyên, cần tư vấn ' + sv.toLowerCase() + ': ';
    setTimeout(() => { const n = f.querySelector('input[name=name]'); n && n.focus({ preventScroll: true }); }, 700);
  });
})();

/* v7.2: mở toàn bộ khách hàng */
document.querySelectorAll('[data-cl-all]').forEach(b => b.addEventListener('click', () => {
  const g = b.closest('.wrap').querySelector('.cl-all'); if (!g) return;
  const open = g.hidden; g.hidden = !open; b.setAttribute('aria-expanded', String(open));
  b.textContent = open ? 'Thu gọn' : b.textContent.replace('Thu gọn', '') || 'Xem toàn bộ khách hàng';
  if (!open) b.textContent = 'Xem toàn bộ ' + g.children.length + ' khách hàng';
}));

/* v7.3: tab loại website */
(() => {
  const tabs = [...document.querySelectorAll('.wv-tab')]; if (!tabs.length) return;
  const panels = [...document.querySelectorAll('.wv-panel')];
  const show = k => { tabs.forEach(t => { const on = t.dataset.wv === k; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); }); panels.forEach(p => p.classList.toggle('on', p.dataset.wv === k)); };
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.wv)));
  const fromHash = () => { const m = location.hash.match(/^#web-([\w-]+)$/); if (m) { show(m[1]); document.getElementById('loai-website').scrollIntoView({ block: 'start' }); } };
  addEventListener('hashchange', fromHash); fromHash();
})();

/* v7.4: lọc dự án website */
(() => {
  const chips = [...document.querySelectorAll('.pchip[data-wp]')]; if (!chips.length) return;
  const cards = [...document.querySelectorAll('.wp')];
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.wp;
    chips.forEach(x => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    cards.forEach(k => k.classList.toggle('hide', f !== 'all' && k.dataset.wp !== f));
  }));
})();

/* v7.6: thư viện phim YouTube */
(() => {
  const lib = document.getElementById('phim-youtube'); if (!lib) return;
  const chips = [...lib.querySelectorAll('.pchip[data-yt]')], cards = [...lib.querySelectorAll('.yt-card')];
  chips.forEach(c => c.addEventListener('click', () => {
    const f = c.dataset.yt;
    chips.forEach(x => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', String(on)); });
    cards.forEach(k => k.classList.toggle('hide', f !== 'all' && k.dataset.yt !== f));
  }));
  let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed || location.protocol === 'file:') return; // trong khung xem thử: mở YouTube ở tab mới
  const m = document.createElement('div'); m.className = 'yt-modal'; m.hidden = true;
  m.innerHTML = '<div></div><button type="button" aria-label="Đóng">×</button>'; document.body.append(m);
  const close = () => { m.hidden = true; m.firstChild.innerHTML = ''; };
  m.addEventListener('click', e => { if (e.target === m || e.target.tagName === 'BUTTON') close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close(); });
  cards.forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + a.dataset.ytId + '?autoplay=1&rel=0&playsinline=1&origin=' + encodeURIComponent(location.origin);
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
    m.firstChild.innerHTML = ''; m.firstChild.append(f); m.hidden = false;
  }));
})();

/* v7.7: phát phim trên trang phim + nút xem thêm */
(() => {
  document.querySelectorAll('[data-fm-more]').forEach(b => b.addEventListener('click', () => {
    const g = b.closest('.pr-shelf').querySelector('.fm-more'); if (!g) return;
    g.hidden = !g.hidden; b.textContent = g.hidden ? 'Xem thêm ' + g.children.length + ' ' + (b.dataset.word || 'phim') : 'Thu gọn';
  }));
  const p = document.querySelector('.fm-player'); if (!p) return;
  if (p.dataset.mp4) {
    p.querySelector('.fm-play').addEventListener('click', e => { const v = tgVideo(p.dataset.mp4, p.querySelector('img').alt); p.append(v); e.currentTarget.remove(); v.focus(); });
    return;
  }
  // luôn phát ngay trên trang; kèm link dự phòng nếu trình duyệt chặn trình phát nhúng
  if (!p.nextElementSibling || !p.nextElementSibling.classList.contains('fm-alt')) {
    const alt = document.createElement('p'); alt.className = 'fm-alt';
    alt.innerHTML = 'Không phát được? <a href="https://www.youtube.com/watch?v=' + p.dataset.ytId + '" target="_blank" rel="noopener">Xem phim trên YouTube ↗</a>';
    p.after(alt);
  }
  p.querySelector('.fm-play').addEventListener('click', () => {
    const id = p.dataset.ytId;
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&origin=' + encodeURIComponent(location.origin);
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = p.querySelector('img').alt;
    p.append(f); p.querySelector('.fm-play').remove();
  });
})();

/* Chặn copy chữ, lưu ảnh và video trên toàn web (28/12/2026). Mục Tài nguyên để mở: trang kho, /tai-nguyen/, quà tặng.
   Ô nhập liệu, số điện thoại, email và nút tải tài nguyên vẫn dùng bình thường. Chỉ cản người xem thông thường;
   máy tìm kiếm và trợ lý AI vẫn đọc đủ chữ vì nội dung trong HTML giữ nguyên.
   Mỗi lần bị chặn ghi sự kiện: copy (đoạn chữ), luu-anh (tên tệp), luu-trang (phím tắt), tối đa 5 lần mỗi loại một trang. */
(() => {
  const trang = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (/^\/(goc-sang-tao|qua-tang|tai-nguyen(\/.*)?)$/.test(trang)) return;
  const en = document.documentElement.lang === 'en';
  document.documentElement.classList.add('khoa-copy');
  const MO = 'input, textarea, select, [contenteditable], a[href^="tel:"], a[href^="mailto:"]';
  const goc = n => (n && n.nodeType === 3 ? n.parentElement : n);
  const mo = n => { n = goc(n); return !!(n && n.closest && n.closest(MO)); };
  const dem = {};
  const ghi = (e, l) => { dem[e] = (dem[e] || 0) + 1; if (dem[e] <= 5 && window.__tgSend) window.__tgSend({ e, l: (l || '').replace(/\s+/g, ' ').trim().slice(0, 120) }); };
  let hop, hen;
  const bao = () => {
    if (!hop) { hop = document.createElement('div'); hop.className = 'khoa-bao'; hop.setAttribute('role', 'status'); document.body.append(hop); }
    hop.innerHTML = en ? 'This content belongs to TAGENCY. Need materials? <a href="https://zalo.me/0369222331" target="_blank" rel="noopener">Message us on Zalo</a>'
      : 'Nội dung thuộc bản quyền TAGENCY. Cần tư liệu, bạn <a href="https://zalo.me/0369222331" target="_blank" rel="noopener">nhắn Zalo cho TAGENCY</a>';
    hop.classList.add('hien'); clearTimeout(hen); hen = setTimeout(() => hop.classList.remove('hien'), 3500);
  };
  const tenAnh = t => { const m = t.matches('img, video') ? t : t.querySelector('img, video'); return m ? (m.currentSrc || m.src || '').split('?')[0].split('/').pop() : ''; };
  document.addEventListener('contextmenu', e => {
    const t = goc(e.target); if (!t || !t.closest || mo(t)) return;
    const m = t.closest('img, video, picture, .media');
    if (!m && t.closest('a[href]')) return; // link chữ: vẫn mở được trong thẻ mới
    e.preventDefault(); bao(); if (m) ghi('luu-anh', tenAnh(m));
  });
  document.addEventListener('dragstart', e => { const t = goc(e.target); if (t && t.closest && !mo(t)) e.preventDefault(); });
  ['copy', 'cut'].forEach(ev => document.addEventListener(ev, e => {
    if (mo(e.target) || mo(document.activeElement)) return;
    const s = getSelection(); if (s && s.rangeCount && mo(s.getRangeAt(0).commonAncestorContainer)) return;
    e.preventDefault(); bao(); ghi('copy', String(s || ''));
  }));
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    const k = (e.key || '').toLowerCase();
    if (k === 's' || k === 'u' || k === 'p') { e.preventDefault(); bao(); ghi('luu-trang', 'phim-' + k); }
  });
  const tat = v => { v.setAttribute('controlslist', 'nodownload'); };
  document.querySelectorAll('video').forEach(tat);
  new MutationObserver(ds => ds.forEach(d => d.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches('video')) tat(n); else n.querySelectorAll('video').forEach(tat); }))).observe(document.body, { childList: true, subtree: true });
})();
/* Tài nguyên: trước khi tải, khách chọn 1 trong 2: để lại SĐT/Zalo (lưu Google Sheet qua TG_API, nguồn "tai-ve", nhớ trên máy)
   hoặc nhận file qua Messenger fanpage (mở m.me kèm từ khóa; fanpage trả link bằng trả lời tự động theo từ khóa). */
(() => {
  const links = document.querySelectorAll('.rs-dl a[download]'); if (!links.length) return;
  const PAGE = 'https://m.me/61592981587992';
  const CODE = { '30-cau-lenh-ai-cho-marketing': 'AI30', 'mau-kich-ban-phim-doanh-nghiep-2-cot': 'KICHBAN', 'mau-storyboard-6-khung': 'STORYBOARD', 'checklist-chuan-bi-ngay-quay': 'CHECKLIST', 'brand-canvas-dinh-vi-thuong-hieu': 'CANVAS', 'mau-brief-thiet-ke-nhan-dien': 'BRIEF', 'luoi-bo-cuc-mang-xa-hoi': 'LUOI', 'mau-kich-ban-phim-tong-ket-su-kien': 'TONGKET', 'mau-kich-ban-tiktok-doanh-nghiep': 'TIKTOK', 'bo-6-lut-mau-tagency': 'LUT', 'khung-bo-cuc-quay-dung': 'KHUNG', 'checklist-tu-duy-thiet-ke': 'THIETKE', 'lich-noi-dung-tet-2027-fanpage-tiktok': 'TET2027', 'bang-so-sanh-bao-gia-lam-phim': 'BAOGIA', 'bang-du-toan-chi-phi-lam-phim-doanh-nghiep': 'DUTOAN', 'mau-brief-lam-video-doanh-nghiep': 'BRIEFPHIM', 'bo-year-end-party-checklist-kich-ban-video-tong-ket': 'YEP', 'kich-ban-video-chuc-tet-ceo': 'TETCEO', 'checklist-nghiem-thu-video-truoc-khi-thanh-toan': 'NGHIEMTHU', '40-cau-lenh-ai-viet-kich-ban-video-va-caption': 'AI40', 'checklist-in-an-pham-tet-2027': 'INTET', 'bo-thu-loi-chuc-gui-qua-tet-khach-hang': 'QUATET' };
  const KEY = 'tg_phone', ok = v => /^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.-]/g, ''));
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const m = document.createElement('div'); m.className = 'dl-gate'; m.hidden = true;
  m.innerHTML = '<form class="dl-box" novalidate><button type="button" class="dl-x" aria-label="Đóng">×</button><b>Nhận tài liệu miễn phí</b>' +
    '<p class="dl-name"></p><p>Chọn một cách nhận file. TAGENCY chỉ liên hệ khi bạn cần tư vấn, không spam.</p>' +
    '<label for="dl-phone">Số điện thoại / Zalo</label><input id="dl-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="09xx xxx xxx" required>' +
    '<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
    '<label for="dl-role">Bạn là (không bắt buộc)</label><select id="dl-role" name="role"><option value="">Chưa muốn chia sẻ</option><option>Chủ doanh nghiệp</option><option>Marketer</option><option>Nhân sự / hành chính</option><option>Freelancer / người làm sáng tạo</option></select>' +
    '<label class="consent"><input type="checkbox" name="call15"> <span>Gọi tư vấn 15 phút sau khi tôi tải file</span></label>' +
    '<small class="dl-err" role="alert" hidden>Số điện thoại chưa đúng (10 số, bắt đầu bằng 03, 05, 07, 08, 09).</small>' +
    '<button class="btn sun" type="submit">Tải ngay</button><span class="dl-or">hoặc</span>' +
    '<a class="btn line dl-ms" href="' + PAGE + '" target="_blank" rel="noopener">Nhận qua Messenger fanpage</a>' +
    '<small class="dl-hint">Mở Messenger của TAGENCY và gửi mã có sẵn để nhận file. Số điện thoại được xử lý theo <a href="/chinh-sach-bao-mat" target="_blank" rel="noopener">Chính sách bảo mật</a>.</small></form>';
  document.body.appendChild(m);
  const f = m.querySelector('form'), inp = f.phone, err = m.querySelector('.dl-err'), ms = m.querySelector('.dl-ms'), nm = m.querySelector('.dl-name'); let pending = null;
  const resName = a => { const c = a.closest('[data-res]'); if (c) return c.dataset.res; const h = a.closest('.rs-card') && a.closest('.rs-card').querySelector('h3'); return h ? h.textContent : 'Tài nguyên'; };
  const stem = a => (a.getAttribute('href') || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '');
  const close = () => { m.hidden = true; pending = null; };
  const go = a => { if (window.__tgSend) window.__tgSend({ e: 'tai-file', l: (a.getAttribute('href')||'').split('/').pop() }); const x = document.createElement('a'); x.href = a.href; x.download = ''; document.body.appendChild(x); x.click(); x.remove(); };
  links.forEach(a => a.addEventListener('click', e => {
    if (get()) { if (window.__tgSend) window.__tgSend({ e: 'tai-file', l: (a.getAttribute('href')||'').split('/').pop() }); return; }
    e.preventDefault(); pending = a; const n = resName(a), code = CODE[stem(a)] || 'TAILIEU';
    nm.textContent = n;
    ms.href = PAGE + '?ref=tai-' + code.toLowerCase() + '&text=' + encodeURIComponent('Gửi mình file ' + n + ' (mã ' + code + ')');
    m.hidden = false; err.hidden = true; inp.focus();
  }));
  ms.addEventListener('click', () => { if (pending && window.__tgSend) window.__tgSend({ e: 'tai-messenger', l: stem(pending) }); setTimeout(close, 300); });
  m.querySelector('.dl-x').onclick = close;
  m.addEventListener('click', e => { if (e.target === m) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close(); });
  f.addEventListener('submit', e => {
    e.preventDefault(); const v = inp.value.trim();
    if (!ok(v)) { err.hidden = false; inp.focus(); return; }
    if (f.website.value) return close();
    const name = resName(pending);
    if (window.TG_API) fetch(window.TG_API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ type: 'lead', source: 'tai-ve', phone: v, name: 'Tải tài nguyên', service: name + (f.role.value ? ' | ' + f.role.value : '') + (f.call15.checked ? ' | Gọi tư vấn 15 phút' : ''), page: location.pathname.slice(1), message: '[' + window.__tgAttrText() + ']', ...window.__tgAttr() }) }).catch(() => {});
    try { localStorage.setItem(KEY, v); } catch (x) {}
    if (window.__tgSend) window.__tgSend({ e: 'lead', l: stem(pending) });
    const a = pending; close(); go(a);
  });
})();

/* Đếm lượt xem trang + bấm gọi/Zalo/email/tải tài liệu/gửi form (gửi về /api/t, không cookie, không lưu IP) */
(() => {
  try {
    if (navigator.webdriver || /\.pages\.dev$/.test(location.hostname) || location.protocol === 'file:') return;
    const ls = (k, f) => { try { let v = localStorage.getItem(k); if (!v) { v = f(); localStorage.setItem(k, v); } return v; } catch (x) { return f(); } };
    const vid = ls('tg-vid', () => Math.random().toString(36).slice(2) + Date.now().toString(36));
    let s = 0; try { if (!sessionStorage.getItem('tg-s')) { sessionStorage.setItem('tg-s', '1'); s = 1; } } catch (x) {}
    const send = o => { window.__tgSend = send; const b = JSON.stringify({ v: vid, p: location.pathname, ...o }); if (!(navigator.sendBeacon && navigator.sendBeacon('/api/t', b))) fetch('/api/t', { method: 'POST', body: b, keepalive: true }).catch(() => {}); };
    const q = new URLSearchParams(location.search);
    send({ r: document.referrer, s, us: q.get('utm_source'), um: q.get('utm_medium'), uc: q.get('utm_campaign') });
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      const h = a.getAttribute('href');
      const n = /^tel:/.test(h) ? 'goi' : /zalo\.me/.test(h) ? 'zalo' : /^mailto:/.test(h) ? 'email' : /facebook\.com|m\.me|messenger/.test(h) ? 'facebook' : null;
      if (n) send({ e: n, l: h });
      else if (a.hasAttribute('download') && a.closest('.rs-dl')) send({ e: 'tai', l: h.split('/').pop() }); // bấm nút file; tai-file chỉ ghi khi file thật bắt đầu tải
      else if (a.closest('.rs-card') && /^\/(tai-nguyen\/[a-z0-9-]+|goc-sang-tao-[a-z0-9-]+)$/.test(h)) send({ e: 'tai-xem', l: h.split('/').pop() }); // bấm thẻ xem mẫu hoặc đọc hướng dẫn
    }, true);
    document.addEventListener('submit', e => { const f = e.target; send({ e: 'form', l: (f.id || f.className || f.getAttribute('action') || '').toString() }); }, true);
  } catch (x) {}
})();

/* Khung Báo giá nhanh 24 giờ cuối bài viết (PR #5, bổ sung ô đồng ý 12/12/2026) */
(() => {
  const page = location.pathname.split('/').pop() || '';
  if (!/^goc-sang-tao-.+/.test(page)) return;
  const related = [...document.querySelectorAll('section.sec')].find(s => s.textContent.includes('Bài viết liên quan'));
  if (!related || document.querySelector('.quote-frame')) return;
  const box = document.createElement('section');
  box.className = 'sec quote-frame-sec';
  box.innerHTML = `<div class="wrap"><div class="quote-frame">
    <h2>Báo giá nhanh trong 24 giờ</h2>
    <p>Để lại họ tên và số điện thoại, TAGENCY gọi lại tư vấn và gửi báo giá theo đúng nhu cầu của bạn.</p>
    <form class="brief quote-form" novalidate>
      <input type="hidden" name="service" value="Báo giá nhanh 24 giờ">
      <label>Họ tên *<input name="name" required autocomplete="name" placeholder="Họ tên của bạn"></label>
      <label>Điện thoại / Zalo *<input name="phone" required autocomplete="tel" inputmode="tel" placeholder="Số điện thoại hoặc Zalo"></label>
      <label>Nhu cầu của bạn<textarea name="message" rows="2" placeholder="Ví dụ: phim tổng kết cuối năm, khoảng 3 phút (không bắt buộc)"></textarea></label>
      <label class="consent"><input type="checkbox" name="consent" required> <span>Tôi đồng ý để TAGENCY liên hệ tư vấn và xử lý thông tin tôi cung cấp theo <a href="chinh-sach-bao-mat" target="_blank" rel="noopener">Chính sách bảo mật</a>. *</span></label>
      <p class="f-err" hidden></p><p class="f-ok" hidden></p>
      <div class="quote-actions"><button type="submit">Nhận báo giá</button>
      <a class="quote-zalo" href="https://zalo.me/0369222331" target="_blank" rel="noopener">Nhắn Zalo 0369 222 331</a></div>
    </form></div></div>`;
  related.parentNode.insertBefore(box, related);
  const form = box.querySelector('form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = form.querySelector('.f-err'), ok = form.querySelector('.f-ok'), btn = form.querySelector('button[type=submit]');
    const bad = [...form.querySelectorAll('[required]')].filter(el => !(el.type === 'checkbox' ? el.checked : el.value.trim() !== ''));
    bad.forEach(el => el.classList.add('invalid'));
    [...form.querySelectorAll('[required]')].forEach(el => { if (!bad.includes(el)) el.classList.remove('invalid'); });
    if (bad.length) { err.hidden = true; void err.offsetWidth; err.hidden = false; err.textContent = bad.some(el => el.type === 'checkbox') ? 'Bạn tick vào ô đồng ý để TAGENCY liên hệ tư vấn nhé.' : 'Vui lòng điền đủ các mục có dấu *.'; bad[0].focus(); return; }
    err.hidden = true;
    const d = Object.fromEntries(new FormData(form));
    d.page = page; d.time = new Date().toISOString(); d.type = 'lead'; d.source = 'bao-gia-nhanh'; Object.assign(d, window.__tgAttr()); d.message = (d.message || '') + '\n[' + window.__tgAttrText() + ']';
    const mail = () => { location.href = `mailto:agencymedia.t@gmail.com?subject=${encodeURIComponent('[Báo giá nhanh] ' + d.name)}&body=${encodeURIComponent(`Họ tên: ${d.name}\nĐiện thoại: ${d.phone}\nTrang: ${d.page}\n${window.__tgAttrText()}\n\n${d.message || ''}`)}`; ok.hidden = false; ok.textContent = 'Đã mở ứng dụng email với nội dung bạn điền - hãy bấm Gửi để hoàn tất.'; };
    if (!window.TG_API) return mail();
    btn.disabled = true;
    fetch(window.TG_API, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(d) })
      .then(() => { form.reset(); ok.hidden = false; ok.textContent = window.TG_EN ? 'Thank you - TAGENCY will be in touch soon.' : 'Đã nhận thông tin. TAGENCY sẽ liên hệ với bạn sớm.'; })
      .catch(mail).finally(() => { btn.disabled = false; });
  });
})();

/* Luật xuống dòng tiếng Việt (25/12/2026): từ ghép, tên riêng, số đi với đơn vị luôn nằm cùng một dòng;
   tiêu đề không để một chữ rơi lẻ xuống dòng cuối. Thấy cặp chữ nào còn bị tách thì thêm vào TU. */
(() => {
  if (window.TG_EN) return;
  const TU = `câu chữ|làm sẵn|khám phá|hòa quyện|gợi ý|bối cảnh|bản nháp|bản sửa|lời dặn|men tro|trợ lý|thương hiệu|doanh nghiệp|dự án|đội ngũ|hình ảnh|ấn phẩm|giải thích|giải pháp|giao dịch|sản phẩm|sản xuất|thiết kế|nhận diện|sự kiện|hoạt hình|nhân vật|truyền thông|văn hóa|nội bộ|kỷ niệm|thành lập|tổng kết|cuối năm|năng lực|hồ sơ|kỷ yếu|sổ tay|quy trình|quy chuẩn|kịch bản|phân cảnh|bàn giao|báo giá|chi phí|ngân sách|khách hàng|khách mời|đối tác|nhân viên|nhân sự|lãnh đạo|công ty|tập đoàn|tổ chức|cơ quan|nhà nước|cộng đồng|hiệp hội|ngân hàng|tài chính|bảo hiểm|bất động sản|xây dựng|công nghiệp|công nghệ|giáo dục|đào tạo|y tế|dược phẩm|bán lẻ|tiêu dùng|dịch vụ|sân khấu|ánh sáng|âm thanh|âm nhạc|màn hình|màn hình LED|màn LED|hậu trường|hậu kỳ|hiện trường|trường quay|phim trường|ghi hình|quay phim|quay dựng|chụp ảnh|dựng phim|phỏng vấn|đạo diễn|biên tập|mỹ thuật|đồ họa|chuyển động|diễn hoạt|diễn họa|kiến trúc|kỹ xảo|hiệu ứng|tài liệu|tư liệu|quảng cáo|tiếp thị|mạng xã hội|nội dung|ý tưởng|sáng tạo|thông điệp|định vị|chiến lược|chiến dịch|mục tiêu|tầm nhìn|sứ mệnh|giá trị|cốt lõi|cam kết|trao đổi|tư vấn|liên hệ|đặt lịch|anh chị|chúng tôi|người xem|người đọc|người duyệt|người phụ trách|phụ trách|đầu mối|hạng mục|phạm vi|tiến độ|thời gian|thời điểm|thời lượng|kinh nghiệm|kiến thức|hướng dẫn|câu chuyện|câu hỏi|thường gặp|trả lời|tham khảo|tìm hiểu|tìm kiếm|bài viết|bài học|tin tức|liên quan|hành trình|phát triển|bắt đầu|bắt tay|thực hiện|hoàn thành|hoàn thiện|chuẩn bị|lắng nghe|thấu hiểu|chỉnh sửa|chỉnh màu|lồng tiếng|phục dựng|tự động|trợ lý|phân tích|báo cáo|thường niên|số liệu|dữ liệu|công cụ|câu lệnh|giọng nói|kênh|trang phục|đồng phục|công trường|nhà máy|văn phòng|chi nhánh|không gian|khu công nghiệp|khởi công|khánh thành|ra mắt|khai trương|hội nghị|hội thảo|hội trường|hội họp|cổng chào|giải đấu|đại hội|tiệc|chương trình|vinh danh|xuất sắc|tiêu biểu|đồng hành|tận tình|chuyên nghiệp|chất lượng|hiệu quả|bản sắc|nhất quán|cảm xúc|trải nghiệm|tương tác|minh họa|minh bạch|bảng màu|màu sắc|bố cục|phong cách|xu hướng|truyện tranh|linh vật|gương mặt|gia đình|cha mẹ|con người|phụ nữ|trẻ em|học sinh|học tập|luyện tập|trường học|du lịch|nghỉ dưỡng|khách sạn|nhà hàng|ẩm thực|thực phẩm|sức khỏe|bệnh viện|vận tải|hàng không|chuyến bay|giao hàng|vận hành|quản lý|quản trị|hệ thống|phần mềm|ứng dụng|bảo mật|bảo vệ|an toàn|website|trang web|trang chủ|giao diện|người dùng|cảnh sát|kinh tế|chính sách|xã hội|môi trường|bền vững|Việt Nam|Hà Nội|Hạ Long|Hội An|Hải Phòng|Điện Biên|Nha Trang|Bắc Giang|miền Bắc|quốc tế|toàn cầu|thị trường|cạnh tranh|cơ hội|vấn đề|bài toán|nhu cầu|lựa chọn|quyết định|so sánh|khác biệt|đơn giản|phức tạp|cụ thể|chi tiết|tổng quan|thông tin|giới thiệu|ứng viên|tuyển dụng|tờ gấp|tờ rơi|bao bì|bìa|poster|bản đồ|quả địa cầu|địa cầu|con tàu|căn hộ|mô hình|bản vẽ|bản làng|vùng núi|ngoài cảnh|giấy tờ|từng cảnh|từng bước|từng mốc|làm việc|làm phim|làm được|ngày chiếu|nguồn sáng|mặt trời|nổi bật|ấn tượng|truyền tải|thể hiện|xuất hiện|sử dụng|nhỏ và vừa|vừa và nhỏ|tất cả|bao nhiêu|như thế nào|thế nào|là gì|tại sao|vì sao|ví dụ|đầu tiên|cuối cùng|tiếp theo|hằng ngày|hằng tuần|mỗi ngày|cùng lúc|cùng nhau|với nhau|hai bên|trước khi|sau khi|trong khi|bộ nhận diện|miễn phí|tải về|đăng ký|yêu cầu|đề xuất|đánh giá|nhận xét|góp ý|sai lầm|lưu ý|mẹo|kỹ năng|nghề nghiệp|việc làm|tương lai|hiện đại|truyền thống|lịch sử|di sản|lễ hội|giáng sinh|năm mới|mở màn|mở đầu|kết thúc|đếm ngược|bản quyền|chuyển đổi|bán hàng|mua hàng|người mua|cửa kính|softbox|cách làm|cách nói|biển hiệu|tờ bán hàng|văn bản|nghệ thuật|thủ công|chính xác|rõ ràng|lâu dài|nhất thời|sức hút|tài sản|sản lượng|năng lượng|vật liệu|đang cần|cần gì|thang máy|sơ đồ|điện thoại|lặp lại|hỗ trợ|tình huống|sân bay|kích thước|motion graphics|landing page|key visual|giải quyết|tri ân|chia sẻ|phục vụ|chủ đề|đầu tư|ngọn sóng|thịnh vượng|vang dấu|Landmark 35|ngôn ngữ|dự kiến|tốn kém|chinh phục|quy mô|khu vực|thứ bậc|xuất nhập khẩu|xuất khẩu|nhập khẩu|địa điểm|đại sứ|đề bài|từ khóa|bài đăng|thương mại|điện tử|công bố|trình duyệt|học liệu|ấp ủ|đồng nghiệp|đồng bộ|đồng hồ|thần thái|tinh thần|yếu tố|ê-kíp|trưởng thành|bàn tiệc|trên giấy|bậc thầy|Tiếng Việt|Trạng Nguyên|khán phòng|khai thác|mặt bằng|phối cảnh|bộ quy chuẩn|dùng chung|điểm chạm|đối chiếu|soạn sẵn|hợp tác|hợp đồng|thanh toán|chỉ số|đo lường|tối ưu`;
  const ds = [...new Set(TU.split('|'))].filter(t => t.includes(' ')).sort((a, b) => b.length - a.length);
  let ghep, ten, so;
  try {
    ghep = new RegExp('(?<![\\p{L}\\d])(?:' + ds.join('|') + ')(?![\\p{L}\\d])', 'giu');
    ten = /(?<![\p{L}\d\u00a0])\p{Lu}\p{Ll}+(?: \p{Lu}\p{Ll}+){1,2}(?![\p{L}\d\u00a0])/gu;
    so = /(\d[\d.,/]*[+%]?) (?=\p{L})/gu;
  } catch (e) { return; } // trình duyệt cũ: giữ cách xuống dòng mặc định
  const noi = s => s.replace(/ /g, '\u00a0'), DAI = 18;
  const sua = goc => {
    const w = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim().includes(' ') && !n.parentElement.closest('script,style,textarea,pre,code,svg,select,[contenteditable]') ? 1 : 2 });
    const ds = []; while (w.nextNode()) ds.push(w.currentNode);
    ds.forEach(n => {
      const s = n.data.replace(ghep, noi).replace(ten, m => m.length <= DAI ? noi(m) : m).replace(so, '$1\u00a0').replace(/ ([-–·]) /g, '\u00a0$1 ').replace(/([&×]) /g, '$1\u00a0');
      if (s !== n.data) n.data = s;
    });
    // tiêu đề và đoạn ngắn: hai chữ cuối đi cùng nhau
    goc.querySelectorAll('h1,h2,h3,h4,p,figcaption,b,strong,a,li,dt,dd,small').forEach(e => {
      const n = e.lastChild; if (!n || n.nodeType !== 3 || e.textContent.trim().split(/\s+/).length < 5) return;
      const s = n.data.replace(/ (\S{1,9})\s*$/u, '\u00a0$1'); if (s !== n.data && !/\S{22,}$/u.test(s)) n.data = s;
    });
  };
  // phần đầu trang sửa ngay, phần dưới chia nhỏ để trang không khựng lúc mới mở
  const ds2 = [...document.querySelectorAll('main > *,footer,.mega')];
  ds2.splice(0, 2).forEach(sua);
  const tiep = () => { const t = performance.now(); while (ds2.length && performance.now() - t < 8) sua(ds2.shift()); if (ds2.length) setTimeout(tiep); };
  setTimeout(tiep);
})();

/* Chạy mượt (25/12/2026): chuyển động lặp chỉ chạy khi đang nhìn thấy; tải trước trang khách sắp bấm */
(() => {
  if ('IntersectionObserver' in window && document.getAnimations) addEventListener('load', () => setTimeout(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('nghi', !e.isIntersecting)), { rootMargin: '120px' });
    new Set(document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.getComputedTiming().iterations === Infinity).map(a => a.effect.target)).forEach(t => io.observe(t));
  }, 600));
  if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    const s = document.createElement('script'); s.type = 'speculationrules';
    s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/api/*' } }, { not: { href_matches: '/assets/*' } }] }, eagerness: 'moderate' }] });
    document.head.append(s);
  }
})();

/* Menu dịch vụ: nền trượt theo mục đang chọn. Trang dự án: bấm ảnh để xem lớn, phím mũi tên để chuyển, Esc để đóng */
(() => {
  document.querySelectorAll('.svm-tabs').forEach(b => {
    const dat = () => { const o = b.querySelector('.svm-tab.on'); if (!o || !o.offsetHeight) return; b.style.setProperty('--y', o.offsetTop + 'px'); b.style.setProperty('--h', o.offsetHeight + 'px'); if (!b.classList.contains('truot')) b.classList.add('truot'); };
    new MutationObserver(dat).observe(b, { subtree: true, attributes: true, attributeFilter: ['class'] });
    if ('ResizeObserver' in window) new ResizeObserver(dat).observe(b);
  });

  const ds = [...document.querySelectorAll('.case-gallery img')].filter(i => !i.closest('a,button'));
  if (!ds.length || !window.HTMLDialogElement) return;
  const en = document.documentElement.lang === 'en', T = en ? ['View larger', 'Close', 'Previous image', 'Next image', 'Image viewer'] : ['Xem ảnh lớn', 'Đóng', 'Ảnh trước', 'Ảnh sau', 'Xem ảnh dự án'];
  const ve = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const goc = i => i.getAttribute('src');
  let h, anh, chu, k = 0;
  const xem = (n, huong = 0) => {
    k = (n + ds.length) % ds.length;
    const i = ds[k], cu = anh; anh = new Image(); anh.alt = i.alt; anh.style.setProperty('--tu', huong * 28 + 'px'); anh.src = goc(i); cu.replaceWith(anh);
    const c = i.closest('figure') && i.closest('figure').querySelector('figcaption');
    chu.textContent = (c ? c.textContent.trim() + ' · ' : '') + (k + 1) + '/' + ds.length;
    if (ds.length > 1) new Image().src = goc(ds[(k + 1) % ds.length]);
  };
  const dung = () => {
    h = document.createElement('dialog'); h.className = 'xa'; h.setAttribute('aria-label', T[4]);
    h.innerHTML = `<button type="button" class="xa-dong" aria-label="${T[1]}">${ve('M6 6l12 12M18 6L6 18')}</button><div class="xa-anh"><img alt=""></div><div class="xa-duoi"><p aria-live="polite"></p><div class="xa-nut"${ds.length < 2 ? ' hidden' : ''}><button type="button" aria-label="${T[2]}">${ve('M15 5l-7 7 7 7')}</button><button type="button" aria-label="${T[3]}">${ve('M9 5l7 7-7 7')}</button></div></div>`;
    document.body.append(h); anh = h.querySelector('img'); chu = h.querySelector('p');
    const [truoc, sau] = h.querySelectorAll('.xa-nut button'), khung = h.querySelector('.xa-anh');
    h.querySelector('.xa-dong').onclick = () => h.close(); truoc.onclick = () => xem(k - 1, -1); sau.onclick = () => xem(k + 1, 1);
    khung.addEventListener('click', e => { if (e.target === khung) h.close(); });
    h.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') xem(k - 1, -1); if (e.key === 'ArrowRight') xem(k + 1, 1); });
    let x = null; khung.addEventListener('pointerdown', e => { x = e.isPrimary && e.pointerType !== 'mouse' ? e.clientX : null; });
    khung.addEventListener('pointerup', e => { if (x === null) return; const d = e.clientX - x; x = null; if (Math.abs(d) > 45) xem(k + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });
    h.addEventListener('close', () => { document.documentElement.style.overflow = ''; ds[k].focus({ preventScroll: true }); ds[k].scrollIntoView({ block: 'nearest' }); });
  };
  // Ảnh lớn dần từ đúng chỗ đang nằm trên trang, để mắt không mất dấu
  const lon = async n => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !anh.animate) return;
    const moi = anh, a = ds[n].getBoundingClientRect(); moi.style.animation = 'none';
    try { await moi.decode(); } catch { return; }
    const b = moi.getBoundingClientRect(); if (!b.width || moi !== anh || !h.open) return;
    const ti = Math.max(a.width / b.width, a.height / b.height);
    moi.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${ti})` }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  const mo = n => { if (!h) dung(); xem(n); document.documentElement.style.overflow = 'hidden'; h.showModal(); lon(n); };
  ds.forEach((i, n) => {
    i.dataset.phong = ''; i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', T[0] + ': ' + i.alt);
    i.addEventListener('click', () => mo(n)); i.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mo(n); } });
  });
})();

/* Số liệu (100+ dự án, 50+ khách hàng...) hiện lên một lần khi cuộn tới */
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.remove('so-cho'); e.target.classList.add('so-hien');
  }), { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.kh-so,.ve-so,.hs-stats').forEach(g => [...g.querySelectorAll('dd,b')].forEach((s, i) => {
    if (s.getBoundingClientRect().top < innerHeight) return; // đang thấy rồi thì để yên
    s.style.setProperty('--i', i); s.classList.add('so-cho'); io.observe(s);
  }));
})();

/* Phạm vi dịch vụ: chọn hạng mục nào thì hiện việc đã làm của hạng mục đó */
document.querySelectorAll('.pv').forEach(u => {
  const li = [...u.children], hep = matchMedia('(max-width:820px)');
  const chon = (l, dong) => li.forEach(x => {
    const bat = x === l && !(dong && x.classList.contains('on'));
    x.classList.toggle('on', bat); x.firstElementChild.setAttribute('aria-expanded', bat);
  });
  li.forEach(l => {
    const b = l.firstElementChild;
    b.addEventListener('click', () => chon(l, hep.matches));
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !hep.matches) chon(l); });
  });
});

/* So sánh hai ảnh: mặt trời là tay kéo. Bàn phím dùng phím mũi tên. */
document.querySelectorAll('[data-so-sanh]').forEach(function(o){
  var r=o.querySelector('input'),chay=0;
  function dat(v){o.style.setProperty('--p',v);o.dataset.gan=v<14?'t':v>86?'s':'';r.setAttribute('aria-valuetext',Math.round(100-v)+'% thành phẩm')}
  function dung(){cancelAnimationFrame(chay);chay=0}
  r.addEventListener('input',function(){dung();dat(+r.value)});
  r.addEventListener('pointerdown',dung);r.addEventListener('keydown',dung);
  dat(50);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  /* Lần đầu hiện ra: mặt trời đi từ phải vào giữa một lần để gợi ý kéo được. */
  dat(92);r.value=92;
  var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();
    if(+r.value!==92)return;var t0=0;
    chay=requestAnimationFrame(function b(t){t0=t0||t;var u=Math.min(1,Math.max(0,(t-t0-250)/1100)),v=92-42*(1-Math.pow(1-u,4));
      dat(v);r.value=v;if(u<1)chay=requestAnimationFrame(b)})},{threshold:.5});
  io.observe(o);
});

/* Trang dự án dựng riêng: thẻ nghiêng và vật thể lệch nhẹ theo con trỏ */
(() => {
  const g = document.querySelector('[data-nghieng],[data-chuot]');
  if (!g || !matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return;
  const khung = g.closest('.dm-mo'); let cho = 0, x = 0, y = 0;
  khung.addEventListener('pointermove', e => {
    const r = khung.getBoundingClientRect(); x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5;
    if (cho) return;
    cho = requestAnimationFrame(() => {
      cho = 0;
      if (g.hasAttribute('data-nghieng')) { g.style.setProperty('--ry', x * 34 + 'deg'); g.style.setProperty('--rx', -y * 24 + 'deg'); }
      else { g.style.setProperty('--mx', x.toFixed(3)); g.style.setProperty('--my', y.toFixed(3)); }
    });
  });
})();

/* Bàn dựng ở trang Edit video bằng AI: đầu phát đi qua từng cảnh, lớp màu phim hiện dần theo nó */
document.querySelectorAll('[data-ban-dung]').forEach(function (o) {
  var thanh = o.querySelector('input'), canh = o.querySelectorAll('.ban-hinh > div'), n = canh.length;
  function ve(v) {
    var i = Math.min(n - 1, Math.floor(v / 100 * n)), trong = v / 100 * n - i;
    o.style.setProperty('--x', v / 100);
    o.style.setProperty('--w', Math.min(1, trong * 1.35));
    canh.forEach(function (c, k) { c.classList.toggle('on', k === i); });
    thanh.setAttribute('aria-valuetext', 'Cảnh ' + (i + 1) + ' trên ' + n);
  }
  thanh.step = 'any';
  var chay = 0;
  function dung() { cancelAnimationFrame(chay); chay = 0; }
  thanh.addEventListener('input', function () { dung(); ve(+thanh.value); });
  ['pointerdown', 'keydown'].forEach(function (s) { thanh.addEventListener(s, dung); });
  thanh.addEventListener('keydown', function (e) {
    var b = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!b) return;
    e.preventDefault(); thanh.value = Math.max(0, Math.min(100, +thanh.value + b)); ve(+thanh.value);
  });
  ve(+thanh.value);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  /* tự chạy một lượt khi khung vào màn hình, rồi dừng ở cảnh đầu cho người xem kéo */
  var xem = new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) return;
    xem.disconnect();
    var t0 = performance.now(), dai = 14000;
    (function buoc(t) {
      var k = Math.min(1, Math.max(0, t - t0) / dai), v = k < 1 ? k * 100 : 17;
      thanh.value = v; ve(v);
      chay = k < 1 ? requestAnimationFrame(buoc) : 0;
    })(t0);
  }, { threshold: .35 });
  xem.observe(o);
});
