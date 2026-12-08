const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=n=>'R'+Number(n).toLocaleString('en-ZA',{minimumFractionDigits:0,maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={arrow:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',check:'<path d="M20 6 9 17l-5-5"/>',
store:'<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/><path d="M3 9h18"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
chat:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
box:'<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/>',
chart:'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',home:'<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>',
file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
sprout:'<path d="M7 20h10"/><path d="M12 20v-9"/><path d="M12 11c0-4 3-6 7-6 0 4-3 6-7 6Z"/><path d="M12 13c0-3-2-5-6-5 0 3 2 5 6 5Z"/>',link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/>',book:'<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5"/><path d="M8 7h8"/>',brief:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',layers:'<path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/>',coins:'<circle cx="9" cy="9" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.4 18"/>',idcard:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4"/><path d="M14 14h4"/>',mega:'<path d="m3 11 15-5v12L3 13Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',build:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const arrowBtn=(label,cls,attrs='',tag='a')=>`<${tag} class="btn ${cls}" ${attrs}><span class="btn__label" data-scramble>${label}</span><span class="bi"><svg viewBox="0 0 24 24">${P.arrow}</svg><svg viewBox="0 0 24 24">${P.arrow}</svg></span></${tag}>`;
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* scramble labels */
const GL="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function scramble(el,dur=450){if(REDUCE)return;const fin=el.dataset.text??=el.textContent,st=performance.now();cancelAnimationFrame(el._r);
 const tick=t=>{const p=Math.min((t-st)/dur,1),n=Math.floor(p*fin.length);el.textContent=[...fin].map((c,i)=>i<n||c===" "?c:GL[Math.random()*GL.length|0]).join("");if(p<1)el._r=requestAnimationFrame(tick)};el._r=requestAnimationFrame(tick)}
function initFx(root=document){
 $$('[data-scramble]:not([data-fx])',root).forEach(el=>{el.dataset.fx=1;el.style.display='inline-block';el.style.minWidth=el.offsetWidth+'px';
  el.closest('a,button')?.addEventListener('mouseenter',()=>scramble(el))});
 const rdy=()=>window.READY||Promise.resolve();
 $$('[data-reveal]:not([data-fx])',root).forEach(h=>{h.dataset.fx=1;const off=+h.dataset.off||0;h.innerHTML=h.textContent.trim().split(/\s+/).map((w,i)=>`<span class="reveal-word" style="--i:${i+off}">${w}</span>`).join(' ');
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();rdy().then(()=>h.classList.add('is-in'))}},{threshold:.3}).observe(h)});
 $$('.rise:not([data-fx])',root).forEach(el=>{el.dataset.fx=1;new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();rdy().then(()=>el.classList.add('in'))}},{threshold:.1}).observe(el)});
}
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
/* ---------- data store (localStorage; stands in for the API + database) ---------- */
const PROV=['Gauteng','KwaZulu-Natal','Western Cape','Eastern Cape','Limpopo','Mpumalanga','North West','Free State','Northern Cape'];
const CODE={Gauteng:'GP','KwaZulu-Natal':'KZN','Western Cape':'WC','Eastern Cape':'EC',Limpopo:'LP',Mpumalanga:'MP','North West':'NW','Free State':'FS','Northern Cape':'NC'};
const VENDORS=[{id:'V1',name:'Soweto Auto Parts Wholesale',type:'Distributor',prov:'Gauteng'},{id:'V2',name:'Mamelodi Tyre & Rim',type:'Distributor',prov:'Gauteng'},
 {id:'V3',name:'Kasi Lubricants Co-op',type:'Manufacturer',prov:'Limpopo'},{id:'V4',name:'Khayelitsha Panel Supplies',type:'Wholesaler',prov:'Western Cape'},{id:'V5',name:'Durban Detailing Hub',type:'Service provider',prov:'KwaZulu-Natal'}];
