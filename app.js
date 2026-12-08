/* AutoHubZA prototype console. Data layer is in shared.js (localStorage stands in for the API/database). */
const TABS=[['overview','Dashboard','chart',['admin','vendor']],['onboarding','Onboarding','users',['admin']],['market','Marketplace','store',['admin','vendor','customer']],
 ['whatsapp','WhatsApp','chat',['admin','customer']],['orders','Orders','box',['admin','vendor','customer']],['finance','Finance','card',['admin','vendor']],['delivery','Delivery &amp; Logistics','truck',['admin','vendor','customer','driver']],
 ['incubation','Incubation','sprout',['admin','vendor']],['consortium','Buying consortium','link',['admin','vendor']],['website','Website builder','globe',['admin','vendor']],['learning','Learning','book',['admin','vendor']],['tenders','Tenders','brief',['admin','vendor']],['inventory','Inventory','layers',['admin','vendor']],['funding','Funding','coins',['admin','vendor']],['hr','Human resources','idcard',['admin','vendor']],['marketing','Marketing','mega',['admin','vendor']],['facilities','Facilities','build',['admin','vendor']]];
const MODTABS=['incubation','consortium','website','learning','tenders','inventory','funding','hr','marketing','facilities'];
const ROLES=[['admin','Platform admin'],['vendor','Vendor'],['customer','Customer'],['driver','Driver']];
const ROLEINFO={admin:'Dashboard, onboarding, orders, finance and delivery dispatch, plus the ten additional modules (incubation to facilities). Assign drivers and review sample KPIs.',vendor:'Your catalogue, orders, settlements and deliveries, plus the enterprise modules: incubation, consortium, website, learning, tenders, inventory, funding, HR, marketing and facilities.',customer:'Browse the marketplace, order on the WhatsApp-style assistant, pay on the simulated checkout, request and track a delivery.',driver:'Accept or decline assignments, update delivery stages, share location with consent and capture proof of delivery (synthetic data).'};
const TITLES={overview:'Dashboard',onboarding:'Enterprise onboarding',market:'Multi-vendor marketplace',whatsapp:'WhatsApp Business',orders:'Order management',finance:'Finance and settlements',delivery:'Delivery and logistics',incubation:'Incubation and mentorship',consortium:'Buying consortium',website:'Website builder',learning:'Learning management',tenders:'Market access and tenders',inventory:'Inventory and warehouses',funding:'Funding access',hr:'Human resources',marketing:'Digital marketing',facilities:'Shared facilities and assets'};
let tab=(location.hash||'#overview').slice(1),cart=JSON.parse(sessionStorage.getItem('ahz_cart')||'[]'),cat='All';
const V=$('#view');
const comm=()=>DB.comm??COMM;
const allowed=t=>TABS.find(x=>x[0]===t)?.[3].includes(DB.role);
const isPurchase=o=>DB.role==='vendor'&&o.buyerVid===DB.vendor;
const vOrders=()=>DB.role==='vendor'?DB.orders.filter(o=>o.lines.some(l=>l.vid===DB.vendor)||o.buyerVid===DB.vendor):DB.role==='customer'?DB.orders.filter(o=>o.cust==='You (demo)'):DB.orders;
const olines=o=>DB.role==='vendor'&&!isPurchase(o)?o.lines.filter(l=>l.vid===DB.vendor):o.lines;
const oTot=o=>olines(o).reduce((s,l)=>s+l.qty*l.price,0);
const bars=(rows,max)=>`<div class="bars">${rows.map(([k,v])=>`<div><span>${esc(k)}</span><span class="b"><i style="width:${max?v/max*100:0}%"></i></span><b>${v}</b></div>`).join('')}</div>`;

/* ---------- shell ---------- */
function go(t){if(!allowed(t))t=TABS.find(x=>x[3].includes(DB.role))[0];tab=t;history.replaceState(null,'','#'+t);render()}
function shell(){
 $('#nav').innerHTML=TABS.filter(t=>t[3].includes(DB.role)).map(t=>`<button class="nv ${t[0]===tab?'on':''}" data-go="${t[0]}">${ic(t[2])}<span>${t[1]}</span></button>`).join('');
 $('#role').innerHTML=ROLES.map(r=>`<button type="button" class="${DB.role===r[0]?'on':''}" data-role="${r[0]}" aria-pressed="${DB.role===r[0]}" title="${esc(ROLEINFO[r[0]])}">${r[1]}</button>`).join('');
 let vs=$('#vsel');if(DB.role==='vendor'){if(!vs){vs=document.createElement('select');vs.id='vsel';vs.style.width='auto';vs.setAttribute('aria-label','Vendor');$('#role').parentNode.prepend(vs);vs.onchange=()=>{DB.vendor=vs.value;save(true);render()}}
  vs.innerHTML=VENDORS.map(v=>`<option value="${v.id}" ${v.id===DB.vendor?'selected':''}>${esc(v.name)}</option>`).join('')}else if(vs)vs.remove();
 $('#title').textContent=TITLES[tab];$('#cartn').textContent=`Cart (${cart.reduce((s,c)=>s+c.qty,0)})`;
 $('#cartbtn').style.display=DB.role==='driver'?'none':'';drawCartBar();
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)return go(g.dataset.go);const r=e.target.closest('[data-role]');if(r){DB.role=r.dataset.role;save(true);go(tab)}});
function render(){shell();if(tab!=='delivery')dvStopAll();({overview:vOverview,onboarding:vOnboarding,market:vMarket,whatsapp:vWhatsApp,orders:vOrdersView,finance:vFinance,delivery:vDelivery,incubation:vInc,consortium:vCons,website:vWeb,learning:vLms,tenders:vTen,inventory:vInv,funding:vFund,hr:vHr,marketing:vMkt,facilities:vFac})[tab]();initFx(V);drawCart();countKpis()}
function countKpis(){if(REDUCE)return;$$('.kpi b').forEach(el=>{const t=el.textContent.trim(),m=t.match(/^(R?)([\d\s .,]+)$/);if(!m)return;const end=parseFloat(m[2].replace(/[\s ]/g,'').replace(',','.'));if(!isFinite(end))return;const st=performance.now(),f=x=>{const p=Math.min((x-st)/1200,1),v=end*(1-Math.pow(1-p,3));if(p<1){el.textContent=m[1]?R(Math.round(v)):Math.round(v);requestAnimationFrame(f)}else el.textContent=t};requestAnimationFrame(f)})}
function onSync(){const keep=document.activeElement;load();shell();drawCart();
 if(tab==='onboarding')drawEnts();else if(tab==='whatsapp'){}else if(tab==='delivery')dvSync();else if(MODTABS.includes(tab)){}else render();checkPaid()}
