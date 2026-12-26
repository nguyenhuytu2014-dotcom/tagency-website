/* Phòng chiếu: cảnh 3D đầu trang chủ (WebGL2 thuần, không thư viện).
   Luật duy nhất của cảnh: mặt trời là nguồn sáng, đi tới đâu khung dự án sáng lên tới đó.
   Trình duyệt không có WebGL2, không có card đồ họa, bật giảm chuyển động hoặc máy quá chậm: dùng ảnh nền tĩnh. */
(() => {
  const box = document.querySelector('[data-phong-chieu]');
  if (!box) return;
  const cap = document.querySelector('[data-dang-sang]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const debug = /[?&]canh=(\w+)/.exec(location.search);
  // ảnh nền mặc định là lúc chưa lên đèn; không chạy được cảnh 3D thì đổi sang ảnh đã sáng
  const sang = () => box.querySelectorAll('[data-sang]').forEach(x => { x[x.tagName === 'IMG' ? 'src' : 'srcset'] = x.dataset.sang; });
  if (still && !debug) return; // <picture> đã tự chọn ảnh sáng
  if (navigator.connection && navigator.connection.saveData) return sang();

  // thứ tự khớp với ảnh ghép assets/nang/tuong-du-an.webp (6 cột x 6 hàng)
  const WORKS = [
    ['KDI', 'Bộ catalogue Vega City Nha Trang', 'du-an-kdi'], ['DNSE', 'Sân khấu gala dinner', 'du-an-dnse'],
    ['FECON', 'Mascot và sổ tay văn hóa', 'du-an-fecon'], ['ROX Living Global', 'Sự kiện và TVC', 'du-an-rox'],
    ['BIDV', 'Chương trình Đi tìm Đại sứ văn hóa', 'du-an-bidv'], ['Trạng Nguyên Tiếng Việt 3', 'Học liệu tương tác', 'du-an-trang-nguyen'],
    ['Mai Việt Land', 'Key visual The Great Journey', 'du-an-mai-viet-kv'], ['Hotel Nikko Hanoi', 'Appreciation Night', 'du-an-nikko'],
    ['VATM', 'Chuỗi 30 phim đào tạo', 'du-an-vatm'], ['GO! Việt Nam', 'Dựng 3D phối cảnh', 'du-an-hanoi-go'],
    ['Mai Việt Land', 'Mascot thương hiệu', 'du-an-mascot-mvl'], ['Landmark35 Hạ Long', 'Ấn phẩm và key visual', 'du-an-landmark'],
    ['PingPong', 'Ấn phẩm và sự kiện', 'du-an-pingpong'], ['FSI', 'Kỷ yếu 15 năm', 'du-an-fsi'],
    ['Vietnam Post Logistics', 'Hệ thống nhận diện', 'du-an-vnp'], ['Vietnam Airlines', 'Chiến dịch TripCARE', 'du-an-tripcare'],
    ['CWD', 'Phim tài liệu cộng đồng', 'du-an-cwd'], ['DNSE', 'Key visual gala dinner', 'du-an-dnse'],
    ['ROX Living Global', 'Sự kiện và TVC', 'du-an-rox'], ['Mai Việt Land', 'Key visual Hòa khúc vinh quang', 'du-an-mai-viet-kv'],
    ['GF Machining Solutions', 'Hình ảnh mạng xã hội', 'du-an-gf'], ['PingPong', 'Bộ quà Trung thu', 'du-an-pingpong'],
    ['BIDV', 'Truyền thông văn hóa', 'du-an-bidv'], ['ROX Living Global', 'Sự kiện và TVC', 'du-an-rox'],
    ['KDI', 'Bộ catalogue Vega City Nha Trang', 'du-an-kdi'], ['VATM', 'Chuỗi 30 phim đào tạo', 'du-an-vatm'],
    ['GO! Việt Nam', 'Key visual chiến dịch', 'du-an-hanoi-go'], ['DNSE', 'Phương án sân khấu ban ngày', 'du-an-dnse'],
    ['ROX Living Global', 'Sự kiện và TVC', 'du-an-rox'], ['Mai Việt Land', 'Mascot thương hiệu', 'du-an-mascot-mvl'],
    0, 0, 0, 0, 0, ['CWD', 'Phim tài liệu cộng đồng', 'du-an-cwd']];
  const NW = 30; // số ô dự án, các ô sau là hậu trường

  const start = () => {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !debug, preserveDrawingBuffer: !!debug });
    if (!gl) return sang();
    // không có card đồ họa (trình duyệt tự vẽ bằng CPU) thì cảnh 3D sẽ làm đơ trang
    const inf = gl.getExtension('WEBGL_debug_renderer_info');
    const may = String(gl.getParameter(inf ? inf.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (!debug && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(may)) return sang();
    const small = innerWidth < 760;

    const HEAD = '#version 300 es\nprecision highp float;\n';
    const prog = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => {
        const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      });
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
      return { p, u };
    };

    // ---- tường khung hình: mỗi khung một instance
    const wall = prog(`
      layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in float lit; layout(location=3) in vec2 sz;
      uniform mat4 vp; uniform float my; out vec2 uv; out vec3 wp; flat out float tile; flat out float L; flat out vec2 s;
      const float R=9.;
      void main(){ float r=R-lit*.38; vec3 c=vec3(sin(a.x)*r,a.y,-cos(a.x)*r); vec3 t=vec3(cos(a.x),0.,sin(a.x));
        wp=c+t*q.x*sz.x+vec3(0,q.y*sz.y,0); uv=q*.5+.5; tile=a.z; L=lit; s=sz; vec3 w=wp; w.y*=my; gl_Position=vp*vec4(w,1.); }`,
    `in vec2 uv; in vec3 wp; flat in float tile; flat in float L; flat in vec2 s; uniform sampler2D tx; uniform vec3 sun; uniform float my,pw; out vec4 o;
      void main(){
        vec2 p=(uv*2.-1.)*s, b=abs(p)-s+.075; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.075; float aa=fwidth(d); float m=1.-smoothstep(-aa,aa,d); if(m<.01) discard;
        vec2 g=vec2(mod(tile,6.),floor(tile/6.)); vec2 i=clamp(vec2(uv.x,1.-uv.y),.012,.988); vec3 c=pow(textureLod(tx,(g+i)/6.,0.).rgb,vec3(2.2));
        float y=dot(c,vec3(.25,.65,.1)); vec3 dim=mix(vec3(y)*vec3(.16,.42,.12),c*vec3(.10,.17,.08),.45)*.36+vec3(.0008,.0045,.0012);
        float dd=distance(wp,sun); float warm=exp(-dd*dd*.075)*pw;
        vec3 on=c*(1.02+.12*warm)+vec3(1.,.62,.05)*warm*.12;
        vec3 k=mix(dim,on,L);
        float rim=smoothstep(.05,.0,abs(d+.012)); k+=rim*mix(vec3(.02,.075,.012),vec3(.55,.9,.08),L*.55)*(.35+warm);
        k*=mix(1.,.72,smoothstep(3.5,8.,wp.y));
        o=vec4(pow(k,vec3(1./2.2)),m); }`);

    // ---- mặt trời và quầng sáng (một tấm hướng về máy quay)
    const orb = prog(`layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 sun,rt,up; uniform float r,my,k; out vec2 p;
      void main(){ p=q*k; vec3 w=sun+(rt*q.x+up*q.y)*r*k; w.y*=my; gl_Position=vp*vec4(w,1.); }`,
    `in vec2 p; uniform float t,k,pw; out vec4 o;
      void main(){ float d=length(p);
        if(k>1.5){ float e=max(d-1.,0.); float g=.62*exp(-e*3.1)+.2*exp(-e*1.05); g*=smoothstep(k,k*.55,d); vec3 c=mix(vec3(1.,.50,.02),vec3(1.,.86,.18),exp(-e*2.4)); o=vec4(c*g*pw,1.); return; }
        float a=1.-smoothstep(1.-fwidth(d)*1.5,1.,d); if(a<.01) discard; float z=sqrt(max(1.-d*d,0.));
        float s=.5+.5*sin(p.x*3.1+t*.35+sin(p.y*2.7-t*.22)*1.4)*cos(p.y*2.9+t*.28);
        vec3 c=mix(vec3(1.,.87,.03),vec3(1.,.95,.2),s*.8); c=mix(c,vec3(1.,.97,.55),pow(1.-z,2.2)*.95); c+=vec3(.0,.05,.1)*smoothstep(.55,.0,length(p-vec2(-.32,.4)))*.8;
        c=mix(vec3(.035,.10,.02)+vec3(.30,.42,.05)*pow(1.-z,2.6),c,pw); o=vec4(c,a); }`);

    // ---- dải cong của logo: tám sợi chạy trên sàn rồi vút lên ôm mặt trời
    const band = prog(`layout(location=0) in vec3 a; uniform mat4 vp; uniform vec3 sun; uniform vec2 res; uniform float my,w; out float tt; out float sd; flat out float li;
      vec3 P(float t){ float u=1.-t, l=a.z/7.; float x=sun.x+1.35+l*.95;
        vec3 A=vec3(-12.,.02,2.4+l*.12),B=vec3(x-1.1,.02,-3.2+l*.5),C=vec3(x+.25,-.6,sun.z+.5),D=vec3(x+.1,12.,sun.z-.4);
        return A*u*u*u+B*3.*u*u*t+C*3.*u*t*t+D*t*t*t; }
      void main(){ vec3 p=P(a.x),n=P(a.x+.004); p.y*=my; n.y*=my; vec4 c=vp*vec4(p,1.),e=vp*vec4(n,1.); vec2 s=normalize((e.xy/e.w-c.xy/c.w)*res+1e-5); float px=w*clamp(9./c.w,.7,2.4);
        c.xy+=vec2(-s.y,s.x)*a.y*px/res*2.*c.w; tt=a.x; sd=a.y; li=a.z; gl_Position=c; }`,
    `in float tt; in float sd; flat in float li; uniform float t,grow; out vec4 o;
      void main(){ float e=1.-smoothstep(.35,1.,abs(sd)); float g=smoothstep(grow,grow-.05,tt);
        float pulse=exp(-pow((fract(t*.055+li*.037)*1.5-.2-tt)*9.,2.));
        vec3 c=mix(vec3(.10,.42,.02),vec3(.52,.86,.06),smoothstep(.1,.72,tt)); c=mix(c,vec3(1.,.95,.35),pulse*.85);
        float a=e*g*(.5+.38*smoothstep(.0,.5,tt)+pulse*.5)*smoothstep(1.,.82,tt); o=vec4(c*a,a*.55); }`);

    // ---- sàn bóng: lấy ảnh phản chiếu đã làm mờ
    const full = `layout(location=0) in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0.,1.); }`;
    const blur = prog(full, `in vec2 uv; uniform sampler2D tx; uniform vec2 d; out vec4 o; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.); c+=texture(tx,uv+d*float(i)).rgb*g; w+=g; } o=vec4(c/w,1.); }`);
    const floor = prog(full, `in vec2 uv; uniform sampler2D tx; uniform float hz,pw; uniform vec2 s; uniform float asp; out vec4 o;
      void main(){ float dep=clamp((hz-uv.y)/max(hz,.01),0.,1.); vec3 r=texture(tx,uv).rgb; r=r*r*r*1.25; float f=mix(.95,.22,smoothstep(.0,.85,dep));
        vec2 v=(uv-vec2(s.x,hz*.62))*vec2(asp,1.4); vec3 c=vec3(.0015,.0075,.0025)+r*f+vec3(.55,.42,.02)*exp(-dot(v,v)*9.)*.06*pw; o=vec4(pow(c,vec3(.4545)),1.); }`);

    // ---- dữ liệu
    const buf = (d, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use || gl.STATIC_DRAW); return b; };
    const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const R = 9, ROW = 1.16, COLS = 21, ROWS = 7, STEP = .2075, panels = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const last = [];
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const ang = (c - (COLS - 1) / 2) * STEP; let t, n = 0;
      do { t = rnd() < .7 ? Math.floor(rnd() * NW) : NW + Math.floor(rnd() * (36 - NW)); } while (n++ < 30 && last.slice(-16).includes(t));
      last.push(t);
      panels.push({ ang, y: .12 + ROW * (r + .5), t, lit: 0, work: t < NW, bias: rnd(), x: Math.sin(ang) * R, z: -Math.cos(ang) * R });
    }
    const N = panels.length, inst = new Float32Array(N * 6), litA = new Float32Array(N);
    panels.forEach((p, i) => inst.set([p.ang, p.y, p.t, 0, R * Math.tan(STEP / 2) - .035, ROW / 2 - .035], i * 6));
    const wv = gl.createVertexArray(); gl.bindVertexArray(wv);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    buf(inst); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 24, 16); gl.vertexAttribDivisor(3, 1);
    const litB = buf(litA, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2, 1);
    const qv = gl.createVertexArray(); gl.bindVertexArray(qv); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const SEG = 90, LN = 8, bd = [];
    for (let l = 0; l < LN; l++) for (let i = 0; i < SEG; i++) {
      const a = i / SEG, b = (i + 1) / SEG; bd.push(a, -1, l, a, 1, l, b, -1, l, b, -1, l, a, 1, l, b, 1, l);
    }
    const bv = gl.createVertexArray(); gl.bindVertexArray(bv); buf(new Float32Array(bd)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const fbo = [0, 1].map(() => { const t = gl.createTexture(), f = gl.createFramebuffer(); return { t, f }; });
    let W, H, fw, fh, vp, cam, dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), base, asp, fov;
    const size = () => {
      const b = box.getBoundingClientRect(); W = Math.max(2, Math.round(b.width * dpr)); H = Math.max(2, Math.round(b.height * dpr));
      cv.width = W; cv.height = H; asp = W / H; fw = 480; fh = Math.max(64, Math.round(480 / asp)); if (fh > 720) { fh = 720; fw = Math.round(720 * asp); }
      fbo.forEach(o => {
        gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0);
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      fov = asp < .8 ? 1.12 : asp < 1.25 ? .98 : .86;
      base = asp < .8 ? [.60, .235] : asp < 1.25 ? [.68, .32] : [.735, .43];
    };

    // máy quay: vị trí e, nhìn về -z, xoay nhẹ
    const camera = (scroll, sway) => {
      const e = [sway * .35, 1.55 + scroll * .9, 4.2 - scroll * 3.2], yaw = sway * .035, pit = (asp < .8 ? .02 : .035) + scroll * .07;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      const f = [sy * cp, sp, -cy * cp], r = [cy, 0, sy], u = [-sy * sp, cp, cy * sp];
      const d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), k = 1 / Math.tan(fov / 2), n = .1, F = 60, a = (F + n) / (n - F), b = 2 * F * n / (n - F);
      const V = [r[0], u[0], -f[0], r[1], u[1], -f[1], r[2], u[2], -f[2]], tx = d(r), ty = d(u), tz = -d(f);
      vp = new Float32Array([V[0] * k / asp, V[1] * k, V[2] * a, -V[2], V[3] * k / asp, V[4] * k, V[5] * a, -V[5], V[6] * k / asp, V[7] * k, V[8] * a, -V[8], tx * k / asp, ty * k, tz * a + b, -tz]);
      cam = { e, f, r, u, k };
    };
    // điểm trên màn hình (0..1) -> toạ độ thật trên mặt phẳng z = zp
    const place = (sx, sy, zp) => {
      const { e, f, r, u, k } = cam, x = (sx * 2 - 1) * asp / k, y = (1 - sy * 2) / k;
      const d = [0, 1, 2].map(i => f[i] + r[i] * x + u[i] * y), m = (zp - e[2]) / d[2];
      return [e[0] + d[0] * m, e[1] + d[1] * m, zp];
    };
    const ndc = p => { const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15]; return [(vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]) / w, (vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]) / w]; };

    const tex = gl.createTexture();
    let sun = [0, 0, -5], ptr = null, ptrT = -99, cur = null, sway = 0, t0 = 0, scroll = 0, pw = 0;
    const muot = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    const SR = 1.02;

    const scene = (my, t, grow, full3d) => {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(wall.p); gl.uniformMatrix4fv(wall.u.vp, false, vp); gl.uniform1f(wall.u.my, my); gl.uniform3fv(wall.u.sun, sun); gl.uniform1f(wall.u.pw, pw);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(wall.u.tx, 0);
      gl.bindVertexArray(wv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
      const sunP = k => {
        gl.useProgram(orb.p); gl.uniformMatrix4fv(orb.u.vp, false, vp); gl.uniform3fv(orb.u.sun, sun); gl.uniform3fv(orb.u.rt, cam.r); gl.uniform3fv(orb.u.up, cam.u);
        gl.uniform1f(orb.u.r, SR); gl.uniform1f(orb.u.my, my); gl.uniform1f(orb.u.k, k); gl.uniform1f(orb.u.t, t); gl.uniform1f(orb.u.pw, pw); gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      gl.blendFunc(gl.ONE, gl.ONE); sunP(4.6);
      const bands = () => {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(band.p); gl.uniformMatrix4fv(band.u.vp, false, vp); gl.uniform3fv(band.u.sun, sun); gl.uniform2f(band.u.res, full3d ? W : fw, full3d ? H : fh);
        gl.uniform1f(band.u.my, my); gl.uniform1f(band.u.w, full3d ? 1.35 * dpr : 1.1); gl.uniform1f(band.u.t, t); gl.uniform1f(band.u.grow, grow); gl.bindVertexArray(bv); gl.drawArrays(gl.TRIANGLES, 0, bd.length / 3);
      };
      if (full3d) bands();
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); sunP(1);
      if (!full3d) bands();
    };

    // rê vào tên dự án trong lời giới thiệu: mặt trời đi tới cạnh khung của dự án đó
    let aim = '', aimP = null, capT = -9;
    const nham = slug => {
      aim = slug || ''; aimP = null; if (!aim) return;
      let best = 9;
      for (const p of panels) {
        if (!p.work || WORKS[p.t][2] !== aim) continue;
        const q = ndc([p.x, p.y, p.z]), x = (q[0] + 1) / 2, y = (1 - q[1]) / 2, d = Math.hypot((x - .78) * asp, y - .4);
        if (x > .56 && x < .96 && y > .12 && y < .66 && d < best) { best = d; aimP = { p, x, y }; }
      }
      capT = -9;
    };

    const step = (t, dt) => {
      // 1. mặt trời đi đâu: theo con trỏ nếu có, không thì tự trôi chậm
      const free = !ptr || t - ptrT > 6, land = asp > 1.25;
      let gx = base[0] + Math.sin(t * .21) * (land ? .075 : .16), gy = base[1] + Math.sin(t * .33 + 1.1) * .035;
      if (!free) { gx = land ? .63 + ptr[0] * .29 : .28 + ptr[0] * .5; gy = base[1] - .13 + ptr[1] * .24; }
      if (aimP) { gx = aimP.x + (aimP.x < .76 ? .125 : -.125); gy = aimP.y; }
      if (t < .001) { cur = [base[0], base[1] + Math.sin(1.1) * .035]; }
      const k = 1 - Math.exp(-dt * (aimP ? 3 : free ? .9 : 2.4));
      cur[0] += (gx - cur[0]) * k; cur[1] += (gy - cur[1]) * k;
      sway += (((cur[0] - base[0]) * 3.2) - sway) * (1 - Math.exp(-dt * 1.6));
      camera(scroll, sway); sun = place(cur[0], cur[1] + scroll * .1, -5.2); sun[1] = Math.max(sun[1], SR * .98);
      // 2. khung nào sáng: gần mặt trời thì bật nhanh, xa thì tắt chậm (để lại vệt sáng)
      // mở trang: dải cong dẫn mắt vào (0-1,2s), mặt trời bật khi dải chạm tới, rồi ánh sáng lan ra tường
      pw = muot(1.05, 1.6, t); const wave = (t - 1.25) * 7.5;
      for (let i = 0; i < N; i++) {
        const p = panels[i], dx = p.x - sun[0], dy = p.y - sun[1], dz = (p.z - sun[2]) * .55, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        let g = p.work ? Math.min(1, Math.max(0, 1.42 - d / (3.3 + p.bias * 3.4))) : Math.max(0, .62 - d / 6);
        if (p.work && p.bias > .86) g = Math.max(g, .34);
        if (aim) g = p.work && WORKS[p.t][2] === aim ? 1 : g * .4;
        g *= muot(d - .8, d + .8, wave);
        if (t < 3.2) g = Math.max(g, (p.work ? .9 : .3) * Math.exp(-Math.pow((d - wave) / 1.2, 2)) * muot(1.2, 1.4, t));
        const r = t < .001 ? 1 : 1 - Math.exp(-dt * (g > p.lit ? 4.2 : 1.15));
        p.lit += (g - p.lit) * r; litA[i] = p.lit * p.lit * (3 - 2 * p.lit); p.d = d;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, litB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, litA);
    };

    const draw = t => {
      const grow = Math.min(1.2, .02 + 1.18 * muot(-.35, 1.9, t));
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[0].f); gl.viewport(0, 0, fw, fh); gl.clearColor(.004, .03, .01, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      scene(-1, t, grow, false);
      gl.disable(gl.BLEND); gl.useProgram(blur.p); gl.bindVertexArray(qv); gl.uniform1i(blur.u.tx, 0);
      [[1, 0, .7 / fw, 0], [0, 1, 0, 1.5 / fh], [1, 0, .9 / fw, 0], [0, 1, 0, 2.6 / fh]].forEach(([to, from, x, y]) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[to].f); gl.bindTexture(gl.TEXTURE_2D, fbo[from].t); gl.uniform2f(blur.u.d, x, y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(.012, .055, .02, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      // sàn nằm dưới chân trời: vẽ trước, tường và mặt trời đè lên
      const s = ndc(sun), hz = (ndc([cam.e[0], 0, -60])[1] + 1) / 2;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, Math.max(1, Math.ceil(hz * H)));
      gl.useProgram(floor.p); gl.bindTexture(gl.TEXTURE_2D, fbo[0].t); gl.uniform1i(floor.u.tx, 0); gl.uniform1f(floor.u.hz, hz); gl.uniform1f(floor.u.asp, asp); gl.uniform1f(floor.u.pw, pw); gl.uniform2f(floor.u.s, (s[0] + 1) / 2, (s[1] + 1) / 2);
      gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST);
      scene(1, t, grow, true);
    };

    // nhãn "đang sáng": tên dự án gần mặt trời nhất, đứng đủ lâu mới đổi
    let shown = '';
    const label = t => {
      if (!cap || t < 2.4 || t - capT < 2.6) return;
      let b = aimP && aimP.p; if (!b) for (const p of panels) if (p.work && p.y > 1 && (!b || p.d < b.d)) b = p;
      const w = b && WORKS[b.t]; if (!w || w[0] + w[1] === shown) return;
      shown = w[0] + w[1]; capT = t; cap.classList.add('doi');
      setTimeout(() => { cap.href = w[2]; cap.querySelector('b').textContent = w[0]; cap.querySelector('span').textContent = w[1]; cap.classList.remove('doi'); }, 260);
    };

    const img = new Image(); img.decoding = 'async';
    img.src = box.dataset[small ? 'tuongM' : 'tuong'];
    img.decode().then(() => {
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
      size(); box.append(cv); step(0, 0); draw(0);
      if (debug) { // dùng để chụp ảnh nền tĩnh và kiểm tra từng mốc
        const T = +debug[1] || 0; for (let t = .033; t < T; t += .033) step(t, .033); draw(T); label(99); cv.classList.add('san-sang'); document.documentElement.dataset.canh = 'xong';
        window.__canh = (px, py, T2) => { ptr = [px, py]; for (let i = 0; i < T2 * 30; i++) { ptrT = T + i / 30; step(T + i / 30, 1 / 30); } draw(T + T2); label(999); };
        window.__nham = (s, T2) => { nham(s); for (let i = 0; i < T2 * 30; i++) step(T + i / 30, 1 / 30); draw(T + T2); label(999); return aimP && [aimP.x, aimP.y]; };
        return;
      }
      requestAnimationFrame(() => cv.classList.add('san-sang'));

      let raf = 0, prev = 0, seen = true, slow = 0, cnt = 0, ket = 0, dead = false;
      const loop = now => {
        raf = 0; if (!seen || document.hidden || dead) return;
        const ms = prev ? now - prev : 16; prev = now; const dt = Math.min(ms, 50) / 1000; t0 += dt;
        step(t0, dt); draw(t0); label(t0);
        // máy quá yếu: 4 khung liền trên 140ms thì trả về ảnh tĩnh ngay
        ket = ms > 140 && ms < 3000 ? ket + 1 : 0; if (ket > 3) { dead = true; cv.remove(); sang(); return; }
        // máy yếu: hạ độ nét trước, vẫn chậm thì dừng ở khung hiện tại
        if (++cnt > 20 && ms < 400) { slow = slow * .95 + ms * .05; if (cnt > 80 && slow > 30) { if (dpr > 1) { dpr = Math.max(1, dpr * .72); size(); cnt = 0; slow = 0; } else if (slow > 48) { dead = true; draw(t0); return; } } }
        raf = requestAnimationFrame(loop);
      };
      const go = () => { if (!raf && !dead) { prev = 0; raf = requestAnimationFrame(loop); } };
      new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); }).observe(box);
      document.addEventListener('visibilitychange', go);
      const hero = box.parentElement;
      hero.querySelectorAll('[data-chieu]').forEach(a => {
        const vao = () => nham(a.dataset.chieu || a.getAttribute('href')), ra = () => { nham(''); ptrT = t0 - 5; };
        a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') vao(); }); a.addEventListener('pointerleave', ra);
        a.addEventListener('focus', vao); a.addEventListener('blur', ra);
      });
      hero.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = box.getBoundingClientRect(); ptr = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; ptrT = t0; }, { passive: true });
      hero.addEventListener('pointerleave', () => { ptrT = t0 - 5; });
      addEventListener('scroll', () => { scroll = Math.min(1, Math.max(0, scrollY / innerHeight)); }, { passive: true });
      let rs; new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => { size(); step(t0 || .01, 0); draw(t0); }, 120); }).observe(box);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; cv.remove(); sang(); });
      go();
    }).catch(() => { cv.remove(); sang(); });
  };
  const boot = () => { try { start(); } catch (e) { console.warn('Phòng chiếu:', e.message); sang(); } };
  if (debug) boot();
  else if (document.readyState === 'complete') setTimeout(boot, 60);
  else addEventListener('load', () => setTimeout(boot, 60));
})();
