/* ---------------- OBJECTS ---------------- */
const objectives = [
  {t:"Encapsulation", d:"Bundles data and the methods that act on it into one unit. The object's internal state stays protected; the outside world touches it only through defined methods."},
  {t:"Abstraction", d:"Exposes only what a user of the object needs — the what, not the how. Complex internal logic stays hidden behind a simple, stable interface."},
  {t:"Data hiding", d:"Keeps internal fields private so they can't be changed directly or unexpectedly, preventing accidental corruption of an object's state."},
  {t:"State + behaviour + identity", d:"Every object is defined by three things at once: its data (state), its methods (behaviour), and its distinct existence in memory (identity)."},
  {t:"Message passing", d:"Objects communicate by calling each other's methods — sending a 'message' — rather than reaching directly into one another's data."},
  {t:"Modularity", d:"Each object is a self-contained module. Systems built from objects can be developed, tested and debugged piece by piece."},
];

const cardsEl = document.getElementById('objectCards');
objectives.forEach((o,i)=>{
  const btn = document.createElement('button');
  btn.className = 'card';
  btn.id = 'obj-card-'+i;
  btn.setAttribute('aria-expanded','false');
  btn.innerHTML = `
    <div class="card-top">
      <span class="card-index">0${i+1}</span>
      <span class="card-title">${o.t}</span>
      <span class="chev">+</span>
    </div>
    <div class="card-body"><div class="card-body-inner">${o.d}</div></div>
  `;
  btn.addEventListener('click', ()=>{
    const open = btn.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true':'false');
  });
  cardsEl.appendChild(btn);
});

/* ---------------- SHAPES (inheritance tree) ---------------- */
const nodeData = {
  shape: {
    head:"Shape.class",
    code:`<span class="kw">abstract class</span> Shape {
  <span class="cm">// shared blueprint</span>
  <span class="kw">protected</span> String name;

  <span class="kw">abstract</span> <span class="kw">double</span> area();
  <span class="kw">abstract</span> <span class="kw">double</span> perimeter();
}`,
    note:"<b>Shape</b> is the base class — drawn once. It declares what every shape must be able to do, without saying how."
  },
  circle:{
    head:"Circle.class extends Shape",
    code:`<span class="kw">class</span> Circle <span class="kw">extends</span> Shape {
  <span class="kw">double</span> radius;

  <span class="kw">double</span> area() {
    <span class="kw">return</span> Math.PI * radius * radius;
  }
}`,
    note:"<b>Inheritance</b> — Circle reuses Shape's structure and only defines the parts that are actually new."
  },
  square:{
    head:"Square.class extends Shape",
    code:`<span class="kw">class</span> Square <span class="kw">extends</span> Shape {
  <span class="kw">double</span> side;

  <span class="kw">double</span> area() {
    <span class="kw">return</span> side * side;
  }
}`,
    note:"<b>Reusability</b> — no need to redeclare name, perimeter() signature, or any shared plumbing."
  },
  triangle:{
    head:"Triangle.class extends Shape",
    code:`<span class="kw">class</span> Triangle <span class="kw">extends</span> Shape {
  <span class="kw">double</span> base, height;

  <span class="kw">double</span> area() {
    <span class="kw">return</span> 0.5 * base * height;
  }
}`,
    note:"<b>Extensibility</b> — a brand-new shape slots into the family without touching Shape or its siblings."
  }
};

const treeSvg = document.getElementById('treeSvg');
const codeHead = document.getElementById('codeHead');
const codeBody = document.getElementById('codeBody');
const codeNote = document.getElementById('codeNote');

function renderNode(key){
  const d = nodeData[key];
  codeHead.textContent = d.head;
  codeBody.innerHTML = d.code;
  codeNote.innerHTML = d.note;
  treeSvg.querySelectorAll('.tree-node').forEach(n=>n.classList.toggle('active', n.dataset.node===key));
}
treeSvg.querySelectorAll('.tree-node').forEach(n=>{
  n.addEventListener('click', ()=>renderNode(n.dataset.node));
  n.setAttribute('tabindex','0');
  n.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); renderNode(n.dataset.node);} });
});
renderNode('shape');