bc&&(bc.onmessage=onSync);addEventListener('storage',e=>{if(e.key==='ahz_v2')onSync()});addEventListener('hashchange',()=>go(location.hash.slice(1)||'overview'));

/* ---------- dashboard ---------- */
function vOverview(){
 const os=vOrders(),paid=os.filter(o=>o.stage>=1),gmv=paid.reduce((s,o)=>s+oTot(o),0),vendor=DB.role==='vendor';
 const k=vendor?[['Orders',os.length,'containing your items'],['Paid orders',paid.length,''],['Gross sales',R(gmv),'incl. VAT'],['Net after commission',R(gmv*(1-comm())),`commission ${(comm()*100).toFixed(1)}%`]]
 :[['Registered enterprises',DB.ents.length,'of 5,000+ initial target'],['Awaiting approval',DB.ents.filter(e=>e.status!=='Approved').length,''],['Orders',os.length,`${os.filter(o=>o.ch==='WhatsApp').length} via WhatsApp`],['Gross merchandise value',R(gmv),'paid orders, incl. VAT'],['Platform commission',R(gmv*comm()),`at ${(comm()*100).toFixed(1)}%`]];
 const pc=PROV.map(p=>[p,DB.ents.filter(e=>e.prov===p).length]),sc=STAGES.map((s,i)=>[s,os.filter(o=>o.stage===i).length]);
 const jobs=DB.ents.reduce((s,e)=>s+e.jobs,0);
 V.innerHTML=`<div class="kpis">${k.map(x=>`<div class="kpi"><small>${x[0]}</small><b>${x[1]}</b><em>${x[2]}</em></div>`).join('')}</div>
 <div class="g2">${vendor?'':`<div class="panel"><h4>Enterprises by province</h4>${bars(pc,Math.max(1,...pc.map(x=>x[1])))}</div>`}
 <div class="panel"><h4>Orders by stage</h4>${bars(sc,Math.max(1,...sc.map(x=>x[1])))}</div></div>
 ${vendor?'':`<div class="panel"><h4>Impact reporting</h4><div class="row"><span class="tag warn">Self-reported</span><span>${jobs} jobs created or sustained across ${DB.ents.length} enterprises</span></div><p class="muted" style="margin-top:8px">RFQ section 9 requires verified and self-reported outcomes to be reported separately. In production, verification evidence is attached per enterprise and only then moves a figure into the verified column.</p></div>`}
 ${vendor?'':mdKpiHtml()}
 ${dvKpiHtml()}
 <div class="panel"><h4>Recent orders</h4><div class="tbl"><table><thead><tr><th>Order</th><th>Channel</th><th>Value</th><th>Stage</th></tr></thead><tbody>${os.slice(0,6).map(o=>`<tr><td>${o.id}</td><td>${o.ch}</td><td>${R(oTot(o))}</td><td><span class="tag ${o.stage?'ok':'warn'}">${STAGES[o.stage]}</span></td></tr>`).join('')||'<tr><td colspan="4" class="muted">No orders yet.</td></tr>'}</tbody></table></div></div>`}

