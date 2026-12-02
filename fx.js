/* Shared interaction layer: smooth scroll, cursor, magnetic buttons, progress, parallax, scroll-linked text */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches,html=document.documentElement;
let lenis=null;
if(html.dataset.smooth&&!reduce)import('https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm').then(m=>{const L=m.default||m.Lenis;lenis=new L({duration:1.2,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);window.LENIS=lenis}).catch(()=>{})
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href')==='#')return;const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t,{offset:-60,duration:1.6}):t.scrollIntoView({behavior:reduce?'auto':'smooth'})});
/* logo click: ring draws around it, then fades */
document.addEventListener('click',e=>{const l=e.target.closest('a.logo,a.nhl');if(!l)return;l.classList.remove('ping');void l.offsetWidth;l.classList.add('ping');setTimeout(()=>l.classList.remove('ping'),1050);
 const h=l.getAttribute('href');if(l.classList.contains('logo')&&h&&!h.startsWith('#')&&!reduce&&!e.metaKey&&!e.ctrlKey){e.preventDefault();setTimeout(()=>{location.href=h},500)}});
/* progress + nav hide + parallax + fill text */
const pr=document.createElement('div');pr.className='progress';document.body.appendChild(pr);
const nav=document.querySelector('nav.top'),par=[...document.querySelectorAll('[data-parallax]')],fills=[];
document.querySelectorAll('[data-fill]').forEach(el=>{el.innerHTML=el.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(' ');fills.push([el,[...el.children]])});
const lights=[...document.querySelectorAll('.sec.light')];let last=0;
function tick(){const y=window.scrollY,h=html.scrollHeight-html.clientHeight||1,vh=innerHeight;pr.style.transform=`scaleX(${y/h})`;
 if(nav){nav.classList.toggle('hide',y>260&&y>last+2);if(y<last-2)nav.classList.remove('hide');const onLight=lights.some(s=>{const r=s.getBoundingClientRect();return r.top<90&&r.bottom>60});nav.classList.toggle('dark',onLight||y>140);const pb=document.querySelector('.pblur');if(pb)pb.classList.toggle('off',onLight)}last=y;
 if(!reduce)par.forEach(el=>{const r=el.getBoundingClientRect(),c=r.top+r.height/2-vh/2;el.style.translate=`0 ${(-c*parseFloat(el.dataset.parallax)).toFixed(1)}px`});
 fills.forEach(([el,ws])=>{const r=el.getBoundingClientRect(),p=Math.min(1,Math.max(0,(vh*.85-r.top)/(vh*.55+r.height*.7)));const n=Math.round(p*ws.length);ws.forEach((w,i)=>w.classList.toggle('on',i<n||reduce))});
 const sh=document.querySelector('.show');if(sh&&window.showSet&&innerWidth>900){const r=sh.getBoundingClientRect(),p=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight)));window.showSet(Math.floor(p*window.showN))}}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);tick();
/* magnetic */
if(fine&&!reduce)document.addEventListener('mousemove',e=>{document.querySelectorAll('[data-magnet]').forEach(el=>{const b=el.getBoundingClientRect(),dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height/2),dist=Math.hypot(dx,dy);
 el.style.translate=dist<90+b.width/2?`${dx*.25}px ${dy*.35}px`:'0 0'})});
})();
