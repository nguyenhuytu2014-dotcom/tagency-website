// Số lượt tải từng file trong Kho tài nguyên (30 ngày gần nhất), đếm theo người tải khác nhau.
// Đọc từ sự kiện "tai" mà app.js gửi về /api/t. Trả {c: {ten-file: so-nguoi}}, lưu đệm 1 giờ.
export async function onRequestGet({ env }) {
  const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' };
  const c = {};
  try {
    if (env.DB) {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const { results } = await env.DB.prepare("SELECT label, COUNT(DISTINCT visitor) n FROM events WHERE name = 'tai' AND host LIKE '%tagency.com.vn' AND ts >= ? GROUP BY label").bind(since).all();
      for (const r of results || []) {
        const s = String(r.label || '').replace(/\.[a-z0-9]+$/i, '');
        if (s) c[s] = (c[s] || 0) + r.n;
      }
    }
  } catch (x) {}
  return new Response(JSON.stringify({ c }), { headers: head });
}
