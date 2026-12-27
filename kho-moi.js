/* Kho tài nguyên: tìm một lần ra cả file, bài, nguồn; lọc file; xem trước từng trang; thử LUT.
   Cổng để lại số điện thoại và đếm lượt tải vẫn do app.js lo qua .rs-dl a[download]. */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const bo=s=>' '+s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9%/:.]+/g,' ').trim()+' ';
const F=$$('.kf').map(el=>({el,n:bo(el.dataset.res+' '+$('p',el).textContent+' '+el.dataset.k+' '+el.dataset.f)})),B=$$('.kbm').map(el=>({el,n:bo(el.textContent)})),N=$$('.ngu-g>li').map(el=>({el,n:bo(el.textContent)}));
const o=$('#tim'),loai=$('#o-loai'),loc=$('.kl-l'),so=$('.kl-s'),bao=$('.tim-bao'),xem=$('.kb-x');let mo=false,nhom='all',nguon='';
const hop=(x,t)=>t.every(w=>x.n.includes(' '+w));
const ve=()=>{const t=bo(o.value).trim().split(' ').filter(Boolean),l=loai.value,co=t.length>0||l;
 const v=loc.elements.viec.value,k=$$('[name=kieu]:checked',loc).map(x=>x.value);let a=0,b=0,c=0;
 F.forEach(x=>{const d=x.el.dataset,y=hop(x,t)&&(!v||d.v===v)&&(!k.length||k.some(q=>d.f.split(' ').includes(q)));x.el.hidden=!y;a+=y});
 B.forEach(x=>{const y=hop(x,t)&&(nhom==='all'||x.el.dataset.b.split(' ').includes(nhom));if(y)b++;x.el.hidden=!y||(!mo&&!t.length&&b>8)});
 N.forEach(x=>{const y=hop(x,t)&&(!nguon||x.el.dataset.g===nguon);x.el.hidden=!y;c+=y});
 xem.hidden=mo||t.length>0||b<=8;xem.textContent='Xem đủ '+b+' bài';so.textContent=a?a+' file':'Chưa có file nào khớp. Thử bỏ bớt điều kiện lọc.';
 $('.kl-x').hidden=!v&&!k.length;
 const dem={file:a,bai:b,nguon:c};$$('[data-loai]').forEach(s=>{const q=s.dataset.loai;s.hidden=!!co&&(q in dem?(l&&l!==q)||(t.length&&!dem[q]):true)});$('.kt').hidden=!!co;
 bao.hidden=!t.length;if(t.length){const p=[];if((!l||l==='file')&&a)p.push(a+' file mẫu');if((!l||l==='bai')&&b)p.push(b+' bài');if((!l||l==='nguon')&&c)p.push(c+' nguồn');bao.textContent=p.length?`Kết quả cho “${o.value.trim()}”: ${p.join(', ')}.`:`Chưa có gì khớp “${o.value.trim()}”. Thử từ ngắn hơn, ví dụ “báo giá” hoặc “Tết”.`}};
const toi=s=>s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
const kq=()=>toi(bao.hidden?($$('[data-loai]').find(s=>!s.hidden)||bao):bao);
o.addEventListener('input',ve);loai.addEventListener('change',()=>{ve();if(loai.value)kq()});
$('.tim').addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();ve();kq()},true);
$$('.goi button').forEach(b=>b.onclick=()=>{o.value=b.textContent;ve();kq()});
loc.addEventListener('change',ve);loc.addEventListener('reset',()=>setTimeout(ve));
const chonViec=v=>{loc.elements.viec.value=v;ve();toi($('#file-mau'))};
$$('[data-viec]').forEach(b=>b.onclick=()=>chonViec(b.dataset.viec));
$$('.kb-c button').forEach(b=>b.onclick=()=>{nhom=b.dataset.b;mo=false;$$('.kb-c button').forEach(x=>x.setAttribute('aria-pressed',x===b));ve()});
xem.onclick=()=>{mo=true;ve()};
$$('.kn-l button').forEach(b=>b.onclick=()=>{nguon=b.dataset.g;$$('.kn-l button').forEach(x=>x.setAttribute('aria-pressed',x===b));ve()});
/* xem trước */
const d=$('.xem');const moXem=el=>{const s=el.dataset.s,n=+el.dataset.n,t=el.dataset.res;
 $('.xem-a').innerHTML=Array.from({length:n},(_,i)=>`<img src="/assets/tai-nguyen/thu/${s}-${i+1}.webp" alt="Trang xem trước ${i+1}" loading="lazy">`).join('');
 const c=$('.xem-c');c.textContent='';const h=document.createElement('h2');h.textContent=t;const p=document.createElement('p');p.textContent=$('p',el).textContent;c.append(h,p);
 const dl=$('.rs-dl',el).cloneNode(true);dl.className='xem-dl';$$('a',dl).forEach((a,i)=>{a.className='btn sun';$('.sr',a).textContent='';a.prepend('Tải ');a.onclick=e=>{e.preventDefault();d.close();$$('.rs-dl a',el)[i].click()}});c.append(dl);
 if(el.dataset.gd){const a=document.createElement('a');a.className='xem-d';a.href='/'+el.dataset.gd;a.textContent='Đọc bài hướng dẫn';c.append(a)}
 const g=$('.kf-a',el).getAttribute('href');if(g[0]==='/'){const a=document.createElement('a');a.className='xem-d';a.href=g;a.textContent='Mở trang riêng của file';c.append(a)}
 d.showModal();d.scrollTop=0;window.__tgSend&&window.__tgSend({e:'xem',l:'tn-'+s})};
document.addEventListener('click',e=>{const a=e.target.closest('[data-xem]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();moXem(a.closest('.kf'))});
$('.xem-x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
/* thử màu */
const m=$('.lut-m');$('input',m).oninput=e=>m.style.setProperty('--x',e.target.value+'%');
$$('.lut-c button').forEach(b=>b.onclick=()=>{$('.b',m).src=`/assets/tai-nguyen/thu/mau-${b.dataset.m}.webp`;$('.p',m).textContent=$('b',b).textContent;$$('.lut-c button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
/* địa chỉ cũ vẫn mở đúng chỗ */
const theo=()=>{const h=decodeURIComponent(location.hash.slice(1));const v={'viec-tet':'tet','viec-dat':'dat','viec-viet':'viet','viec-quay':'quay','viec-thietke':'thietke','kich-ban':'viet','lut-mau':'quay','khung-bo-cuc':'quay','tu-duy-thiet-ke':'thietke','ky-nang-ai':'viet'}[h];if(v)return chonViec(v);const s=h.replace(/^(xem|tn)-/,''),x=F.find(f=>f.el.dataset.s===s);if(x){x.el.scrollIntoView({block:'center'});if(h.startsWith('xem-'))moXem(x.el)}};
ve();addEventListener('hashchange',theo);theo()})()
