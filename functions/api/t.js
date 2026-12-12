// Đếm lượt xem trang và sự kiện (gọi, Zalo, email, form) cho tagency.com.vn.
// Không lưu IP. Mỗi trình duyệt có một mã ngẫu nhiên (tg-vid) để đếm người xem.
const BOT = /bot|crawl|spider|slurp|bing|facebookexternalhit|preview|headless|lighthouse|pingdom|uptime|curl|wget|python|axios|node-fetch/i;
const cut = (v, n) => (typeof v === 'string' ? v.slice(0, n) : null);

export async function onRequestPost({ request, env }) {
  const ok = new Response(null, { status: 204 });
  try {
    if (!env.DB) return ok;
    const ua = request.headers.get('user-agent') || '';
    if (BOT.test(ua)) return ok;
    const d = JSON.parse(await request.text());
    if (!d || typeof d !== 'object' || typeof d.p !== 'string') return ok;
    const now = new Date();
    const ts = now.toISOString();
    const day = new Date(now.getTime() + 7 * 3600e3).toISOString().slice(0, 10); // ngày theo giờ Việt Nam
    const host = cut(new URL(request.url).hostname, 100);
    const vid = cut(d.v, 40);
    if (d.e) {
      await env.DB.prepare('INSERT INTO events (ts, day, name, path, label, visitor, host) VALUES (?,?,?,?,?,?,?)')
        .bind(ts, day, cut(d.e, 40), cut(d.p, 300), cut(d.l, 200), vid, host).run();
      return ok;
    }
    let refHost = null, refUrl = null;
    if (d.r) { try { const u = new URL(d.r); if (!/tagency\.com\.vn$|pages\.dev$/.test(u.hostname)) { refHost = u.hostname.replace(/^www\./, ''); refUrl = cut(u.origin + u.pathname, 300); } } catch (x) {} }
    const cf = request.cf || {};
    const device = /tablet|ipad/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop';
    await env.DB.prepare('INSERT INTO pageviews (ts, day, path, ref_host, ref_url, utm_source, utm_medium, utm_campaign, country, city, device, visitor, is_new_session, host) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(ts, day, cut(d.p, 300), refHost, refUrl, cut(d.us, 100), cut(d.um, 100), cut(d.uc, 100), cut(cf.country, 4), cut(cf.city, 80), device, vid, d.s ? 1 : 0, host).run();
  } catch (x) {}
  return ok;
}