const PRODUCTS=[{id:'P1',n:'Brake pad set (front)',v:'V1',cat:'Parts',p:450},{id:'P2',n:'Spark plugs (set of 4)',v:'V1',cat:'Parts',p:160},{id:'P3',n:'12V car battery',v:'V1',cat:'Parts',p:1250},
 {id:'P4',n:'Tyre 195/65 R15',v:'V2',cat:'Tyres',p:890},{id:'P5',n:'Alloy rim 15 inch',v:'V2',cat:'Tyres',p:1450},{id:'P6',n:'Engine oil 5L',v:'V3',cat:'Lubricants',p:389},
 {id:'P7',n:'Coolant 5L',v:'V3',cat:'Lubricants',p:145},{id:'P8',n:'Panel filler kit',v:'V4',cat:'Parts',p:275},{id:'P9',n:'Full valet booking',v:'V5',cat:'Services',p:220},{id:'P10',n:'Ceramic polish',v:'V5',cat:'Services',p:210}];
const STAGES=['Placed','Payment verified','Vendor accepted','Picking and packing','Dispatched','Delivered'];
const COMM=0.08,VAT=0.15;
/* Vendor collection points (sample addresses and coordinates) */
[[-26.2485,27.8540,'Soweto Auto Parts Wholesale, Orlando, Soweto (sample address)'],[-25.7090,28.3570,'Mamelodi Tyre & Rim, Mamelodi East (sample address)'],[-23.9045,29.4689,'Kasi Lubricants Co-op, Polokwane (sample address)'],[-34.0359,18.6780,'Khayelitsha Panel Supplies, Khayelitsha (sample address)'],[-29.8587,31.0218,'Durban Detailing Hub, Durban Central (sample address)']].forEach((a,i)=>Object.assign(VENDORS[i],{lat:a[0],lng:a[1],addr:a[2]}));
const vend=id=>VENDORS.find(v=>v.id===id),prod=id=>PRODUCTS.find(p=>p.id===id);
function seed(){const E=[['Thabo Motors','Automotive','Gauteng'],['Zanele Spaza Hub','Retail','KwaZulu-Natal'],['Ubuntu Recyclers','Recycling','Western Cape'],['Limpopo Fresh Farms','Agriculture','Limpopo'],['Siyakha Fabrication','Manufacturing','Eastern Cape'],['Kasi Cuts Events','Events','Gauteng'],['Mpumalanga Eco Tours','Tourism','Mpumalanga'],['Free State Solar','Energy','Free State'],['Bokone Logistics','Logistics','North West'],['Karoo Builders','Construction','Northern Cape'],['Soweto Spray Paint','Automotive','Gauteng'],['Umlazi Bakery','Retail','KwaZulu-Natal'],['Cape Flats Welding','Manufacturing','Western Cape'],['Polokwane Mobile Wash','Mobile services','Limpopo']];
 const ents=E.map((e,i)=>({id:`AHZ-${CODE[e[2]]}-${String(100+i).padStart(6,'0')}`,name:e[0],ind:e[1],prov:e[2],status:i<12?'Approved':'Pending approval',score:55+(i*7)%40,jobs:2+(i*3)%9,ts:Date.now()-i*86400000}));
 const mk=(id,ch,lines,st)=>({id,ch,cust:'Sample customer',lines:lines.map(([p,q])=>{const x=prod(p);return{pid:p,name:x.n,vid:x.v,qty:q,price:x.p}}),stage:st,ts:Date.now()-3600000*st*5,pay:st>0?{ref:'SIM-'+id,ts:Date.now()-3600000*st*5}:null,seed:1});
 const orders=[mk('ORD-1001','Web',[['P1',2],['P6',1]],5),mk('ORD-1002','WhatsApp',[['P4',4]],4),mk('ORD-1003','Web',[['P9',1],['P10',1]],2),mk('ORD-1004','WhatsApp',[['P3',1]],1)];
 return{ents,orders,tk:[],role:'admin',vendor:'V1',next:1005,nextE:114}}
