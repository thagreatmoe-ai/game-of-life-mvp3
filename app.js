
// ===== State / Storage =====
const storage={key:'gol_skin_v1',get(){try{return JSON.parse(localStorage.getItem(this.key))||null}catch{return null}},set(v){localStorage.setItem(this.key,JSON.stringify(v))}};
const defaultState=()=>({user:{xp:0,level:1,tokens:0},settings:{accent:'#4CA3FF',radius:'18px',autoWeek:false,autoMonth:false},tasks:[
  {id:'task1',name:'Eat a healthy meal',skill:'selfcare',cadence:'daily',base:40,done:false},
  {id:'task2',name:'Deep Work (60m)',skill:'working',cadence:'daily',base:100,done:false}
],log:{days:[],weeks:[],months:[]}});
let state=storage.get()||defaultState();

// ===== Helpers =====
const $=id=>document.getElementById(id);
function todayStr(){return new Date().toISOString().slice(0,10)}
function setTheme(){document.documentElement.style.setProperty('--accent',state.settings.accent);document.documentElement.style.setProperty('--radius',state.settings.radius)}
function save(){storage.set(state);updateHeader();renderToday();renderChallenges();renderStats();renderExplore();renderProfile()}
function updateHeader(){ $('screenTitle').textContent=document.querySelector('.section.active')?.id || 'Today';}

// ===== Navigation (Bottom bar) =====
document.querySelectorAll('.bbtn').forEach(b=>b.addEventListener('click',()=>activate(b.dataset.nav)));
function activate(name){
  document.querySelectorAll('.bbtn').forEach(x=>x.classList.toggle('active',x.dataset.nav===name));
  document.querySelectorAll('.section').forEach(s=>s.classList.toggle('active',s.id===name));
  updateHeader();
}
$('fab').addEventListener('click',()=>{
  const nm=prompt('New task name'); if(!nm) return;
  state.tasks.push({id:'t_'+Date.now(),name:nm,skill:'routine',cadence:'daily',base:20,done:false}); save();
});

// ===== Calendar strip =====
function renderCalendar(){
  const c=$('calendarStrip'); c.innerHTML='';
  const today=new Date(); for(let i=-3;i<=3;i++){ const d=new Date(today); d.setDate(today.getDate()+i);
    const day=d.toLocaleDateString(undefined,{weekday:'short'}).toUpperCase().slice(0,2);
    const el=document.createElement('div'); el.className='cal-day'+(i===0?' active':''); el.innerHTML=`<div class="small">${day}</div><div>${d.getDate()}</div>`; c.appendChild(el);
  }
}

// ===== Today =====
function renderToday(){
  const wrap=$('todayContent'); wrap.innerHTML='';
  state.tasks.forEach(t=>{
    const card=document.createElement('div'); card.className='card';
    card.innerHTML=`<div class="row"><div style="width:8px;height:8px;background:${state.settings.accent};border-radius:50%"></div><div style="font-weight:700">${t.name}</div><div class="right small">0/1 times</div></div>
      <div class="row"><label class="small"><input type="checkbox" ${t.done?'checked':''}/> Mark done</label>
        <button class="button ghost">Details</button></div>`;
    const cb=card.querySelector('input'); cb.addEventListener('change',()=>{t.done=cb.checked; if(cb.checked){ state.user.xp+=t.base; if(Math.random()<0.3) state.user.tokens+=1; } save(); });
    wrap.appendChild(card);
  });
}

// ===== Challenges (mock demo) =====
const sampleChallenges=[
  {id:'c1',title:'Green Living Challenge',status:'Open',joined:24,endsIn: 60*60*24},
  {id:'c2',title:'Mindfulness Challenge',status:'Open',joined:0,endsIn: 60*60*44},
  {id:'c3',title:'Journaling Challenge',status:'Soon',joined:0,endsIn: 60*60*48}
];
function renderChallenges(){
  const wrap=$('challengesContent'); wrap.innerHTML='';
  sampleChallenges.forEach(c=>{
    const card=document.createElement('div'); card.className='card';
    const btn = c.status==='Open' ? `<button class="button">Join Now</button>` : `<button class="button" style="background:var(--accent2);color:black">Notify Me</button>`;
    card.innerHTML=`<div class="small">Real-Time 7-day Challenge</div><div style="font-weight:700;margin:6px 0">${c.title}</div>
      <div class="row"><span class="badge">${c.status}</span><span class="badge">${c.joined} joined</span><span class="badge" data-count="${c.endsIn}"></span><span class="right">${btn}</span></div>`;
    wrap.appendChild(card);
  });
  // countdown
  const tick=()=>{
    document.querySelectorAll('[data-count]').forEach(el=>{
      let s=parseInt(el.getAttribute('data-count'),10); if(s<=0){el.textContent='0:00';return}
      const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60; el.textContent=`${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`; s--; el.setAttribute('data-count',s);
    })
  };
  tick(); setInterval(tick,1000);
}

