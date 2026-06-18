const items = [
  'In-cab checks and warning lights','Mirrors / cameras / glass','Wipers and washers','Horn','Steering','Brakes and air build-up','Lights and marker lamps','Tyres and wheel nuts','Bodywork and wings','Fuel / oil / AdBlue leaks','Coupling / trailer connections','Load security','Number plates','Height indicator'
];
const store = {
  get checks(){return JSON.parse(localStorage.getItem('checks')||'[]')},
  set checks(v){localStorage.setItem('checks', JSON.stringify(v))},
  get diary(){return JSON.parse(localStorage.getItem('diary')||'[]')},
  set diary(v){localStorage.setItem('diary', JSON.stringify(v))},
  get vehicles(){return JSON.parse(localStorage.getItem('vehicles')||'[]')},
  set vehicles(v){localStorage.setItem('vehicles', JSON.stringify(v))}
};
function today(){return new Date().toISOString().slice(0,10)}
document.querySelectorAll('input[type=date]').forEach(i=>i.value=today());
const checklist = document.getElementById('checklist');
items.forEach((text,i)=>{ checklist.insertAdjacentHTML('beforeend', `<label class="checkItem"><input type="checkbox" name="item${i}" checked><span>${text}</span></label>`); });

document.querySelectorAll('nav button').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('nav button,.page').forEach(x=>x.classList.remove('active'));btn.classList.add('active');document.getElementById(btn.dataset.page).classList.add('active');render();});
function data(form){return Object.fromEntries(new FormData(form).entries())}
document.getElementById('checkForm').onsubmit=e=>{e.preventDefault();const d=data(e.target);const failed=items.filter((_,i)=>!e.target[`item${i}`].checked);store.checks=[{id:Date.now(),...d,failed,created:new Date().toISOString()},...store.checks];alert(failed.length?'Saved with defects marked':'Saved as nil defects');e.target.reset();document.querySelectorAll('#checkForm input[type=date]').forEach(i=>i.value=today());document.querySelectorAll('#checkForm input[type=checkbox]').forEach(i=>i.checked=true);render();};
document.getElementById('diaryForm').onsubmit=e=>{e.preventDefault();store.diary=[{id:Date.now(),...data(e.target),created:new Date().toISOString()},...store.diary];alert('Diary entry saved');e.target.reset();document.querySelector('#diaryForm input[type=date]').value=today();render();};
document.getElementById('vehicleForm').onsubmit=e=>{e.preventDefault();store.vehicles=[{id:Date.now(),...data(e.target)},...store.vehicles];e.target.reset();render();};
document.getElementById('clearBtn').onclick=()=>{if(confirm('Clear all local test data?')){localStorage.clear();render();}};
document.getElementById('exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({checks:store.checks,diary:store.diary,vehicles:store.vehicles},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hgv-diary-backup.json';a.click();};
function render(){
  vehicleList.innerHTML=store.vehicles.map(v=>`<div class="card"><h4>${esc(v.reg)}</h4><div>${esc(v.model||'')}</div><div class="muted">Height: ${esc(v.height||'-')}</div></div>`).join('')||'<p class="muted">No vehicles yet.</p>';
  checksList.innerHTML=store.checks.map(c=>`<div class="card"><h4>${esc(c.date)} — ${esc(c.vehicle)}</h4><div>Driver: ${esc(c.driver)}</div><div>Mileage: ${esc(c.mileage||'-')}</div><div class="${c.failed.length?'bad':'good'}">${c.failed.length?c.failed.length+' defect item(s)':'Nil defects'}</div>${c.failed.length?'<ul>'+c.failed.map(f=>`<li>${esc(f)}</li>`).join('')+'</ul>':''}<p>${esc(c.notes||'')}</p></div>`).join('')||'<p class="muted">No checks saved.</p>';
  diaryList.innerHTML=store.diary.map(d=>`<div class="card"><h4>${esc(d.date)} — ${esc(d.start)} to ${esc(d.finish)}</h4><div>Vehicle: ${esc(d.vehicle||'-')} Trailer: ${esc(d.trailer||'-')}</div><div>Job: ${esc(d.job||'-')}</div><div>Loads: ${esc(d.loads||'0')} Waiting: ${esc(d.waiting||'-')} Breaks: ${esc(d.breaks||'-')}</div><p>${esc(d.notes||'')}</p></div>`).join('')||'<p class="muted">No diary entries saved.</p>';
}
function esc(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));}
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});}render();