/* ---------------- FIGURES (polymorphism demo) ---------------- */
const figures = {
  Circle:{
    fields:[{key:'r', label:'Radius', def:40}],
    area:(v)=> Math.PI*v.r*v.r,
    draw:(v)=>`<circle class="figure-shape" cx="100" cy="80" r="${Math.min(v.r,70)}"/>`
  },
  Rectangle:{
    fields:[{key:'w', label:'Width', def:60},{key:'h', label:'Height', def:36}],
    area:(v)=> v.w*v.h,
    draw:(v)=>{
      const w=Math.min(v.w,150), h=Math.min(v.h,110);
      return `<rect class="figure-shape" x="${100-w/2}" y="${80-h/2}" width="${w}" height="${h}"/>`;
    }
  },
  Triangle:{
    fields:[{key:'b', label:'Base', def:70},{key:'h', label:'Height', def:50}],
    area:(v)=> 0.5*v.b*v.h,
    draw:(v)=>{
      const b=Math.min(v.b,150), h=Math.min(v.h,110);
      const x0=100-b/2, x1=100+b/2, ytop=80-h/2, ybot=80+h/2;
      return `<polygon class="figure-shape" points="100,${ytop} ${x1},${ybot} ${x0},${ybot}"/>`;
    }
  }
};

const figTabs = document.getElementById('figTabs');
const figureSvg = document.getElementById('figureSvg');
const figInputs = document.getElementById('figInputs');
const areaOut = document.getElementById('areaOut');
const callName = document.getElementById('callName');

let currentFig = 'Circle';
let values = {};

Object.keys(figures).forEach(name=>{
  const b = document.createElement('button');
  b.className = 'tab' + (name===currentFig ? ' active':'');
  b.textContent = name;
  b.addEventListener('click', ()=> selectFigure(name));
  figTabs.appendChild(b);
});

function selectFigure(name){
  currentFig = name;
  values = {};
  figures[name].fields.forEach(f=> values[f.key]=f.def);
  document.querySelectorAll('.tab').forEach(t=> t.classList.toggle('active', t.textContent===name));
  callName.textContent = name;
  renderInputs();
  renderFigure();
}

function renderInputs(){
  figInputs.innerHTML = '';
  figures[currentFig].fields.forEach(f=>{
    const wrap = document.createElement('label');
    wrap.className = 'field';
    wrap.innerHTML = `${f.label}`;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '1';
    input.value = values[f.key];
    input.addEventListener('input', ()=>{
      values[f.key] = parseFloat(input.value) || 0;
      renderFigure();
    });
    wrap.appendChild(input);
    figInputs.appendChild(wrap);
  });
}

function renderFigure(){
  figureSvg.innerHTML = figures[currentFig].draw(values);
  const a = figures[currentFig].area(values);
  areaOut.textContent = a.toFixed(2);
}

selectFigure('Circle');

/* ---------------- EVERYDAY OBJECTS (analogy gallery) ---------------- */
const icons = {
  atm:`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="4" width="28" height="32" rx="2" fill="none" stroke="var(--cyan)" stroke-width="1.6"/><rect x="11" y="9" width="18" height="10" fill="none" stroke="var(--paper)" stroke-width="1.2"/><circle cx="14" cy="26" r="1.6" fill="var(--amber)"/><circle cx="20" cy="26" r="1.6" fill="var(--amber)"/><circle cx="26" cy="26" r="1.6" fill="var(--amber)"/><rect x="11" y="30" width="18" height="2" fill="var(--muted)"/></svg>`,
  remote:`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="3" width="16" height="34" rx="4" fill="none" stroke="var(--cyan)" stroke-width="1.6"/><circle cx="20" cy="11" r="2.4" fill="none" stroke="var(--paper)" stroke-width="1.2"/><rect x="15" y="17" width="4" height="4" fill="var(--amber)"/><rect x="21" y="17" width="4" height="4" fill="var(--amber)"/><rect x="15" y="23" width="4" height="4" fill="var(--muted)"/><rect x="21" y="23" width="4" height="4" fill="var(--muted)"/><rect x="15" y="29" width="10" height="3" fill="none" stroke="var(--paper)" stroke-width="1"/></svg>`,
  vehicle:`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><path d="M5 26 L9 15 L28 15 L33 26 Z" fill="none" stroke="var(--cyan)" stroke-width="1.6"/><rect x="5" y="26" width="28" height="4" fill="none" stroke="var(--paper)" stroke-width="1.2"/><circle cx="12" cy="31" r="3" fill="none" stroke="var(--amber)" stroke-width="1.4"/><circle cx="27" cy="31" r="3" fill="none" stroke="var(--amber)" stroke-width="1.4"/></svg>`,
  animal:`<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="17" r="9" fill="none" stroke="var(--cyan)" stroke-width="1.6"/><path d="M13 10 L10 4 M27 10 L30 4" stroke="var(--paper)" stroke-width="1.4" fill="none"/><circle cx="16.5" cy="16" r="1.2" fill="var(--paper)"/><circle cx="23.5" cy="16" r="1.2" fill="var(--paper)"/><path d="M16 21 Q20 24 24 21" stroke="var(--amber)" stroke-width="1.3" fill="none"/></svg>`
};