/* ---------- onboarding ---------- */
const luhn=s=>{let sum=0,alt=false;for(let i=s.length-1;i>=0;i--){let d=+s[i];if(alt){d*=2;if(d>9)d-=9}sum+=d;alt=!alt}return sum%10===0};
const saId=s=>!/^\d{13}$/.test(s)?'ID must be 13 digits':(+s.slice(2,4)<1||+s.slice(2,4)>12||+s.slice(4,6)<1||+s.slice(4,6)>31)?'Date of birth in ID is invalid':luhn(s)?null:'ID checksum failed';
const sampleId=()=>{const b='880101500908';for(let c=0;c<10;c++)if(luhn(b+c))return b+c};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function vOnboarding(){
 V.innerHTML=`<div class="g2"><div class="panel"><h4>Register an enterprise</h4>
 <form id="of" class="fg"><p class="muted full">Use fictional details only. Please do not enter real names, ID numbers or registration numbers: press "Fill sample details" instead. Data stays in this browser.</p><div class="full"><button type="button" class="btn btn--k btn--s" id="fill"><span class="btn__label">Fill sample details</span></button></div>
 <div><label for="n">Business name</label><input id="n" required></div><div><label for="ow">Owner</label><input id="ow" required></div>
 <div><label for="idn">SA ID number (fictional only)</label><input id="idn" inputmode="numeric" maxlength="13"></div><div><label for="rg">CIPC registration no.</label><input id="rg" placeholder="2024/123456/07"></div>
 <div><label for="ind">Industry</label><select id="ind">${['Automotive','Retail','Agriculture','Manufacturing','Tourism','Recycling','Energy','Logistics','Construction','Professional services','Events','Mobile services'].map(i=>`<option>${i}</option>`).join('')}</select></div>
 <div><label for="pv">Province</label><select id="pv">${PROV.map(p=>`<option>${p}</option>`).join('')}</select></div>
 <div class="full"><label>Documents supplied</label><div class="row"><label class="chk"><input type="checkbox" class="doc" value="CIPC"> CIPC</label><label class="chk"><input type="checkbox" class="doc" value="SARS"> SARS tax status</label><label class="chk"><input type="checkbox" class="doc" value="B-BBEE"> B-BBEE affidavit</label></div></div>
 <div class="full">${arrowBtn('Submit and verify','btn--y','id="go"','button')}</div></form><ul class="steps" id="steps"></ul><div id="res"></div></div>
 <div><div class="panel"><h4>Bulk import</h4><p class="muted">One enterprise per line: name, industry, province. Supports CSV or Excel paste. API import follows the same validation.</p>
 <textarea id="bulk" rows="5" placeholder="Mamelodi Mobile Mechanics,Automotive,Gauteng&#10;Tzaneen Fresh Produce,Agriculture,Limpopo"></textarea><div style="margin-top:12px">${arrowBtn('Import','btn--k btn--s','id="imp"','button')}</div></div>
 <div class="panel"><h4>Enterprise register</h4><div class="tbl"><table><thead><tr><th>ID</th><th>Business</th><th>Maturity</th><th>Status</th><th></th></tr></thead><tbody id="ents"></tbody></table></div></div></div></div>`;
 drawEnts();
 $('#fill').onclick=()=>{$('#n').value='Mamelodi Quick Fit '+(DB.nextE);$('#ow').value='Sipho Dlamini';$('#idn').value=sampleId();$('#rg').value='2024/'+String(DB.nextE).padStart(6,'0')+'/07';$('#ind').value='Automotive';$('#pv').value='Gauteng';$$('.doc').forEach((d,i)=>d.checked=i<2)};
 $('#of').onsubmit=e=>{e.preventDefault();runOnboard()};
 $('#imp').onclick=()=>{let ok=0,skip=0;$('#bulk').value.split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(r=>r[0]).forEach(r=>{
  if(r.length<3||!PROV.includes(r[2])||DB.ents.some(e=>norm(e.name)===norm(r[0]))){skip++;return}addEnt(r[0],r[1]||'Other',r[2],45,'');ok++});save();drawEnts();toast(`Imported ${ok}, skipped ${skip} (duplicates or invalid rows)`)};
}
function addEnt(name,ind,prov,score,reg){const e={id:`AHZ-${CODE[prov]}-${String(DB.nextE++).padStart(6,'0')}`,name,ind,prov,status:'Pending approval',score,jobs:0,reg,ts:Date.now()};DB.ents.unshift(e);return e}
function drawEnts(){const t=$('#ents');if(!t)return;t.innerHTML=DB.ents.slice(0,10).map(e=>`<tr><td><small>${e.id}</small></td><td><button type="button" class="linkbtn" data-ent="${esc(e.id)}">${esc(e.name)}</button><br><small class="muted">${esc(e.ind)}, ${e.prov}</small></td><td>${e.score}</td><td><span class="tag ${e.status==='Approved'?'ok':'warn'}">${e.status}</span></td><td>${e.status!=='Approved'?`<button class="btn btn--k btn--s" data-ap="${e.id}"><span class="btn__label">Approve</span></button>`:''}</td></tr>`).join('');
 $$('[data-ap]').forEach(b=>b.onclick=()=>{DB.ents.find(e=>e.id===b.dataset.ap).status='Approved';save();drawEnts();toast('Enterprise approved. Approval is logged in the audit trail.')})}
async function runOnboard(){
 const v=id=>$('#'+id).value.trim(),name=v('n'),idn=v('idn'),rg=v('rg'),docs=$$('.doc').filter(d=>d.checked).map(d=>d.value);
 const dup=DB.ents.find(e=>norm(e.name)===norm(name)||(rg&&e.reg===rg));
 const steps=[['Identity check (13 digits, birth date, checksum)',()=>idn?saId(idn):'No ID number supplied'],['Business registration number format',()=>/^\d{4}\/\d{6}\/\d{2}$/.test(rg)?null:'Expected format 2024/123456/07'],
  ['Duplicate detection',()=>dup?`Possible duplicate of "${dup.name}" (${dup.id})`:null],['Compliance documents',()=>docs.length?null:'No documents attached'],['Industry and province classification',()=>null],['Unique enterprise ID issued',()=>null]];
 const ul=$('#steps');$('#res').innerHTML='';ul.innerHTML=steps.map((s,i)=>`<li id="s${i}"><span class="d"><svg viewBox="0 0 24 24">${P.check}</svg></span><span>${s[0]}</span></li>`).join('');
 $('#go').disabled=true;let warn=[];
 for(let i=0;i<steps.length;i++){await new Promise(r=>setTimeout(r,REDUCE?0:550));const err=steps[i][1](),li=$('#s'+i);
  if(err&&(i===2)){li.querySelector('span+span').innerHTML+=` <span class="tag bad">Blocked: ${esc(err)}</span>`;$('#go').disabled=false;toast('Registration stopped: duplicate detected');return}
  if(err){warn.push(err);li.querySelector('span+span').innerHTML+=` <span class="tag warn">${esc(err)}</span>`}else li.classList.add('done')}
 const score=Math.min(100,30+docs.length*15+(/^\d{4}\/\d{6}\/\d{2}$/.test(rg)?15:0)+(idn&&!saId(idn)?10:0));
 const e=addEnt(name,v('ind'),v('pv'),score,rg);save();drawEnts();$('#go').disabled=false;
 $('#res').innerHTML=`<div class="panel" style="margin-top:16px;background:var(--ink-2)"><span class="tag ok">Registered</span><h3 style="margin:10px 0 4px">${e.id}</h3><p class="muted">${esc(e.name)}. Maturity score ${score}/100.${warn.length?' Flags: '+esc(warn.join('; '))+'.':''} Status: awaiting approval by a regional administrator.</p></div>`}

