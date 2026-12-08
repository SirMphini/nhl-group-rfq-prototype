/* Delivery and logistics module. Demo only: records live in this browser (localStorage).
   Maps: CARTO/OpenStreetMap tiles. Address search: Nominatim. Routes and ETA: OSRM public demo server.
   No API keys are used or stored. All three services are called from the visitor's browser only on user action. */
const DSTAT=['Delivery requested','Driver assigned','Accepted','Collected','In transit','Arrived','Delivered'];
const NEXT={'Driver assigned':'Accepted','Accepted':'Collected','Collected':'In transit','In transit':'Arrived','Arrived':'Delivered'};
const ACTIVE=['Driver assigned','Accepted','Collected','In transit','Arrived'],OPENS=['Delivery requested',...ACTIVE],CLOSED=['Delivered','Cancelled','Failed'];
const DEV={'Delivery requested':['delivery.requested','Delivery request received'],'Driver assigned':['delivery.driver_assigned','A driver has been assigned'],'Accepted':['delivery.accepted','The driver accepted your delivery'],
 'Collected':['delivery.collected','Your goods were collected'],'In transit':['delivery.in_transit','Your delivery is on its way'],'approaching':['delivery.approaching','The driver is approaching your destination'],
 'Arrived':['delivery.arrived','The driver has arrived'],'Delivered':['delivery.delivered','Delivered'],'Failed':['delivery.failed','Delivery unsuccessful'],'Cancelled':['delivery.cancelled','Delivery cancelled']};
const ZONES=[{n:'Johannesburg and Soweto',lat:-26.2041,lng:28.0473,r:35},{n:'Tshwane',lat:-25.7479,lng:28.2293,r:30},{n:'Ekurhuleni',lat:-26.15,lng:28.33,r:22}];
const DV={sub:null,sel:null,f:{q:'',drv:'',st:'',from:'',to:''},drv:'D1',q:{},share:null,sim:null,preset:null,trk:''};
const fmtT=ts=>ts?new Date(ts).toLocaleString('en-ZA',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'n/a';
const hav=(a,b)=>{const r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lng-a.lng)*r,x=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const dget=ref=>DB.deliveries.find(d=>d.ref===ref),drv=id=>DB.drivers.find(x=>x.id===id),dOfOrder=id=>DB.deliveries.filter(d=>d.orderId===id);
const lastLoc=d=>d.locs&&d.locs[d.locs.length-1];
const driverState=x=>x.avail==='Unavailable'?'Unavailable':DB.deliveries.some(d=>d.driverId===x.id&&ACTIVE.includes(d.status))?'Assigned':'Available';
const dtag=s=>`<span class="tag ${s==='Delivered'?'ok':/Cancel|Fail/.test(s)?'bad':s==='Delivery requested'?'warn':''}">${s}</span>`;
const srcLabel=s=>s==='device'?'device-reported':s==='simulated'?'simulated (demo)':'sample position (not live)';
const maskPhone=p=>p?p.slice(0,3)+' *** '+p.slice(-3):'';
const zoneOf=p=>(ZONES.find(z=>hav(p,z)<=z.r)||{}).n||null;
function calcFee(km,type){const s=DB.dset;let f=s.mode==='fixed'?s.fixed:km<=5?45:km<=15?85:km<=30?140:140+(km-30)*4;if(type==='express')f*=1+s.expressUp/100;if(type==='scheduled')f*=1-s.schedDisc/100;return Math.round(f)}
const feeNote=(km)=>DB.dset.mode==='fixed'?'Fixed fee':km<=5?'Band: up to 5 km':km<=15?'Band: 5 to 15 km':km<=30?'Band: 15 to 30 km':'Long distance (indicative quote)';

/* ---------- data actions ---------- */
function notify(d,key,extra=''){const [event,text]=DEV[key];const x=d.driverId&&drv(d.driverId);
 DB.notifs.unshift({id:'N'+(++DB.nn),ref:d.ref,event,text:text+(extra?' ('+extra+')':''),to:{name:d.recipient,phone:d.phone},channels:['whatsapp','sms','email'],template:event.replace('.','_'),params:{ref:d.ref,status:d.status,driver:x?x.name:null},ts:Date.now(),demo:true});DB.notifs=DB.notifs.slice(0,150)}
function evt(d,status,actor,note){d.events.push({status,ts:Date.now(),actor,note:note||''});d.status=status;d.updated=Date.now()}
function dvAssign(d,id,actor='Dispatch (admin)',reason=''){const x=drv(id);if(!x||!['Delivery requested','Driver assigned','Accepted'].includes(d.status))return false;const was=d.driverId&&drv(d.driverId);d.driverId=id;
 evt(d,'Driver assigned',actor,(was&&was.id!==id?'Reassigned from '+was.name+' to ':'Assigned to ')+x.name+(reason?'. Reason: '+reason:''));notify(d,'Driver assigned',x.name);save();return true}
function dvDecline(d,reason){const x=drv(d.driverId);d.driverId=null;evt(d,'Delivery requested','Driver '+(x?x.name:''),'Declined: '+(reason||'no reason given')+'. Returned to dispatch.');save()}
function dvStep(d,to,actor,note,extra={}){if(NEXT[d.status]!==to)return 'Invalid change from '+d.status+' to '+to;
 if(to==='Collected'){const o=d.orderId&&DB.orders.find(x=>x.id===d.orderId);if(o){const ls=o.lines.filter(l=>!d.vendorId||l.vid===d.vendorId);note=(note?note+'. ':'')+'Stock handover recorded: '+ls.map(l=>l.qty+' x '+l.name).join(', ')}}
 if(to==='Delivered')d.pod=extra.pod||null;evt(d,to,actor,note);notify(d,to);orderSync(d);save();return null}
function dvEnd(d,to,actor,reason){if(!reason||reason.trim().length<3)return 'Please enter a reason (at least 3 characters).';
 if(to==='Cancelled'&&!['Delivery requested','Driver assigned','Accepted'].includes(d.status))return 'Cancel is only possible before collection. Use Failed instead.';
 if(to==='Failed'&&!['Collected','In transit','Arrived'].includes(d.status))return 'Failed applies after collection.';
 d.reason=reason.trim();evt(d,to,actor,d.reason);notify(d,to,d.reason);orderSync(d);save();return null}
function dvApproach(d){if(d.approach)return;d.approach=1;d.events.push({status:d.status,ts:Date.now(),actor:'Driver',note:'Approaching destination'});d.updated=Date.now();notify(d,'approaching');save()}
function orderSync(d){const o=d.orderId&&DB.orders.find(x=>x.id===d.orderId);if(!o)return;
 if(['Collected','In transit','Arrived'].includes(d.status)&&o.stage<4)o.stage=4;
 if(d.status==='Delivered'){const all=DB.deliveries.filter(x=>x.orderId===o.id);if(all.every(x=>x.status==='Delivered')){o.stage=5;o.pod=o.pod||'POD-'+d.ref.slice(-4)}else if(o.stage<4)o.stage=4}}
function saveLoc(d,p,src){const x=d&&d.driverId?drv(d.driverId):drv(DV.drv),l={lat:p.lat,lng:p.lng,acc:p.acc||null,ts:Date.now(),src};
 if(d){d.locs.push(l);d.locs=d.locs.slice(-60)}if(x)x.loc=l;save();return l}

/* ---------- services: route, geocode, geolocation, map ---------- */
const RC={};
async function route(a,b){const k=[a.lat,a.lng,b.lat,b.lng].map(x=>(+x).toFixed(4)).join();if(RC[k])return RC[k];
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`,{signal:c.signal});clearTimeout(t);
  const j=await r.json(),rt=j.routes[0];return RC[k]={km:rt.distance/1000,min:rt.duration/60,geo:rt.geometry.coordinates.map(([x,y])=>[y,x])}}catch(e){return null}}
let lastNom=0;
async function nom(url){await new Promise(r=>setTimeout(r,Math.max(0,1100-(Date.now()-lastNom))));lastNom=Date.now();const r=await fetch(url,{headers:{Accept:'application/json'}});if(!r.ok)throw new Error('geocoder');return r.json()}
async function geocode(q){const flat=q.replace(/,/g,' ').replace(/\s+/g,' ').trim(),noNum=flat.replace(/\bunit\s*\w+\b/ig,'').replace(/^\s*\d+[a-z]?\s+/i,'').replace(/\s+/g,' ').trim();
 const tries=[...new Set([q,flat,noNum,q.split(',').slice(-2).join(' ').trim()])].filter(t=>t.length>=4);
 for(const t of tries){const j=await nom(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=za&q=${encodeURIComponent(t)}`);if(j[0])return{lat:+j[0].lat,lng:+j[0].lon,addr:j[0].display_name}}return null}