const analogies = [
  {
    key:'atm', name:'ATM Machine', tag:'Abstraction',
    real:"You insert a card, enter a PIN, and press a button for cash. The verification, ledger updates, and bank network calls happening behind that screen are completely hidden from you — you only ever see the essential controls.",
    code:"<b>atm.withdraw(2000)</b> exposes one simple method. Everything it triggers internally — auth checks, balance locks, network calls — is abstracted away from the caller."
  },
  {
    key:'remote', name:'TV Remote Control', tag:'Encapsulation',
    real:"Pressing 'Vol +' changes the volume, but the infrared signalling, internal circuitry and battery wiring are sealed inside the casing. You interact only through the buttons provided.",
    code:"<b>remote.volumeUp()</b> is the only access point. The remote's internal state (signal codes, battery level) stays private and protected from outside interference."
  },
  {
    key:'vehicle', name:'Vehicle Family', tag:'Inheritance',
    real:"A Car, Bike and Truck are all still vehicles — they share the idea of an engine, wheels and the ability to move — but each specialises that shared idea differently.",
    code:"<b>class Car extends Vehicle</b>, <b>class Truck extends Vehicle</b> — both inherit move() and fuel() from Vehicle, then override only what makes them distinct."
  },
  {
    key:'animal', name:'Animal Sounds', tag:'Polymorphism',
    real:"Tell a Dog, Cat and Cow all to 'make a sound' and each responds in its own way — bark, meow, moo — even though you gave the exact same instruction to each.",
    code:"<b>animal.makeSound()</b> — one method name, resolved differently depending on which animal object it's actually called on, decided at runtime."
  }
];

const analogyList = document.getElementById('analogyList');
const analogyPanel = document.getElementById('analogyPanel');

function renderAnalogyList(activeKey){
  analogyList.innerHTML = '';
  analogies.forEach(a=>{
    const btn = document.createElement('button');
    btn.className = 'analogy-btn' + (a.key===activeKey ? ' active':'');
    btn.innerHTML = `
      <span class="analogy-icon">${icons[a.key]}</span>
      <span>
        <span class="analogy-name">${a.name}</span>
        <span class="analogy-tag">${a.tag}</span>
      </span>
    `;
    btn.addEventListener('click', ()=> selectAnalogy(a.key));
    analogyList.appendChild(btn);
  });
}

function selectAnalogy(key){
  const a = analogies.find(x=>x.key===key);
  renderAnalogyList(key);
  analogyPanel.innerHTML = `
    <div class="analogy-panel-top">
      <span class="analogy-panel-icon">${icons[a.key]}</span>
      <div>
        <div class="analogy-panel-title">${a.name}</div>
        <div class="analogy-panel-tag">${a.tag}</div>
      </div>
    </div>
    <div class="analogy-real">${a.real}</div>
    <div class="analogy-code">${a.code}</div>
  `;
}

selectAnalogy('atm');

/* ---------------- OBJECTIVES MAP ---------------- */
function flash(el, colorVar){
  if(!el) return;
  el.style.setProperty('--flash-color', `var(${colorVar})`);
  el.classList.remove('flash-ring');
  void el.offsetWidth; // restart animation if clicked repeatedly
  el.classList.add('flash-ring');
  setTimeout(()=> el.classList.remove('flash-ring'), 1300);
}

function openObjectCard(i, colorVar){
  const card = document.getElementById('obj-card-'+i);
  if(!card) return;
  card.classList.add('open');
  card.setAttribute('aria-expanded','true');
  card.scrollIntoView({behavior:'smooth', block:'center'});
  flash(card, colorVar);
}

function goShapeNode(key, colorVar){
  renderNode(key);
  document.getElementById('shapes').scrollIntoView({behavior:'smooth', block:'start'});
  flash(document.querySelector('.code-panel'), colorVar);
}

