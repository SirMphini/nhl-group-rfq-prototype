/* Shared interaction layer: smooth scroll, cursor, magnetic buttons, progress, parallax, scroll-linked text */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches,html=document.documentElement;
let lenis=null;
if(html.dataset.smooth&&!reduce)import('https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm').then(m=>{const L=m.default||m.Lenis;lenis=new L({duration:1.2,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);window.LENIS=lenis}).catch(()=>{})
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href')==='#')return;const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();lenis?lenis.scrollTo(t,{offset:-60,duration:1.6}):t.scrollIntoView({behavior:reduce?'auto':'smooth'})});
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
/* cursor */
if(fine&&!reduce&&html.dataset.cursor!=='off'){html.classList.add('has-cursor');
 const d=document.createElement('div'),r=document.createElement('div');d.className='cur';r.className='ring';r.innerHTML='<span></span>';document.body.append(d,r);
 let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
 addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;d.style.transform=`translate3d(${mx}px,${my}px,0)`});
 (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;r.style.transform=`translate3d(${rx}px,${ry}px,0)`;requestAnimationFrame(loop)})();
 document.addEventListener('mouseover',e=>{const t=e.target.closest('a,button,[data-cursor],select,input,textarea,.nv,li[data-i]');r.classList.toggle('hot',!!t&&!e.target.closest('input,textarea,select'));r.firstChild.textContent=t?.dataset?.cursor||''});
}
/* magnetic */
if(fine&&!reduce)document.addEventListener('mousemove',e=>{document.querySelectorAll('[data-magnet]').forEach(el=>{const b=el.getBoundingClientRect(),dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height/2),dist=Math.hypot(dx,dy);
 el.style.translate=dist<90+b.width/2?`${dx*.25}px ${dy*.35}px`:'0 0'})});
})();