const revgeo=p=>nom(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${p.lat}&lon=${p.lng}`).then(j=>j.display_name||null).catch(()=>null);
const getPos=()=>new Promise((res,rej)=>{if(!navigator.geolocation)return rej({code:0});navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude,acc:Math.round(p.coords.accuracy)}),e=>rej(e),{enableHighAccuracy:true,timeout:12000,maximumAge:0})});
const geoErr=e=>({0:'This browser or device does not support location.',1:'Location permission was denied. You can type an address or drop a pin on the map instead.',2:'Your position is unavailable right now. Try again, or type an address / drop a pin.',3:'Finding your position timed out. Try again, or type an address / drop a pin.'}[e&&e.code]||'Could not get your location. Type an address or drop a pin on the map.');
const MAPS={};
function mkMap(id,center=[-26.15,28.1],z=10){const el=document.getElementById(id);if(!el)return null;
 if(!window.L){el.innerHTML='<p class="muted" style="padding:20px">The map library could not load (offline or blocked). You can still enter addresses and coordinates manually.</p>';return null}
 if(MAPS[id]){try{MAPS[id].remove()}catch(e){}delete MAPS[id]}
 const m=L.map(el,{zoomControl:true}).setView(center,z);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',maxZoom:19}).addTo(m);
 MAPS[id]=m;setTimeout(()=>m.invalidateSize(),60);return m}
const dot=(m,p,c,tip,r=8,op=1)=>L.circleMarker([p.lat,p.lng],{radius:r,color:'#080808',weight:2,fillColor:c,fillOpacity:op}).bindTooltip(tip).addTo(m);
const pin=(m,p,cls,tip)=>L.marker([p.lat,p.lng],{draggable:true,icon:L.divIcon({className:'pin pin-'+cls,html:'<i></i>',iconSize:[20,20],iconAnchor:[10,10]})}).bindTooltip(tip).addTo(m);
function smallImage(file,max=480){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const i=new Image();i.onerror=rej;i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.6))};i.src=r.result};r.readAsDataURL(file)})}

/* ---------- shell ---------- */
const SUBS={admin:[['dispatch','Dispatch'],['request','New request'],['track','Track'],['drivers','Drivers'],['reports','Reports'],['notifs','Notifications']],
 customer:[['request','Request delivery'],['track','Track'],['notifs','Notifications']],vendor:[['dispatch','Deliveries'],['track','Track']],driver:[['driver','Driver app'],['notifs','Notifications']]};
function dvStopAll(){if(DV.share&&navigator.geolocation)navigator.geolocation.clearWatch(DV.share.id);DV.share=null;if(DV.sim){clearInterval(DV.sim.t);DV.sim=null}}
function dvOpen(sub,preset){DV.sub=sub;DV.preset=preset||null;go('delivery')}
function vDelivery(){V.onclick=null;const subs=SUBS[DB.role]||SUBS.customer;if(!subs.some(s=>s[0]===DV.sub))DV.sub=subs[0][0];
 V.innerHTML=`<div class="subtabs">${subs.map(s=>`<button class="${s[0]===DV.sub?'on':''}" data-sub="${s[0]}">${s[1]}</button>`).join('')}</div>
 <div class="demo-note"><b>Demo</b><span>Delivery records are stored in this browser only and are not persistent. Driver positions are device-reported only when a driver shares location; otherwise they are sample or simulated and labelled. Notifications are in-app demonstrations: nothing is sent by WhatsApp, SMS or email. Fees and payments here are simulated.</span></div><div id="dvc"></div>`;
 $$('[data-sub]',V).forEach(b=>b.onclick=()=>{dvStopAll();DV.sub=b.dataset.sub;vDelivery()});
 ({dispatch:dvDispatch,request:dvRequest,track:dvTrack,drivers:dvDrivers,reports:dvReports,notifs:dvNotifs,driver:dvDriverApp})[DV.sub]()}
function dvSync(){ /* another tab changed data: refresh read-only regions only */
 if(DV.sub==='dispatch'&&$('#dtb'))drawDispatch();else if(['reports','notifs','drivers'].includes(DV.sub))vDelivery();
 else if(DV.sub==='track'&&DV.trk&&$('#tres'))dvShowTrack(DV.trk,true)}
const dvScope=()=>DB.role==='vendor'?DB.deliveries.filter(d=>d.vendorId===DB.vendor):DB.role==='customer'?DB.deliveries.filter(d=>!d.seed&&d.customer==='You (demo)'):DB.deliveries;

/* ---------- detail card (dispatch + tracking) ---------- */
function dvDetail(d,box,ctx){const adm=DB.role==='admin',x=d.driverId&&drv(d.driverId),ll=lastLoc(d),ord=d.orderId&&DB.orders.find(o=>o.id===d.orderId);
 const free=adm?DB.drivers.filter(z=>driverState(z)==='Available'||z.id===d.driverId):[];
 box.innerHTML=`<div class="panel"><div class="row" style="justify-content:space-between"><h4 style="margin:0">${d.ref} ${dtag(d.status)}</h4><b class="disp">${R(d.fee)}</b></div>
 <div class="dgrid" style="margin-top:16px"><div><dl class="kv">
 <dt>Customer</dt><dd>${esc(d.customer)}</dd><dt>Recipient</dt><dd>${esc(d.recipient)}, ${adm?esc(d.phone):maskPhone(d.phone)}</dd>
 <dt>Type</dt><dd style="text-transform:capitalize">${d.type}${d.schedAt?' for '+fmtT(d.schedAt):''}</dd>
 <dt>Linked order</dt><dd>${ord?`${ord.id} (${STAGES[ord.stage]})`:'Standalone request'}${d.vendorId?`, ${esc(vend(d.vendorId).name)}`:''}</dd>
 <dt>Collection</dt><dd>${esc(d.pickup.addr)}<br><small class="muted">${d.pickup.lat.toFixed(5)}, ${d.pickup.lng.toFixed(5)} / ${d.collectRef}${d.collectAt?' / collect '+fmtT(d.collectAt):''}</small></dd>
 <dt>Destination</dt><dd>${esc(d.dest.addr)}<br><small class="muted">${d.dest.lat.toFixed(5)}, ${d.dest.lng.toFixed(5)}</small></dd>
 <dt>Distance</dt><dd>${d.distKm.toFixed(1)} km <small class="muted">(${d.distSrc==='route'?'road route':'estimate'})</small></dd>
 <dt>Delivery fee</dt><dd>${R(d.fee)} ${d.feePaid?`<span class="tag ok">Paid, ref ${esc(d.feePaid.ref)} (simulated)</span>`:'<span class="tag warn">Unpaid (demo)</span>'}</dd>
 <dt>Driver</dt><dd>${x?`${esc(x.name)}, ${esc(x.vtype)} ${esc(x.reg)}${adm?', '+esc(x.phone):''}`:'Not assigned'}</dd>
 <dt>Last position</dt><dd>${ll?`${fmtT(ll.ts)}, ${srcLabel(ll.src)}<br><small class="muted">${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}${ll.acc?' / accuracy about '+ll.acc+' m':''}</small>`:'None reported yet'}</dd>
 <dt>ETA</dt><dd id="eta" class="muted">Calculating...</dd></dl>
 ${d.pod?`<div class="panel" style="margin-top:14px;padding-top:14px"><h4>Proof of delivery (simulated storage)</h4><p>${esc(d.pod.recipient)} / ${esc(d.pod.type)} / ${fmtT(d.pod.ts)}${d.pod.note?'<br><span class="muted">'+esc(d.pod.note)+'</span>':''}</p>${d.pod.photo?`<img class="photo" src="${esc(d.pod.photo)}" alt="Proof of delivery photo (demonstration)">`:''}${d.pod.signature?`<img class="photo" style="background:#fff" src="${esc(d.pod.signature)}" alt="Recipient signature (demonstration)">`:''}</div>`:''}
 ${d.reason?`<p class="err">Reason recorded: ${esc(d.reason)}</p>`:''}
 ${(d.issues||[]).length?`<div class="panel" style="padding-top:14px"><h4>Issues reported</h4>${d.issues.map(i=>`<p>${fmtT(i.ts)}: ${esc(i.text)}</p>`).join('')}</div>`:''}</div>
 <div><div class="map sm" id="dmap"></div><p class="muted" style="margin-top:8px">Yellow: collection. White: destination. Blue: last reported driver position${ll&&ll.src!=='device'?' (sample or simulated, not live)':''}.</p>
 <h4 style="margin:18px 0 4px">Activity timeline</h4><p class="muted" style="margin-bottom:10px;font-size:12.5px">Timestamps are local browser/demo times, not server-generated.</p><ul class="tl2">${d.events.map((e,i)=>`<li class="${/Cancel|Fail/.test(e.status)?'bad':''} ${i===d.events.length-1?'cur':''}"><b>${e.status}</b> <small>${fmtT(e.ts)} / ${esc(e.actor)}</small>${e.note?`<small>${esc(e.note)}</small>`:''}</li>`).join('')}</ul></div></div>
 <div class="row" style="margin-top:14px" id="dact">
 ${adm&&['Delivery requested','Driver assigned','Accepted'].includes(d.status)?`<select id="asel" style="width:auto" aria-label="Driver to assign"><option value="">Select driver</option>${free.map(z=>`<option value="${z.id}" ${z.id===d.driverId?'selected':''}>${esc(z.name)} (${driverState(z)})</option>`).join('')}</select>${d.driverId?'<input id="asr" placeholder="Reason for reassigning" aria-label="Reason for reassigning" style="width:210px">':''}<button class="btn btn--y btn--s" data-a="assign"><span class="btn__label">${d.driverId?'Reassign':'Assign driver'}</span></button>`:''}
 ${adm&&NEXT[d.status]&&d.driverId&&d.status!=='Arrived'?`<button class="btn btn--k btn--s" data-a="adv"><span class="btn__label">Advance to ${NEXT[d.status]} (admin override)</span></button>`:''}
 ${adm&&!d.feePaid?`<button class="btn btn--k btn--s" data-a="pay"><span class="btn__label">Mark fee paid (simulated)</span></button>`:''}
 ${(adm||DB.role==='customer')&&['Delivery requested','Driver assigned','Accepted'].includes(d.status)?`<input id="rsn" placeholder="Reason" style="width:200px"><button class="btn btn--k btn--s" data-a="cancel"><span class="btn__label">Cancel delivery</span></button>`:''}
 ${adm&&['Collected','In transit','Arrived'].includes(d.status)?`<input id="rsn" placeholder="Reason" style="width:200px"><button class="btn btn--k btn--s" data-a="fail"><span class="btn__label">Mark failed</span></button>`:''}
 <button class="btn btn--k btn--s" data-a="sum"><span class="btn__label">Download summary</span></button></div>
 <p class="err" id="derr"></p>
 ${DB.role==='customer'||ctx==='track'?`<div style="margin-top:14px"><label for="iss">Report an issue or dispute</label><div class="addr"><input id="iss" placeholder="Describe the problem"><button class="btn btn--k btn--s" data-a="issue"><span class="btn__label">Send</span></button></div></div>`:''}</div>`;
 const m=mkMap('dmap',[d.dest.lat,d.dest.lng],11);
 if(m){const b=[[d.pickup.lat,d.pickup.lng],[d.dest.lat,d.dest.lng]];dot(m,d.pickup,'#FED004','Collection: '+d.pickup.addr);dot(m,d.dest,'#ffffff','Destination: '+d.dest.addr);
  if(ll&&!CLOSED.includes(d.status)){dot(m,ll,'#00AEEF','Driver, '+srcLabel(ll.src)+', '+fmtT(ll.ts),9,ll.src==='device'?1:.55);b.push([ll.lat,ll.lng])}
  m.fitBounds(b,{padding:[30,30],maxZoom:14});route(d.pickup,d.dest).then(rt=>{if(rt&&MAPS.dmap===m)L.polyline(rt.geo,{color:'#FED004',weight:3,opacity:.7,dashArray:'6 6'}).addTo(m)})}
 const eta=$('#eta',box);
 if(!['Collected','In transit','Arrived'].includes(d.status))eta.textContent='Unavailable until the trip starts and a position is reported.';
 else if(!ll)eta.textContent='Unavailable: no position reported yet.';
 else route(ll,d.dest).then(rt=>{if(eta.isConnected)eta.textContent=rt?`About ${Math.max(1,Math.round(rt.min))} min / ${rt.km.toFixed(1)} km from the last position. Estimate from a public demonstration routing service (OSRM), not live tracking.`:'Unavailable: the routing service could not be reached.'});
 $('#dact',box).onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,err=$('#derr',box),rs=$('#rsn',box)?$('#rsn',box).value:'';let r=null;
  if(a==='assign'){const v=$('#asel',box).value,rr=$('#asr',box)?$('#asr',box).value.trim():'';if(!v)r='Select a driver first.';else if(v===d.driverId)r='That driver is already assigned. Choose a different driver to reassign.';
   else if(d.driverId&&rr.length<3)r='Enter a reason for reassigning (at least 3 characters).';else dvAssign(d,v,'Dispatch (admin)',rr)}
  if(a==='adv'){r=dvStep(d,NEXT[d.status],'Dispatch (admin override)','')}
  if(a==='pay'){d.feePaid={ref:'SIM-DLV-'+d.ref.slice(-4)+'-'+Math.random().toString(36).slice(2,5).toUpperCase(),ts:Date.now(),sim:true};save();toast('Fee marked paid (simulated)')}
  if(a==='cancel')r=dvEnd(d,'Cancelled',adm?'Dispatch (admin)':'Customer',rs);
  if(a==='fail')r=dvEnd(d,'Failed','Dispatch (admin)',rs);
  if(a==='sum'){dvDownload(d.ref+'-summary.txt',dvSummary(d),'text/plain');return}
  if(a==='issue'){const t=$('#iss',box).value.trim();if(t.length<5)r='Please describe the issue (at least 5 characters).';else{d.issues.push({text:t,ts:Date.now()});d.events.push({status:d.status,ts:Date.now(),actor:'Customer',note:'Issue reported: '+t});save();toast('Issue recorded for dispatch')}}
  if(r){err.textContent=r;return}dvDetail(d,box,ctx);if(DV.sub==='dispatch')drawDispatch(true)}}
function dvSummary(d){const x=d.driverId&&drv(d.driverId);return `DELIVERY SUMMARY (DEMO)\nReference: ${d.ref}\nStatus: ${d.status}\nOrder: ${d.orderId||'standalone'}\nCustomer: ${d.customer}\nRecipient: ${d.recipient}\nCollection: ${d.pickup.addr}\nDestination: ${d.dest.addr}\nDistance: ${d.distKm.toFixed(1)} km\nFee: ${R(d.fee)} ${d.feePaid?'(paid, simulated '+d.feePaid.ref+')':'(unpaid, demo)'}\nDriver: ${x?x.name+' '+x.reg:'none'}\n\nTimeline:\n${d.events.map(e=>`- ${fmtT(e.ts)} ${e.status} (${e.actor}) ${e.note}`).join('\n')}\n\nGenerated by the NHL Group prototype. Sample data.`}
function dvDownload(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- dispatch dashboard ---------- */
function dvFiltered(){const f=DV.f,q=f.q.trim().toLowerCase();return dvScope().filter(d=>(!q||[d.ref,d.customer,d.recipient,d.orderId||''].join(' ').toLowerCase().includes(q))&&(!f.drv||d.driverId===f.drv)&&(!f.st||d.status===f.st)
 &&(!f.from||d.created>=new Date(f.from).getTime())&&(!f.to||d.created<=new Date(f.to).getTime()+86399999))}
let aLayer=null;
function dvDispatch(){const adm=DB.role==='admin';
 $('#dvc').innerHTML=`<div class="row" style="margin-bottom:10px">${DEMOFLAG}<span class="muted">Calculated from the demonstration records in this browser.</span></div><div class="kpis" id="dk"></div>
 <div class="drow" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))"><div><label for="fq">Search</label><input id="fq" placeholder="Ref, customer, recipient" value="${esc(DV.f.q)}"></div>
 <div><label for="fd">Driver</label><select id="fd"><option value="">All</option>${DB.drivers.map(x=>`<option value="${x.id}" ${DV.f.drv===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
 <div><label for="fs">Status</label><select id="fs"><option value="">All</option>${[...DSTAT,'Cancelled','Failed'].map(s=>`<option ${DV.f.st===s?'selected':''}>${s}</option>`).join('')}</select></div>
 <div><label for="ff">From</label><input id="ff" type="date" value="${DV.f.from}"></div><div><label for="ft">To</label><input id="ft" type="date" value="${DV.f.to}"></div></div>
 <div><div class="tbl"><table><thead><tr><th>Reference</th><th>Customer</th><th>Collection</th><th>Destination</th><th>Driver</th><th>Status</th><th>Updated</th></tr></thead><tbody id="dtb"></tbody></table></div>
 <div style="margin-top:22px"><div class="map lg" id="amap"></div><p class="muted" style="margin-top:8px">Active deliveries. Large yellow: awaiting a driver. White: destination. Blue: driver at the last reported position (sample, simulated or device-reported, never presented as live).</p></div></div><div id="dd" style="margin-top:22px"></div>`;
 ['fq','fd','fs','ff','ft'].forEach(id=>$('#'+id).oninput=()=>{DV.f={q:$('#fq').value,drv:$('#fd').value,st:$('#fs').value,from:$('#ff').value,to:$('#ft').value};drawDispatch(true)});
 $('#dtb').onclick=e=>{const r=e.target.closest('[data-r]');if(!r)return;DV.sel=r.dataset.r;drawDispatch(true);dvDetail(dget(DV.sel),$('#dd'),'dispatch');$('#dd').scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'})};
 aLayer=null;const m=mkMap('amap',[-26.0,28.2],9);if(m)aLayer=L.layerGroup().addTo(m);
 drawDispatch();if(DV.sel&&dget(DV.sel)&&scopeHas(DV.sel))dvDetail(dget(DV.sel),$('#dd'),'dispatch')}
const scopeHas=ref=>dvScope().some(d=>d.ref===ref);
function drawDispatch(keepDetail){const all=dvScope(),list=dvFiltered().sort((a,b)=>b.updated-a.updated),adm=DB.role==='admin';
 const st=dvStats(all),k=[['Total deliveries',all.length,''],['Pending assignments',all.filter(d=>d.status==='Delivery requested').length,'awaiting a driver'],['Active deliveries',all.filter(d=>ACTIVE.includes(d.status)).length,'assigned to in transit'],['Completed deliveries',st.done,''],['Failed deliveries',st.failed,'plus '+st.cancelled+' cancelled'],
  ['Average delivery time',fmtDur(st.avg),'request to delivered'],['Delivery fees',R(all.reduce((s,d)=>s+d.fee,0)),'configured fees, not reconciled revenue'],['Available drivers',adm?DB.drivers.filter(x=>driverState(x)==='Available').length:'n/a','']];
 $('#dk').innerHTML=k.map(x=>`<div class="kpi"><small>${x[0]}</small><b${String(x[1]).length>8?' style="font-size:24px"':''}>${x[1]}</b><em>${x[2]}</em></div>`).join('');
 $('#dtb').innerHTML=list.map(d=>{const x=d.driverId&&drv(d.driverId);return`<tr class="click ${DV.sel===d.ref?'sel':''}" data-r="${d.ref}"><td><b>${d.ref}</b></td><td>${esc(d.customer)}</td><td><small>${esc(d.pickup.addr.split(',')[0])}</small></td><td><small>${esc(d.dest.addr.split(',')[0])}</small></td><td>${x?esc(x.name):'<span class="muted">Unassigned</span>'}</td><td>${dtag(d.status)}</td><td><small>${fmtT(d.updated)}</small></td></tr>`}).join('')||'<tr><td colspan="7" class="muted">No deliveries match these filters.</td></tr>';
 if(aLayer){aLayer.clearLayers();const pts=[];all.filter(d=>OPENS.includes(d.status)).forEach(d=>{const un=d.status==='Delivery requested',mk=dot(aLayer,d.dest,un?'#FED004':'#ffffff',`${d.ref} / ${d.status}`,un?9:7);mk.on('click',()=>{DV.sel=d.ref;drawDispatch(true);dvDetail(d,$('#dd'),'dispatch');$('#dd').scrollIntoView({behavior:'smooth'})});pts.push([d.dest.lat,d.dest.lng]);
   const ll=lastLoc(d);if(ll&&d.driverId){dot(aLayer,ll,'#00AEEF',`${drv(d.driverId).name} / ${srcLabel(ll.src)} / ${fmtT(ll.ts)}`,8,ll.src==='device'?1:.55);pts.push([ll.lat,ll.lng])}});
  if(pts.length&&!aLayer._fit){MAPS.amap.fitBounds(pts,{padding:[30,30],maxZoom:12});aLayer._fit=1}}}

/* ---------- new delivery request ---------- */
function eligible(){const out=[],os=DB.role==='customer'?DB.orders.filter(o=>o.cust==='You (demo)'):DB.orders;
 os.filter(o=>o.stage>=1&&o.stage<5).forEach(o=>[...new Set(o.lines.map(l=>l.vid))].forEach(v=>{if(!DB.deliveries.some(d=>d.orderId===o.id&&d.vendorId===v&&!/Cancel|Fail/.test(d.status)))out.push({o,v})}));return out}
function dvRequest(){const adm=DB.role==='admin',el=eligible(),pre=DV.preset;DV.preset=null;DV.q={pickup:null,dest:null,tgt:'dest',mk:{}};
 $('#dvc').innerHTML=`<div class="dgrid"><form id="rf" novalidate><p class="muted" style="margin-bottom:12px">Use fictional demonstration details only. Please do not enter real names, phone numbers or addresses of real people. Everything you enter, including coordinates from "Use my current location", is stored in this browser only.</p>
 <div class="fg"><div class="full"><label for="ro">Link to a marketplace order (optional)</label><select id="ro"><option value="">Standalone request</option>${el.map(x=>`<option value="${x.o.id}|${x.v}">${x.o.id} / ${esc(vend(x.v).name)} / ${R(x.o.lines.filter(l=>l.vid===x.v).reduce((s,l)=>s+l.qty*l.price,0))}</option>`).join('')}</select>${el.length?'':'<p class="muted" style="margin-top:6px">No paid orders are waiting for delivery. Place and pay for a marketplace order first, or make a standalone request.</p>'}</div>
 ${adm?'<div class="full"><label for="rcu">Customer name</label><input id="rcu" value="You (demo)"></div>':''}
 <div class="full"><label for="pa">Collection address</label><div class="addr"><input id="pa" placeholder="Street, suburb, city" autocomplete="off"><button type="button" class="btn btn--k btn--s" id="pf"><span class="btn__label">Find on map</span></button></div><div class="coords" id="pc">No collection point yet</div></div>
 <div class="full"><label for="da">Delivery address</label><div class="addr"><input id="da" placeholder="Street, suburb, city" autocomplete="off"><button type="button" class="btn btn--k btn--s" id="df"><span class="btn__label">Find on map</span></button></div><div class="coords" id="dc">No destination yet</div></div>
 <div><label for="rn">Recipient name</label><input id="rn" autocomplete="off"></div><div><label for="rp">Contact number</label><input id="rp" inputmode="tel" placeholder="082 555 0100" autocomplete="off"></div>
 <div><label for="rt">Delivery type</label><select id="rt"><option value="standard">Standard</option><option value="express">Express</option><option value="scheduled">Scheduled</option></select></div>
 <div id="rsw" style="display:none"><label for="rs">Delivery date and time</label><input id="rs" type="datetime-local"></div>
 <div><label for="rcl">Collection time (optional)</label><input id="rcl" type="datetime-local"></div>
 <div class="full"><label for="ri">Delivery instructions</label><textarea id="ri" rows="2" placeholder="Gate codes, landmarks, who to ask for"></textarea></div></div>
 <div class="err" id="rerr" role="alert"></div><div style="margin-top:14px">${arrowBtn('Submit delivery request','btn--y','id="rsub"','button')}</div></form>
 <div><div class="tgt" role="radiogroup" aria-label="Map target"><label><input type="radio" name="tg" value="dest" checked> Set destination</label><label><input type="radio" name="tg" value="pickup"> Set collection point</label></div>
 <div class="row" style="margin-bottom:10px"><button type="button" class="btn btn--k btn--s" id="gps"><span class="btn__label">Use my current location</span></button></div><div id="rgeo" class="muted"></div>
 <div class="map" id="rmap"></div><p class="muted" style="margin-top:8px">Click the map to place the selected point, or drag a pin to adjust it. Map tiles, address search and route preview use public OpenStreetMap-based services from your browser; no keys are used.</p><div id="rinfo"></div></div></div>`;
 const m=mkMap('rmap',[-26.15,28.05],10);DV.q.map=m;
 const tg=()=>$$('[name=tg]').find(r=>r.checked).value;
 if(m)m.on('click',e=>{const k=tg();setPt(k,{lat:e.latlng.lat,lng:e.latlng.lng},'Dropped pin',true)});
 $('#rt').onchange=()=>{$('#rsw').style.display=$('#rt').value==='scheduled'?'':'none';preview()};
 $('#ro').onchange=()=>{const v=$('#ro').value;if(!v)return;const [oid,vid]=v.split('|'),vv=vend(vid);setPt('pickup',{lat:vv.lat,lng:vv.lng},vv.addr)};
 $('#pf').onclick=()=>findAddr('pickup');$('#df').onclick=()=>findAddr('dest');
 [['pa','pickup'],['da','dest']].forEach(([id,k])=>{const i=$('#'+id);
  i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findAddr(k)}};
  i.onblur=()=>{const v=i.value.trim();if(v.length>=5&&v!==i.dataset.last&&!DV.q[k])findAddr(k,true)}});
 $('#gps').onclick=async()=>{const k=tg(),msg=$('#rgeo');msg.className='muted';msg.textContent='Waiting for location permission...';
  try{const p=await getPos();setPt(k,p,'Current location (device GPS)',true);msg.className='okmsg';msg.textContent=`Location captured (accuracy about ${p.acc} m). Adjust the pin if needed.`;const a=await revgeo(p);if(a)$('#'+(k==='pickup'?'pa':'da')).value=a}catch(e){msg.className='err';msg.textContent=geoErr(e)}};
 $('#rf').onsubmit=e=>{e.preventDefault();submitReq()};
 if(pre){const k=`${pre.order}|${pre.vid}`;if([...$('#ro').options].some(o=>o.value===k)){$('#ro').value=k;$('#ro').onchange()}}}