/* ---------- marketplace + cart ---------- */
const saveCart=()=>{sessionStorage.setItem('ahz_cart',JSON.stringify(cart));shell();drawCart()};
function vMarket(){
 const cats=['All',...new Set(PRODUCTS.map(p=>p.cat))],vendor=DB.role==='vendor',mine=vendor&&mview==='mine',list=PRODUCTS.filter(p=>(cat==='All'||p.cat===cat)&&(!vendor||(mine?p.v===DB.vendor:p.v!==DB.vendor)));
 V.innerHTML=`${vendor?`<div class="row" style="margin-bottom:12px"><div class="role" role="group" aria-label="Marketplace view"><button type="button" class="${mine?'':'on'}" data-mv2="buy" aria-pressed="${!mine}">Buy from other vendors</button><button type="button" class="${mine?'on':''}" data-mv2="mine" aria-pressed="${mine}">My listings</button></div></div><p class="muted" style="margin-bottom:14px">${mine?'Your catalogue as customers see it. Bulk upload, pricing tiers and stock sync follow the vendor management module.':'Business-to-business buying: stock up from other vendors on the platform. Your purchases appear in Orders.'}</p>`:''}
 <div class="row" style="margin-bottom:18px">${cats.map(c=>`<button class="btn btn--s ${c===cat?'btn--y':'btn--k'}" data-cat="${c}"><span class="btn__label">${c}</span></button>`).join('')}</div>
 <div class="prods">${list.map(p=>`<div class="prod rise"><div class="ph">${ic(p.cat==='Services'?'users':'box')}</div><b>${p.n}</b><small>${esc(vend(p.v).name)}<br>${vend(p.v).prov}, ${vend(p.v).type}</small><span class="pr">${R(p.p)}</span>${mine?'<span class="tag">Your listing</span>':`<button class="btn btn--y btn--s" data-add="${p.id}"><span class="btn__label">Add to cart</span></button>`}</div>`).join('')}</div>`;
 V.onclick=e=>{const m2=e.target.closest('[data-mv2]');if(m2){mview=m2.dataset.mv2;vMarket();initFx(V);return}const c=e.target.closest('[data-cat]'),a=e.target.closest('[data-add]');if(c){cat=c.dataset.cat;vMarket();initFx(V)}if(a){const x=cart.find(i=>i.pid===a.dataset.add);x?x.qty++:cart.push({pid:a.dataset.add,qty:1});saveCart();toast('Added to cart. Checkout is at the bottom of the screen.')}}}
let mview='buy';
function doCheckout(){if(!cart.length)return;const vendor=DB.role==='vendor',o=createOrder('Web',cart,vendor?'Vendor purchase: '+vend(DB.vendor).name:'You (demo)');if(vendor){o.buyerVid=DB.vendor;save(true)}cart=[];saveCart();location.href='checkout.html?order='+o.id}
function drawCartBar(){let b=$('#cartbar');if(!b){b=document.createElement('div');b.id='cartbar';b.className='cartbar';b.setAttribute('role','region');b.setAttribute('aria-label','Cart summary');document.body.appendChild(b)}
 const n=cart.reduce((s,c)=>s+c.qty,0);document.body.classList.toggle('hascart',!!n&&DB.role!=='driver');if(!n||DB.role==='driver'){b.classList.remove('on');b.innerHTML='';return}const t=cart.reduce((s,c)=>s+c.qty*prod(c.pid).p,0);
 b.innerHTML=`<span><b>${n} item${n>1?'s':''}</b> in your cart / ${R(t)} incl. VAT</span><span class="row"><button type="button" class="btn btn--k btn--s" id="cbv"><span class="btn__label">View cart</span></button><button type="button" class="btn btn--y btn--s" id="cbc"><span class="btn__label">Checkout ${R(t)}</span></button></span>`;b.classList.add('on');
 $('#cbv').onclick=()=>$('#cart').classList.add('open');$('#cbc').onclick=doCheckout}
function drawCart(){const el=$('#cart');if(!el)return;const tot=cart.reduce((s,c)=>s+c.qty*prod(c.pid).p,0),by={};cart.forEach(c=>{const v=prod(c.pid).v;by[v]=(by[v]||0)+c.qty*prod(c.pid).p});
 el.innerHTML=`<div class="row" style="justify-content:space-between"><h4 class="disp" style="font-size:20px">YOUR CART</h4><button class="btn btn--k btn--s" id="cx" aria-label="Close cart">${ic('x')}</button></div>
 ${cart.length?cart.map(c=>`<div style="padding:12px 0;border-bottom:1px solid var(--ink-5)"><b>${prod(c.pid).n}</b><div class="muted">${R(prod(c.pid).p)} each</div><div class="row" style="margin-top:6px"><button class="btn btn--k btn--s" data-q="${c.pid}:-1">-</button><b>${c.qty}</b><button class="btn btn--k btn--s" data-q="${c.pid}:1">+</button></div></div>`).join(''):'<p class="muted" style="margin-top:20px">Your cart is empty.</p>'}
 ${cart.length?`<div class="panel" style="margin-top:16px;background:var(--ink-3)"><h4>Order split by vendor</h4>${Object.entries(by).map(([v,s])=>`<div class="row" style="justify-content:space-between"><span class="muted">${esc(vend(v).name)}</span><b>${R(s)}</b></div>`).join('')}<hr style="border:0;border-top:1px solid var(--ink-5);margin:10px 0"><div class="row" style="justify-content:space-between"><span>Total incl. VAT</span><b>${R(tot)}</b></div><p class="muted">VAT included: ${R(tot*VAT/(1+VAT))}. One payment, settled to each vendor separately.</p></div>${arrowBtn('Checkout','btn--y','id="co"','button')}`:''}`;
 $('#cx').onclick=()=>el.classList.remove('open');
 el.onclick=e=>{const q=e.target.closest('[data-q]');if(q){const[id,d]=q.dataset.q.split(':'),x=cart.find(i=>i.pid===id);x.qty+=+d;if(x.qty<1)cart=cart.filter(i=>i!==x);saveCart()}}
 const co=$('#co');if(co)co.onclick=doCheckout;initFx(el)}
$('#cartbtn').onclick=()=>$('#cart').classList.toggle('open');

