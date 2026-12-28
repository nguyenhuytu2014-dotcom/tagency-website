/* Trang Dịch vụ: chọn ngành thì đổi khung bên phải; mở thẳng một ngành bằng địa chỉ /dich-vu#tai-chinh */
(()=>{const n=[...document.querySelectorAll('.ng-n button')],p=n.map(b=>document.getElementById(b.getAttribute('aria-controls')));if(!n.length)return;
const chon=(i,ghi)=>{n.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;p[k].hidden=k!==i});n[i].parentNode.scrollTo({left:n[i].offsetLeft-24,behavior:'smooth'});if(ghi)history.replaceState(null,'','#'+p[i].id)};
n.forEach((b,i)=>{b.onclick=()=>chon(i,1);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const j=(i+d+n.length)%n.length;chon(j,1);n[j].focus()}});
const theo=()=>{const i=p.findIndex(x=>'#'+x.id===location.hash);if(i<0)return;chon(i);document.getElementById('nganh').scrollIntoView()};addEventListener('hashchange',theo);theo()})()
