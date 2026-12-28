(()=>{
const bia=document.querySelector('.bia-da'),ds=document.querySelector('.ds-da');if(!bia||!ds)return;
// nhân đôi mỗi cột để trôi liền mạch
bia.querySelectorAll('.bia-cot').forEach(c=>c.append(...[...c.children].map(a=>a.cloneNode(true))));
const nut=bia.querySelector('.bia-nut');nut.hidden=false;
nut.addEventListener('click',()=>{const d=bia.classList.toggle('dung');nut.setAttribute('aria-label',d?'Cho ảnh trôi tiếp':'Dừng ảnh trôi')});
// mỗi dịch vụ hiện 8 dự án đầu, bấm nút để xem hết
const DAU=8;
ds.querySelectorAll('.dv').forEach(m=>{const nut=m.querySelector('.ds-them');if(!nut)return;
const du=[...m.querySelectorAll('.ds-luoi li')].slice(DAU);du.forEach(l=>l.hidden=true);nut.hidden=false;
nut.addEventListener('click',()=>{du.forEach(l=>l.hidden=false);nut.hidden=true;du[0].querySelector('a').focus({preventScroll:true})})});
if(location.hash.startsWith('#sp-')){const m=document.getElementById(location.hash.slice(1));m&&m.scrollIntoView()}
})();
