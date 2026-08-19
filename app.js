const LEVELS={"Tidak Kompeten":0,"Dasar":1,"Madya":2,"Utama":3,"Paripurna":4};
const LEVEL_LIST=Object.keys(LEVELS);

// Password akses versi sederhana. Untuk penggunaan produksi di internet,
// autentikasi sebaiknya dipindahkan ke sisi server.
const APP_PASSWORD='AMI2026!';
const AUTH_KEY='amiSimulatorAuthenticated';

const rupiah=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n||0);
const norm=s=>String(s||'').trim().toLocaleLowerCase('id-ID').replace(/\s+/g,' ');
const state={targets:{},items:[],filter:''};
let appInitialized=false;

function showLogin(){
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('appShell').classList.add('hidden');
  setTimeout(()=>document.getElementById('passwordInput')?.focus(),50);
}

function showApp(){
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  if(!appInitialized){
    init();
    appInitialized=true;
  }
}

function setupLogin(){
  const form=document.getElementById('loginForm');
  const input=document.getElementById('passwordInput');
  const error=document.getElementById('loginError');
  const toggle=document.getElementById('togglePassword');

  toggle.addEventListener('click',()=>{
    const visible=input.type==='text';
    input.type=visible?'password':'text';
    toggle.textContent=visible?'Lihat':'Sembunyikan';
    input.focus();
  });

  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(input.value===APP_PASSWORD){
      sessionStorage.setItem(AUTH_KEY,'1');
      error.textContent='';
      input.value='';
      showApp();
    }else{
      error.textContent='Password tidak sesuai.';
      input.select();
    }
  });

  if(sessionStorage.getItem(AUTH_KEY)==='1') showApp();
  else showLogin();
}

function logoutApp(){
  sessionStorage.removeItem(AUTH_KEY);
  showLogin();
}

function init(){
  const root=document.getElementById('competencyGrid');
  COE_DATA.competencies.forEach((c,i)=>{
    state.targets[c]='Tidak Kompeten';
    const card=document.createElement('div'); card.className='comp-card';
    card.innerHTML=`<div class="num">KOMPETENSI ${String(i+1).padStart(2,'0')}</div><div class="name"></div><select class="select" data-comp="${i}">${LEVEL_LIST.map(x=>`<option>${x}</option>`).join('')}</select>`;
    card.querySelector('.name').textContent=c;
    card.querySelector('select').addEventListener('change',e=>{state.targets[c]=e.target.value;calculate();});
    root.appendChild(card);
  });
  document.getElementById('search').addEventListener('input',e=>{state.filter=e.target.value.toLowerCase();renderTable();});
  calculate();
}

function setAll(level){document.querySelectorAll('.select').forEach((s,i)=>{s.value=level;state.targets[COE_DATA.competencies[i]]=level;});calculate();}
function demo(){document.querySelectorAll('.select').forEach((s,i)=>{const v=i<12?'Madya':'Dasar';s.value=v;state.targets[COE_DATA.competencies[i]]=v;});calculate();}
function resetAll(){setAll('Tidak Kompeten');}

function calculate(){
  const map=new Map();
  for(const r of COE_DATA.requirements){
    const target=state.targets[r.competency]||'Tidak Kompeten';
    if((LEVELS[r.strata]||0)>(LEVELS[target]||0)) continue;
    const key=norm(r.equipment);
    if(!map.has(key)) map.set(key,{name:r.equipment,price:0,competencies:new Set(),strata:new Set()});
    const item=map.get(key); item.price=Math.max(item.price,Number(r.price)||0); item.competencies.add(r.competency); item.strata.add(r.strata);
  }
  state.items=[...map.values()].map(x=>({...x,competencies:[...x.competencies],strata:[...x.strata]})).sort((a,b)=>b.price-a.price||a.name.localeCompare(b.name));
  const active=Object.values(state.targets).filter(x=>x!=='Tidak Kompeten').length;
  const total=state.items.reduce((s,x)=>s+x.price,0);
  document.getElementById('activeCount').textContent=active;
  document.getElementById('equipmentCount').textContent=state.items.length;
  document.getElementById('investment').textContent=rupiah(total);
  document.getElementById('coverage').textContent=active?`${Math.round(active/24*100)}% dari 24 kompetensi`:'Belum ada target';
  renderStrata(); renderTable();
}

function renderStrata(){
  const counts={}; LEVEL_LIST.forEach(x=>counts[x]=0); Object.values(state.targets).forEach(x=>counts[x]++);
  const el=document.getElementById('strataBars'); el.innerHTML='';
  LEVEL_LIST.forEach(x=>{const row=document.createElement('div');row.className='bar-row';row.innerHTML=`<strong>${x}</strong><div class="track"><div class="fill" style="width:${counts[x]/24*100}%"></div></div><b>${counts[x]}</b>`;el.appendChild(row);});
}

function renderTable(){
  const body=document.getElementById('resultBody'); body.innerHTML='';
  const q=state.filter;
  const items=state.items.filter(x=>!q||x.name.toLowerCase().includes(q)||x.competencies.join(' ').toLowerCase().includes(q));
  document.getElementById('visibleCount').textContent=`${items.length} alat`;
  if(!items.length){body.innerHTML='<tr><td colspan="6" class="empty">Belum ada alat yang ditampilkan.</td></tr>';return;}
  items.forEach((x,i)=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${i+1}</td><td><strong></strong></td><td class="money">1</td><td class="money">${rupiah(x.price)}</td><td class="money">${rupiah(x.price)}</td><td></td>`;
    tr.children[1].querySelector('strong').textContent=x.name;
    const tags=x.competencies.map(c=>{const s=document.createElement('span');s.className='tag';s.textContent=c;return s;}); tags.forEach(s=>tr.children[5].appendChild(s));
    body.appendChild(tr);
  });
}

function csvCell(v){v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function exportCSV(){
  if(!state.items.length){alert('Pilih minimal satu target kompetensi terlebih dahulu.');return;}
  const rows=[['No','Nama Alat','Jumlah','Harga Satuan','Total','Mendukung Kompetensi']];
  state.items.forEach((x,i)=>rows.push([i+1,x.name,1,Math.round(x.price),Math.round(x.price),x.competencies.join('; ')]));
  const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\n')],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='estimasi_investasi_rumah_sakit_berbasis_kompetensi.csv';a.click();URL.revokeObjectURL(a.href);
}
function printReport(){window.print();}
window.addEventListener('DOMContentLoaded',setupLogin);