/* ---------- orders ---------- */
let FOCUS=null;
function vOrdersView(){
 FOCUS=sessionStorage.getItem('ahz_focus')||FOCUS;sessionStorage.removeItem('ahz_focus');
 const os=vOrders(),adm=DB.role!=='customer';
 V.innerHTML=os.length?os.map(o=>{const by={};olines(o).forEach(l=>(by[l.vid]??=[]).push(l));
  return`<div class="panel ${o.id===FOCUS?'focus':''}" id="ord-${o.id}"><div class="row" style="justify-content:space-between"><div><b class="disp" style="font-size:20px">${o.id}</b> <span class="tag">${o.ch}</span>${DB.role==='vendor'?` <span class="tag">${isPurchase(o)?'Your purchase':'Sale'}</span>`:''}${o.id===FOCUS?' <span class="tag ok">Just paid: tracking</span>':''} <span class="tag ${o.stage?'ok':'warn'}">${STAGES[o.stage]}</span></div><b>${R(oTot(o))}</b></div>
  <div class="stepper" title="${STAGES[o.stage]}">${STAGES.map((s,i)=>`<i class="${i<=o.stage?'on':''}"></i>`).join('')}</div>
  <p class="muted">${STAGES.map((s,i)=>i===o.stage?`<b class="hi">${s}</b>`:s).join(' &rarr; ')}</p>
  <div style="margin:10px 0">${Object.entries(by).map(([v,ls])=>`<div class="muted"><b class="hi">${esc(vend(v).name)}</b>: ${ls.map(l=>`${l.qty} x ${esc(l.name)}`).join(', ')}</div>`).join('')}</div>
  <div class="row">${o.stage===0?`<a class="btn btn--y btn--s" href="checkout.html?order=${o.id}"><span class="btn__label">Pay now</span></a><span class="muted">Awaiting payment on hosted checkout</span>`
   :adm&&!isPurchase(o)&&o.stage<5&&!dOfOrder(o.id).length?`<button class="btn btn--y btn--s" data-adv="${o.id}"><span class="btn__label">${o.stage===4?'Capture proof of delivery':'Mark: '+STAGES[o.stage+1]}</span></button>`:''}
   ${o.pay?`<span class="muted">Payment ref ${esc(o.pay.ref)}</span>`:''}${o.pod?`<span class="tag ok">Proof of delivery ${o.pod}</span>`:''}</div>
  ${dOfOrder(o.id).length||(o.stage>=1&&o.stage<5&&DB.role!=='vendor')?`<div class="row" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--ink-5)"><span class="muted">${ic('truck')} Delivery</span>
   ${dOfOrder(o.id).map(d=>`<button class="btn btn--k btn--s" data-trk="${d.ref}"><span class="btn__label">${d.ref} / ${d.status}</span></button>`).join('')}
   ${o.stage>=1&&o.stage<5&&DB.role!=='vendor'?[...new Set(o.lines.map(l=>l.vid))].filter(v=>!dOfOrder(o.id).some(d=>d.vendorId===v&&!/Cancel|Fail/.test(d.status))).map(v=>`<button class="btn btn--y btn--s" data-req="${o.id}|${v}"><span class="btn__label">Request delivery: ${esc(vend(v).name.split(' ')[0])}</span></button>`).join(''):''}</div>`:''}</div>`}).join(''):'<div class="panel"><p class="muted">No orders yet. Add items in the Marketplace or order through the WhatsApp assistant.</p></div>';
 if(FOCUS){const f=document.getElementById('ord-'+FOCUS);if(f)setTimeout(()=>f.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'center'}),120)}
 V.onclick=e=>{const q=e.target.closest('[data-req]');if(q){const[oid,vid]=q.dataset.req.split('|');return dvOpen('request',{order:oid,vid})}
  const t=e.target.closest('[data-trk]');if(t){DV.trk=t.dataset.trk;return dvOpen('track')}
  const b=e.target.closest('[data-adv]');if(!b)return;const o=DB.orders.find(x=>x.id===b.dataset.adv);o.stage++;if(o.stage===5)o.pod='POD-'+Math.random().toString(36).slice(2,7).toUpperCase();save();vOrdersView();initFx(V);toast(`${o.id}: ${STAGES[o.stage]}`)}}

