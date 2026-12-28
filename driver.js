// Driver verification (prototype: data stays in memory only)
let driverStatus='none';
$('.nav-links').insertAdjacentHTML('beforeend','<button class="nav-link driver-only hidden" data-page="verify"><span>✓</span> حسابي كسائق</button>');
const inp=(label,name,attrs='')=>`<div><label>${label}</label><input name="${name}" required ${attrs}></div>`;
const file=(label,name)=>`<div class="upload"><label>${label}</label><input name="${name}" type="file" accept="image/*" required><img hidden alt=""></div>`;
const grid=(...x)=>`<div class="form-grid">${x.join('')}</div>`;
$('.footer').insertAdjacentHTML('beforebegin',`<section class="page" id="page-verify"><div class="page-intro"><div><h1>إنشاء حساب سائق</h1><p class="muted">بتملى بياناتك مرة واحدة بس.</p></div></div><div class="panel v-status" id="vStatus"></div><form class="panel modal-form" id="verifyForm">
<h3>البيانات الشخصية</h3>${grid(inp('الاسم بالكامل','name'),inp('رقم الموبايل','phone','inputmode="tel" pattern="01[0125][0-9]{8}" maxlength="11"'))}${grid(inp('الرقم القومي (14 رقم)','nid','inputmode="numeric" pattern="[23][0-9]{13}" maxlength="14"'),file('صورة شخصية سيلفي','selfie'))}${grid(file('البطاقة - الوجه','idFront'),file('البطاقة - الظهر','idBack'))}
<h3>رخصة القيادة</h3>${grid(inp('تاريخ انتهاء رخصة القيادة','dlExp','type="date"'),file('صورة رخصة القيادة','dl'))}
<h3>بيانات العربية</h3>${grid(inp('حروف لوحة العربية','plateL','maxlength="5" placeholder="أ ب ج"'),inp('أرقام اللوحة','plateN','inputmode="numeric" pattern="[0-9]{3,4}" maxlength="4"'))}${grid(inp('نوع وموديل العربية','model'),inp('سنة الصنع','year','type="number" min="1990" max="2027"'))}${grid(inp('لون العربية','color'),inp('تاريخ انتهاء رخصة العربية','carExp','type="date"'))}${grid(file('صورة رخصة العربية','carLic'),file('صورة العربية وظاهر فيها اللوحة','carPhoto'))}${file('صحيفة الحالة الجنائية (فيش)','record')}
<button class="btn btn-primary" type="submit">إنشاء الحساب</button></form></section>`);
titles.verify='حسابي كسائق';
const vText={none:'حالة الحساب: غير موثق',review:'حالة الحساب: قيد المراجعة',ok:'حالة الحساب: سائق موثق ✓'};
function renderStatus(){$('#vStatus').innerHTML=`<b>${vText[driverStatus]}</b>`+(driverStatus==='review'?' <button class="mini-action" id="demoApprove">محاكاة موافقة الإدارة</button>':'');$('#verifyForm').classList.toggle('hidden',driverStatus!=='none');const b=$('#demoApprove');if(b)b.onclick=()=>{driverStatus='ok';renderStatus()}}
$('[data-page=verify]').onclick=()=>navigate('verify');
$('#verifyForm').addEventListener('change',e=>{if(e.target.type!=='file')return;const img=e.target.nextElementSibling,f=e.target.files[0];img.hidden=!f;if(f)img.src=URL.createObjectURL(f)});
$('#verifyForm').onsubmit=e=>{e.preventDefault();const today=new Date().toISOString().slice(0,10),f=e.target;if(f.dlExp.value<=today||f.carExp.value<=today){showToast('الرخصة منتهية، جددها الأول');return}driverStatus='review';renderStatus();showToast('تم إرسال بياناتك للمراجعة')};
const publish=openAddTrip;$('#addTripBtn').onclick=()=>{if(driverStatus==='ok')return publish();showToast('وثّق حسابك الأول');navigate('verify')};
const baseRole=setRole;setRole=next=>{baseRole(next);if(next==='passenger'&&currentPage==='verify')navigate('home')};
renderStatus();

