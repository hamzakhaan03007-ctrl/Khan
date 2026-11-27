/* FaceAttend Pro front-end starter.
   Demo records use localStorage. No biometric face matching is implemented here. */
(() => {
  'use strict';
  const KEY='faceattend-pro-v1', $=id=>document.getElementById(id);
  const today=()=>new Date().toLocaleDateString('en-CA');
  const now=()=>new Date().toTimeString().slice(0,5);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const initials=s=>String(s||'?').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  const seed={office:'My Office',late:'09:15',employees:[
    {id:'EMP-001',name:'Ayesha Khan',dept:'Administration',shift:'09:00 AM – 05:00 PM',active:true},
    {id:'EMP-002',name:'Ali Raza',dept:'Finance',shift:'09:00 AM – 05:00 PM',active:true},
    {id:'EMP-003',name:'Sara Ahmed',dept:'Human Resources',shift:'09:00 AM – 05:00 PM',active:true},
    {id:'EMP-004',name:'Usman Malik',dept:'Operations',shift:'09:00 AM – 05:00 PM',active:true}
  ],records:[]};
  let db; try{db=JSON.parse(localStorage.getItem(KEY))||JSON.parse(JSON.stringify(seed))}catch{db=JSON.parse(JSON.stringify(seed))}
  let cameraStream=null;
  const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
  const time=t=>t?new Date('2000-01-01T'+t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'—';
  const late=t=>!!t&&t>=db.late;
  const getRecord=(id,date=today())=>db.records.find(r=>r.id===id&&r.date===date);
  const hours=r=>{if(!r.in||!r.out)return '—';let n=Math.max(0,(new Date('2000-01-01T'+r.out)-new Date('2000-01-01T'+r.in))/60000);return Math.floor(n/60)+'h '+Math.round(n%60)+'m'};
  const status=r=>!r?.in?['Absent','absent']:late(r.in)?['Late','late']:['Present','present'];
  const empCell=e=>`<div class="emp"><span class="emp-avatar">${esc(initials(e.name))}</span><span><b>${esc(e.name)}</b><small>${esc(e.dept)}</small></span></div>`;
  const pill=(s,c)=>`<span class="pill ${c}">${s}</span>`;
  function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.remove('show'),2500)}
  function render(){
    $('todayText').textContent=new Date().toLocaleDateString([],{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    $('year').textContent=new Date().getFullYear();$('officeName').value=db.office;$('lateTime').value=db.late;
    const active=db.employees.filter(e=>e.active), rec=db.records.filter(r=>r.date===today()&&r.in), count=rec.length;
    $('totalEmployees').textContent=active.length;$('presentToday').textContent=count;
    $('lateToday').textContent=rec.filter(r=>late(r.in)).length;$('absentToday').textContent=Math.max(0,active.length-count);
    $('presentPercent').textContent=(active.length?Math.round(count/active.length*100):0)+'% of your team';
    renderDashboard();renderEmployees();renderAttendance();renderReports();
  }
  function renderDashboard(){
    let list=db.records.filter(r=>r.date===today()&&r.in).slice().sort((a,b)=>a.in.localeCompare(b.in)).slice(0,7);
    $('dashboardRows').innerHTML=list.map(r=>{let e=db.employees.find(x=>x.id===r.id);if(!e)return '';let [s,c]=status(r);return `<tr><td>${empCell(e)}</td><td>${time(r.in)}</td><td>${time(r.out)}</td><td>${pill(s,c)}</td></tr>`}).join('');
    $('dashboardEmpty').classList.toggle('hidden',list.length>0);
  }
  function renderEmployees(){
    let q=$('employeeSearch').value.toLowerCase(),list=db.employees.filter(e=>(e.name+' '+e.id+' '+e.dept).toLowerCase().includes(q));
    $('employeeCount').textContent=list.length+' employees';
    $('employeeRows').innerHTML=list.map(e=>`<tr><td>${empCell(e)}</td><td>${esc(e.id)}</td><td>${esc(e.dept)}</td><td>${esc(e.shift)}</td><td>${pill(e.active?'Active':'Inactive',e.active?'active':'inactive')}</td><td><button class="link-btn" data-edit="${esc(e.id)}">Edit</button></td></tr>`).join('');
    $('employeeEmpty').classList.toggle('hidden',list.length>0);
  }
  function renderAttendance(){
    let q=$('attendanceSearch').value.toLowerCase(),d=$('filterDate').value||today();
    let list=db.records.filter(r=>r.date===d).filter(r=>{let e=db.employees.find(x=>x.id===r.id);return e&&(e.name+' '+e.id+' '+e.dept).toLowerCase().includes(q)});
    $('attendanceCount').textContent=list.length+' records';
    $('attendanceRows').innerHTML=list.map(r=>{let e=db.employees.find(x=>x.id===r.id);if(!e)return '';let [s,c]=status(r);return `<tr><td>${esc(r.date)}</td><td>${empCell(e)}</td><td>${time(r.in)}</td><td>${time(r.out)}</td><td>${hours(r)}</td><td>${pill(s,c)}</td></tr>`}).join('');
    $('attendanceEmpty').classList.toggle('hidden',list.length>0);
  }
  function renderReports(){
    let month=today().slice(0,7),list=db.records.filter(r=>r.date.startsWith(month)&&r.in),done=list.filter(r=>r.out);
    let mins=done.reduce((n,r)=>n+Math.max(0,(new Date('2000-01-01T'+r.out)-new Date('2000-01-01T'+r.in))/60000),0);
    $('monthRecords').textContent=list.length;$('onTime').textContent=list.filter(r=>!late(r.in)).length;$('monthLate').textContent=list.filter(r=>late(r.in)).length;$('averageHours').textContent=done.length?(mins/done.length/60).toFixed(1)+'h':'0h';
    let html='';for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);let key=d.toLocaleDateString('en-CA'),n=db.records.filter(r=>r.date===key&&r.in).length,h=Math.max(3,n/Math.max(1,db.employees.length)*135);html+=`<div class="bar-col"><small>${n}</small><div class="bar" style="height:${h}px"></div><small>${d.toLocaleDateString([],{weekday:'short'})}</small></div>`}$('chart').innerHTML=html;
  }
  function go(page){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('crumbName').textContent=page[0].toUpperCase()+page.slice(1);$('sidebar').classList.remove('open');render()}
  function modal(title,body){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;$('overlay').classList.remove('hidden')}
  function stopCamera(){if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null}}
  function closeModal(){stopCamera();$('overlay').classList.add('hidden');$('modalBody').innerHTML=''}
  function employeeForm(existing){
    let e=existing||{id:'',name:'',dept:'',shift:'09:00 AM – 05:00 PM',active:true};
    modal(existing?'Edit employee':'Add employee',`<form class="form" id="employeeForm">
      <label>Employee ID<input name="id" required maxlength="20" value="${esc(e.id)}" ${existing?'readonly':''} placeholder="EMP-005"></label>
      <label>Full name<input name="name" required maxlength="70" value="${esc(e.name)}" placeholder="Employee name"></label>
      <label>Department<input name="dept" required maxlength="50" value="${esc(e.dept)}" placeholder="Department"></label>
      <label>Shift<input name="shift" required maxlength="60" value="${esc(e.shift)}"></label>
      <div class="form-actions"><button type="button" class="secondary-btn" id="cancel">Cancel</button><button class="primary-btn">Save employee</button></div></form>`);
    $('cancel').onclick=closeModal;$('employeeForm').onsubmit=ev=>{ev.preventDefault();let f=new FormData(ev.target),obj={id:String(f.get('id')).trim().toUpperCase(),name:String(f.get('name')).trim(),dept:String(f.get('dept')).trim(),shift:String(f.get('shift')).trim(),active:e.active};if(!existing&&db.employees.some(x=>x.id===obj.id)){toast('This employee ID already exists.');return}if(existing)Object.assign(existing,obj);else db.employees.push(obj);save();closeModal();render();toast('Employee saved successfully.')};
  }
  function attendanceForm(){
    let options=db.employees.filter(e=>e.active).map(e=>`<option value="${esc(e.id)}">${esc(e.name)} — ${esc(e.id)}</option>`).join('');
    if(!options){toast('Please add an active employee first.');return}
    modal('Mark attendance',`<form class="form" id="attendanceForm"><label>Employee<select name="id">${options}</select></label><label>Action<select name="action"><option value="in">Check in</option><option value="out">Check out</option></select></label><p class="camera-info">Manual attendance is available in this front-end starter. Face verification is not implemented yet.</p><div class="form-actions"><button type="button" class="secondary-btn" id="cancel">Cancel</button><button class="primary-btn">Save attendance</button></div></form>`);
    $('cancel').onclick=closeModal;$('attendanceForm').onsubmit=ev=>{ev.preventDefault();let f=new FormData(ev.target),id=f.get('id'),action=f.get('action'),r=getRecord(id)||{id,date:today(),in:'',out:''};if(action==='in'){if(r.in){toast('Already checked in today.');return}r.in=now()}else{if(!r.in){toast('Check in before check out.');return}if(r.out){toast('Already checked out today.');return}r.out=now()}if(!db.records.includes(r))db.records.push(r);save();closeModal();render();toast(action==='in'?'Check-in saved.':'Check-out saved.')};
  }
  async function cameraPreview(){
    modal('Camera preview',`<video class="camera-video" id="cameraVideo" autoplay playsinline muted></video><p class="camera-info">This only tests camera permission. It does not identify a person, capture a photo, or save biometric information. Camera access requires HTTPS or localhost.</p><div class="form-actions"><button class="primary-btn" id="cameraDone">Close</button></div>`);
    $('cameraDone').onclick=closeModal;
    try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera API unavailable. Open this site over HTTPS.');cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});let v=$('cameraVideo');if(v)v.srcObject=cameraStream;else stopCamera()}catch(e){let v=$('cameraVideo');if(v)v.insertAdjacentHTML('afterend',`<p class="camera-info">Camera error: ${esc(e.message)}</p>`)}
  }
  function exportCSV(){
    let rows=db.records.map(r=>{let e=db.employees.find(x=>x.id===r.id)||{};return {date:r.date,employee_id:r.id,employee:e.name||'',department:e.dept||'',check_in:r.in,check_out:r.out,work_hours:hours(r),status:status(r)[0]}});
    if(!rows.length){toast('No attendance records to export.');return}
    let keys=Object.keys(rows[0]),csv=[keys.join(','),...rows.map(r=>keys.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
    let url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='faceattend-attendance.csv';a.click();URL.revokeObjectURL(url);toast('CSV report downloaded.');
  }
  document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>go(b.dataset.page));
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  $('menuBtn').onclick=()=>$('sidebar').classList.toggle('open');
  $('quickMark').onclick=$('markAttendance').onclick=attendanceForm;
  $('quickEmployee').onclick=$('addEmployee').onclick=()=>employeeForm();
  $('quickCamera').onclick=cameraPreview;$('quickExport').onclick=$('downloadReport').onclick=exportCSV;
  $('employeeSearch').oninput=renderEmployees;$('attendanceSearch').oninput=renderAttendance;
  $('filterDate').value=today();$('filterDate').onchange=renderAttendance;
  $('employeeRows').onclick=e=>{let id=e.target.dataset.edit;if(id)employeeForm(db.employees.find(x=>x.id===id))};
  $('closeModal').onclick=closeModal;$('overlay').onclick=e=>{if(e.target===$('overlay'))closeModal()};
  $('saveSettings').onclick=()=>{db.office=$('officeName').value.trim()||'My Office';db.late=$('lateTime').value||'09:15';save();render();toast('Settings saved.')};
  $('resetData').onclick=()=>{if(confirm('Delete all demo data saved in this browser?')){db=JSON.parse(JSON.stringify(seed));save();render();toast('Demo data reset.')}};
  render();
})();