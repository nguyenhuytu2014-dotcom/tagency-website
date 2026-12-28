/* Nút Sáng / Tối cho toàn web. Dùng chung lựa chọn (tg_doc) với nút Sáng/Tối của trang bài viết. */
(()=>{const g=document.documentElement,ds=['style'];
const nho=t=>{try{localStorage.setItem('tg_doc',t?'toi':'sang')}catch(e){}};
const nap=()=>window.TG_TOI?window.TG_TOI():Promise.resolve();
const S='<svg class="mt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/></svg>',
T='<svg class="tr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.2A8.4 8.4 0 0 1 9.8 3.8a8.4 8.4 0 1 0 10.4 10.4z"/></svg>';
const b=document.createElement('button');b.type='button';b.className='nen-nut';b.innerHTML=S+T;
const en=(g.lang||'').startsWith('en');
const hien=()=>{const t=g.dataset.nen==='toi';b.setAttribute('aria-pressed',t);const s=t?(en?'Switch to light version':'Chuyển sang phiên bản sáng'):(en?'Switch to dark version':'Chuyển sang phiên bản tối');b.setAttribute('aria-label',s);b.title=s;
 const m=document.querySelector('meta[name=theme-color]');if(m){m.dataset.goc??=m.content;m.content=t?'#000000':m.dataset.goc}
 document.querySelectorAll('.doc-nhom [data-nen]').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.nen==='toi')===t))};
b.addEventListener('click',async()=>{const t=g.dataset.nen!=='toi';if(t)await nap();const doi=()=>{if(t)g.dataset.nen='toi';else delete g.dataset.nen;hien()};nho(t);
 if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const r=b.getBoundingClientRect();g.style.setProperty('--tx',r.x+r.width/2+'px');g.style.setProperty('--ty',r.y+r.height/2+'px');try{document.startViewTransition({update:doi,types:['sang-toi']})}catch(e){document.startViewTransition(doi)}}else doi()});
const dat=()=>{const h=document.querySelector('.hd-inner,.dau .wrap');if(!h||h.querySelector('.nen-nut'))return;const c=h.querySelector('.lang-sw,.hd-cta,.burger');h.insertBefore(b,c);hien()};
new MutationObserver(()=>{if(g.dataset.nen==='toi')nap();hien()}).observe(g,{attributes:true,attributeFilter:['data-nen']});
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',dat):dat()})();