let DB;
/* Delivery and logistics sample data (all positions and records are samples) */
function seedDelivery(){const h=n=>Date.now()-Math.round(n*3600000),v=id=>VENDORS.find(x=>x.id===id),pt=id=>({addr:v(id).addr,lat:v(id).lat,lng:v(id).lng});
 const ev=a=>a.map(([status,ts,actor,note])=>({status,ts,actor,note:note||''}));
 const drivers=[{id:'D1',name:'Sipho Mokoena',phone:'0725550101',vtype:'Motorbike',reg:'JP 21 BK GP',avail:'Available',loc:{lat:-26.2300,lng:27.8700,ts:h(.3),src:'sample'}},
  {id:'D2',name:'Nomsa Khumalo',phone:'0725550102',vtype:'Bakkie',reg:'HX 52 TL GP',avail:'Available',loc:{lat:-25.7318,lng:28.2940,ts:h(.05),src:'sample'}},
  {id:'D3',name:'Thabo Ndlovu',phone:'0725550103',vtype:'Van',reg:'KD 19 ZP GP',avail:'Unavailable',loc:null},
  {id:'D4',name:'Lerato Dube',phone:'0725550104',vtype:'Motorbike',reg:'JP 33 RM GP',avail:'Available',loc:{lat:-26.2000,lng:27.9500,ts:h(.4),src:'sample'}}];
 const base={feePaid:null,issues:[],pod:null,seed:1,distSrc:'estimate'};
 const deliveries=[
 {...base,ref:'DLV-2026-0101',orderId:'ORD-1001',vendorId:'V1',customer:'Sample customer',recipient:'T. Mahlangu',phone:'0825550111',instructions:'Reception desk, ask for Thabo.',type:'standard',pickup:pt('V1'),dest:{addr:'12 Rivonia Road, Sandton (sample address)',lat:-26.1076,lng:28.0567},distKm:29,fee:140,feePaid:{ref:'SIM-DLV-0101',ts:h(30),sim:true},status:'Delivered',driverId:'D1',created:h(30),updated:h(25.9),collectRef:'COL-0101',
  events:ev([['Delivery requested',h(30),'Customer'],['Driver assigned',h(29),'Dispatch (admin)','Assigned to Sipho Mokoena'],['Accepted',h(28.5),'Driver Sipho Mokoena'],['Collected',h(27),'Driver Sipho Mokoena','Stock handover: 2 x Brake pad set (front)'],['In transit',h(26.8),'Driver Sipho Mokoena'],['Arrived',h(26),'Driver Sipho Mokoena'],['Delivered',h(25.9),'Driver Sipho Mokoena','Delivered to recipient']]),
  locs:[{lat:-26.1076,lng:28.0567,ts:h(26),src:'sample'}],pod:{recipient:'T. Mahlangu',type:'Delivery code',ts:h(25.9),note:'Code confirmed (sample record)'}},
 {...base,ref:'DLV-2026-0102',orderId:'ORD-1002',vendorId:'V2',customer:'Sample customer',recipient:'N. Pillay',phone:'0825550112',instructions:'Gate code 4455, call on arrival.',type:'express',pickup:pt('V2'),dest:{addr:'220 Church Street, Pretoria (sample address)',lat:-25.7545,lng:28.2314},distKm:12,fee:136,status:'In transit',driverId:'D2',created:h(5),updated:h(.6),collectRef:'COL-0102',
  events:ev([['Delivery requested',h(5),'Customer'],['Driver assigned',h(4.8),'Dispatch (admin)','Assigned to Nomsa Khumalo'],['Accepted',h(4.6),'Driver Nomsa Khumalo'],['Collected',h(4),'Driver Nomsa Khumalo','Stock handover: 4 x Tyre 195/65 R15'],['In transit',h(.6),'Driver Nomsa Khumalo']]),
  locs:[{lat:-25.7318,lng:28.2940,ts:h(.05),src:'sample'}]},
 {...base,ref:'DLV-2026-0103',orderId:null,vendorId:null,customer:'Sample customer',recipient:'M. Sithole',phone:'0825550113',instructions:'Leave with security.',type:'standard',pickup:{addr:'Orlando Hardware, Soweto (sample address)',lat:-26.2380,lng:27.9060},dest:{addr:'45 Ontdekkers Road, Alberton (sample address)',lat:-26.2708,lng:28.1123},distKm:8,fee:85,status:'Delivery requested',driverId:null,created:h(.3),updated:h(.3),collectRef:'COL-0103',events:ev([['Delivery requested',h(.3),'Customer']]),locs:[]},
 {...base,ref:'DLV-2026-0104',orderId:'ORD-1004',vendorId:'V1',customer:'Sample customer',recipient:'L. Zulu',phone:'0825550114',instructions:'',type:'scheduled',pickup:pt('V1'),dest:{addr:'1 Jan Smuts Avenue, Braamfontein (sample address)',lat:-26.1952,lng:28.0340},distKm:12,fee:77,status:'Driver assigned',driverId:'D4',created:h(2),updated:h(.7),collectRef:'COL-0104',schedAt:Date.now()+7200000,
  events:ev([['Delivery requested',h(2),'Customer'],['Driver assigned',h(.7),'Dispatch (admin)','Assigned to Lerato Dube']]),locs:[]}];
 const notifs=[];deliveries.forEach(d=>d.events.forEach(e=>notifs.push({id:'N'+(notifs.length+1),ref:d.ref,event:'delivery.'+e.status.toLowerCase().replace(/ /g,'_'),text:e.status,to:{name:d.recipient,phone:d.phone},channels:['whatsapp','sms','email'],template:'delivery_'+e.status.toLowerCase().replace(/ /g,'_'),params:{ref:d.ref,status:e.status},ts:e.ts,demo:true})));
 notifs.sort((a,b)=>b.ts-a.ts);
 return{drivers,deliveries,notifs,nn:notifs.length,dnext:105,cnext:105,dset:{mode:'band',fixed:60,expressUp:60,schedDisc:10}}}