// ===== Ring chart & streak bar (simple canvas) =====
function drawRing(el,percent){
  el.innerHTML=''; const cnv=document.createElement('canvas'); cnv.width=380; cnv.height=160; el.appendChild(cnv);
  const ctx=cnv.getContext('2d'); const cx=80, cy=80, r=60;
  ctx.lineWidth=14; ctx.strokeStyle='#232734'; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent'); ctx.beginPath(); ctx.arc(cx,cy,r,-Math.PI/2, -Math.PI/2 + Math.PI*2*percent); ctx.stroke();
  ctx.fillStyle='#cfd6ea'; ctx.font='20px -apple-system,Arial'; ctx.fillText(Math.round(percent*100)+'%', cx-18, cy+6);
}
function drawBars(el,values){
  el.innerHTML=''; const cnv=document.createElement('canvas'); cnv.width=380; cnv.height=160; el.appendChild(cnv);
  const ctx=cnv.getContext('2d'); const w=30, gap=20, base=140; ctx.fillStyle='#2a3141';
  values.forEach((v,i)=>{ const h=v*100; ctx.fillRect(30+i*(w+gap), base-h, w, h); });
}

// ===== Stats screen =====
function renderStats(){
  const done7 = (state.log.days.slice(-7).reduce((a,d)=>a+d.entries,0)||0);
  const tot7 = Math.max(done7 + (7* Math.max(1,state.tasks.length) - done7), 1);
  const percent = Math.min(1, done7 / tot7);
  drawRing($('ringChart'), percent);
  drawBars($('streakChart'), [0.2,0.4,0.6,0.3,0.8,0.7,0.5]);
}

// ===== Explore feed =====
function renderExplore(){
  const wrap=$('exploreFeed'); wrap.innerHTML='';
  [['Healthy Movie Snacks','By Jennifer R. Scott'],['5 Meditation Techniques','By Elizabeth Scott'],['Focus Like a Pro','By Team GoL']].forEach(([title,by])=>{
    const card=document.createElement('div'); card.className='card'; card.innerHTML=`<div style="font-weight:700">${title}</div><div class="small">${by}</div>`; wrap.appendChild(card);
  });
}

// ===== Profile =====
function renderProfile(){
  $('profileStats').textContent = `Lvl ${state.user.level} • ${state.user.xp} XP • ${state.user.tokens} tokens`;
  $('dateBadge').textContent = new Date().toLocaleDateString();
  $('accentPick').value = state.settings.accent; $('radiusPick').value = state.settings.radius;
  $('autoWeek').checked = state.settings.autoWeek; $('autoMonth').checked = state.settings.autoMonth;
}
$('accentPick').addEventListener('change',e=>{state.settings.accent=e.target.value;setTheme();save()});
$('radiusPick').addEventListener('change',e=>{state.settings.radius=e.target.value;setTheme();save()});
$('autoWeek').addEventListener('change',e=>{state.settings.autoWeek=e.target.checked;save()});
$('autoMonth').addEventListener('change',e=>{state.settings.autoMonth=e.target.checked;save()});

// ===== Export / Import =====
$('exportBtn').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='gol_backup.json'; a.click();
});
$('importFile').addEventListener('change',e=>{
  const f=e.target.files[0]; if(!f) return;
  const r=new FileReader(); r.onload=()=>{ try{ state=JSON.parse(r.result); storage.set(state); setTheme(); renderCalendar(); save(); alert('Imported.'); }catch{ alert('Invalid JSON'); } }; r.readAsText(f);
});

// ===== Init =====
function init(){ setTheme(); renderCalendar(); renderToday(); renderChallenges(); renderStats(); renderExplore(); renderProfile(); }
init();