function setPt(k,p,addr,reverse){const q=DV.q;q[k]={lat:+p.lat.toFixed(6),lng:+p.lng.toFixed(6)};const inp=$('#'+(k==='pickup'?'pa':'da'));if(addr&&(addr!=='Dropped pin'||!inp.value.trim()))inp.value=addr;
 $('#'+(k==='pickup'?'pc':'dc')).textContent=`${q[k].lat.toFixed(5)}, ${q[k].lng.toFixed(5)}${p.acc?' / accuracy about '+p.acc+' m':''}`;
 const m=q.map;if(m){if(q.mk[k])q.mk[k].setLatLng([q[k].lat,q[k].lng]);else{const mk=pin(m,q[k],k==='pickup'?'p':'d',k==='pickup'?'Collection point (drag to adjust)':'Destination (drag to adjust)');q.mk[k]=mk;
   mk.on('dragend',async()=>{const ll=mk.getLatLng();q[k]={lat:+ll.lat.toFixed(6),lng:+ll.lng.toFixed(6)};$('#'+(k==='pickup'?'pc':'dc')).textContent=`${q[k].lat.toFixed(5)}, ${q[k].lng.toFixed(5)}`;preview();const a=await revgeo(q[k]);if(a&&$('#'+(k==='pickup'?'pa':'da')))$('#'+(k==='pickup'?'pa':'da')).value=a})}
  const pts=['pickup','dest'].filter(z=>q[z]).map(z=>[q[z].lat,q[z].lng]);pts.length>1?m.fitBounds(pts,{padding:[40,40],maxZoom:14}):m.setView(pts[0],13)}
 preview()}
