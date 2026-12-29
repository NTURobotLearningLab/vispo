'use strict';
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const mean = nums => nums.reduce((a,b)=>a+b,0)/nums.length;
const fmt = n => String(Number(n.toFixed(1)));
const pct = n => fmt(n)+'%';
const pressed = (id,key) => $$(id+' button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.key===key));
const menu = $('.mobile');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',open);
  $('#menu').classList.toggle('open',open);
}
menu.onclick = ()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{ if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#menu').classList.contains('open')) { toggleMenu(false); menu.focus(); }
});
const sections = $$('main section');
function highlight() {
  const last = Math.ceil(innerHeight+scrollY)>=document.documentElement.scrollHeight-1;
  const current = last ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top<=115).at(-1) || sections[0];
  $$('#menu a').forEach(a=>{
    if(a.hash==='#'+current.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);

const modal = $('dialog');
function enlarge(title,html,caption,kind='') {
  modal.className = kind;
  $('#zoom-title').textContent=title;
  $('#large').innerHTML=html;
  $('#legend').textContent=caption;
  modal.showModal();
  if (kind==='diagram' && $('#large').scrollWidth>$('#large').clientWidth) {
    $('#legend').textContent='Scroll sideways to explore the three stages. '+caption;
    $('#large').tabIndex=0;
  } else $('#large').removeAttribute('tabindex');
}
$('.d-head button').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
});
modal.onclose=()=>$('#large').replaceChildren();

const examples = {
  real: {
    file:'mug', scope:'Real robot · 20 trials per method',
    text:'<b>VISPO favors the rim.</b> It gives the gripper more room for alignment error. On the PiPER arm, mug picking succeeds in 18 of 20 trials with VISPO, compared with 8 for Base.',
    alt:['Many failed paths toward the handle and successful paths to the rim.', 'The gripper still takes several failed paths to the handle.', 'Most paths lead to the rim, with fewer failures.']
  },
  meta: {
    file:'assembly', scope:'MetaWorld · 100 seeds per task',
    text:'<b>VISPO releases the part closer to the peg.</b> A shorter drop leaves less room for error to accumulate. Across 100 MetaWorld seeds, VISPO reaches 79% success, 1.5 percentage points above Direct DPO.',
    alt:['The gripper releases the part at a range of heights.', 'Some releases high above the peg still fail.', 'Release points cluster closer to the peg.']
  }
};
const methods=['Base','Direct DPO','VISPO'];
const fileParts=['base','direct','vispo'];
const legend='Green paths indicate success and red paths indicate failure. Rates come from the evaluation tables.';
let example;
function trajectory(i) {
  const d=examples[example];
  return `<img src="assets/${d.file}-${fileParts[i]}.webp" width="1200" height="1000" alt="${methods[i]}. ${d.alt[i]}">`;
}
function showExample(key) {
  example=key;
  const data=benchmarks[key], ex=examples[key];
  pressed('#example',key);
  $('#scope').textContent=ex.scope;
  $('#gallery').innerHTML=methods.map((m,i)=>{
    const value=data.scores[m][0];
    return `<button class="plot" aria-label="Enlarge ${m}, ${pct(value)} success">
      <span class="frame">${trajectory(i)}<span class="zoom">${icon('enlarge')}</span></span>
      <span class="label"><b>${m}</b> <strong>${pct(value)}</strong></span>
      <span class="track"><span style="width:${value}%"></span></span>
    </button>`;
  }).join('');
  $$('.plot').forEach((b,i)=>b.onclick=()=>enlarge(
    data.tasks[0]+' · '+methods[i]+' · '+pct(data.scores[methods[i]][0])+' success',
    trajectory(i),ex.scope+'. '+legend
  ));
  $('#insight').innerHTML=ex.text;
}
$$('#example button').forEach(b=>b.onclick=()=>showExample(b.dataset.key));
showExample('real');
$('#compare').onclick=()=>{
  const d=benchmarks[example];
  enlarge(d.tasks[0]+' · '+d.name,
    `<div class="wipe">${trajectory(2)}${trajectory(0)}
      <span class="before">Base · ${pct(d.scores.Base[0])}</span>
      <span class="after">VISPO · ${pct(d.scores.VISPO[0])}</span>
      <div class="handle"><i>‹ ›</i></div>
      <input type="range" min="0" max="100" value="50" aria-label="Portion showing base planner">
    </div>`, 'Drag the divider or use the arrow keys. '+legend,'comparison');
  const range=$('.wipe input');
  range.oninput=()=>{
    $('.wipe').style.setProperty('--split',range.value+'%');
    $('.before').hidden=range.value<25;
    $('.after').hidden=range.value>75;
    range.setAttribute('aria-valuetext',range.value+'% base planner, '+(100-range.value)+'% VISPO');
  };
  range.oninput();
  range.focus({preventScroll:true});
};