function goFigure(name, colorVar){
  selectFigure(name);
  document.getElementById('figures').scrollIntoView({behavior:'smooth', block:'start'});
  flash(document.querySelector('.interface-panel'), colorVar);
}

function goAnalogy(key, colorVar){
  selectAnalogy(key);
  document.getElementById('analogies').scrollIntoView({behavior:'smooth', block:'start'});
  flash(document.getElementById('analogyPanel'), colorVar);
}

const pillars = {
  encapsulation:{
    label:'Encapsulation', color:'--p-enc',
    blurb:"Bundling data and behaviour together, then shielding that data from outside interference — traced from a single capsule card all the way to a remote control's sealed casing.",
    hits:[
      {sheet:'Sheet 01 · Objects', text:'Encapsulation', go:()=>openObjectCard(0,'--p-enc')},
      {sheet:'Sheet 01 · Objects', text:'Data hiding', go:()=>openObjectCard(2,'--p-enc')},
      {sheet:'Sheet 04 · Everyday Objects', text:'TV Remote Control', go:()=>goAnalogy('remote','--p-enc')}
    ]
  },
  abstraction:{
    label:'Abstraction', color:'--p-abs',
    blurb:"Exposing only the essential interface while hiding internal complexity — from an abstract Shape class down to an ATM's single withdrawal button.",
    hits:[
      {sheet:'Sheet 01 · Objects', text:'Abstraction', go:()=>openObjectCard(1,'--p-abs')},
      {sheet:'Sheet 02 · Shapes', text:'abstract class Shape', go:()=>goShapeNode('shape','--p-abs')},
      {sheet:'Sheet 04 · Everyday Objects', text:'ATM Machine', go:()=>goAnalogy('atm','--p-abs')}
    ]
  },
  inheritance:{
    label:'Inheritance', color:'--p-inh',
    blurb:"Deriving specialised classes from a shared base so common structure is written once — the Shape family tree, mirrored by any family of vehicles.",
    hits:[
      {sheet:'Sheet 02 · Shapes', text:'Circle extends Shape', go:()=>goShapeNode('circle','--p-inh')},
      {sheet:'Sheet 02 · Shapes', text:'Square extends Shape', go:()=>goShapeNode('square','--p-inh')},
      {sheet:'Sheet 02 · Shapes', text:'Triangle extends Shape', go:()=>goShapeNode('triangle','--p-inh')},
      {sheet:'Sheet 04 · Everyday Objects', text:'Vehicle Family', go:()=>goAnalogy('vehicle','--p-inh')}
    ]
  },
  polymorphism:{
    label:'Polymorphism', color:'--p-poly',
    blurb:"One method call, many behaviours, resolved at runtime depending on the actual object — figure.area() and an animal's 'make a sound' are the same idea wearing different clothes.",
    hits:[
      {sheet:'Sheet 01 · Objects', text:'Message passing', go:()=>openObjectCard(4,'--p-poly')},
      {sheet:'Sheet 03 · Figures', text:'figure.area() demo', go:()=>goFigure('Circle','--p-poly')},
      {sheet:'Sheet 04 · Everyday Objects', text:'Animal Sounds', go:()=>goAnalogy('animal','--p-poly')}
    ]
  }
};

const mapPanelHead = document.getElementById('mapPanelHead');
const mapBlurb = document.getElementById('mapBlurb');
const hitsList = document.getElementById('hitsList');

function renderPillar(key){
  const p = pillars[key];
  document.querySelectorAll('.pillar-node').forEach(n=> n.classList.toggle('active', n.dataset.pillar===key));
  mapPanelHead.textContent = p.label;
  mapPanelHead.style.color = `var(${p.color})`;
  mapBlurb.textContent = p.blurb;
  hitsList.innerHTML = '';
  p.hits.forEach(h=>{
    const b = document.createElement('button');
    b.className = 'hit-btn';
    b.style.setProperty('--hit-color', `var(${p.color})`);
    b.innerHTML = `<span class="hit-sheet">${h.sheet}</span><span class="hit-text">${h.text}</span>`;
    b.addEventListener('click', h.go);
    hitsList.appendChild(b);
  });
}

document.querySelectorAll('.pillar-node').forEach(n=>{
  n.setAttribute('tabindex','0');
  n.addEventListener('click', ()=> renderPillar(n.dataset.pillar));
  n.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); renderPillar(n.dataset.pillar);} });
});
renderPillar('encapsulation');