async function findAddr(k,auto){const inp=$('#'+(k==='pickup'?'pa':'da')),msg=$('#rgeo');if(!inp||!msg)return false;const v=inp.value.trim();msg.className='muted';
 if(v.length<5){if(!auto){msg.className='err';msg.textContent='Enter the street, suburb and city first, then press Find on map.'}return false}
 inp.dataset.last=v;msg.textContent='Searching for "'+v+'"...';
 try{const r=await geocode(v);if(!r){noAddr(k,v);return false}
  setPt(k,r);msg.className='okmsg';msg.textContent='Found: '+r.addr+'. Drag the pin if it is not exactly right. Your typed address is kept.';return true}
 catch(e){noAddr(k,v,true);return false}}
function noAddr(k,v,svc){const msg=$('#rgeo');if(!msg)return;msg.className='err';
 msg.textContent=(svc?'The address search service is unavailable. ':`We could not find "${v}" automatically (township and new addresses are often missing from map data, or check the spelling). `)+'Click the map where it is to drop a pin. The address you typed is kept.';
 const r=$$('[name=tg]').find(x=>x.value===k);if(r)r.checked=true;const o=DV.q[k==='pickup'?'dest':'pickup'];if(o&&DV.q.map)DV.q.map.setView([o.lat,o.lng],12);
 const mp=$('#rmap');if(mp)mp.scrollIntoView({block:'center',behavior:REDUCE?'auto':'smooth'})}