// Saved driver account (no ID numbers or photos are stored) + saved trips
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let account=load('mxAccount');
trips.unshift(...(load('mxTrips')||[]));
if(account)driverStatus=account.status;
const submitAccount=$('#verifyForm').onsubmit;
$('#verifyForm').onsubmit=e=>{submitAccount(e);if(driverStatus==='review'){account={name:e.target.elements.name.value.replace(/[<>&"']/g,''),status:'review'};save('mxAccount',account)}};
const baseStatus=renderStatus;
renderStatus=()=>{baseStatus();const b=$('#demoApprove');if(b)b.onclick=()=>{driverStatus='ok';if(account){account.status='ok';save('mxAccount',account)}renderStatus()};updateFab()};
document.body.insertAdjacentHTML('beforeend','<button class="fab driver-only hidden" id="fab"></button>');
function updateFab(){const f=$('#fab');if(f)f.textContent=driverStatus==='ok'?'＋ رحلة جديدة':driverStatus==='review'?'حسابك قيد المراجعة':'إنشاء حساب سائق'}
function newTrip(){if(driverStatus!=='ok'){navigate('verify');return}publish();$('#newTripForm').addEventListener('submit',e=>{const t=trips[0];if(account)t.driver=account.name;save('mxTrips',trips.filter(x=>x.id>1e12));navigate('manage');renderDriverTrips();renderHome();$('#driverTripList').firstElementChild.classList.add('new-trip')})}
$('#fab').onclick=newTrip;$('#addTripBtn').classList.add('hidden');
$$('[data-goto=manage].btn-primary').forEach(b=>b.classList.add('gone'));
renderStatus();renderHome();renderTrips();renderDriverTrips();

// Driver sees only their own trips
const mine=()=>trips.filter(t=>t.id>1e12);
const noTrips='<div class="empty-state">لسه مفيش رحلات. دوس على الزرار اللي تحت.</div>';
const row=t=>`<div class="driver-trip"><div><b>${t.from} ← ${t.to}</b><small>${t.time} · ${t.vehicle} · ${t.price}</small></div><div><b>${t.seats} مقاعد</b></div><button class="mini-action" onclick="showTripDetails(${t.id})">التفاصيل</button></div>`;
renderDriverTrips=()=>{const m=mine();$('#driverTripList').innerHTML=m.map(row).join('')||noTrips;const n=$$('#page-manage .stat-card strong');n[0].textContent=m.length;n[1].textContent=0;n[2].textContent=m.reduce((s,t)=>s+t.seats,0)};
const passengerHome=renderHome;
renderHome=()=>{passengerHome();const d=role==='driver';document.body.classList.toggle('is-driver',d);if(d){$('#homeTrips').innerHTML=mine().map(row).join('')||noTrips;$('#activityTitle').textContent='رحلاتي'}renderDriverTrips()};
renderRequests=()=>{$('#requestsList').innerHTML='<div class="empty-state">لا توجد طلبات حالياً.</div>'};
const go=navigate;navigate=p=>{go(p);document.body.classList.toggle('on-verify',currentPage==='verify')};
$$('.nav-link').forEach(b=>b.onclick=null);$('[data-page=verify]').onclick=()=>navigate('verify');
// Account is active right away in this demo
const review=$('#verifyForm').onsubmit;
$('#verifyForm').onsubmit=e=>{review(e);if(driverStatus==='review'){$('#demoApprove').click();navigate('manage');showToast('حسابك جاهز، ضيف أول رحلة')}};
if(driverStatus==='review'){$('#demoApprove').click()}
renderHome();

// Finish a trip, then open the new-trip form
const active=()=>mine().filter(t=>!t.done);
const doneRow=t=>t.done?row(t).replace(/<button.*<\/button>/,'<small>انتهت ✓</small>'):row(t).replace('<button','<button class="btn btn-primary" onclick="finishTrip('+t.id+')">خلصت الرحلة</button><button');
function finishTrip(id){const t=trips.find(x=>x.id===id);if(!t)return;t.done=true;t.seats=0;t.status='انتهت';save('mxTrips',mine());renderHome();newTrip();showToast('خلصت الرحلة، تقدر تفتح واحدة جديدة')}
const baseTrips=renderDriverTrips;
renderDriverTrips=()=>{baseTrips();const m=mine();$('#driverTripList').innerHTML=[...active(),...m.filter(t=>t.done)].map(doneRow).join('')||noTrips;$$('#page-manage .stat-card strong')[0].textContent=active().length};
const baseHome=renderHome;
renderHome=()=>{baseHome();if(role==='driver')$('#homeTrips').innerHTML=active().map(doneRow).join('')||noTrips};
renderHome();

// "Set up a trip" button under create account + open-trip notification
$('#verifyForm').insertAdjacentHTML('afterend','<button type="button" class="btn btn-primary" id="setupBtn" style="width:100%;margin-top:12px">إعداد رحلة</button>');
updateFab=()=>{$('#fab').textContent=driverStatus==='ok'?'إعداد رحلة':'إنشاء حساب سائق'};
const openTrip=newTrip;
newTrip=()=>{if(driverStatus!=='ok'){showToast('اعمل الحساب الأول');navigate('verify');return}openTrip();$('#modalTitle').textContent='إعداد رحلة';
$('#newTripForm').addEventListener('submit',()=>{const t=trips[0];notifications.unshift({title:'رحلتك مفتوحة دلوقتي',text:`${t.from} ← ${t.to} · ${t.price}`,time:'الآن',icon:'✓',unread:true});renderNotifications();showToast('رحلتك مفتوحة دلوقتي')})};
$('#setupBtn').onclick=$('#fab').onclick=()=>newTrip();
updateFab();

// Full trip form: where the driver is coming from + trip requirements
const basicTrip=newTrip;
newTrip=()=>{basicTrip();const f=$('#newTripForm');if(!f||$('#modalTitle').textContent!=='إعداد رحلة'||f.elements.current)return;
f.insertAdjacentHTML('afterbegin',inp('إنت جاي منين؟ (مكانك دلوقتي)','current'));
f.querySelector('[type=submit]').insertAdjacentHTML('beforebegin',grid(inp('تاريخ الرحلة','date',`type="date" min="${new Date().toLocaleDateString('en-CA')}"`),inp('نقطة التجمع للركاب','meet'))+inp('رقم الموبايل للتواصل','mobile','inputmode="tel" pattern="01[0125][0-9]{8}" maxlength="11"')+'<div><label>محطات في الطريق (اختياري)</label><input name="stops"></div><div><label>ملاحظات للركاب (اختياري)</label><textarea name="notes" rows="2"></textarea></div>');
f.addEventListener('submit',()=>{const t=trips[0];['current','date','meet','mobile','stops','notes'].forEach(k=>t[k]=f.elements[k].value.replace(/[<>]/g,''));save('mxTrips',mine())})};
const basicDetails=showTripDetails;
showTripDetails=id=>{basicDetails(id);const t=trips.find(x=>x.id===id);if(!t||!t.meet)return;$('#modalBody .modal-form').insertAdjacentHTML('beforeend',[['جاي من','current'],['التاريخ','date'],['نقطة التجمع','meet'],['الموبايل','mobile'],['المحطات','stops'],['ملاحظات','notes']].filter(x=>t[x[1]]).map(x=>`<p><b>${x[0]}:</b> ${t[x[1]]}</p>`).join(''))};

// Without an account: show a clear message instead of a small toast
const tripForm=newTrip;
newTrip=()=>{if(driverStatus==='ok')return tripForm();
openModal('لازم تعمل حساب الأول','<div class="modal-form"><p>فورم الرحلة بيفتح بعد إنشاء حساب السائق.</p><button class="btn btn-primary" id="goAccount">املى بيانات الحساب</button><button class="btn btn-outline" id="demoAccount">تجربة سريعة بحساب وهمي</button></div>');
$('#goAccount').onclick=()=>{closeModal();navigate('verify');$('#verifyForm').scrollIntoView();$('#verifyForm').elements.name.focus()};
$('#demoAccount').onclick=()=>{driverStatus='ok';account={name:'سائق تجريبي',status:'ok'};save('mxAccount',account);renderStatus();closeModal();tripForm()}};
