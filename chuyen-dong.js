/* Chuyển động toàn web. Tự tìm tít, ảnh, nút đang có sẵn, không cần sửa HTML. Tắt hẳn khi máy bật giảm chuyển động. */
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
const $$=(s,g=document)=>[...g.querySelectorAll(s)],H=()=>innerHeight,re=matchMedia('(hover:hover) and (pointer:fine)').matches;
// 1. tít: tách theo dòng thật trên màn hình, chạy xong trả lại HTML gốc
const tach=el=>{const goc=el.innerHTML,tu=[],nut=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(w.nextNode())nut.push(w.currentNode);
nut.forEach(n=>{const f=document.createDocumentFragment();n.data.split(/([ \n\t]+)/).forEach(t=>{if(!t.trim())return f.append(t);const s=document.createElement('cd-tu');s.textContent=t;tu.push(s);f.append(s)});n.replaceWith(f)});
const dg=[];let y=null;tu.forEach(s=>{const t=s.getBoundingClientRect().top;if(y===null||Math.abs(t-y)>8){dg.push([]);y=t}dg.at(-1).push(s.textContent)});
const cu=el.getAttribute('aria-label');el.setAttribute('aria-label',dg.flat().join(' '));el.textContent='';
dg.forEach((d,i)=>{const o=document.createElement('span'),s=document.createElement('span');o.className='cd-dong';o.setAttribute('aria-hidden','true');o.style.setProperty('--i',i);s.textContent=d.join(' ');o.append(s);el.append(o)});
el.classList.add('cd-tach');void el.offsetWidth;requestAnimationFrame(()=>el.classList.add('cd-len'));
setTimeout(()=>{el.innerHTML=goc;cu===null?el.removeAttribute('aria-label'):el.setAttribute('aria-label',cu);el.classList.remove('cd-tit','cd-tach','cd-len')},1200+dg.length*95)};
const tit=$$('main :is(h1,h2)').filter(h=>!h.closest('.tb-chong,.prose,dialog,[hidden],.cht,.sp')&&!h.querySelector('a,img,svg,button,input,b,em,i')&&h.textContent.trim()&&h.offsetWidth&&getComputedStyle(h).webkitTextFillColor!=='rgba(0, 0, 0, 0)');
const ioT=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting){ioT.unobserve(e.target);tach(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
document.fonts.ready.then(()=>tit.forEach(t=>{if(t.getBoundingClientRect().bottom<0)return;t.classList.add('cd-tit');ioT.observe(t)}));
// 2. ảnh trong thẻ: kéo màn lên, lần lượt theo hàng. Dùng khung cha để đo vì ảnh đang bị che
const anh=$$('.gp-anh,.dg-th,.cc-img,.vthumb,.nx-th,.yt-th,.art-img').filter(a=>a.querySelector('img')&&!a.closest('.tb-chong,.dv')&&a.getBoundingClientRect().top>H());
const ioA=new IntersectionObserver(a=>{let i=0;a.forEach(e=>{if(!e.isIntersecting)return;const x=e.target._cd;ioA.unobserve(e.target);x.style.setProperty('--tre',(i++%6)*90+'ms');x.classList.add('cd-mo');setTimeout(()=>x.classList.remove('cd-anh','cd-mo'),2300)})},{rootMargin:'0px 0px -10% 0px'});
anh.forEach(a=>{const p=a.parentElement;if(p._cd)return;p._cd=a;a.classList.add('cd-anh');ioA.observe(p)});
// 3. con số đếm lên
const so=$$('.kh-so dd').filter(d=>/^\D?\d+\D?$/.test(d.textContent.trim()));
const ioS=new IntersectionObserver(a=>a.forEach(e=>{if(!e.isIntersecting)return;ioS.unobserve(e.target);const d=e.target,g=d.textContent,n=+g.match(/\d+/)[0],w=d.offsetWidth;d.style.minWidth=w+'px';let t0;requestAnimationFrame(function k(t){t0??=t;const u=Math.min(1,(t-t0)/1500);d.textContent=g.replace(/\d+/,Math.round(n*(1-Math.pow(1-u,4))));if(u<1)requestAnimationFrame(k);else{d.textContent=g;d.style.minWidth=''}})}),{threshold:.6});so.forEach(d=>ioS.observe(d));
// 4. chữ trong nút
if(re)$$('.btn,.hd-cta').forEach(b=>{const n=[...b.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(!n||b.querySelector('.cd-nut'))return;const o=document.createElement('span'),s=document.createElement('span');o.className='cd-nut';s.textContent=o.dataset.chu=n.data.trim();o.append(s);n.replaceWith(o)});
// 5. nhãn theo con trỏ trên thẻ dự án
if(re){const t=document.createElement('span');t.className='cd-tro';t.setAttribute('aria-hidden','true');t.textContent=document.documentElement.lang.startsWith('en')?'View':'Xem';let x=0,y=0,a=0,b=0,raf=0;const k=()=>{a+=(x-a)*.2;b+=(y-b)*.2;t.style.transform=`translate3d(${a.toFixed(1)}px,${b.toFixed(1)}px,0)`;raf=Math.abs(x-a)+Math.abs(y-b)>.3?requestAnimationFrame(k):0};
const D='.gp>li>a,.dg-card,.case-card,.vcard,.nx-card,.art-card,a.mo';document.body.append(t);
addEventListener('pointermove',e=>{const c=e.target.closest?.(D),co=t.classList.contains('co');x=e.clientX+16;y=e.clientY+18;if(c&&!co){a=x;b=y}t.classList.toggle('co',!!c);if((c||co)&&!raf)raf=requestAnimationFrame(k)},{passive:true});document.addEventListener('pointerleave',()=>t.classList.remove('co'))}
// 6. theo nhịp cuộn: thanh đầu trang, hàng logo khách, nền Đặt lịch
const hd=document.querySelector('.site-header'),dl=document.querySelector('section.consult'),lo=document.querySelector('.kh-truot');
const kep=v=>Math.max(0,Math.min(1,v)),em=v=>1-Math.pow(1-v,3);let cu=scrollY,hang=0,nhanh=1,lr=0,troi=0;
const logo=()=>{const an=lo.getAnimations({subtree:true});nhanh+=(1-nhanh)*.05;an.forEach(x=>{if(x.effect?.getTiming().iterations===Infinity)x.playbackRate=nhanh});lr=nhanh>1.02?requestAnimationFrame(logo):0};
const ve=()=>{hang=0;const y=scrollY,d=y-cu;cu=y;if(hd){troi=d>0?Math.max(0,troi)+d:Math.min(0,troi)+d;if(y<120||troi<-24||hd.querySelector('.open,[aria-expanded=true]'))hd.classList.remove('cd-an');else if(troi>90)hd.classList.add('cd-an')}
if(lo&&Math.abs(d)>2){const r=lo.getBoundingClientRect();if(r.bottom>0&&r.top<H()){nhanh=Math.min(5,Math.max(nhanh,1+Math.abs(d)/14));if(!lr)lr=requestAnimationFrame(logo)}}
if(dl){const r=dl.getBoundingClientRect();if(r.top<H()*1.2)dl.style.setProperty('--p',em(kep((H()-r.top)/(H()*.95))).toFixed(3))}};
addEventListener('scroll',()=>{hang||=requestAnimationFrame(ve)},{passive:true});ve();
if(dl&&re){let x=0,y=0,a=0,b=0,c=0;const k=()=>{a+=(x-a)*.06;b+=(y-b)*.06;dl.style.setProperty('--mx',a.toFixed(2)+'px');dl.style.setProperty('--my',b.toFixed(2)+'px');c=Math.abs(x-a)+Math.abs(y-b)>.1?requestAnimationFrame(k):0};
dl.addEventListener('pointermove',e=>{x=(e.clientX/innerWidth-.5)*-26;y=(e.clientY/H()-.5)*-14;c||=requestAnimationFrame(k)})}
})();

// Điện thoại: chân trang gấp gọn, danh sách tin rút ngắn
(() => {
  const dt = matchMedia('(max-width:760px)'); if (!dt.matches) return;
  const f = document.querySelector('.site-footer .ft-grid');
  if (f) { f.classList.add('gap'); f.querySelectorAll('.ft-col').forEach(c => { const h = c.querySelector('h4'); if (!h) return; const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-expanded', 'false'); h.replaceChildren(b); b.onclick = () => b.setAttribute('aria-expanded', c.classList.toggle('mo')); }); }
  // danh sách dài: hiện trước một phần, bấm hoặc lọc thì mở hết
  const gon = (khung, n, chu, loc) => {
    const g = document.querySelector(khung), con = g ? [...g.children].slice(n) : []; if (con.length < 3) return;
    con.forEach(e => e.classList.add('an-dt'));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tt-them'; b.textContent = chu; g.after(b);
    const mo = () => { con.forEach(e => e.classList.remove('an-dt')); b.remove(); };
    b.onclick = mo; document.querySelectorAll(loc).forEach(e => ['click', 'input'].forEach(k => e.addEventListener(k, mo, { once: true })));
  };
  gon('.tt-g .dong', 9, 'Xem thêm tin', '.tt-g .loc button');
  gon('.ngu-g', 8, 'Xem đủ 30 nguồn', '.kn-l button,#tim');
})();