let pvT=null;
function preview(){clearTimeout(pvT);pvT=setTimeout(async()=>{const q=DV.q,box=$('#rinfo');if(!box)return;if(!q.pickup||!q.dest){box.innerHTML='';return}
 const type=$('#rt').value,est=hav(q.pickup,q.dest)*1.3;box.innerHTML='<p class="muted" style="margin-top:12px">Calculating route...</p>';
 const rt=await route(q.pickup,q.dest);if(!$('#rinfo'))return;q.route=rt;const km=rt?rt.km:est,fee=calcFee(km,type),z=zoneOf(q.dest)||zoneOf(q.pickup);
 if(rt&&q.map){if(q.line)q.map.removeLayer(q.line);q.line=L.polyline(rt.geo,{color:'#FED004',weight:3,opacity:.75,dashArray:'6 6'}).addTo(q.map)}
 q.km=km;q.fee=fee;q.src=rt?'route':'estimate';
 box.innerHTML=`<div class="fee"><div><small>Distance</small><b>${km.toFixed(1)} km</b></div><div><small>Route ETA</small><b>${rt?Math.round(rt.min)+' min':'n/a'}</b></div><div><small>Delivery fee</small><b>${R(fee)}</b></div></div>
 <p class="muted">${rt?'Distance and ETA from a public routing service (OSRM demo server). ETA is a driving estimate, not a promise.':'Route service unavailable: distance is a straight-line estimate and ETA is not shown.'} ${feeNote(km)}. ${z?'Service area: '+z+'.':'Outside the primary service areas: fee is an indicative quote.'}</p>`},350)}
async function submitReq(){const q=DV.q,v=id=>$('#'+id)?$('#'+id).value.trim():'',errs=[];
 for(const k of ['pickup','dest']){if(!q[k]&&v(k==='pickup'?'pa':'da').length>=5)await findAddr(k,true)}
 if(!$('#rf'))return;
 if(!q.pickup)errs.push(v('pa').length<5?'Collection address: enter the street, suburb and city.':`Collection: "${v('pa')}" is not on the map yet. Press Find on map, or choose "Set collection point" and click the map to drop a pin.`);
 else if(v('pa').length<5)errs.push('Collection address: type a short description of the address (at least 5 characters).');
 if(!q.dest)errs.push(v('da').length<5?'Delivery address: enter the street, suburb and city, or use your current location.':`Delivery: "${v('da')}" is not on the map yet. Press Find on map, or choose "Set destination" and click the map to drop a pin.`);
 else if(v('da').length<5)errs.push('Delivery address: type a short description of the address (at least 5 characters).');
 if(v('rn').length<2)errs.push('Recipient name is required.');
 const ph=v('rp').replace(/[\s-]/g,'');if(!/^(\+27|0)[1-9]\d{8}$/.test(ph))errs.push('Enter a valid South African contact number, for example 082 555 0100.');
 if($('#rt').value==='scheduled'&&(!v('rs')||new Date(v('rs')).getTime()<Date.now()))errs.push('Choose a future date and time for a scheduled delivery.');
 if(q.pickup&&q.dest&&hav(q.pickup,q.dest)<0.05)errs.push('Collection and destination are the same point.');
 $('#rerr').innerHTML=errs.map(e=>'<div>'+esc(e)+'</div>').join('');if(errs.length)return;
 const type=$('#rt').value,km=q.km||hav(q.pickup,q.dest)*1.3,ord=v('ro')?v('ro').split('|'):[null,null],ref='DLV-2026-'+String(DB.dnext++).padStart(4,'0');
 const d={ref,orderId:ord[0],vendorId:ord[1],customer:DB.role==='admin'?(v('rcu')||'You (demo)'):'You (demo)',recipient:v('rn'),phone:ph,instructions:v('ri'),type,schedAt:type==='scheduled'?new Date(v('rs')).getTime():null,collectAt:v('rcl')?new Date(v('rcl')).getTime():null,
  pickup:{addr:v('pa'),...q.pickup},dest:{addr:v('da'),...q.dest},distKm:km,distSrc:q.src||'estimate',fee:calcFee(km,type),feePaid:null,status:'Delivery requested',driverId:null,created:Date.now(),updated:Date.now(),collectRef:'COL-'+String(DB.cnext++).padStart(4,'0'),events:[],locs:[],pod:null,issues:[]};
 d.events.push({status:'Delivery requested',ts:Date.now(),actor:'Customer',note:ord[0]?'Linked to '+ord[0]:'Standalone request'});DB.deliveries.unshift(d);notify(d,'Delivery requested');orderSync(d);save();
 if(DV.q.map){}DV.trk=ref;
 $('#dvc').innerHTML=`<div class="panel" style="max-width:640px"><span class="tag ok">Request received</span><h3 style="margin:12px 0">${ref}</h3><dl class="kv"><dt>Collection</dt><dd>${esc(d.pickup.addr)}</dd><dt>Destination</dt><dd>${esc(d.dest.addr)}</dd><dt>Recipient</dt><dd>${esc(d.recipient)}, ${esc(d.phone)}</dd><dt>Type</dt><dd style="text-transform:capitalize">${d.type}${d.schedAt?' for '+fmtT(d.schedAt):''}</dd><dt>Distance</dt><dd>${d.distKm.toFixed(1)} km</dd><dt>Delivery fee</dt><dd>${R(d.fee)} (unpaid, simulated)</dd><dt>Linked order</dt><dd>${d.orderId||'Standalone'}</dd></dl>
 <p class="muted" style="margin:14px 0">Dispatch will assign a driver. A demonstration notification was created for this request (nothing was sent by WhatsApp, SMS or email).</p>
 <div class="row"><button class="btn btn--y btn--s" id="gt"><span class="btn__label">Track this delivery</span></button><button class="btn btn--k btn--s" id="gn"><span class="btn__label">New request</span></button></div></div>`;
 $('#gt').onclick=()=>{DV.sub='track';vDelivery()};$('#gn').onclick=()=>{vDelivery()}}