$$('.stage').forEach(button=>{
  button.onclick=()=>{
    const title=button.parentElement.querySelector('h3').textContent;
    const images=[...button.querySelectorAll('img')].map(img=>img.outerHTML).join('');
    enlarge(title,images,button.dataset.caption);
  };
});
$('#framework').onclick=()=>enlarge('VISPO training pipeline','<img src="assets/framework.webp" width="2590" height="785" alt="Pretraining, execution and reward modeling, followed by preference optimization.">','Figure 2. The reward model compares new plans without further robot trials.','diagram');

let benchmark;
const task=$('#task');
$('#bench').innerHTML=Object.entries(benchmarks).map(([key,d])=>{
  const base=mean(d.scores.Base), ours=mean(d.scores.VISPO);
  return `<button data-key="${key}"><b>${d.name}</b>
    <span class="metric">${pct(base)} ${icon('arrow')} <strong>${pct(ours)}</strong></span>
    <span>+${fmt(ours-base)} points · ${d.tasks.length} tasks</span></button>`;
}).join('');
function selectBench(key) {
  benchmark=key;
  pressed('#bench',key);
  const d=benchmarks[key];
  task.replaceChildren(new Option('All tasks (mean)',-1),...d.tasks.map((t,i)=>new Option(t,i)));
  $('#sample').textContent=d.platform+' · '+d.count+'.';
  $('#scores').innerHTML=`<caption>${d.name} · Success rate (%) · Best scores in bold</caption>
    <thead><tr><th scope="col">Task</th>${Object.keys(d.scores).map(m=>`<th scope="col">${m}</th>`).join('')}</tr></thead>
    <tbody>${[...d.tasks,'Mean'].map((t,i)=>{
      const row=Object.values(d.scores).map(a=>a[i]??mean(a));
      return `<tr><th scope="row">${t}</th>${row.map(n=>`<td>${n===Math.max(...row)?'<b>'+fmt(n)+'</b>':fmt(n)}</td>`).join('')}</tr>`;
    }).join('')}</tbody>`;
  renderChart();
}
function renderChart(){
  const d=benchmarks[benchmark], idx=Number(task.value);
  const rows=Object.entries(d.scores).map(([m,a])=>[m,a[idx]??mean(a)]);
  const score=rows.at(-1)[1], base=rows[0][1];
  const best=Math.max(...rows.slice(0,-1).map(r=>r[1]));
  const other=rows.slice(0,-1).filter(r=>r[1]===best).map(r=>r[0]).join(' and ');
  $('#bars').innerHTML=rows.map(([m,n])=>
    `<div class="bar"><span>${m}</span><div class="track"><span style="width:${n}%"></span></div><b>${pct(n)}</b></div>`).join('');
  let text = score===best ? 'VISPO ties '+other+' at '+pct(score)+'.' :
    score<best ? other+' leads at '+pct(best)+', compared with '+pct(score)+' for VISPO.' :
    'VISPO leads the next best method, '+other+', by '+fmt(score-best)+(score-best===1?' percentage point.':' percentage points.');
  if(benchmark==='real' && idx>=0) text+=' VISPO succeeds in '+(score/5)+' of 20 trials, compared with '+(base/5)+' for Base.';
  $('#context').textContent=text;
}
task.onchange=renderChart;
$$('#bench button').forEach(b=>b.onclick=()=>selectBench(b.dataset.key));
selectBench('real');
const order=['libero','meta','real'];
$('#studies').innerHTML=Object.entries(ablations).map(([name,rows])=>
  `<table><caption>${name}</caption><thead><tr><th scope="col">Variant</th>${order.map(k=>`<th scope="col">${benchmarks[k].name}</th>`).join('')}</tr></thead>
  <tbody>${Object.entries(rows).map(([variant,values])=>`<tr><th scope="row">${variant}</th>${order.map((k,i)=>`<td>${pct(values?values[i]:mean(benchmarks[k].scores.VISPO))}</td>`).join('')}</tr>`).join('')}</tbody></table>`
).join('');
highlight();
