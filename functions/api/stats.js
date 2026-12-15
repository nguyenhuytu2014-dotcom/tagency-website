// Đọc thống kê tổng hợp cho báo cáo lượt khách hằng ngày (14/12/2026).
// Chỉ trả số tổng hợp, không trả mã người xem, không dữ liệu khách.
// Bắt buộc khóa: đặt biến môi trường STATS_KEY trong Cloudflare Pages,
// gọi kèm tiêu đề x-stats-key. Chưa đặt khóa thì đầu đọc luôn khóa (401).
const json = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

function sameKey(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

export async function onRequestGet({ request, env }) {
  if (!env.STATS_KEY || !sameKey(request.headers.get('x-stats-key') || '', env.STATS_KEY)) {
    return json({ error: 'unauthorized' }, 401);
  }
  if (!env.DB) return json({ error: 'no_db' }, 503);
  const url = new URL(request.url);
  const days = Math.min(90, Math.max(1, parseInt(url.searchParams.get('days') || '1', 10) || 1));
  const dayParam = url.searchParams.get('day');
  const todayVN = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const endDay = /^\d{4}-\d{2}-\d{2}$/.test(dayParam || '') ? dayParam : todayVN;
  const startDay = new Date(Date.parse(endDay + 'T00:00:00Z') - (days - 1) * 864e5).toISOString().slice(0, 10);
  const host = "host LIKE '%tagency.com.vn'";
  const q = async (sql, ...bind) => (await env.DB.prepare(sql).bind(...bind).all()).results || [];
  try {
    const [tong] = await q(
      `SELECT COUNT(*) pageviews, COUNT(DISTINCT visitor) visitors,
              SUM(is_new_session) sessions,
              SUM(CASE WHEN ref_host LIKE '%google%' THEN 1 ELSE 0 END) google_ref_views
       FROM pageviews WHERE ${host} AND day BETWEEN ? AND ?`, startDay, endDay);
    const theoNgay = await q(
      `SELECT day, COUNT(*) pageviews, COUNT(DISTINCT visitor) visitors
       FROM pageviews WHERE ${host} AND day BETWEEN ? AND ? GROUP BY day ORDER BY day`, startDay, endDay);
    const trangTop = await q(
      `SELECT path, COUNT(*) pageviews, COUNT(DISTINCT visitor) visitors
       FROM pageviews WHERE ${host} AND day BETWEEN ? AND ? GROUP BY path ORDER BY pageviews DESC LIMIT 10`, startDay, endDay);
    const nguonTop = await q(
      `SELECT COALESCE(NULLIF(utm_source,''), ref_host, 'truc-tiep') source,
              COALESCE(NULLIF(utm_medium,''), '') medium,
              COALESCE(NULLIF(utm_campaign,''), '') campaign,
              COUNT(*) pageviews, COUNT(DISTINCT visitor) visitors
       FROM pageviews WHERE ${host} AND day BETWEEN ? AND ?
       GROUP BY source, medium, campaign ORDER BY pageviews DESC LIMIT 10`, startDay, endDay);
    const suKien = await q(
      `SELECT name, COUNT(*) n, COUNT(DISTINCT visitor) visitors
       FROM events WHERE ${host} AND day BETWEEN ? AND ? GROUP BY name ORDER BY n DESC`, startDay, endDay);
    const taiTop = await q(
      `SELECT label, COUNT(*) n, COUNT(DISTINCT visitor) visitors
       FROM events WHERE ${host} AND name IN ('tai','tai-file') AND day BETWEEN ? AND ?
       GROUP BY label ORDER BY n DESC LIMIT 10`, startDay, endDay);
    return json({
      tu_ngay: startDay, den_ngay: endDay,
      tong: tong || { pageviews: 0, visitors: 0, sessions: 0, google_ref_views: 0 },
      theo_ngay: theoNgay, trang_top: trangTop, nguon_top: nguonTop,
      su_kien: suKien, tai_top: taiTop,
      ghi_chu: 'google_ref_views la luot xem co referrer Google, khong phai so nhap Search Console. Lead that doc tu Sheet nhan lead.'
    });
  } catch (e) {
    return json({ error: 'query_failed' }, 500);
  }
}