/* ---------- customer tracking ---------- */
function dvTrack(){const mine=dvScope().slice().sort((a,b)=>b.created-a.created).slice(0,6);
 $('#dvc').innerHTML=`<form id="tf" class="row" style="align-items:flex-end"><div style="flex:1;min-width:240px"><label for="tref">Delivery reference</label><input id="tref" placeholder="e.g. DLV-2026-0102" value="${esc(DV.trk)}" autocomplete="off"></div>${arrowBtn('Track','btn--y','','button')}</form>
 <p class="muted" style="margin:8px 0 16px">Demo lookup uses the reference only. A production design would also require a second verification field, for example the last four digits of the contact number. Try DLV-2026-0102.</p>
 ${mine.length?`<div class="row" style="margin-bottom:18px">${mine.map(d=>`<button class="btn btn--k btn--s" data-t="${d.ref}"><span class="btn__label">${d.ref}</span></button>`).join('')}</div>`:''}<div id="tres"></div>`;
 $('#tf').onsubmit=e=>{e.preventDefault();dvShowTrack($('#tref').value)};$$('[data-t]').forEach(b=>b.onclick=()=>{$('#tref').value=b.dataset.t;dvShowTrack(b.dataset.t)});if(DV.trk)dvShowTrack(DV.trk)}
function dvShowTrack(ref,quiet){ref=(ref||'').trim().toUpperCase();DV.trk=ref;const box=$('#tres'),d=dget(ref);if(!box)return;
 if(!d){box.innerHTML=ref?'<p class="err">No delivery found with that reference. Check it and try again.</p>':'';return}
 const keep=quiet&&box.dataset.ref===ref&&document.activeElement&&box.contains(document.activeElement);if(keep)return;box.dataset.ref=ref;dvDetail(d,box,'track')}

/* ---------- drivers ---------- */
function dvDrivers(){const ed=DV.edit&&drv(DV.edit);
 $('#dvc').innerHTML=`<div class="dgrid"><div class="tbl"><table><thead><tr><th>Driver</th><th>Vehicle</th><th>Availability</th><th>Deliveries</th><th></th></tr></thead><tbody>${DB.drivers.map(x=>{const st=driverState(x),n=DB.deliveries.filter(d=>d.driverId===x.id&&ACTIVE.includes(d.status)).map(d=>d.ref.slice(-4)).join(', ');
  return`<tr><td><b>${esc(x.name)}</b><br><small class="muted">${x.id} / ${esc(x.phone)}</small></td><td>${esc(x.vtype)}<br><small class="muted">${esc(x.reg)}</small></td><td><span class="tag ${st==='Available'?'ok':st==='Assigned'?'warn':'bad'}">${st}</span></td><td><small>${n?'Active: '+n:'None active'}</small></td><td><button class="btn btn--k btn--s" data-ed="${x.id}"><span class="btn__label">Edit</span></button></td></tr>`}).join('')}</tbody></table></div>
 <form id="df2" class="panel" style="margin:0" novalidate><h4>${ed?'Edit driver '+ed.id:'Add driver'}</h4><p class="muted" style="margin-bottom:10px">Fictional demonstration drivers only. Do not enter real people's details.</p><div class="fg"><div class="full"><label for="dn">Full name</label><input id="dn" value="${ed?esc(ed.name):''}"></div><div><label for="dp">Phone number</label><input id="dp" value="${ed?esc(ed.phone):''}" inputmode="tel"></div>
 <div><label for="dv">Vehicle type</label><select id="dv">${['Motorbike','Bakkie','Van','Truck'].map(t=>`<option ${ed&&ed.vtype===t?'selected':''}>${t}</option>`).join('')}</select></div><div><label for="dr">Vehicle registration</label><input id="dr" value="${ed?esc(ed.reg):''}"></div>
 <div><label for="da2">Availability</label><select id="da2"><option ${ed&&ed.avail==='Available'?'selected':''}>Available</option><option ${ed&&ed.avail==='Unavailable'?'selected':''}>Unavailable</option></select></div></div>
 <p class="muted" style="margin-top:8px">The "Assigned" state is set automatically while a driver has an active delivery.</p><div class="err" id="derr2"></div>
 <div class="row" style="margin-top:12px">${arrowBtn(ed?'Save changes':'Add driver','btn--y btn--s','','button')}${ed?'<button type="button" class="btn btn--k btn--s" id="dcx"><span class="btn__label">Cancel</span></button>':''}</div></form></div>`;
 $$('[data-ed]').forEach(b=>b.onclick=()=>{DV.edit=b.dataset.ed;dvDrivers()});const cx=$('#dcx');if(cx)cx.onclick=()=>{DV.edit=null;dvDrivers()};
 $('#df2').onsubmit=e=>{e.preventDefault();const n=$('#dn').value.trim(),p=$('#dp').value.replace(/[\s-]/g,''),r=$('#dr').value.trim(),er=[];
  if(n.length<3)er.push('Enter the driver\'s full name.');if(!/^(\+27|0)[1-9]\d{8}$/.test(p))er.push('Enter a valid South African phone number.');if(r.length<4)er.push('Enter the vehicle registration.');
  if(DB.drivers.some(x=>x.reg.toLowerCase()===r.toLowerCase()&&x.id!==DV.edit))er.push('That vehicle registration is already registered.');
  $('#derr2').innerHTML=er.map(x=>'<div>'+esc(x)+'</div>').join('');if(er.length)return;
  if(ed){Object.assign(ed,{name:n,phone:p,vtype:$('#dv').value,reg:r,avail:$('#da2').value})}else DB.drivers.push({id:'D'+(DB.drivers.length+1+Math.floor(Math.random()*0)),name:n,phone:p,vtype:$('#dv').value,reg:r,avail:$('#da2').value,loc:null});
  DV.edit=null;save();toast(ed?'Driver updated':'Driver added');dvDrivers()}}

/* ---------- driver app (demo) ---------- */
let dmapD=null;
function activeJob(){return DB.deliveries.find(d=>d.driverId===DV.drv&&['Accepted','Collected','In transit','Arrived'].includes(d.status))}
function dvDriverApp(){if(!drv(DV.drv))DV.drv=DB.drivers[0].id;const x=drv(DV.drv),jobs=DB.deliveries.filter(d=>d.driverId===x.id&&ACTIVE.includes(d.status)),done=DB.deliveries.filter(d=>d.driverId===x.id&&CLOSED.includes(d.status)).slice(0,3),st=driverState(x);
 $('#dvc').innerHTML=`<div class="dgrid"><div><div class="row" style="margin-bottom:14px"><div><label for="dsel">Signed in as (demo)</label><select id="dsel" style="width:auto">${DB.drivers.map(z=>`<option value="${z.id}" ${z.id===x.id?'selected':''}>${esc(z.name)}</option>`).join('')}</select></div>
 <div><label for="dav">My availability</label><select id="dav" style="width:auto" ${st==='Assigned'?'disabled title="Unavailable while you have an active delivery"':''}><option ${x.avail==='Available'?'selected':''}>Available</option><option ${x.avail==='Unavailable'?'selected':''}>Unavailable</option></select></div><span class="tag ${st==='Available'?'ok':st==='Assigned'?'warn':'bad'}" style="margin-top:20px">${st}</span></div>
 <div id="jobs">${jobs.length?jobs.map(jobCard).join(''):'<div class="panel"><p class="muted">No active assignments. Ask dispatch to assign a delivery to this driver.</p></div>'}</div>
 ${done.length?`<h4 class="muted" style="margin:18px 0 8px;font:500 11px Geist;letter-spacing:.14em;text-transform:uppercase">Recent</h4>${done.map(d=>`<p>${d.ref} ${dtag(d.status)} <small class="muted">${fmtT(d.updated)}</small></p>`).join('')}`:''}</div>
 <div><div class="panel" style="padding-top:18px"><h4>Share my location</h4><label class="chk" style="text-transform:none;margin-bottom:10px"><input type="checkbox" id="cons"> I consent to share my location with dispatch and the customer for my current delivery until I press Stop.</label><p class="muted" style="margin-bottom:10px">Browser demonstration only: sharing works while this page is open and permission is granted. It is not background or continuous tracking, and positions are stored in this browser only.</p>
 <div class="row"><button class="btn btn--y btn--s" id="shs"><span class="btn__label">${DV.share?'Stop sharing':'Start sharing'}</span></button><button class="btn btn--k btn--s" id="sho"><span class="btn__label">Update once</span></button><button class="btn btn--k btn--s" id="ssm"><span class="btn__label">${DV.sim?'Stop simulation':'Simulate driving (demo)'}</span></button></div>
 <p class="muted" id="shst" style="margin-top:10px">${x.loc?`Last update ${fmtT(x.loc.ts)} (${srcLabel(x.loc.src)}).`:'No position reported yet.'}${DV.share?' Sharing is ON.':' Sharing is off.'}</p></div>
 <div class="map sm" id="dmap2"></div><p class="muted" style="margin-top:8px">Simulated driving moves a marker along the route and is labelled simulated everywhere. It is not real tracking.</p></div></div>`;
 $('#dsel').onchange=()=>{dvStopAll();DV.drv=$('#dsel').value;dvDriverApp()};
 const dav=$('#dav');if(dav)dav.onchange=()=>{x.avail=dav.value;save();dvDriverApp()};
 $('#jobs').onclick=jobClick;$('#shs').onclick=()=>shareToggle();$('#sho').onclick=shareOnce;$('#ssm').onclick=simToggle;
 $$('.sigc').forEach(sigInit);drawDriverMap()}
