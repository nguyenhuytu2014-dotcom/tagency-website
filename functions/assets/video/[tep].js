// Safari (iPhone, Mac) chỉ phát phim khi máy chủ trả từng đoạn (206). Tệp tĩnh của Pages luôn trả cả tệp, nên cắt đoạn ở đây.
export async function onRequestGet({ request, env }) {
  // Mở thẳng tệp phim trên thanh địa chỉ (để lưu về máy) thì đưa về trang chủ. Phim phát trong trang không đi qua nhánh này.
  if (request.headers.get('Sec-Fetch-Dest') === 'document') return new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store', Vary: 'Sec-Fetch-Dest' } });
  const xin = new Headers(request.headers); xin.delete('Range'); xin.delete('If-Range');
  const goc = await env.ASSETS.fetch(new Request(request.url, { headers: xin }));
  const dau = new Headers(goc.headers); dau.set('Accept-Ranges', 'bytes');
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (goc.status !== 200 || !m || (!m[1] && !m[2]) || !/^video\//.test(dau.get('Content-Type') || '')) return new Response(goc.body, { status: goc.status, headers: dau });

  const tep = await goc.arrayBuffer(), co = tep.byteLength;
  const tu = m[1] ? +m[1] : Math.max(0, co - +m[2]);
  const den = m[1] && m[2] ? Math.min(+m[2], co - 1) : co - 1;
  if (tu > den) { dau.delete('Content-Length'); dau.set('Content-Range', `bytes */${co}`); return new Response(null, { status: 416, headers: dau }); }
  dau.set('Content-Range', `bytes ${tu}-${den}/${co}`); dau.set('Content-Length', String(den - tu + 1));
  return new Response(new Uint8Array(tep, tu, den - tu + 1), { status: 206, headers: dau });
}
