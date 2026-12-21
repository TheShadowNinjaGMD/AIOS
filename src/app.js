(()=>{
'use strict';
/* ==========================================================================
   AIOS preview — all interactions are local, simulated and dependency-free.
   Set WAITLIST_ENDPOINT to a form/webhook URL to collect real sign-ups.
   ========================================================================== */
const WAITLIST_ENDPOINT='';

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ic=(n,c='')=>`<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const sleep=ms=>new Promise(r=>setTimeout(r,RM?Math.min(ms,60):ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const onView=(el,cb,opts={threshold:.25})=>{const io=new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting,e)),opts);io.observe(el);return io};

/* ---------- Toasts ---------- */
function toast(msg){
  const box=$('#toasts');const t=document.createElement('div');t.className='toast';t.textContent=msg;box.appendChild(t);
  while(box.children.length>2)box.firstChild.remove();
  setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),320)},2600);
}

/* ---------- Segmented control ---------- */
function seg(el,opts,value,onChange,role='radio'){
  const attr=role==='tab'?'aria-selected':'aria-checked';
  el.innerHTML='<span class="seg-thumb"></span>'+opts.map(o=>`<button type="button" role="${role}" ${attr}="false" data-v="${esc(o.v)}">${esc(o.l)}</button>`).join('');
  const thumb=el.firstChild,btns=$$('button',el);let cur=value;
  const place=()=>{const b=btns.find(b=>b.dataset.v===cur);if(!b||!b.offsetWidth)return;el.style.setProperty('--x',b.offsetLeft+'px');el.style.setProperty('--w',b.offsetWidth+'px')};
  const set=(v,silent)=>{cur=v;btns.forEach(b=>{const on=b.dataset.v===v;b.setAttribute(attr,String(on));b.tabIndex=on?0:-1});place();if(!silent&&onChange)onChange(v)};
  btns.forEach(b=>b.addEventListener('click',()=>set(b.dataset.v)));
  el.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();const i=btns.findIndex(b=>b.dataset.v===cur);const n=(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+btns.length)%btns.length;set(btns[n].dataset.v);btns[n].focus();
  });
  thumb.style.transition='none';set(value,true);requestAnimationFrame(()=>requestAnimationFrame(()=>{thumb.style.transition=''}));
  if('ResizeObserver'in window)new ResizeObserver(place).observe(el);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);
  return{set,get:()=>cur};
}

/* ==========================================================================
   Navigation
   ========================================================================== */
const nav=$('#nav'),sheet=$('#sheet'),navToggle=$('#navToggle');
function setMenu(open){
  navToggle.setAttribute('aria-expanded',String(open));navToggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  sheet.classList.toggle('open',open);sheet.setAttribute('aria-hidden',String(!open));nav.classList.toggle('menu-open',open);
  document.body.style.overflow=open?'hidden':'';updateNav();
}
navToggle.addEventListener('click',()=>setMenu(navToggle.getAttribute('aria-expanded')!=='true'));
$$('a',sheet).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('open'))setMenu(false)});
const GROUP={experience:'#experience',context:'#context',routing:'#context',intent:'#context',execution:'#context',privacy:'#context',ecosystem:'#ecosystem',premium:'#ecosystem',connect:'#ecosystem',vision:'#vision',pricing:'#pricing'};
const navSecs=$$('main > section[data-nav]');
function updateNav(){
  const y=44;let cur=null;
  for(const s of navSecs){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){cur=s;break}}
  const dark=!!cur&&cur.dataset.nav==='dark'&&!nav.classList.contains('menu-open');
  nav.classList.toggle('on-dark',dark);
  const target=cur?GROUP[cur.id]:null;
  $$('.nav-links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===target));
}

/* ---------- Scroll reveal ---------- */
const rvEls=$$('.rv');
if(RM||!('IntersectionObserver'in window)){rvEls.forEach(e=>e.classList.add('in'))}
else{
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  rvEls.forEach(e=>io.observe(e));
}

/* ==========================================================================
   Hero — looping simulated run
   ========================================================================== */
(function hero(){
  const GOAL='Build a booking site for my pottery studio.';
  const STEPS=[['Ask','Reasoning model'],['Plan','Reasoning model'],['Build','Code model'],['Run','Local runtime'],['Test','Browser agent'],['Fix','Code model'],['Verify','Reasoning model']];
  const STAT=['Reading the goal','Planning','Building','Running','Testing','Fixing','Verified'];
  const CTX=[['layers','Mobile-first booking flow'],['pin','Calm, minimal tone'],['flag','Max 8 seats per class'],['file','brief.md and brand notes']];
  const goal=$('#heroGoal'),caret=$('#heroCaret'),list=$('#heroSteps'),ctx=$('#heroCtx'),stat=$('#heroStatus'),dot=$('#heroDot'),os=$('#heroOs');
  list.innerHTML=STEPS.map(s=>`<li class="hos-step"><span class="ring">${ic('check')}</span><b>${s[0]}</b><small>${s[1]}</small></li>`).join('');
  ctx.innerHTML=CTX.map(c=>`<li class="ctx-li">${ic(c[0])}${c[1]}</li>`).join('');
  const rows=$$('.hos-step',list),cli=$$('.ctx-li',ctx);
  function render(i){
    rows.forEach((r,j)=>{r.classList.toggle('done',j<i&&!(j===4&&i===5));r.classList.toggle('active',j===i);r.classList.toggle('fail',j===4&&i===5)});
    cli.forEach((c,j)=>c.classList.toggle('in',i>=1&&j<=i-1||i>=7));
    stat.textContent=STAT[Math.min(i,6)];dot.classList.toggle('run',i<7);
    if(i>=7)rows.forEach(r=>{r.classList.remove('active','fail');r.classList.add('done')});
  }
  if(RM){goal.textContent=GOAL;caret.hidden=true;render(7);return}
  let token=0;
  async function loop(t){
    while(t===token){
      goal.textContent='';caret.hidden=false;render(-1);cli.forEach(c=>c.classList.remove('in'));stat.textContent='Waiting for a goal';
      await sleep(500);
      for(let k=1;k<=GOAL.length&&t===token;k++){goal.textContent=GOAL.slice(0,k);await sleep(30)}
      caret.hidden=true;
      for(let i=0;i<7&&t===token;i++){render(i);await sleep(i===4?1300:1000)}
      if(t!==token)return;render(7);await sleep(3600);
    }
  }
  onView(os,v=>{token++;if(v)loop(token)},{threshold:.3});
  // subtle scroll tilt
  let tick=false;
  addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;const p=clamp(scrollY/520,0,1);os.style.setProperty('--rx',(7*(1-p)).toFixed(2)+'deg');os.style.setProperty('--ty',(-14*p).toFixed(1)+'px')})},{passive:true});
})();

/* ==========================================================================
   Problem — scroll-driven convergence
   ========================================================================== */
(function problem(){
  const sec=$('#problem'),stage=$('#probStage'),svg=$('#probLines'),core=$('#probCore'),A=$('#probA'),B=$('#probB'),hint=$('#probHint');
  const CH=[['chat','General chat'],['code','Reasoning & code'],['search','Research'],['cpu','Local models'],['plug','Model gateway'],['term','IDE'],['globe','Browser agent'],['box','MCP servers'],['folder','Project notes'],['bolt','Plugins']];
  const SC=[[-.40,-.30,-5],[-.08,-.41,3],[.28,-.34,-3],[.41,-.05,6],[.30,.24,-4],[.02,.28,4],[-.30,.2,-6],[-.44,-.02,3],[.1,-.18,-2],[-.2,-.12,5]];
  const chips=CH.map((c,i)=>{const d=document.createElement('div');d.className='pchip';d.innerHTML=ic(c[0])+esc(c[1]);stage.appendChild(d);return d});
  const lines=CH.map(()=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line');svg.appendChild(l);return l});
  let W=0,H=0,mobile=false,sizes=[];
  function measure(){
    const r=stage.getBoundingClientRect();W=r.width;H=r.height;mobile=W<640;
    sizes=chips.map(c=>[c.offsetWidth,c.offsetHeight]);
    chips.forEach((c,i)=>{c.style.display=mobile&&i>=6?'none':''});
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  }
  let target=0,cur=0,running=false,raf=0;
  function progress(){const r=sec.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight),0,1)}
  function draw(time){
    const conv=ease(clamp((cur-.16)/.46,0,1));
    const cx=W/2,cy=H*(mobile?.36:.4);
    const rx=mobile?W*.33:Math.min(W*.3,380),ry=mobile?Math.min(H*.25,190):Math.min(H*.27,230);
    const N=mobile?6:10;
    core.style.top=cy+'px';core.style.opacity=conv;core.style.transform=`scale(${lerp(.55,1,conv)})`;
    for(let i=0;i<N;i++){
      const [w,h]=sizes[i]||[100,38];
      const inner=i%2===1,k=inner&&!mobile?.64:1;
      const a=i/N*Math.PI*2-Math.PI/2;
      const rxk=rx*k,ryk=ry*k;
      const tx=cx+Math.cos(a)*rxk,ty=cy+Math.sin(a)*ryk;
      const sx=cx+SC[i][0]*W*(mobile?.9:1),sy=cy+SC[i][1]*H*(mobile?.85:1);
      const drift=(1-conv)*(RM?0:1);
      const x=lerp(sx,tx,conv)+Math.sin(time/1400+i*1.7)*6*drift;
      const y=lerp(sy,ty,conv)+Math.cos(time/1700+i*1.3)*6*drift;
      const rot=lerp(SC[i][2],0,conv);
      chips[i].style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
      chips[i].style.opacity=1;
      lines[i].setAttribute('x1',cx);lines[i].setAttribute('y1',cy);lines[i].setAttribute('x2',x);lines[i].setAttribute('y2',y);
      lines[i].style.strokeOpacity=(conv*.28).toFixed(3);
    }
    const a=1-clamp((cur-.5)/.12,0,1),b=clamp((cur-.62)/.12,0,1);
    A.style.opacity=a;A.style.transform=`translateY(${(-18*(1-a)).toFixed(1)}px)`;A.style.visibility=a<.01?'hidden':'visible';
    B.style.opacity=b;B.style.transform=`translateY(${(18*(1-b)).toFixed(1)}px)`;B.style.visibility=b<.01?'hidden':'visible';
    hint.style.opacity=clamp(1-cur*10,0,1);
  }
  function frame(t){
    target=progress();cur=RM?target:cur+(target-cur)*.14;
    if(Math.abs(target-cur)<.0004)cur=target;
    draw(t);
    raf=running?requestAnimationFrame(frame):0;
  }
  function start(){if(!running){running=true;raf=requestAnimationFrame(frame)}}
  function stop(){running=false}
  measure();
  if(RM){cur=1;target=1}
  onView(sec,v=>{v?start():stop()},{threshold:0,rootMargin:'100px 0px'});
  addEventListener('resize',()=>{measure();draw(performance.now())});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();draw(performance.now())});
  draw(0);
})();

/* ==========================================================================
   Workspace — simulated AIOS interface
   ========================================================================== */
(function workspace(){
  const app=$('#app');if(!app)return;
  const KIND_MODELS={
    standard:{reason:'Reasoning model',code:'Code model',local:'Local model',run:'Local runtime',test:'Browser agent',verify:'Efficient model'},
    ultra:{reason:'Frontier reasoning model',code:'Frontier code model',local:'Local model',run:'Local runtime',test:'Browser agent',verify:'Reasoning model'},
    infinity:{reason:'Best available reasoning',code:'Best available code',local:'Local model',run:'Local runtime',test:'Browser agent',verify:'Best available, independent'}
  };
  const PROJECTS=[
    {id:'studio',name:'Clay & Kiln site',icon:'globe',meta:'Website · 4 models connected',
      goal:'Build a booking site for my pottery studio. Mobile first, calm and minimal.',
      suggest:['Add a waitlist for full classes','Make the calendar work at 390px'],
      intro:'Picked up where we left off. The booking flow is planned and the visual direction is saved in context.',
      kinds:['reason','reason','code','run','test','code','verify'],
      labels:['Read the brief and project context','Plan pages and booking flow','Build pages and calendar','Run the site locally','Test at 390px and 1280px','Fix calendar overflow, then retest','Regression and visual review'],
      ctx:{Requirements:[['check','Mobile-first booking flow'],['check','Calm, minimal visual tone']],Decisions:[['pin','Static site, no accounts needed']],Files:[['file','brief.md'],['file','brand-notes.md']],Progress:[]},
      saves:[[1,'Decisions','pin','Four pages: Home, Classes, Booking, Contact'],[2,'Files','file','booking.js'],[4,'Progress','flag','2 layout issues found at 390px'],[5,'Progress','flag','Issues fixed, retest clean'],[6,'Progress','flag','14 of 14 checks passing']],
      done:'The booking site is built, tested at two screen sizes and verified. 14 of 14 checks pass.'},
    {id:'report',name:'Q3 investor update',icon:'file',meta:'Document · private data',
      goal:'Turn the Q3 numbers into a two-page investor update with charts.',
      suggest:['Add a one-line summary for each chart','Compare against Q2'],
      intro:'Your Q3 spreadsheet is attached. Raw figures stay on your device unless you approve sharing.',
      kinds:['local','reason','reason','run','verify','reason','verify'],
      labels:['Read the spreadsheet on-device','Plan narrative and chart set','Draft the update and charts','Render the two-page PDF','Check every figure against the source','Correct a rounding mismatch','Final review of totals'],
      ctx:{Requirements:[['check','Two pages, investor-ready']],Decisions:[['lock','Raw figures stay on-device']],Files:[['file','q3-numbers.xlsx']],Progress:[]},
      saves:[[1,'Decisions','pin','Lead with revenue, then runway'],[2,'Files','file','investor-update.pdf'],[4,'Progress','flag','1 rounding mismatch found'],[5,'Progress','flag','Mismatch corrected'],[6,'Progress','flag','All figures match the source']],
      done:'The update is ready: two pages, five charts, and every figure checked against your source sheet.'},
    {id:'swift',name:'Habit tracker (Swift)',icon:'code',meta:'App · Xcode connected',
      goal:'Add a streak counter to the habit tracker and write tests for it.',
      suggest:['Reset the streak after a missed day','Show the streak on the widget'],
      intro:'Project conventions are loaded: SwiftUI, async/await, Swift Testing. Ready when you are.',
      kinds:['reason','reason','code','run','test','code','verify'],
      labels:['Read the project and conventions','Plan the streak model','Implement StreakCounter','Build and launch the app','Run the unit tests','Fix a midnight off-by-one','Run the full regression suite'],
      ctx:{Requirements:[['check','Match existing SwiftUI conventions']],Decisions:[['pin','Streaks stored per habit']],Files:[['file','HabitStore.swift'],['file','HabitView.swift']],Progress:[]},
      saves:[[1,'Decisions','pin','Streak resets at local midnight'],[2,'Files','file','StreakCounter.swift'],[4,'Progress','flag','1 failing test: midnight boundary'],[5,'Progress','flag','Boundary fixed, tests green'],[6,'Progress','flag','Full suite passing']],
      done:'Streak counter added with 9 new tests. The full suite passes.'}
  ];
  const MODEL_OPTS=[{v:'auto',l:'Auto-route',d:'AIOS picks per step'},{v:'Reasoning model',l:'Reasoning model',d:'Pins every step'},{v:'Code model',l:'Code model',d:'Pins every step'},{v:'Research model',l:'Research model',d:'Pins every step'},{v:'Local model',l:'Local model',d:'On-device only'}];

  const thread=$('#thread'),input=$('#goalInput'),sendBtn=$('#sendBtn'),projList=$('#projList');
  const st={p:PROJECTS[0],mode:'auto',boost:'standard',pi:'suggest',model:'auto',tab:'context',running:false,runId:0,ctx:null,run:null,added:new Set()};

  $('#sideProv').innerHTML=[['Reasoning model','Cloud'],['Code model','Cloud'],['Research model','Cloud'],['Local model','On-device']].map(p=>`<div class="prov on"><span class="sdot"></span>${p[0]}<em>${p[1]}</em></div>`).join('');
  projList.innerHTML=PROJECTS.map(p=>`<button type="button" data-id="${p.id}">${ic(p.icon)}<span>${esc(p.name)}</span></button>`).join('');
  projList.addEventListener('click',e=>{const b=e.target.closest('button');if(b)loadProject(b.dataset.id)});

  const boostSeg=seg($('#boostSeg'),[{v:'standard',l:'Standard'},{v:'ultra',l:'UltraBuild'},{v:'infinity',l:'Infinity'}],'standard',v=>{
    st.boost=v;app.dataset.boost=v;
    if(v!=='standard')toast(v==='infinity'?'Infinity: best available models, extensive verification':'UltraBuild: stronger models, routed with judgement');
  });
  const modeSeg=seg($('#modeSeg'),[{v:'auto',l:'Auto'},{v:'chat',l:'Chat'},{v:'code',l:'Code'},{v:'build',l:'Build'},{v:'learn',l:'Learn'}],'auto',v=>{st.mode=v});
  const piSeg=seg($('#piSeg'),[{v:'off',l:'Off'},{v:'suggest',l:'Suggest'},{v:'auto',l:'Auto'}],'suggest',v=>{st.pi=v;updatePQ()});
  const inspSeg=seg($('#inspSeg'),[{v:'context',l:'Context'},{v:'run',l:'Run'}],'context',v=>{st.tab=v;renderInsp()},'tab');

  // model menu
  const mBtn=$('#modelBtn'),mMenu=$('#modelMenu');
  function renderMenu(){mMenu.innerHTML=MODEL_OPTS.map(o=>`<button type="button" role="option" data-v="${esc(o.v)}" aria-selected="${st.model===o.v}">${ic('check')}<span>${o.l}<small>${o.d}</small></span></button>`).join('')}
  function setMenu(open){mMenu.hidden=!open;mBtn.setAttribute('aria-expanded',String(open));if(open){renderMenu();const s=$('[aria-selected="true"]',mMenu);s&&s.focus()}}
  mBtn.addEventListener('click',e=>{e.stopPropagation();setMenu(mMenu.hidden)});
  mMenu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.model=b.dataset.v;$('#modelLabel').textContent=st.model==='auto'?'Auto-route':st.model;setMenu(false);mBtn.focus();if(st.model!=='auto')toast('Pinned: routing is off for this goal')});
  mMenu.addEventListener('keydown',e=>{const bs=$$('button',mMenu),i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();bs[(i+1)%bs.length].focus()}if(e.key==='ArrowUp'){e.preventDefault();bs[(i-1+bs.length)%bs.length].focus()}if(e.key==='Escape'){setMenu(false);mBtn.focus()}});
  document.addEventListener('click',e=>{if(!mMenu.hidden&&!mMenu.contains(e.target))setMenu(false)});

  // prompt quality + improve
  function score(t){t=t.trim();if(!t)return 0;let s=18+Math.min(t.length,140)/140*46;const m=t.match(/(mobile|test|verify|keep|only|must|should|for my|because|so that|at \d+px|calm|minimal|tone|compare|summar|add|reset|show)/gi)||[];s+=Math.min(m.length*6,24);return Math.round(Math.min(s,96))}
  function improve(t){t=t.trim().replace(/[.!\s]+$/,'');return /scoped/i.test(t)?t:`${t}. Keep the change scoped to what I asked, reuse decisions saved in project context, and verify the result before finishing.`}
  const improveBtn=$('#improveBtn');
  function updatePQ(){
    const s=score(input.value);$('#pqBar').style.width=s+'%';$('#pqScore').textContent=s?String(s):'—';
    improveBtn.hidden=!(st.pi==='suggest'&&input.value.trim()&&s<80);
  }
  input.addEventListener('input',()=>{updatePQ();input.style.height='auto';input.style.height=Math.min(input.scrollHeight,110)+'px'});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
  improveBtn.addEventListener('click',()=>{input.value=improve(input.value);updatePQ();input.dispatchEvent(new Event('input'));toast('Prompt improved. Your intent is unchanged.');input.focus()});
  sendBtn.addEventListener('click',send);

  // thread helpers
  const scrollEnd=()=>{thread.scrollTo({top:thread.scrollHeight,behavior:RM?'auto':'smooth'})};
  function add(cls,html){const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;thread.appendChild(d);scrollEnd();return d}
  const addAI=t=>add('ai',`<div class="ai-text">${esc(t)}</div>`);

  function loadProject(id){
    cancel(true);st.p=PROJECTS.find(p=>p.id===id);const p=st.p;
    st.ctx=JSON.parse(JSON.stringify(p.ctx));st.run=null;st.added=new Set();
    $$('button',projList).forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===id)));
    $('#projTitle').textContent=p.name;$('#projMeta').textContent=p.meta;$('#appTitleBar').textContent=p.name+' — AIOS';
    thread.innerHTML='';addAI(p.intro);
    $('#suggest').innerHTML=[p.goal,...p.suggest].map((s,i)=>`<button type="button" data-t="${esc(s)}">${i===0?'Try: ':''}${esc(s.length>54?s.slice(0,52)+'…':s)}</button>`).join('');
    input.value='';input.style.height='auto';input.placeholder='Give AIOS a goal… e.g. '+p.suggest[0].toLowerCase();updatePQ();renderInsp();
  }
  $('#suggest').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;input.value=b.dataset.t;input.dispatchEvent(new Event('input'));input.focus()});

  // inspector
  function renderInsp(){
    const body=$('#inspBody');
    if(st.tab==='context'){
      body.innerHTML=Object.entries(st.ctx).map(([g,items])=>`<div class="insp-grp"><h5>${g}<span>${items.length}</span></h5>${items.length?items.map(i=>`<div class="insp-item ${st.added.has(g+i[2])?'new':''}">${ic(i[0])}<span>${esc(i[1])}</span></div>`).join(''):'<div class="insp-empty">Nothing yet</div>'}</div>`).join('');
      st.added.clear();
    }else{
      if(!st.run){body.innerHTML=`<div class="insp-empty">Send a goal to see how AIOS plans, routes and verifies the work.</div>`;return}
      body.innerHTML=`<div class="insp-grp"><h5>Execution<span>${st.boost==='standard'?'Standard':st.boost==='ultra'?'UltraBuild':'Infinity'}</span></h5>${st.run.steps.map((s,i)=>`<div class="insp-item">${ic(i<st.run.i?'check':i===st.run.i?'bolt':'pin')}<span>${esc(s.label)}<br><small style="color:var(--os-text-3)">${esc(s.model)}</small></span></div>`).join('')}</div>`;
    }
  }
  function saveCtx(g,icon,text){
    if(st.ctx[g].some(x=>x[1]===text))return;st.ctx[g].push([icon,text]);st.added.add(g+text);
    if(st.tab==='context')renderInsp();else st.added.clear();
  }

  function steps(){
    const p=st.p,M=KIND_MODELS[st.boost];
    const out=p.labels.map((label,i)=>{
      const k=p.kinds[i];let model=M[k];
      if(st.model!=='auto'&&k!=='run'&&k!=='test')model=st.model;
      if(st.p.id==='report'&&i===0)model='Local model';
      return{label,model,k}
    });
    if(st.boost==='infinity')out.push({label:'Independent second verification',model:M.verify,k:'verify'});
    return out;
  }
  function setRunning(r){st.running=r;sendBtn.dataset.state=r?'stop':'send';sendBtn.setAttribute('aria-label',r?'Stop':'Send goal');sendBtn.innerHTML=ic(r?'stop':'up')}
  function cancel(silent){if(!st.running)return;st.runId++;setRunning(false);if(!silent){add('sys',ic('stop')+'Stopped. Progress is saved in project context.')}}

  async function send(){
    if(st.running){cancel();return}
    let text=input.value.trim();const empty=!text;if(empty)text=st.p.goal;
    const s0=score(text);
    input.value='';input.style.height='auto';updatePQ();
    add('user',esc(text));
    const id=++st.runId;
    if(st.pi==='auto'&&s0<80){await sleep(350);if(id!==st.runId)return;add('sys',ic('check')+'Prompt improved automatically · intent preserved')}
    if(st.mode==='chat'||st.mode==='learn'){
      await sleep(500);if(id!==st.runId)return;
      addAI(st.mode==='chat'?'In Chat mode, AIOS answers directly instead of running a project. Switch to Build and it will plan, build and verify the goal.':'In Learn mode, AIOS explains its reasoning as it works, so you understand the result as well as getting it. Switch to Build to run this goal end to end.');
      return;
    }
    setRunning(true);
    const S=steps();st.run={steps:S,i:0};
    const lbl={auto:'Auto',code:'Code',build:'Build'}[st.mode];
    const msg=add('ai',`<div class="ai-text">Understood. I’ll plan this in ${lbl} mode, route each step to the right model and verify before I call it done.</div>
      <div class="route-card"><h5><span>Plan and routing</span><span>${st.model==='auto'?'Auto-routed':'Pinned'}</span></h5>${S.map(s=>`<div class="rc-row"><span class="ring">${ic('check')}</span><span>${esc(s.label)}</span><em>${esc(s.model)}</em></div>`).join('')}</div>`);
    const rows=$$('.rc-row',msg);
    renderInsp();
    for(let i=0;i<S.length;i++){
      if(id!==st.runId)return;
      st.run.i=i;rows.forEach((r,j)=>{r.classList.toggle('active',j===i);r.classList.toggle('done',j<i)});
      st.p.saves.filter(x=>x[0]===i).forEach(x=>saveCtx(x[1],x[2],x[3]));
      if(st.tab==='run')renderInsp();
      scrollEnd();
      await sleep(i===S.length-1?800:880);
    }
    if(id!==st.runId)return;
    rows.forEach(r=>{r.classList.remove('active');r.classList.add('done')});st.run.i=S.length;
    if(st.tab==='run')renderInsp();
    const m=document.createElement('div');m.className='rc-foot';m.innerHTML=`<span class="verified">${ic('check')}Verified</span><span>${esc(st.p.done)}</span>`;$('.route-card',msg).appendChild(m);
    saveCtx('Progress','check','Run saved to project context');
    setRunning(false);scrollEnd();
  }

  loadProject('studio');
})();

/* ==========================================================================
   Universal Context
   ========================================================================== */
(function context(){
  const steps=$('#ctxSteps');if(!steps)return;
  const S=[
    {t:'Week 1 · Start in Claude',d:'Claude drafts the architecture and requirements. AIOS saves each decision as it’s made.'},
    {t:'Week 2 · Continue in GPT',d:'Claude’s credits run out. Nothing is lost: GPT picks up with every requirement and decision already in hand.'},
    {t:'Week 3 · Finish anywhere',d:'Move to another provider, or to a local model for private files. The same context goes with you.'}
  ];
  const P=[{n:'Claude',m:'C',s:'Architecture and requirements'},{n:'GPT',m:'G',s:'Build and checkout'},{n:'Another provider',m:'+',s:'Or a local model'}];
  const I=[
    [0,'Requirements','check','Booking works mobile-first','Claude'],[0,'Requirements','check','Max 8 seats per class','Claude'],[0,'Decisions','pin','Static site, no accounts','Claude'],[0,'Files','file','architecture.md','Claude'],
    [1,'Decisions','pin','Hosted checkout handles payments','GPT'],[1,'Files','file','booking.js','GPT'],[1,'Progress','flag','Calendar and checkout built','GPT'],
    [2,'Files','file','customer-list.csv (kept on-device)','Provider C'],[2,'Progress','flag','Reminder emails drafted','Provider C']
  ];
  let cur=0,touched=false;
  steps.innerHTML=S.map((s,i)=>`<button type="button" class="step-v" role="tab" data-i="${i}" aria-selected="false"><span class="n">${i+1}</span><h4>${s.t}</h4><p>${s.d}</p></button>`).join('');
  $('#ctxProv').innerHTML=P.map((p,i)=>`<div class="pv" data-i="${i}"><span class="mk">${p.m}</span><b>${p.n}</b><small>${p.s}</small><span class="st"></span></div>`).join('');
  $('#ctxBus').innerHTML=[16.7,50,83.3].map(c=>`<i style="--c:${c}"></i>`).join('');
  function render(i,animate=true){
    cur=i;
    $$('.step-v',steps).forEach((b,j)=>b.setAttribute('aria-selected',String(j===i)));
    const items=I.filter(x=>x[0]<=i);
    $$('.pv').forEach((el,j)=>{
      el.classList.toggle('on',j===i);el.classList.toggle('out',i===1&&j===0);
      const inh=I.filter(x=>x[0]<j).length;
      $('.st',el).textContent=j===i?(i===0?'Working · writing to context':`Working · inherited ${inh} items`):(i===1&&j===0?'Out of credits':j<i?'Resting':'Waiting');
    });
    $$('#ctxBus i').forEach((el,j)=>el.classList.toggle('on',j===i));
    $('#ctxCount').textContent=items.length+' items';
    const groups=['Requirements','Decisions','Files','Progress'];
    $('#ctxLedger').innerHTML=groups.map(g=>{const gi=items.filter(x=>x[1]===g);return gi.length?`<div class="lg-kind">${g}</div>`+gi.map(x=>`<div class="lg-item ${x[0]===i&&i>0?'fresh':''}" ${animate?'':'style="animation:none"'}>${ic(x[2])}<span>${x[3]}</span><small>${x[4]}</small></div>`).join(''):''}).join('');
  }
  steps.addEventListener('click',e=>{const b=e.target.closest('.step-v');if(!b)return;touched=true;render(+b.dataset.i)});
  steps.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();touched=true;const n=clamp(cur+(/Down|Right/.test(e.key)?1:-1),0,2);render(n);$$('.step-v',steps)[n].focus()});
  render(0,false);
  let played=false;
  onView($('.ctx-vis'),async v=>{
    if(!v||played||RM)return;played=true;
    await sleep(2200);if(touched)return;render(1);
    await sleep(2800);if(touched)return;render(2);
  },{threshold:.5});
})();

/* ==========================================================================
   Routing
   ========================================================================== */
(function routing(){
  const grid=$('#rtGrid');if(!grid)return;
  const R=[
    {k:'Simple task',t:'Rename 40 files by date',m:'Efficient local model',tag:'On-device',s:'Fast, free to run',why:'<b>Low complexity.</b> Nothing here needs a frontier model, so AIOS keeps it fast, free and on your device.',v:[12,20,92,94]},
    {k:'Complex reasoning',t:'Design the data model for a booking system',m:'Premium reasoning model',tag:'Premium',s:'Depth where it matters',why:'<b>Many interacting constraints.</b> A mistake here is expensive later, so AIOS spends credits on the strongest reasoning available.',v:[90,35,25,45]},
    {k:'Research',t:'Compare three payment providers, with sources',m:'Research-capable provider',tag:'Web access',s:'Cites what it finds',why:'<b>Needs the live web.</b> AIOS picks a provider that can search and cite sources, then saves the findings to your project context.',v:[55,25,55,60]},
    {k:'Private information',t:'Summarise my signed loan agreement',m:'Local model first',tag:'Private',s:'Redacts before any cloud step',why:'<b>Contains personal data.</b> AIOS processes it on-device and shares only what you’ve permitted with a cloud model.',v:[45,95,70,70]}
  ];
  const ML=['Complexity','Privacy need','Cost sensitivity','Speed priority'];
  grid.innerHTML=R.map((r,i)=>`<button type="button" class="rt-task" style="--r:${i+1}" aria-pressed="false" data-i="${i}"><small>${r.k}</small><span>${r.t}</span></button><div class="rt-model" style="--r:${i+1}"><b>${r.m}<span class="tag">${r.tag}</span></b><small>${r.s}</small></div><div class="rt-ln" style="--r:${i+1}"><i></i></div>`).join('')+`<div class="rt-mid"><div class="rt-core" id="rtCore">${ic('mark')}</div></div>`;
  $('#rtMeters').innerHTML=ML.map((l,i)=>`<div class="meter"><label>${l}<span id="mv${i}">0</span></label><div><i id="mb${i}"></i></div></div>`).join('');
  const tasks=$$('.rt-task',grid),models=$$('.rt-model',grid),lns=$$('.rt-ln',grid),core=$('#rtCore');
  function pick(i){
    tasks.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));
    models.forEach((m,j)=>m.classList.toggle('on',i===j));
    lns.forEach((l,j)=>l.classList.toggle('on',i===j));
    core.classList.add('busy');setTimeout(()=>core.classList.remove('busy'),600);
    $('#rtWhy').innerHTML=R[i].why+` <br><br><span class="muted">Chosen: <b>${R[i].m}</b></span>`;
    R[i].v.forEach((v,k)=>{$('#mb'+k).style.width=v+'%';$('#mv'+k).textContent=v});
  }
  grid.addEventListener('click',e=>{const b=e.target.closest('.rt-task');if(b)pick(+b.dataset.i)});
  pick(0);
})();

/* ==========================================================================
   Intent-scoped editing
   ========================================================================== */
(function intent(){
  const el=$('#intentSeg');if(!el)return;
  const shop=$('#shop'),lab=$('#brLabel'),n=$('#diffN'),list=$('#diffList'),lbl=$('#diffLbl');
  const D={
    before:{c:'',l:'Before',n:0,items:['Nothing has changed yet. Choose a result.'],cls:''},
    typical:{c:'typical show-bad',l:'Typical AI',n:11,items:['Navigation restructured and re-centred','Typeface swapped for a serif','Colour scheme inverted to dark','Layout rebuilt as a single column','Image crop and spacing changed','Button restyled and renamed in style'],cls:'bad'},
    aios:{c:'aios show-good',l:'AIOS',n:1,items:['Add to Cart button: background set to blue','Everything else left exactly as it was'],cls:'good'}
  };
  let tween=0;
  function count(to){cancelAnimationFrame(tween);const from=+n.textContent;if(RM||from===to){n.textContent=to;return}const t0=performance.now();const f=t=>{const p=clamp((t-t0)/600,0,1);n.textContent=Math.round(lerp(from,to,1-Math.pow(1-p,3)));if(p<1)tween=requestAnimationFrame(f)};tween=requestAnimationFrame(f)}
  function set(v){
    const d=D[v];shop.className='shop '+d.c;lab.textContent=d.l;count(d.n);lbl.textContent=d.n===1?'element changed':'elements changed';
    list.className='diff-list '+d.cls;list.innerHTML=d.items.map(i=>`<li>${i}</li>`).join('');
  }
  seg(el,[{v:'before',l:'Before'},{v:'typical',l:'Typical AI'},{v:'aios',l:'AIOS'}],'before',set);
  set('before');
  let auto=false;
  onView($('#intentBrowser'),async v=>{if(!v||auto||RM)return;auto=true;await sleep(1800)},{threshold:.5});
})();

/* ==========================================================================
   Execution
   ========================================================================== */
(function execution(){
  const rail=$('#rail');if(!rail)return;
  const EX=[
    {n:'Ask',s:'Clarify',url:'—',site:'empty',log:[['mod','Goal received','“Build a booking site for a pottery studio”'],['ok','Context loaded','brief, brand notes']],checks:0},
    {n:'Plan',s:'Route',url:'—',site:'wire',log:[['mod','Routing','planning → reasoning model'],['ok','Plan ready','4 pages · booking calendar · mobile first']],checks:0},
    {n:'Build',s:'Create',url:'—',site:'',log:[['mod','Routing','build → code model'],['ok','Wrote','index.html · styles.css · booking.js']],checks:0},
    {n:'Run',s:'Launch',url:'localhost:4173',site:'',log:[['ok','Server started','localhost:4173'],['ok','Opened in browser','viewport 1280 × 800']],checks:0},
    {n:'Test',s:'Use it',url:'localhost:4173',site:'bug',badge:['bad','2 issues found','x'],log:[['ok','Interacted','14 flows at 390px and 1280px'],['bad','2 failures','calendar overflows at 390px · focus ring missing']],checks:12},
    {n:'Fix',s:'Repair',url:'localhost:4173',site:'',badge:['warn','Fixed · retesting','x'],log:[['mod','Diagnosing','grid min-width on .cal'],['ok','Patched','calendar fits at 390px · focus ring restored'],['ok','Retested','2 of 2 failures cleared']],checks:12,fixes:2},
    {n:'Verify',s:'Prove',url:'localhost:4173',site:'',badge:['good','Verified','c'],log:[['ok','Regression pass','14 of 14 checks'],['ok','Visual review','spacing · contrast · tap targets'],['ok','Finished','result ready']],checks:14,fixes:2,ver:true}
  ];
  rail.innerHTML=EX.map((e,i)=>`<button type="button" role="tab" aria-selected="false" data-i="${i}"><span>${e.n}</span><small>${e.s}</small></button>`).join('');
  $('#cal').innerHTML=Array.from({length:21},(_,i)=>`<i class="${[4,9,10,16].includes(i)?'sel':''}"></i>`).join('');
  const term=$('#term'),site=$('#site'),badge=$('#exBadge'),btns=$$('button',rail),play=$('#exPlay');
  let cur=-1,timer=0,playing=false,started=false;const DUR=2100;
  rail.style.setProperty('--dur',DUR+'ms');
  function stamp(i,k){const s=i*4+k;return '00:'+String(s+2).padStart(2,'0')}
  function show(i,animate=true){
    cur=i;const e=EX[i];
    btns.forEach((b,j)=>{b.classList.toggle('done',j<i||(j===i&&i===EX.length-1&&!playing));b.classList.toggle('active',j===i&&!(i===EX.length-1&&!playing));b.classList.toggle('fail',j===4&&i===5);b.classList.toggle('paused',!playing);b.setAttribute('aria-selected',String(j===i))});
    term.innerHTML=EX.slice(0,i+1).flatMap((x,si)=>x.log.map((l,k)=>`<div class="ln ${l[0]}" ${animate&&si===i?'':'style="animation:none"'}><time>${stamp(si,k)}</time><span><b>${l[1]}</b> ${l[2]}</span></div>`)).join('');
    site.className='site '+(e.site||'');$('#exUrl').textContent=e.url;
    if(e.badge){badge.className='badge-ex '+e.badge[0]+' show';badge.innerHTML=ic(e.badge[2]==='c'?'check':'flag')+e.badge[1]}else badge.className='badge-ex';
    $('#exChecks').textContent=e.checks||0;$('#exFixes').textContent=e.fixes||0;$('#exVer').textContent=e.ver?'Yes':'No';
  }
  function setPlay(p){playing=p;play.innerHTML=ic(p?'pause':'play',p?'':'fill')+`<span>${p?'Pause':'Play'}</span>`;btns.forEach(b=>b.classList.toggle('paused',!p))}
  function tick(){
    clearTimeout(timer);if(!playing)return;
    timer=setTimeout(()=>{if(cur<EX.length-1){show(cur+1);tick()}else{setPlay(false);show(cur)}},DUR);
  }
  function go(i){setPlay(true);show(i);tick()}
  rail.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;clearTimeout(timer);setPlay(false);show(+b.dataset.i)});
  rail.addEventListener('keydown',e=>{if(!/Arrow/.test(e.key))return;e.preventDefault();const n=clamp(cur+(/Right|Down/.test(e.key)?1:-1),0,6);clearTimeout(timer);setPlay(false);show(n);btns[n].focus()});
  play.addEventListener('click',()=>{if(playing){clearTimeout(timer);setPlay(false);show(cur,false)}else{go(cur>=EX.length-1?0:cur)}});
  $('#exReplay').addEventListener('click',()=>go(0));
  setPlay(false);show(0,false);
  onView($('.exec'),v=>{
    if(v&&!started){started=true;if(RM){show(6,false)}else go(0)}
    else if(!v&&playing){clearTimeout(timer);setPlay(false);show(cur,false)}
  },{threshold:.45});
})();

/* ==========================================================================
   Privacy
   ========================================================================== */
(function privacy(){
  const loc=$('#fldLocal');if(!loc)return;
  const F=[
    {k:'Borrower',v:'Amelia R. Hartwell',t:'[BORROWER]',s:1},
    {k:'Property address',v:'14 Marlow Court, Lakeside',t:'[ADDRESS]',s:1},
    {k:'Loan account number',v:'6204 8831 0057',t:'[ACCOUNT]',s:1},
    {k:'Lender',v:'Harbour Credit Union',t:'[LENDER]',s:0},
    {k:'Loan balance',v:'$612,000',t:'[BALANCE]',s:0},
    {k:'Interest rate',v:'5.84% variable',t:'[RATE]',s:0},
    {k:'Term remaining',v:'27 years',t:'[TERM]',s:0}
  ];
  const share={};F.forEach(f=>share[f.k]=!f.s);
  let scanned=false,busy=false;
  const docL=$('#docLocal'),docC=$('#docCloud');
  function render(){
    loc.innerHTML=F.map((f,i)=>`<div class="fld" data-sens="${f.s}"><small>${f.k}${f.s?'<span class="det">Sensitive</span>':''}</small><span class="v">${esc(f.v)}</span><div class="sw"><span>Share</span><label class="switch sm"><input type="checkbox" data-i="${i}" ${share[f.k]?'checked':''} aria-label="Share ${f.k} with the cloud model"><i></i></label></div></div>`).join('');
    docL.classList.toggle('scanned',scanned);
    if(!scanned){$('#cloudBody').innerHTML='<div class="cloud-empty">Nothing leaves your device until you scan<br>and choose what a cloud model may see.</div>';$('#cloudChip').textContent='Nothing sent';return}
    const n=F.filter(f=>share[f.k]).length;
    $('#cloudChip').textContent=`${n} of ${F.length} shared`;
    $('#cloudBody').innerHTML=`<h4>Home loan statement</h4><p class="sub">Redacted by the on-device model</p>`+F.map(f=>`<div class="fld"><small>${f.k}</small><span class="v">${share[f.k]?esc(f.v):`<span class="tok">${f.t}</span>`}</span></div>`).join('')+`<div class="priv-ask"><b>Ask:</b> “Should I refinance?” The cloud model answers from ${n} fields. Names and numbers that identify you never left.</div>`;
  }
  loc.addEventListener('change',e=>{const c=e.target.closest('input');if(!c)return;share[F[+c.dataset.i].k]=c.checked;render()});
  async function scan(){
    if(busy||scanned)return;busy=true;$('#scanBtn').disabled=true;$('#localChip').textContent='Scanning…';docL.classList.add('scanning');
    await sleep(1900);docL.classList.remove('scanning');scanned=true;busy=false;
    $('#localChip').textContent=F.filter(f=>f.s).length+' sensitive found';$('#scanBtn').hidden=true;$('#scanReset').hidden=false;render();
  }
  $('#scanBtn').addEventListener('click',scan);
  $('#scanReset').addEventListener('click',()=>{scanned=false;F.forEach(f=>share[f.k]=!f.s);$('#localChip').textContent='Waiting';$('#scanBtn').hidden=false;$('#scanBtn').disabled=false;$('#scanReset').hidden=true;render()});
  render();
})();

/* ==========================================================================
   Ecosystem
   ========================================================================== */
(function ecosystem(){
  const ring=$('#ecoRing');if(!ring)return;
  const E=[
    ['Models','layers','Hosted and open models, chosen per task. AIOS stays neutral, so no single model is a permanent dependency.',['Hosted models','Open models','AIOS-hosted free models']],
    ['Providers','globe','Use the accounts and subscriptions you already have, and bring their models into one workspace.',['OpenRouter','Anthropic','OpenAI','Perplexity','Hugging Face']],
    ['Local AI','cpu','On-device models for private, offline and low-cost work.',['LM Studio','Local LLMs','Apple-native intelligence']],
    ['Apps','folder','Connect the places your projects already live, with permissions managed centrally.',['GitHub','GitLab','Docker','Vercel']],
    ['Plugins','plug','Extend AIOS with plugins, with approvals and compatibility checks built in.',['Install','Update','Disable','Share']],
    ['Skills','bolt','Reusable know-how you can install, create, import and share. An upgrader can recommend what to add.',['Install','Create','Import','Auto-upgrade']],
    ['Agents','user','Specialist agents coordinated by the core: planners, builders, testers and verifiers.',['Planner','Builder','Tester','Verifier']],
    ['MCP servers','box','Connect Model Context Protocol servers once and use them everywhere AIOS runs.',['Connect','Permission','Reuse']],
    ['IDEs','code','Bring AIOS into the tools you build in.',['Xcode','Zed','AIOS IDE (planned)']],
    ['Browser tools','search','Automation, screenshots and DOM inspection so AIOS can use what it builds.',['Playwright','Screenshots','Screen recording']]
  ];
  const N=E.length;
  const pos=E.map((_,i)=>{const a=i/N*Math.PI*2-Math.PI/2;return[50+Math.cos(a)*37,50+Math.sin(a)*36.5]});
  const svg=$('#ecoLines');
  svg.innerHTML=`<ellipse cx="50" cy="50" rx="37" ry="36.5"/>`+pos.map(p=>`<line x1="50" y1="50" x2="${p[0]}" y2="${p[1]}"/>`).join('');
  const lines=$$('line',svg);
  pos.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='eco-n';b.style.left=p[0]+'%';b.style.top=p[1]+'%';b.setAttribute('aria-pressed','false');b.innerHTML=ic(E[i][1])+E[i][0];b.addEventListener('click',()=>pick(i));b.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches)pick(i)});b.addEventListener('focus',()=>pick(i));ring.appendChild(b)});
  const nodes=$$('.eco-n',ring);
  function pick(i){
    nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)));lines.forEach((l,j)=>l.classList.toggle('on',i===j));
    $('#ecoDetail').innerHTML=`<h3>${E[i][0]}</h3><p>${E[i][2]}</p><div class="eco-tags">${E[i][3].map(t=>`<span>${t}</span>`).join('')}</div>`;
  }
  pick(0);
  const P={
    'Game Development':['Game engine connectors','Asset and pixel-art skills','Playtest agent'],
    'App Development':['Project scaffolding skills','Device test agent','Release checklists'],
    'Swift Development':['Xcode connector','Swift and SwiftUI skills','Simulator test agent'],
    'Website Development':['Web framework skills','Browser test agent','Deploy connector'],
    'Pixel Art Designer':['Pixel-art skills','Palette tools','Animation export'],
    'UI/UX Designer':['Design-system skills','Prototype agent','Accessibility review'],
    '3D Designer':['3D tool connectors','Asset pipeline skills','Render review agent']
  };
  const row=$('#packRow');row.innerHTML=Object.keys(P).map(k=>`<button type="button" class="pack" aria-pressed="false">${k}</button>`).join('');
  const pb=$$('.pack',row);
  function pack(k){pb.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===k)));$('#packDetail').innerHTML=P[k].map(x=>`<span>${ic('check')}${x}</span>`).join('')}
  pb.forEach(b=>b.addEventListener('click',()=>pack(b.textContent)));pack('Swift Development');
})();

/* ==========================================================================
   Premium dial
   ========================================================================== */
(function premium(){
  const el=$('#dialSeg');if(!el)return;
  const D={
    auto:{n:'Auto',ic:'bolt',d:'Balanced by default. AIOS sends each step to the most efficient model that can do it well, and saves the strongest for when it counts.',mix:[58,34,8],r:['Efficient first','Premium only when needed','Core checks',1,'Everyday work','Fast and economical']},
    ultra:{n:'UltraBuild',ic:'bolt',d:'Better models, used with judgement. AIOS reaches for stronger providers more often when the task justifies it, and still routes intelligently.',mix:[22,46,32],r:['Stronger models, more often','Still cost-aware','Extended checks',3,'Serious builds','Quality that justifies the spend']},
    infinity:{n:'Infinity',ic:'inf',d:'The highest quality AIOS can reach. Premium providers first, credits used more aggressively, and far more extensive execution and verification.',mix:[0,14,86],r:['Best available, every step','Quality over cost','Exhaustive',4,'Work that must be right','Independent re-checks']}
  };
  const mat=$('#mat');
  function set(v){
    const d=D[v];mat.dataset.m=v;$('#matName').textContent=d.n;$('#matName').className=v==='auto'?'':'gold-text';
    $('#matIc').innerHTML=`<use href="#i-${d.ic}"/>`;$('#matDesc').textContent=d.d;
    $$('#mixbar div').forEach((b,i)=>{b.style.setProperty('--v',d.mix[i]);b.style.display=d.mix[i]===0?'none':'flex';const sp=$('span',b);sp.textContent=d.mix[i]>9?['Efficient','Balanced','Premium'][i]+' '+d.mix[i]+'%':d.mix[i]+'%'});
    $('#mr1').textContent=d.r[0];$('#mr1e').textContent=d.r[1];$('#mr2').textContent=d.r[2];$('#mr2e').textContent='';$('#mr3').textContent=d.r[4];$('#mr3e').textContent=d.r[5];
    $$('#pips i').forEach((p,i)=>p.classList.toggle('on',i<d.r[3]));
  }
  seg(el,[{v:'auto',l:'Auto'},{v:'ultra',l:'UltraBuild'},{v:'infinity',l:'Infinity'}],'infinity',set);set('infinity');
  const mi=$('#matIn');
  mi.addEventListener('pointermove',e=>{const r=mi.getBoundingClientRect();mi.style.setProperty('--mx',(e.clientX-r.left)+'px');mi.style.setProperty('--my',(e.clientY-r.top)+'px')});
})();

/* ==========================================================================
   Connect
   ========================================================================== */
(function connect(){
  const on=$('#cnOn');if(!on)return;
  const plug=$('#cnPlug'),lim=$('#cnLimit'),limV=$('#cnLimitV'),box=$('#cnStatus'),txt=$('#cnText'),dot=$('.sdot',box),spark=$('.spark',box);
  spark.innerHTML='<i></i>'.repeat(12);const bars=$$('i',spark);let t=0,told=false;
  function render(){
    lim.disabled=!on.checked;lim.style.setProperty('--p',((lim.value-lim.min)/(lim.max-lim.min)*100)+'%');limV.textContent=lim.value+'%';
    box.classList.toggle('live',on.checked);dot.style.background=on.checked?'var(--ios-green)':'var(--text-3)';
    txt.textContent=on.checked?(plug.checked?`Active when plugged in · up to ${lim.value}% of idle capacity`:`Active · up to ${lim.value}% of idle capacity`):'Off · nothing is shared';
    clearInterval(t);
    if(on.checked&&!RM){const f=()=>bars.forEach(b=>b.style.height=(3+Math.random()*19)+'px');f();t=setInterval(f,700)}
    else bars.forEach(b=>b.style.height=on.checked?'10px':'3px');
  }
  on.addEventListener('change',()=>{render();if(on.checked&&!told){told=true;toast('Preview only. Nothing runs on your computer.')}});
  plug.addEventListener('change',render);lim.addEventListener('input',render);render();
})();

/* ==========================================================================
   Pricing (proposed, preview only)
   ========================================================================== */
(function pricing(){
  const box=$('#tiers');if(!box)return;
  const T=[
    {n:'Free',p:'0',for:'The basic AIOS experience.',f:['Chat interface with multiple conversations','Plugins and apps','OpenRouter and FreeLLMAPI','Bring your own provider accounts','Basic local model support','A small token allowance for basic use']},
    {n:'Smart Auto',p:'4.99',for:'Intelligent automatic model selection and routing.',flag:'Most popular',feat:1,f:['Automatic model selection by task','Routing across your connected providers','A larger token allowance','Builds on the Free experience']},
    {n:'Pro',p:'9.99',for:'Advanced AIOS capabilities for demanding work.',f:['Advanced workflows and integrations','More capable AIOS features','An even larger token allowance','Builds on Smart Auto']}
  ];
  box.innerHTML=T.map((t,i)=>`<div class="tier ${t.feat?'feat':''} rv" style="--d:${i*.06}s"><h3>${t.n}</h3>${t.flag?`<span class="flag">${t.flag}</span>`:''}<p class="for">${t.for}</p><div class="amt"><b>$${t.p}</b><span>${t.p==='0'?'forever':'/ month'}</span></div><ul>${t.f.map(f=>`<li>${ic('check')}<span>${f}</span></li>`).join('')}</ul><a class="btn btn-primary" href="#early-access">Get early access</a></div>`).join('');
  const M=[
    {n:'Personality',p:'$0.99',s:'Entry-level premium',d:'<b>Personality</b> is the entry-level premium option. It includes Connect Basic. Free does not include any Connect usage.'},
    {n:'Basic',p:'$1.99',s:'More capable everyday use',d:'<b>Basic</b> is a low-cost step up for more capable everyday usage.'},
    {n:'Business',p:'$99.99',s:'For organisations',d:'<b>Business</b> is aimed at organisations: team management, shared resources, advanced permissions, centralised integrations, administrative controls and business workflows.'},
    {n:'Advanced',p:'To be decided',tba:1,s:'Higher-capability offering',d:'<b>Advanced</b> is a higher-capability plan we are still exploring. Price and features are not decided.'},
    {n:'Advanced Team',p:'To be decided',tba:1,s:'Higher capability, for teams',d:'<b>Advanced Team</b> is a team version of Advanced that we are still exploring. Price and features are not decided.'}
  ];
  const mp=$('#mp'),det=$('#mpDetail');
  mp.innerHTML=M.map((m,i)=>`<button type="button" class="mp-i" aria-expanded="false" data-i="${i}"><b>${m.n}</b><span class="p ${m.tba?'tba':''}">${m.p}</span><small>${m.s}</small></button>`).join('');
  mp.addEventListener('click',e=>{const b=e.target.closest('.mp-i');if(!b)return;const open=b.getAttribute('aria-expanded')==='true';$$('.mp-i',mp).forEach(x=>x.setAttribute('aria-expanded','false'));if(open){det.classList.remove('show');return}b.setAttribute('aria-expanded','true');det.innerHTML=M[+b.dataset.i].d;det.classList.add('show')});
  if('IntersectionObserver'in window&&!RM){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});$$('.tier',box).forEach(t=>io.observe(t))}else $$('.tier',box).forEach(t=>t.classList.add('in'));
})();

/* ==========================================================================
   Waitlist
   ========================================================================== */
(function waitlist(){
  const f=$('#wl');if(!f)return;const msg=$('#wlMsg'),sec=$('#early-access');
  f.addEventListener('submit',async e=>{
    e.preventDefault();const email=$('#wlEmail').value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.className='wl-msg err';msg.textContent='Enter a valid email address.';$('#wlEmail').focus();return}
    const btn=$('button',f);btn.disabled=true;
    try{
      if(WAITLIST_ENDPOINT){const r=await fetch(WAITLIST_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,source:'aios-preview'})});if(!r.ok)throw 0}
      else{try{const k='aios-waitlist';const a=JSON.parse(localStorage.getItem(k)||'[]');if(!a.includes(email))a.push(email);localStorage.setItem(k,JSON.stringify(a))}catch(_){}}
      msg.textContent='';sec.classList.add('done');
    }catch(_){msg.className='wl-msg err';msg.textContent='Something went wrong. Please try again.';btn.disabled=false}
  });
  $('#wlEmail').addEventListener('input',()=>{msg.textContent=''});
})();

/* ---------- global scroll hooks ---------- */
let navTick=false;
addEventListener('scroll',()=>{if(navTick)return;navTick=true;requestAnimationFrame(()=>{navTick=false;updateNav()})},{passive:true});
addEventListener('resize',updateNav);
updateNav();
})();