function jobCard(d){const nx=NEXT[d.status];let acts='';
 if(d.status==='Driver assigned')acts=`<input class="rs" placeholder="Reason (needed to decline)" aria-label="Reason for declining" style="margin-bottom:8px"><div class="row"><button class="btn btn--y btn--s" data-do="accept" data-r="${d.ref}"><span class="btn__label">Accept</span></button><button class="btn btn--k btn--s" data-do="decline" data-r="${d.ref}"><span class="btn__label">Decline</span></button></div>`;
 else if(d.status==='Accepted')acts=`<button class="btn btn--y btn--s" data-do="Collected" data-r="${d.ref}"><span class="btn__label">Mark collected</span></button>`;
 else if(d.status==='Collected')acts=`<button class="btn btn--y btn--s" data-do="In transit" data-r="${d.ref}"><span class="btn__label">Start trip (in transit)</span></button>`;
 else if(d.status==='In transit')acts=`<div class="row"><button class="btn btn--k btn--s" data-do="approach" data-r="${d.ref}"><span class="btn__label">Notify: approaching</span></button><button class="btn btn--y btn--s" data-do="Arrived" data-r="${d.ref}"><span class="btn__label">Mark arrived</span></button></div>`;
 else if(d.status==='Arrived')acts=`<div class="fg" style="margin-top:6px"><div><label>Recipient who received it</label><input class="prn" aria-label="Recipient name" value="${esc(d.recipient)}"></div><div><label>Confirmation type</label><select class="pty" aria-label="Confirmation type"><option>Photo</option><option>Signature</option><option>Delivery code</option><option>Confirmation only</option></select></div>
  <div><label>Photo (optional, demo)</label><input type="file" class="pph" aria-label="Proof of delivery photo" accept="image/*" capture="environment"></div><div><label>Signature</label><canvas class="sig sigc" width="320" height="120" aria-label="Signature pad"></canvas></div><div class="full"><label>Note</label><input class="pno" aria-label="Delivery note"></div></div>
  <p class="muted">Demonstration proof: use synthetic data only and do not capture identity documents. Stored in this browser only (simulated storage); production would use secure private storage.</p><div class="row" style="margin-top:8px"><button class="btn btn--y btn--s" data-do="Delivered" data-r="${d.ref}"><span class="btn__label">Complete delivery</span></button></div>`;
 const fail=['Collected','In transit','Arrived'].includes(d.status)?`<div class="row" style="margin-top:10px"><input class="rs" placeholder="Reason" aria-label="Reason the delivery failed" style="flex:1;min-width:140px"><button class="btn btn--k btn--s" data-do="fail" data-r="${d.ref}"><span class="btn__label">Delivery failed</span></button></div>`:'';
 return`<div class="job" data-job="${d.ref}"><h4>${d.ref} ${dtag(d.status)}</h4><p class="muted">${esc(d.pickup.addr)}<br>to ${esc(d.dest.addr)}</p><p><small class="muted">${esc(d.recipient)} / ${esc(d.phone)} / ${d.type}${d.instructions?' / '+esc(d.instructions):''}</small></p>${acts}${fail}<p class="err jerr"></p></div>`}
async function jobClick(e){const b=e.target.closest('[data-do]');if(!b)return;const d=dget(b.dataset.r),a=b.dataset.do,card=b.closest('.job'),er=$('.jerr',card),rs=$('.rs',card)?$('.rs',card).value:'';let r=null;const who='Driver '+drv(d.driverId).name;
 if(a==='accept')r=dvStep(d,'Accepted',who,'');
 else if(a==='decline'){if(rs.trim().length<3)r='Enter a reason to decline.';else dvDecline(d,rs.trim())}
 else if(a==='approach')dvApproach(d);
 else if(a==='fail')r=dvEnd(d,'Failed',who,rs);
 else if(a==='Delivered'){const rn=$('.prn',card).value.trim(),ty=$('.pty',card).value,f=$('.pph',card).files[0],cv=$('.sigc',card);if(rn.length<2)r='Enter the name of the person who received the delivery.';
  else if(ty==='Signature'&&!cv._drawn)r='Ask the recipient to sign in the signature box.';else if(ty==='Photo'&&!f)r='Add a photo, or choose another confirmation type.';
  else{let photo=null;try{if(f)photo=await smallImage(f)}catch(x){r='Could not read that photo. Try another image.'}if(!r){r=dvStep(d,'Delivered',who,$('.pno',card).value.trim(),{pod:{recipient:rn,type:ty,ts:Date.now(),note:$('.pno',card).value.trim(),photo,signature:ty==='Signature'?cv.toDataURL('image/png'):null}});if(!r)dvStopAll()}}}
 else r=dvStep(d,a,who,'');
 if(r){er.textContent=r;return}dvDriverApp();toast(a==='approach'?'Demo notification created: approaching':'Status updated')}
function sigInit(cv){const c=cv.getContext('2d');c.strokeStyle='#111';c.lineWidth=2;c.lineCap='round';let on=false;const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 cv.onpointerdown=e=>{on=true;cv.setPointerCapture(e.pointerId);const[p,q]=pt(e);c.beginPath();c.moveTo(p,q)};cv.onpointermove=e=>{if(!on)return;const[p,q]=pt(e);c.lineTo(p,q);c.stroke();cv._drawn=true};cv.onpointerup=()=>on=false}
function drawDriverMap(){const x=drv(DV.drv),j=activeJob()||DB.deliveries.find(d=>d.driverId===x.id&&ACTIVE.includes(d.status)),m=mkMap('dmap2',[-26.15,28.05],10);dmapD=m;if(!m)return;const b=[];
 if(j){dot(m,j.pickup,'#FED004','Collection');dot(m,j.dest,'#ffffff','Destination');b.push([j.pickup.lat,j.pickup.lng],[j.dest.lat,j.dest.lng]);route(j.pickup,j.dest).then(rt=>{if(rt&&MAPS.dmap2===m)L.polyline(rt.geo,{color:'#FED004',weight:3,opacity:.6,dashArray:'6 6'}).addTo(m)})}
 if(x.loc){dot(m,x.loc,'#00AEEF','Me, '+srcLabel(x.loc.src)+', '+fmtT(x.loc.ts),9,x.loc.src==='device'?1:.55);b.push([x.loc.lat,x.loc.lng])}
 if(b.length)m.fitBounds(b,{padding:[30,30],maxZoom:14})}
function shareMsg(t,bad){const s=$('#shst');if(s){s.textContent=t;s.className=bad?'err':'muted'}}
function afterLoc(p,src){const j=activeJob();saveLoc(j,p,src);shareMsg(`Last update ${fmtT(Date.now())} (${srcLabel(src)}). ${DV.share?'Sharing is ON.':'Sharing is off.'}`);drawDriverMap();
 if(j&&j.status==='In transit'&&hav(p,j.dest)<1.2)dvApproach(j)}
function shareToggle(){if(DV.share){dvStopAll();dvDriverApp();return}if(!$('#cons').checked)return shareMsg('Please tick the consent box before sharing your location.',1);
 if(!navigator.geolocation)return shareMsg(geoErr({code:0}),1);if(DV.sim){clearInterval(DV.sim.t);DV.sim=null}
 DV.share={last:0,id:navigator.geolocation.watchPosition(pos=>{const n=Date.now();if(n-DV.share.last<8000)return;DV.share.last=n;afterLoc({lat:pos.coords.latitude,lng:pos.coords.longitude,acc:Math.round(pos.coords.accuracy)},'device')},err=>{shareMsg(geoErr(err),1);dvStopAll()},{enableHighAccuracy:true,maximumAge:5000})};
 $('#shs span').textContent='Stop sharing';shareMsg('Sharing is ON. Waiting for the first position...')}