function load(){try{DB=JSON.parse(localStorage.getItem('ahz_v2'))}catch(e){}if(!DB||!DB.ents){DB=seed();save(true)}
 if(!DB.drivers){Object.assign(DB,seedDelivery());save(true)}
 /* backfill coordinates for vendors in older stored data is not needed: vendors are static */}
let bc;try{bc=new BroadcastChannel('ahz2')}catch(e){}
function save(silent){localStorage.setItem('ahz_v2',JSON.stringify(DB));if(!silent&&bc)bc.postMessage('sync')}
const orderTotal=o=>o.lines.reduce((s,l)=>s+l.qty*l.price,0);
function createOrder(ch,cart,cust){const id='ORD-'+DB.next++;const o={id,ch,cust,lines:cart.map(c=>({pid:c.pid,name:prod(c.pid).n,vid:prod(c.pid).v,qty:c.qty,price:prod(c.pid).p})),stage:0,ts:Date.now(),pay:null};DB.orders.unshift(o);save();return o}
load();
/* NHL Group credit. Set NHL_URL to the company website to make the logo open it in a new tab. */
const NHL_URL='https://nhlgroup.co.za/';
function nhlLink(h=44){const home=/app\.html|checkout\.html/.test(location.pathname)?'index.html':'#top';
 return `<a class="nhl" href="${NHL_URL||home}" ${NHL_URL?'target="_blank" rel="noopener"':''} aria-label="NHL Group"><img class="lg-d" src="assets/nhl-logo.png" alt="NHL Group" style="height:${h}px"><img class="lg-l" src="assets/nhl-logo-dark.png" alt="" aria-hidden="true" style="height:${h}px"></a>`}
$$('[data-nhl]').forEach(el=>el.innerHTML=nhlLink(+el.dataset.nhl||44));
