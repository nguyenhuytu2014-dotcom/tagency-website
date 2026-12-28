/* Bức vách cong cho phần Dự án tiêu biểu. WebGL2 thuần, không thư viện.
   Tấm ở giữa mở rộng ra khổ ngang, các tấm bên giữ khổ đứng. */
(() => {
  const goc = document.querySelector('[data-vach]'); if (!goc) return;
  const $ = s => goc.querySelector(s);
  const khung = $('.vc-khung'), cv = $('canvas'), loi = $('.vc-loi'), nut = $('.vc-xem');
  const da = [...goc.querySelectorAll('.vc-ds a')].map(a => ({ a, img: a.querySelector('img'), ten: a.dataset.ten, loai: a.dataset.loai, ke: a.dataset.ke, fx: +a.dataset.fx || .5, muc: a.dataset.muc }));
  const N = da.length, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return;                       // máy không có WebGL2: danh sách cuộn ngang vẫn hiện

  const nap = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p); const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const t = gl.getActiveUniform(p, i).name; u[t] = gl.getUniformLocation(p, t); }
    return { p, u };
  };
  const COT = 32, LE = 1.16, DU = 1.3;      // lề vẽ dư hai bên và trên dưới, để mép nhòe không bị cắt
  const tam = nap(`
    uniform float A,B,k,sx,sy,gh; out vec2 uv; out float goc;
    void main(){ float u=float(gl_VertexID/2)/${COT}.; float v=float(gl_VertexID%2);
      float t=clamp(A+(u-.5)*B,-gh,gh); uv=vec2(u,1.-v); goc=t;
      gl_Position=vec4(sx*sin(t),sy*(v-.5)*2.,0.,k+cos(t)); }`, `
    in vec2 uv; in float goc; out vec4 o; uniform sampler2D T; uniform vec2 co; uniform float fx,ro,mo,toi;
    void main(){
      vec2 q=(uv-.5)*co; float bk=ro*co.y;
      vec2 d=abs(q)-co*.5+bk; float s=length(max(d,0.))+min(max(d.x,d.y),0.)-bk;
      float a=1.-smoothstep(-1.5*fwidth(s),0.,s);
      float ti=co.x/co.y/1.647, rong=min(1.,ti), cao=min(1.,1./ti);
      vec2 c=vec2(clamp(fx,rong*.5,1.-rong*.5)+(uv.x-.5)*rong,.5+(uv.y-.5)*cao);
      vec3 m=texture(T,c).rgb;
      float xa=smoothstep(.75,2.,abs(goc));                 // càng xa càng chìm vào xanh rừng
      m=mix(m,mix(m*vec3(.42,.62,.42)+vec3(.01,.05,.01),m*.3,toi),xa*.72);
      a*=mo; o=vec4(m*a,a); }`);
  const hau = nap(`out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID%2,gl_VertexID/2); uv=p; gl_Position=vec4(p*4.-1.,0,1); uv=p*2.; uv.x=(uv.x-.5)/${LE}+.5; }`, `
    in vec2 uv; out vec4 o; uniform sampler2D T; uniform float vt,rg;
    void main(){ float x=(uv.x*2.-1.)*${LE}; float e=smoothstep(rg,1.04,abs(x));
      float b=e*e*.065+vt*(.25+.75*abs(x)); 
      if(b<.0006){ o=texture(T,uv); return; }
      vec4 s=vec4(0); float n=0.; float l=e*.006+vt*.12;
      float r0=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5;
      for(int i=-12;i<=12;i++){ float f=(float(i)+r0)/12.; float w=1.-abs(f)*.8; float d=f*b;
        vec4 g=texture(T,uv+vec2(d,0)); vec4 r=texture(T,uv+vec2(d+l,0)); vec4 bl=texture(T,uv+vec2(d-l,0));
        s+=vec4(r.r,g.g,bl.b,g.a)*w; n+=w; }
      o=s/n; o.rgb=min(o.rgb,vec3(o.a)); }`);
  gl.bindVertexArray(gl.createVertexArray());

  // ảnh: tấm gần giữa tải trước
  const tep = da.map(() => null);
  const taiAnh = i => { const d = da[i]; if (d.hen) return; d.hen = 1; const im = new Image(); im.decoding = 'async';
    im.onload = async () => { try { await im.decode(); } catch {} 
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      tep[i] = { t, luc: performance.now() }; donAnh(); goc.classList.add('gl'); veLai(); };
    im.src = d.img.currentSrc || d.img.src; };

  // chỉ giữ ảnh quanh chỗ đang xem trong bộ nhớ đồ họa
  const donAnh = () => tep.forEach((x, i) => { let k = Math.abs(i - mod(Math.round(s))); k = Math.min(k, N - k); if (x && k > 11) { gl.deleteTexture(x.t); tep[i] = null; da[i].hen = 0; } });

  // khung vẽ phụ để làm nhòe hai mép
  const fb = gl.createFramebuffer(), nen = gl.createTexture();
  let W = 0, H = 0, G = {};
  const co = () => {
    const w = khung.clientWidth, h = khung.clientHeight, dpr = Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75);
    if (!w) return; W = cv.width = Math.round(w * dpr); H = cv.height = Math.round(h * DU * dpr);
    gl.bindTexture(gl.TEXTURE_2D, nen); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, nen, 0);
    const nho = w < 760, r = nho ? 1.42 : 2.1, te = nho ? 1.6 : 1.85, c = Math.cos(te), k = (1 - r * c) / (r - 1), sx = (k + c) / Math.sin(te);
    const caoGiua = h * .9 / r, rad = w / 2 * sx / (k + 1);       // điểm ảnh trên một radian ở giữa
    G = { k, sx, sy: (k + 1) * .9 / r, te, gh: Math.acos(-1 / k) - .03, rad, caoGiua, hep: caoGiua * (nho ? .67 : .74) / rad, rong: caoGiua * (nho ? 1.6 : 1.647) / rad, ke: (nho ? 5 : 8) / rad, nho };
    veLai();
  };

  // vị trí: s là số thứ tự (có phần lẻ) của tấm đang ở giữa
  let s = 0, dich = 0, v = 0, truoc = 0, raf = 0, keo = null, thay = false, dung = still, cham = false, hienTai = -1, hen = 0;
  const mod = i => ((i % N) + N) % N;
  const mem = x => x * x * (3 - 2 * x);
  const cho = d => {                                   // d: khoảng cách tới giữa, trả về [góc, bề rộng]
    const g = Math.abs(d) < 1 ? mem(1 - Math.abs(d)) : 0, dw = G.rong - G.hep;
    return [d * (G.hep + G.ke) + dw / 2 * Math.max(-1, Math.min(1, d)), G.hep + dw * g];
  };
  const ve = t => {
    raf = 0; const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t; const cu = s;
    if (!keo) { if (still) s = dich; else { s += (dich - s) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(dich - s) < .0004) s = dich; } }
    v += (Math.min(.05, Math.abs(s - cu) / dt * .011) - v) * .25; if (still || v < .0003) v = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(tam.p); gl.uniform1f(tam.u.k, G.k); gl.uniform1f(tam.u.gh, G.gh); gl.uniform1f(tam.u.sx, G.sx / LE); gl.uniform1f(tam.u.sy, G.sy / DU); gl.uniform1f(tam.u.ro, G.nho ? .045 : .04); gl.uniform1f(tam.u.toi, document.documentElement.dataset.nen === 'toi' ? 1 : 0);
    let con = false;
    for (let i = Math.floor(s) - 8; i <= Math.ceil(s) + 8; i++) {
      const [A, B] = cho(i - s); if (Math.abs(A) - B / 2 > G.gh - .02) continue;
      const m = mod(i), x = tep[m]; if (!x) { taiAnh(m); continue; }
      const mo = still ? 1 : Math.min(1, (t - x.luc) / 500); if (mo < 1) con = true;
      gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1f(tam.u.A, A); gl.uniform1f(tam.u.B, B); gl.uniform2f(tam.u.co, B * G.rad, G.caoGiua);
      gl.uniform1f(tam.u.fx, da[m].fx); gl.uniform1f(tam.u.mo, Math.max(0, mo)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (COT + 1) * 2);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(hau.p); gl.bindTexture(gl.TEXTURE_2D, nen);
    gl.uniform1f(hau.u.vt, v); gl.uniform1f(hau.u.rg, G.nho ? .86 : .74); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const gan = mod(Math.round(keo ? s : dich)); if (gan !== hienTai) doiLoi(gan);
    if (con || keo || s !== dich || v) veLai();
  };
  const veLai = () => { if (!raf && thay) raf = requestAnimationFrame(ve); };

  let gio = 0; const nutMuc = [...goc.querySelectorAll('[data-den]')];
  const doiLoi = i => {
    const dau = hienTai < 0; hienTai = i; const d = da[i];
    const ghi = () => { loi.querySelector('h3').textContent = d.ten; loi.querySelector('.loai').textContent = d.loai; loi.querySelector('.ke').textContent = d.ke;
      nut.href = d.a.href; nutMuc.forEach(b => { const co = b.dataset.den === d.muc; if (co === (b.getAttribute('aria-pressed') === 'true')) return; b.setAttribute('aria-pressed', co); if (co) { const h = b.parentElement; h.scrollTo({ left: b.offsetLeft - (h.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); } }); nut.setAttribute('aria-label', 'Xem dự án ' + d.ten); loi.classList.remove('doi'); };
    clearTimeout(gio); if (dau || still) return ghi(); loi.classList.add('doi'); gio = setTimeout(ghi, 230);
  };

  // tự chạy: mỗi dự án dừng 4 giây; rê chuột, chạm hoặc bấm phím thì nghỉ
  const henGio = () => { clearTimeout(hen); if (dung || cham || !thay || keo) return; hen = setTimeout(() => { dich = Math.round(dich) + 1; veLai(); henGio(); }, 4000); };
  const toi = i => { dich = i; veLai(); henGio(); };
  const nutDung = $('[data-dung]');
  const hinhDung = () => { nutDung.setAttribute('aria-label', dung ? 'Cho vách tự chạy' : 'Dừng tự chạy'); nutDung.innerHTML = dung ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>'; };
  nutDung.onclick = () => { dung = !dung; hinhDung(); henGio(); }; hinhDung();
  // bấm nhóm: vách lướt tới dự án đầu của nhóm; quá xa thì bỏ qua đoạn giữa
  const gan = i => { let k = i - mod(Math.round(dich)); if (k > N / 2) k -= N; if (k < -N / 2) k += N; return k; };
  nutMuc.forEach(b => b.onclick = () => { const k = gan(da.findIndex(d => d.muc === b.dataset.den)), t = Math.round(dich) + k; if (Math.abs(k) > 6) s = t - Math.sign(k) * 6; toi(t); });
  $('[data-lui]').onclick = () => toi(Math.round(dich) - 1);
  $('[data-toi]').onclick = () => toi(Math.round(dich) + 1);
  khung.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { cham = true; henGio(); } });
  khung.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { cham = false; henGio(); } });
  goc.addEventListener('keydown', e => { const h = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (h) { e.preventDefault(); toi(Math.round(dich) + h); } });
  da.forEach((d, i) => d.a.addEventListener('focus', () => toi(Math.round(dich) + gan(i))));

  // kéo ngang, bấm tấm bên để đưa vào giữa, bấm tấm giữa để mở dự án
  const tamO = x => { const w = khung.clientWidth, n = (x - khung.getBoundingClientRect().left) / w * 2 - 1;
    let lo = -G.te - .1, hi = G.te + .1; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; G.sx * Math.sin(m) / (G.k + Math.cos(m)) < n ? lo = m : hi = m; }
    for (let i = Math.floor(s) - 8; i <= Math.ceil(s) + 8; i++) { const [A, B] = cho(i - s); if (Math.abs(lo - A) <= B / 2) return i; } return null; };
  const trongVach = (x, y) => { const r = khung.getBoundingClientRect(), n = (x - r.left) / r.width * 2 - 1, cao = (.48 + .5 * n * n) * r.height / 2; return Math.abs(y - r.top - r.height / 2) < cao; };
  khung.addEventListener('pointerdown', e => { if (e.button || !goc.classList.contains('gl')) return; keo = { x: e.clientX, s, t: e.timeStamp, x1: e.clientX, tr: 0, xa: 0, y: e.clientY }; khung.setPointerCapture(e.pointerId); clearTimeout(hen); });
  khung.addEventListener('pointermove', e => {
    if (!keo) { khung.classList.toggle('bam', tamO(e.clientX) !== null && trongVach(e.clientX, e.clientY)); return; }
    const dx = e.clientX - keo.x; keo.xa = Math.max(keo.xa, Math.abs(dx)); if (keo.xa > 5) khung.classList.add('keo');
    s = dich = keo.s - dx / ((G.hep + G.rong) / 2 * G.rad); keo.tr = .7 * keo.tr + .3 * (e.clientX - keo.x1) / Math.max(1, e.timeStamp - keo.t); keo.x1 = e.clientX; keo.t = e.timeStamp; veLai();
  });
  const tha = e => { if (!keo) return; const k = keo; keo = null; khung.classList.remove('keo');
    if (e.type === 'pointerup' && k.xa <= 5) { const i = tamO(e.clientX); s = dich = k.s; if (i !== null && trongVach(e.clientX, e.clientY)) { if (Math.abs(i - s) < .5) return void da[mod(i)].a.click(); return toi(i); } return toi(Math.round(s)); }
    toi(Math.round(s - (Math.abs(k.tr) > .25 ? Math.sign(k.tr) * Math.min(2, .35 + Math.abs(k.tr) * .5) : 0))); };
  khung.addEventListener('pointerup', tha); khung.addEventListener('pointercancel', tha);

  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); goc.classList.remove('gl'); thay = false; });
  new ResizeObserver(co).observe(khung);
  new MutationObserver(veLai).observe(document.documentElement, { attributes: true, attributeFilter: ['data-nen'] });
  new IntersectionObserver(es => { thay = es[0].isIntersecting; if (thay) { truoc = performance.now(); veLai(); } henGio(); }, { rootMargin: '200px' }).observe(khung);
  document.addEventListener('visibilitychange', () => { document.hidden ? clearTimeout(hen) : henGio(); });
})();