async function shareOnce(){if(!$('#cons').checked)return shareMsg('Please tick the consent box first.',1);shareMsg('Requesting your location...');try{const p=await getPos();afterLoc(p,'device')}catch(e){shareMsg(geoErr(e),1)}}
async function simToggle(){if(DV.sim){clearInterval(DV.sim.t);DV.sim=null;$('#ssm span').textContent='Simulate driving (demo)';shareMsg('Simulation stopped.');return}
 const j=activeJob();if(!j||!['Collected','In transit'].includes(j.status))return shareMsg('Collect the goods and start the trip first. The simulation moves the driver along the route to the destination.',1);
 if(DV.share)dvStopAll();shareMsg('Building a simulated route...');const rt=await route(j.pickup,j.dest);let pts=rt?rt.geo.filter((_,i,a)=>i%Math.max(1,Math.floor(a.length/40))===0):[];
 if(!pts.length){for(let i=0;i<=30;i++)pts.push([j.pickup.lat+(j.dest.lat-j.pickup.lat)*i/30,j.pickup.lng+(j.dest.lng-j.pickup.lng)*i/30])}pts.push([j.dest.lat,j.dest.lng]);let i=0;
 DV.sim={t:setInterval(()=>{if(i>=pts.length){clearInterval(DV.sim.t);DV.sim=null;shareMsg('Simulation finished at the destination. Mark the delivery as arrived.');dvDriverApp();return}
  const p={lat:pts[i][0],lng:pts[i][1]};i++;afterLoc(p,'simulated')},1400)};$('#ssm span').textContent='Stop simulation'}

/* ---------- reports ---------- */
function dvStats(list){const done=list.filter(d=>d.status==='Delivered'),fin=list.filter(d=>CLOSED.includes(d.status)),dur=done.map(d=>{const a=d.events[0],z=[...d.events].reverse().find(e=>e.status==='Delivered');return a&&z?z.ts-a.ts:null}).filter(x=>x!=null&&x>=0);
 return{total:list.length,done:done.length,failed:list.filter(d=>d.status==='Failed').length,cancelled:list.filter(d=>d.status==='Cancelled').length,active:list.filter(d=>ACTIVE.includes(d.status)).length,rate:fin.length?Math.round(done.length/fin.length*100):0,avg:dur.length?dur.reduce((a,b)=>a+b,0)/dur.length:0,rev:done.reduce((s,d)=>s+d.fee,0)}}
const fmtDur=ms=>ms?`${Math.floor(ms/3600000)} h ${Math.round(ms%3600000/60000)} min`:'Not enough data';
const DEMOFLAG='<span class="tag warn">DEMO DATA – NOT LIVE OPERATIONS</span>';
function dvKpiHtml(){const s=dvStats(DB.deliveries);return`<div class="panel"><h4>Delivery KPIs <span style="margin-left:8px">${DEMOFLAG}</span></h4><div class="kpis" style="margin:0"><div class="kpi"><small>Completion rate</small><b>${s.rate}%</b></div><div class="kpi"><small>Average duration</small><b style="font-size:26px">${fmtDur(s.avg)}</b></div><div class="kpi"><small>Failed deliveries</small><b>${s.failed}</b></div><div class="kpi"><small>Active now</small><b>${s.active}</b></div></div></div>`}
function dvFeesHtml(){const ds=DB.deliveries.filter(d=>DB.role!=='vendor'||d.vendorId===DB.vendor);return`<div class="panel"><h4>Delivery fees and payment references</h4><div class="tbl"><table><thead><tr><th>Delivery</th><th>Order</th><th>Fee</th><th>Payment reference</th><th>Status</th></tr></thead><tbody>${ds.map(d=>`<tr><td>${d.ref}</td><td>${d.orderId||'Standalone'}</td><td>${R(d.fee)}</td><td>${d.feePaid?esc(d.feePaid.ref)+' <small class="muted">(simulated)</small>':'<span class="muted">None</span>'}</td><td>${d.feePaid?'<span class="tag ok">Paid (simulated)</span>':'<span class="tag warn">Unpaid</span>'}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">No deliveries yet.</td></tr>'}</tbody></table></div></div>`}
function dvReports(){const s=dvStats(DB.deliveries),dset=DB.dset,by=DSTAT.concat(['Cancelled','Failed']).map(k=>[k,DB.deliveries.filter(d=>d.status===k).length]),mx=Math.max(1,...by.map(x=>x[1]));
 $('#dvc').innerHTML=`<div class="row" style="margin-bottom:10px">${DEMOFLAG}</div><div class="kpis"><div class="kpi"><small>Total deliveries</small><b>${s.total}</b></div><div class="kpi"><small>Completion rate</small><b>${s.rate}%</b></div><div class="kpi"><small>Average duration</small><b style="font-size:26px">${fmtDur(s.avg)}</b></div><div class="kpi"><small>Failed / cancelled</small><b>${s.failed} / ${s.cancelled}</b></div><div class="kpi"><small>Fees on completed</small><b style="font-size:28px">${R(s.rev)}</b></div></div>
 <div class="dgrid"><div class="panel"><h4>Deliveries by status</h4>${bars(by,mx)}</div><div class="panel"><h4>Driver activity</h4><div class="tbl"><table><thead><tr><th>Driver</th><th>Completed</th><th>Failed</th><th>Avg duration</th></tr></thead><tbody>${DB.drivers.map(x=>{const l=DB.deliveries.filter(d=>d.driverId===x.id),t=dvStats(l);return`<tr><td>${esc(x.name)}</td><td>${t.done}</td><td>${t.failed}</td><td>${fmtDur(t.avg)}</td></tr>`}).join('')}</tbody></table></div></div></div>
 <div class="dgrid"><div class="panel"><h4>Delivery fee settings</h4><div class="fg"><div><label for="fm">Fee mode</label><select id="fm"><option value="band" ${dset.mode==='band'?'selected':''}>Distance bands</option><option value="fixed" ${dset.mode==='fixed'?'selected':''}>Fixed fee</option></select></div><div><label for="fx">Fixed fee (R)</label><input id="fx" type="number" min="0" value="${dset.fixed}"></div>
 <div><label for="fe">Express uplift (%)</label><input id="fe" type="number" min="0" max="200" value="${dset.expressUp}"></div><div><label for="fsd">Scheduled discount (%)</label><input id="fsd" type="number" min="0" max="50" value="${dset.schedDisc}"></div></div>
 <p class="muted" style="margin-top:8px">Bands: up to 5 km R45, to 15 km R85, to 30 km R140, then R4 per extra km (indicative quote). Applies to new requests.</p><div class="row" style="margin-top:10px"><button class="btn btn--y btn--s" id="fsv"><span class="btn__label">Save fee settings</span></button></div></div>
 <div class="panel"><h4>Service areas</h4><ul style="padding-left:18px;color:var(--grey-2)">${ZONES.map(z=>`<li>${z.n} (${z.r} km radius)</li>`).join('')}</ul><p class="muted">Requests outside these areas get an indicative long-distance quote.</p><div class="row" style="margin-top:12px"><button class="btn btn--k btn--s" id="csv"><span class="btn__label">Download deliveries (CSV)</span></button></div></div></div>
 <div class="panel"><h4>Issues and disputes</h4>${DB.deliveries.flatMap(d=>(d.issues||[]).map(i=>`<p>${d.ref} / ${fmtT(i.ts)}: ${esc(i.text)}</p>`)).join('')||'<p class="muted">No issues reported.</p>'}</div>`;
 $('#fsv').onclick=()=>{DB.dset={mode:$('#fm').value,fixed:Math.max(0,+$('#fx').value||0),expressUp:Math.min(200,Math.max(0,+$('#fe').value||0)),schedDisc:Math.min(50,Math.max(0,+$('#fsd').value||0))};save();toast('Fee settings saved')};
 $('#csv').onclick=()=>{const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',rows=[['delivery_reference','linked_order','customer_demo_name','recipient_demo_name','collection_address','destination_address','assigned_driver_demo_name','delivery_status','delivery_type','configured_delivery_fee_zar','created_local_browser_time','last_update_local_browser_time']].concat(DB.deliveries.map(d=>[d.ref,d.orderId||'',d.customer,d.recipient,d.pickup.addr,d.dest.addr,d.driverId?drv(d.driverId).name:'',d.status,d.type,d.fee,new Date(d.created).toISOString(),new Date(d.updated).toISOString()]));dvDownload('deliveries-demo.csv',rows.map(r=>r.map(q).join(',')).join('\n'),'text/csv')}}

/* ---------- notifications ---------- */
function dvNotifs(){const list=DB.notifs.slice(0,40);
 $('#dvc').innerHTML=`<div class="demo-note"><b>Not sent</b><span>These are demonstration notifications generated in the app. Events are structured (event name, template, parameters, channels) so they can later be sent through the official WhatsApp Business Platform, an SMS provider and email. No message has been sent.</span></div>${list.map(n=>`<div class="notif"><b>${esc(n.text)}</b> <span class="tag">${n.ref}</span> <small>${fmtT(n.ts)} / channels (future): ${n.channels.join(', ')} / DEMO</small><details><summary class="muted">View event payload</summary><pre>${esc(JSON.stringify({event:n.event,template:n.template,to:{name:n.to.name,phone:maskPhone(n.to.phone)},params:n.params,channels:n.channels,demo:true},null,2))}</pre></details></div>`).join('')||'<p class="muted">No notifications yet.</p>'}`}