/* ---------- finance ---------- */
function vFinance(){
 const adm=DB.role==='admin',paid=vOrders().filter(o=>o.stage>=1),vs=adm?VENDORS:VENDORS.filter(v=>v.id===DB.vendor);
 const gross=o=>oTot(o);
 const set=vs.map(v=>{const g=paid.reduce((s,o)=>s+o.lines.filter(l=>l.vid===v.id).reduce((a,l)=>a+l.qty*l.price,0),0);return[v,g,g*comm(),g*(1-comm())]});
 V.innerHTML=`${adm?`<div class="panel"><h4>Commercial rules</h4><div class="row"><div style="width:220px"><label for="cm">Platform commission (%)</label><input id="cm" type="number" min="0" max="30" step="0.5" value="${(comm()*100).toFixed(1)}"></div><span class="muted" style="max-width:420px">Administrators change commercial rules without redevelopment (RFQ section 9). Settlements below recalculate instantly.</span></div></div>`:''}
 <div class="panel"><h4>Vendor settlements (indicative)</h4><div class="tbl"><table><thead><tr><th>Vendor</th><th>Gross sales</th><th>Commission</th><th>Net payout</th></tr></thead><tbody>${set.map(s=>`<tr><td>${esc(s[0].name)}</td><td>${R(s[1])}</td><td>${R(s[2])}</td><td><b>${R(s[3])}</b></td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${R(set.reduce((a,s)=>a+s[1],0))}</b></td><td><b>${R(set.reduce((a,s)=>a+s[2],0))}</b></td><td><b>${R(set.reduce((a,s)=>a+s[3],0))}</b></td></tr></tbody></table></div>
 <p class="muted" style="margin-top:10px">Multi-vendor payouts must run through an authorised provider (RFQ 3.17). Amounts include VAT; vendor VAT treatment depends on registration status.</p></div>
 <div class="panel"><h4>Transactions and reconciliation</h4><div class="tbl"><table><thead><tr><th>Order</th><th>Reference</th><th>Channel</th><th>Amount</th><th>VAT incl.</th><th>Status</th></tr></thead><tbody>${paid.map(o=>`<tr><td>${o.id}</td><td>${esc(o.pay.ref)}</td><td>${o.ch}</td><td>${R(gross(o))}</td><td>${R(gross(o)*VAT/(1+VAT))}</td><td><span class="tag ok">Reconciled</span></td></tr>`).join('')||'<tr><td colspan="6" class="muted">No payments yet.</td></tr>'}</tbody></table></div></div>`+dvFeesHtml();
 const cm=$('#cm');if(cm)cm.onchange=()=>{DB.comm=Math.min(30,Math.max(0,+cm.value||0))/100;save();vFinance()}}

/* ---------- WhatsApp assistant ---------- */
const WA={hist:[],chips:[],step:'menu',lang:'en',cart:[],pid:null,order:null,notified:true,agent:false,log:[]};
const TX={en:{hi:'Hello, welcome to AutoHubZA. How can I help you today?',browse:'Browse catalogue',track:'Track my order',human:'Talk to a person',lang:'Language / Ulimi',back:'Main menu',cat:'Which category?',
 qty:n=>`How many of "${n}"? Reply with a number from 1 to 20.`,bad:'Please reply with a number from 1 to 20.',added:(q,n)=>`Added ${q} x ${n} to your cart.`,more:'Add more',checkout:'Checkout',clear:'Clear cart',empty:'Your cart is empty.',cleared:'Cart cleared.',
 link:(id,t)=>`Order ${id} is ready: ${R(t)} including VAT. Tap the secure link to pay on our hosted checkout page. Your card details are never shared in this chat.`,noorder:'You have no orders yet. Browse the catalogue to place one.',
 status:o=>`Order ${o.id} (${R(orderTotal(o))}): ${STAGES[o.stage]}.`,agentConn:'Connecting you to a team member...',agentHi:'Hi, this is Thandi from AutoHubZA support (demo agent). Type your question and I will log it.',
 ticket:id=>`Thanks. Your query is logged as ${id} and synced to the CRM. We will reply within 1 business day.`,sorry:'Sorry, I did not understand that. Please choose an option.',paid:(id,t)=>`Payment of ${R(t)} received for ${id}. The vendor has been notified. You will get updates here.`},
 zu:{hi:'Sawubona! Siyakwamukela ku-AutoHubZA. Ngingakusiza kanjani namuhla?',browse:'Bheka ikhathalogi',track:'Landela i-oda lami',human:'Khuluma nomuntu',lang:'Language / Ulimi',back:'Imenyu enkulu',cat:'Yiluphi uhlobo?',
 qty:n=>`Ungakanani "${n}"? Bhala inombolo kusuka ku-1 kuya ku-20.`,bad:'Sicela ubhale inombolo kusuka ku-1 kuya ku-20.',added:(q,n)=>`Kufakiwe ${q} x ${n} kunqola yakho.`,more:'Engeza futhi',checkout:'Khokha',clear:'Khipha konke',empty:'Inqola yakho ayinalutho.',cleared:'Inqola ikhishwe.',
 link:(id,t)=>`I-oda ${id} selilungile: ${R(t)} kuhlanganisa i-VAT. Cindezela isixhumanisi ukukhokha ngokuphepha. Imininingwane yekhadi lakho ayabelwana kule ngxoxo.`,noorder:'Awukabi nawo ama-oda. Bheka ikhathalogi ukuze u-ode.',
 status:o=>`I-oda ${o.id} (${R(orderTotal(o))}): ${STAGES[o.stage]}.`,agentConn:'Sikuxhumanisa nelungu leqembu...',agentHi:'Sawubona, nginguThandi osekelweni lwe-AutoHubZA (umenzeli wedemo). Bhala umbuzo wakho.',
 ticket:id=>`Siyabonga. Umbuzo wakho ulotshwe ngokuthi ${id}. Sizokuphendula phakathi nosuku olulodwa lomsebenzi.`,sorry:'Uxolo, angikuqondanga. Sicela ukhethe okukodwa.',paid:(id,t)=>`Inkokhelo ye-${R(t)} yamukelwe ku-${id}. Umthengisi wazisiwe.`}};
const tr=k=>TX[WA.lang][k];
const wlog=s=>{WA.log.unshift(new Date().toLocaleTimeString('en-ZA')+'  '+s);WA.log=WA.log.slice(0,40);if(tab==='whatsapp')drawLog()};
const say=(who,html)=>{WA.hist.push({who,html});if(tab==='whatsapp')drawChat()};
function bot(html,chips,delay=450){WA.chips=[];drawChips();setTimeout(()=>{say('b',html);WA.chips=chips||[];drawChips()},REDUCE?0:delay)}
const mainChips=()=>[[tr('browse'),browse],[tr('track'),track],[tr('human'),human],[tr('lang'),toggleLang]];
const menu=m=>{WA.step='menu';WA.agent=false;bot(m||tr('hi'),mainChips())};
function browse(){WA.step='menu';bot(tr('cat'),[...[...new Set(PRODUCTS.map(p=>p.cat))].map(c=>[c,()=>listCat(c)]),[tr('back'),()=>menu()]])}
function listCat(c){const ps=PRODUCTS.filter(p=>p.cat===c);bot(`${c}:\n`+ps.map(p=>`${p.n}  ${R(p.p)}\n   ${vend(p.v).name}`).join('\n'),[...ps.map(p=>[p.n,()=>pick(p)]),[tr('back'),browse]])}
function pick(p){WA.pid=p.id;WA.step='qty';bot(tr('qty')(p.n),['1','2','5'].map(n=>[n,()=>qty(+n)]))}
function qty(n){if(!Number.isInteger(n)||n<1||n>20)return bot(tr('bad'),['1','2','5'].map(x=>[x,()=>qty(+x)]));
 const x=WA.cart.find(c=>c.pid===WA.pid);x?x.qty+=n:WA.cart.push({pid:WA.pid,qty:n});WA.step='menu';wlog(`cart.add ${WA.pid} x${n}`);
 const sum=WA.cart.reduce((s,c)=>s+c.qty*prod(c.pid).p,0);bot(tr('added')(n,prod(WA.pid).n)+`\n${WA.cart.map(c=>`${c.qty} x ${prod(c.pid).n}`).join('\n')}\n= ${R(sum)}`,[[tr('more'),browse],[tr('checkout'),checkout],[tr('clear'),()=>{WA.cart=[];menu(tr('cleared'))}]])}
function checkout(){if(!WA.cart.length)return menu(tr('empty'));const o=createOrder('WhatsApp',WA.cart,'You (demo)');WA.order=o.id;WA.notified=false;WA.cart=[];
 wlog(`POST /api/orders -> ${o.id} (stage: Placed)`);wlog(`POST /api/payments/links -> hosted checkout for ${R(orderTotal(o))}`);
 bot(tr('link')(o.id,orderTotal(o))+`<a class="lnk" target="_blank" rel="noopener" href="checkout.html?order=${o.id}"><b>Secure hosted checkout</b>checkout.html?order=${o.id}</a>`,[[tr('track'),track],[tr('back'),()=>menu()]])}
function track(){const o=DB.orders.find(x=>!x.seed&&x.cust==='You (demo)');wlog('GET /api/orders/latest');if(!o)return menu(tr('noorder'));bot(tr('status')(o)+(o.stage===0?`<a class="lnk" target="_blank" rel="noopener" href="checkout.html?order=${o.id}"><b>Pay now</b>checkout.html?order=${o.id}</a>`:''),mainChips())}
function human(){WA.agent=true;wlog('POST /api/crm/escalations -> human agent requested');bot(tr('agentConn'));bot(tr('agentHi'),[[tr('back'),()=>menu()]],1800)}
function toggleLang(){WA.lang=WA.lang==='en'?'zu':'en';menu()}
function onUser(txt){say('u',esc(txt));wlog(`webhook message.received "${txt.slice(0,30)}"`);const l=txt.toLowerCase();
 if(WA.agent){const id='TCK-'+(1001+DB.tk.length);DB.tk.unshift({id,text:txt,ts:Date.now(),ch:'WhatsApp'});save();wlog(`CRM sync -> ticket ${id}`);if(tab==='whatsapp')drawTickets();return bot(tr('ticket')(id),[[tr('back'),()=>menu()]])}
 if(WA.step==='qty')return qty(parseInt(l,10));
 if(/browse|catalog|ikhathalogi|product/.test(l))return browse();if(/track|status|landela/.test(l))return track();if(/human|agent|person|nomuntu/.test(l))return human();if(/zulu|language|ulimi/.test(l))return toggleLang();
 const p=PRODUCTS.find(p=>l.includes(p.n.toLowerCase()));if(p)return pick(p);if(/checkout|pay|khokha/.test(l))return checkout();menu(tr('sorry'))}
function checkPaid(){if(WA.order&&!WA.notified){const o=DB.orders.find(x=>x.id===WA.order);if(o&&o.stage>=1){WA.notified=true;wlog(`webhook payment.success -> ${o.id} stage = Payment verified`);bot(tr('paid')(o.id,orderTotal(o)),mainChips())}}}
function drawChat(){const m=$('#wmsgs');if(!m)return;m.innerHTML=WA.hist.map(h=>`<div class="m ${h.who}">${h.html}</div>`).join('');m.scrollTop=m.scrollHeight}
function drawChips(){const q=$('#wq');if(!q)return;q.innerHTML='';WA.chips.forEach(([l,fn])=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{say('u',esc(l));wlog(`webhook message.received (button) "${l.slice(0,24)}"`);WA.chips=[];drawChips();fn()};q.appendChild(b)})}
function drawLog(){const l=$('#wlog');if(l)l.textContent=WA.log.join('\n')||'Waiting for activity...'}
function drawTickets(){const t=$('#wtk');if(t)t.innerHTML=DB.tk.slice(0,4).map(x=>`<tr><td>${x.id}</td><td>${esc(x.text.slice(0,50))}</td></tr>`).join('')||'<tr><td class="muted">No tickets yet.</td></tr>'}
function vWhatsApp(){
 V.innerHTML=`<div class="wa"><div><div class="phone"><div class="screen"><header><div class="av">AH</div><div><b>AutoHubZA</b><small>Official Business Account (simulated)</small></div></header>
 <div class="msgs" id="wmsgs"></div><div class="qr" id="wq"></div><form class="inp" id="wf"><input id="wi" placeholder="Type a message" autocomplete="off" aria-label="Message"><button aria-label="Send">${ic('send')}</button></form></div></div></div>
 <div><div class="panel"><h4>Try this</h4><ol style="padding-left:18px;color:var(--grey-2)"><li>Tap Browse catalogue, pick a category and a product.</li><li>Choose a quantity, then Checkout.</li><li>Open the secure link, pay on the hosted page, come back here.</li><li>The bot confirms automatically and the order appears in Orders and Finance.</li></ol><p class="muted" style="margin-top:10px">Also try Talk to a person (logs a CRM ticket) and the language switch (isiZulu strings are placeholders for review by a native speaker).</p></div>
 <div class="panel"><h4>Behind the scenes (simulated log)</h4><p class="muted" style="margin-bottom:8px">The calls the production integration would make through the official WhatsApp Business Platform and payment gateway.</p><pre class="log" id="wlog"></pre></div>
 <div class="panel"><h4>CRM tickets from WhatsApp</h4><div class="tbl"><table><tbody id="wtk"></tbody></table></div></div></div></div>`;
 $('#wf').onsubmit=e=>{e.preventDefault();const i=$('#wi'),v=i.value.trim();if(v){i.value='';onUser(v)}};
 drawChat();drawChips();drawLog();drawTickets();if(!WA.hist.length){WA.notified=true;wlog('webhook conversation.started');menu()}}

/* ---------- evaluator guide, start bar, reset ---------- */
let lastFocus=null;
function modal(html){const m=$('#guide');$('#gbox').innerHTML=html;lastFocus=document.activeElement;m.classList.add('on');const x=$('#gx');x&&x.focus()}
function closeModal(){$('#guide').classList.remove('on');lastFocus&&lastFocus.focus&&lastFocus.focus()}
function jump(role,t,sub){DB.role=role;save(true);if(sub)DV.sub=sub;closeModal();go(t)}
const JOURNEY=[['Place order','Customer','Add items in the marketplace, check out, and pay on the simulated checkout page. Then press "Request delivery".','customer','market'],
 ['Request delivery','Customer','Choose collection and destination, delivery type and see the fee. Use your location or drop a pin on the map.','customer','delivery','request'],
 ['Dispatch review','Platform administrator','The new delivery appears in the dispatch view with a clear status.','admin','delivery','dispatch'],
 ['Assign driver','Platform administrator','Select the delivery, choose an available demonstration driver and press Assign.','admin','delivery','dispatch'],
 ['Accept or reject','Driver','Sign in as the assigned driver (demo). Accept the job, or decline with a reason.','driver','delivery','driver'],
 ['Collect order','Driver','Mark collected. The activity timeline updates.','driver','delivery','driver'],
 ['In transit','Driver','Start the trip. Location sharing is a browser demonstration and needs your consent; or use the simulation.','driver','delivery','driver'],
 ['Complete delivery','Driver','Mark arrived, then record the recipient and proof of delivery using synthetic data.','driver','delivery','driver'],
 ['Confirm outcome','Customer or administrator','Track the delivery by reference as the customer, or review it in dispatch.','customer','delivery','track']];
function openGuide(){const own=DB.deliveries.find(d=>!d.seed);
 modal(`<button class="btn btn--k btn--s mclose" id="gx" type="button" aria-label="Close guide">${ic('x')}</button><h3 id="gtitle">Evaluator guide</h3>
 <p class="muted">Start here. This is an interactive prototype with fictional data and simulated services. Roles are demonstration access, not user accounts or authentication. Please do not enter real personal data.</p>
 <h4>Roles you can try</h4><div class="rg">${ROLES.map(r=>`<div><b>${r[1]}</b><p>${esc(ROLEINFO[r[0]])}</p><button type="button" class="btn btn--k btn--s" data-jump="${r[0]}"><span class="btn__label">Switch to ${r[1]}</span></button></div>`).join('')}</div>
 <h4>Guided demo: order to delivery in nine steps</h4><ol class="jr">${JOURNEY.map((j,i)=>`<li><div><b>${j[0]}</b> <small>${j[1]}</small><small>${j[2]}</small></div><button type="button" class="btn btn--y btn--s" data-step="${i}"><span class="btn__label">Open</span></button></li>`).join('')}</ol>
 <h4>Ten more RFQ modules (administrator view)</h4><div class="row">${TABS.filter(t=>MODTABS.includes(t[0])).map(t=>`<button type="button" class="btn btn--k btn--s" data-mod="${t[0]}"><span class="btn__label">${t[1]}</span></button>`).join('')}</div>
 <h4>Demo data</h4><p class="muted" style="margin-bottom:10px">Everything you create is stored in this browser only. To start again, reset the demonstration data.</p><button type="button" class="btn btn--k btn--s" id="gr"><span class="btn__label">Reset demo data</span></button>`);
 $('#gx').onclick=closeModal;$('#gr').onclick=confirmReset;
 $$('[data-jump]',$('#gbox')).forEach(b=>b.onclick=()=>jump(b.dataset.jump,{admin:'overview',vendor:'orders',customer:'market',driver:'delivery'}[b.dataset.jump]));
 $$('[data-mod]',$('#gbox')).forEach(b=>b.onclick=()=>jump('admin',b.dataset.mod));
 $$('[data-step]',$('#gbox')).forEach(b=>b.onclick=()=>{const j=JOURNEY[+b.dataset.step];if(+b.dataset.step===8&&own)DV.trk=own.ref;jump(j[3],j[4],j[5])})}
function confirmReset(){modal(`<h3 id="gtitle">Reset demo data?</h3><p class="muted" style="margin:10px 0 18px">This clears only the demonstration data this prototype stores in this browser: orders, deliveries, drivers, notifications, cart and settings. It does not affect any production system or other websites. Role switching is not authentication.</p>
 <div class="row"><button type="button" class="btn btn--y btn--s" id="gy"><span class="btn__label">Yes, reset demo data</span></button><button type="button" class="btn btn--k btn--s" id="gx"><span class="btn__label">Cancel</span></button></div>`);
 $('#gx').onclick=closeModal;$('#gy').onclick=()=>{[localStorage,sessionStorage].forEach(s=>Object.keys(s).filter(k=>k.startsWith('ahz_')).forEach(k=>s.removeItem(k)));location.replace('app.html?fresh='+Date.now()+'#overview')}}
function renderStart(){const b=$('#startbar');if(!b)return;if(sessionStorage.getItem('ahz_start')){b.innerHTML='';return}
 b.innerHTML=`<div class="startbar"><span><b>Start here.</b> Open the demo guide for a nine-step order-to-delivery journey, or switch role at the top right. Roles are demonstrations, not logins. All data is fictional.</span><span class="row"><button type="button" class="btn btn--y btn--s" id="sg"><span class="btn__label">Open demo guide</span></button><button type="button" class="btn btn--k btn--s" id="sd"><span class="btn__label">Dismiss</span></button></span></div>`;
 $('#sg').onclick=openGuide;$('#sd').onclick=()=>{sessionStorage.setItem('ahz_start','1');renderStart()}}
function setTheme(t,save){document.documentElement.classList.toggle('light',t==='light');if(save)try{localStorage.setItem('ahz_theme_choice',t)}catch(e){}const b=$('#themebtn');if(b){b.setAttribute('aria-pressed',t==='light');$('#themelbl').textContent=t==='light'?'Dark mode':'Light mode'}}
$('#themebtn').onclick=()=>setTheme(document.documentElement.classList.contains('light')?'dark':'light',true);setTheme(document.documentElement.classList.contains('light')?'light':'dark');
$('#guidebtn').onclick=openGuide;$('#resetbtn').onclick=confirmReset;
$('#guide').addEventListener('click',e=>{if(e.target.id==='guide')closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#guide').classList.contains('on'))closeModal()});
(function init(){const qp=new URLSearchParams(location.search),r=qp.get('role');
 if(r&&ROLES.some(x=>x[0]===r)){DB.role=r;save(true)}
 try{const ps=JSON.parse(sessionStorage.getItem('ahz_dv_preset')||'null');if(ps){sessionStorage.removeItem('ahz_dv_preset');if(!['admin','customer'].includes(DB.role)){DB.role='customer';save(true)}tab='delivery';DV.sub='request';DV.preset=ps}}catch(e){}
 if(!allowed(tab))tab=TABS.find(x=>x[3].includes(DB.role))[0];go(tab);renderStart();if(qp.get('guide'))openGuide()})();
