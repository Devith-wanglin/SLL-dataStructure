let list = [];

function log(msg, t='info') {
  const el = document.getElementById('log');
  const d = document.createElement('div');
  d.className = `lg lg-${t}`;
  const now = new Date().toLocaleTimeString('km-KH',{hour12:false});
  d.textContent = `[${now}] ${msg}`;
  el.appendChild(d);
  el.scrollTop = el.scrollHeight;
}

function render(hlIdx=-1, nwIdx=-1) {
  const c = document.getElementById('viz');
  c.innerHTML = '';
  if (!list.length) {
    c.innerHTML = '<span class="empty-lbl">បញ្ជីទទេ — សូមបង្កើត ឬបន្ថែម ប្រអប់ (nodes)</span>';
  } else {
    list.forEach((v,i)=>{
      const w = document.createElement('div'); w.className='nd-wrap';
      const n = document.createElement('div'); n.className='nd';
      if(i===hlIdx) n.classList.add('hl');
      if(i===nwIdx) n.classList.add('nw');
      n.style.animationDelay=(i*.045)+'s';
      n.textContent = v;
      w.appendChild(n);
      if(i<list.length-1){const a=document.createElement('span');a.className='arr';a.textContent=' → ';w.appendChild(a);}
      c.appendChild(w);
    });
    const nl=document.createElement('span');nl.className='null-lbl';nl.textContent=' → NULL';
    c.appendChild(nl);
  }
  document.getElementById('s-count').textContent=list.length;
  document.getElementById('s-head').textContent=list.length?list[0]:'—';
  document.getElementById('s-tail').textContent=list.length?list[list.length-1]:'—';
}

function swTab(name, el) {
  document.querySelectorAll('.tab-content').forEach(t=>t.classList.remove('on'));
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('on'));
  document.getElementById('tc-'+name).classList.add('on');
  el.classList.add('on');
}

function toggleGuide() {
  document.getElementById('guideOverlay').classList.toggle('open');
}
function closeGuideOut(e) {
  if(e.target===document.getElementById('guideOverlay')) toggleGuide();
}

// CREATE
function genInputs() {
  const n=parseInt(document.getElementById('c-n').value);
  if(!n||n<1){log('⚠ សូមបញ្ចូលចំនួនប្រអប់ត្រឹមត្រូវ','err');return;}
  const c=document.getElementById('c-fields'); c.innerHTML='';
  for(let i=1;i<=n;i++){
    const f=document.createElement('div'); f.className='field';
    f.innerHTML=`<label>ប្រអប់ ${i} — វាយតម្លៃ</label><input type="number" id="ci-${i}" placeholder="តម្លៃ ${i}">`;
    c.appendChild(f);
  }
  log(`✓ បានបង្កើតប្រអប់បញ្ចូល ${n} ប្រអប់`,'info');
}

function createList() {
  const n=parseInt(document.getElementById('c-n').value);
  if(!n||n<1){log('⚠ សូមចុច «បង្កើតប្រអប់បញ្ចូល» ជាមុន','err');return;}
  const nl=[];
  for(let i=1;i<=n;i++){
    const v=parseFloat(document.getElementById('ci-'+i)?.value);
    if(isNaN(v)){log(`⚠ ប្រអប់ ${i} ទទេ ឬតម្លៃខុស`,'err');return;}
    nl.push(v);
  }
  list=nl;
  log(`✓ បានបង្កើតបញ្ជីជោគជ័យ: [${list.join(', ')}]`,'ok');
  render();
}

function clearList() {
  list=[];
  log('⚠ បានលុបបញ្ជីទាំងអស់','warn');
  render();
}

// INSERT
function insFront() {
  const v=parseFloat(document.getElementById('if-v').value);
  if(isNaN(v)){log('⚠ សូមវាយតម្លៃ','err');return;}
  list.unshift(v);
  log(`✓ បានបន្ថែម ${v} នៅ ប្រអប់ដំបូង (front)`,'ok');
  render(-1,0);
  document.getElementById('if-v').value='';
}

function insEnd() {
  const v=parseFloat(document.getElementById('ie-v').value);
  if(isNaN(v)){log('⚠ សូមវាយតម្លៃ','err');return;}
  list.push(v);
  log(`✓ បានបន្ថែម ${v} នៅ ប្រអប់ចុង (end)`,'ok');
  render(-1,list.length-1);
  document.getElementById('ie-v').value='';
}

function insAfter() {
  const k=parseFloat(document.getElementById('ia-k').value);
  const v=parseFloat(document.getElementById('ia-v').value);
  if(isNaN(k)||isNaN(v)){log('⚠ សូមវាយ គន្លឹះ និង តម្លៃ','err');return;}
  const idx=list.indexOf(k);
  if(idx===-1){log(`⚠ រកមិនឃើញ គន្លឹះ ${k} ក្នុងបញ្ជី`,'err');return;}
  list.splice(idx+1,0,v);
  log(`✓ បានបន្ថែម ${v} ក្រោយ ${k}`,'ok');
  render(-1,idx+1);
  document.getElementById('ia-k').value='';
  document.getElementById('ia-v').value='';
}

// DELETE
function delNode() {
  const v=parseFloat(document.getElementById('d-v').value);
  if(isNaN(v)){log('⚠ សូមវាយតម្លៃ','err');return;}
  if(!list.length){log('⚠ បញ្ជីទទេ!','err');return;}
  const idx=list.indexOf(v);
  if(idx===-1){log(`⚠ រកមិនឃើញ ${v} ក្នុងបញ្ជី`,'err');return;}
  list.splice(idx,1);
  log(`✓ បានលុប ${v} ជោគជ័យ`,'ok');
  render();
  document.getElementById('d-v').value='';
}

// SEARCH
function linSearch(k){for(let i=0;i<list.length;i++)if(list[i]===k)return i;return-1;}
function binSearch(arr,k){let l=0,r=arr.length-1;while(l<=r){const m=Math.floor((l+r)/2);if(arr[m]===k)return m;else if(arr[m]<k)l=m+1;else r=m-1;}return-1;}

function doSearch() {
  const k=parseFloat(document.getElementById('s-key').value);
  const t=document.getElementById('s-type').value;
  if(isNaN(k)){log('⚠ សូមវាយ គន្លឹះ','err');return;}
  if(!list.length){log('⚠ បញ្ជីទទេ!','err');return;}
  const el=document.getElementById('s-result'); el.style.display='block';
  if(t==='linear'){
    const p=linSearch(k);
    if(p===-1){el.innerHTML=`<span style="color:var(--red)">✗ រកមិនឃើញ: ${k}</span>`;log(`ស្វែងរកបន្ទន់: ${k} — រកមិនឃើញ`,'err');render();}
    else{el.innerHTML=`<span style="color:var(--green)">✓ រកឃើញ: ${k} នៅ ទីតាំង (position) ${p}</span>`;log(`ស្វែងរកបន្ទន់: ${k} — ទីតាំង ${p}`,'ok');render(p);}
  } else {
    const sorted=[...list].sort((a,b)=>a-b);
    const p=binSearch(sorted,k);
    if(p===-1){el.innerHTML=`<span style="color:var(--red)">✗ រកមិនឃើញ: ${k}</span><br><small style="color:var(--muted2)">បញ្ជីបន្ទាប់ពីតម្រៀប: [${sorted.join(', ')}]</small>`;log(`ស្វែងរកពាក់កណ្ដាល: ${k} — រកមិនឃើញ`,'err');}
    else{el.innerHTML=`<span style="color:var(--green)">✓ រកឃើញ: ${k} នៅ ទីតាំង (position) ${p}</span><br><small style="color:var(--muted2)">បញ្ជីបន្ទាប់ពីតម្រៀប: [${sorted.join(', ')}]</small>`;log(`ស្វែងរកពាក់កណ្ដាល: ${k} — ទីតាំង ${p} (ក្នុងបញ្ជីតម្រៀប)`,'ok');}
  }
}

// SORT ALGORITHMS
const sorts = {
  bubble: a=>{const r=[...a];for(let i=0;i<r.length-1;i++)for(let j=0;j<r.length-i-1;j++)if(r[j]>r[j+1])[r[j],r[j+1]]=[r[j+1],r[j]];return r;},
  selection: a=>{const r=[...a];for(let i=0;i<r.length-1;i++){let m=i;for(let j=i+1;j<r.length;j++)if(r[j]<r[m])m=j;[r[i],r[m]]=[r[m],r[i]];}return r;},
  insertion: a=>{const r=[...a];for(let i=1;i<r.length;i++){const k=r[i];let j=i-1;while(j>=0&&r[j]>k){r[j+1]=r[j];j--;}r[j+1]=k;}return r;},
  quick: function f(a){if(a.length<=1)return a;const p=a[a.length-1];return[...f(a.slice(0,-1).filter(x=>x<p)),p,...f(a.slice(0,-1).filter(x=>x>=p))];},
  merge: function f(a){if(a.length<=1)return a;const m=Math.floor(a.length/2),L=f(a.slice(0,m)),R=f(a.slice(m)),r=[];let i=0,j=0;while(i<L.length&&j<R.length)r.push(L[i]<=R[j]?L[i++]:R[j++]);return[...r,...L.slice(i),...R.slice(j)];},
  heap: a=>{const r=[...a];const h=(arr,n,i)=>{let lg=i,l=2*i+1,rv=2*i+2;if(l<n&&arr[l]>arr[lg])lg=l;if(rv<n&&arr[rv]>arr[lg])lg=rv;if(lg!==i){[arr[i],arr[lg]]=[arr[lg],arr[i]];h(arr,n,lg);}};for(let i=Math.floor(r.length/2)-1;i>=0;i--)h(r,r.length,i);for(let i=r.length-1;i>0;i--){[r[0],r[i]]=[r[i],r[0]];h(r,i,0);}return r;}
};
const sortNames = {bubble:'Bubble Sort',selection:'Selection Sort',insertion:'Insertion Sort',quick:'Quick Sort',merge:'Merge Sort',heap:'Heap Sort'};

function doSort() {
  if(!list.length){log('⚠ បញ្ជីទទេ!','err');return;}
  const t=document.getElementById('so-type').value;
  const sorted=sorts[t](list);
  const el=document.getElementById('so-result'); el.style.display='block';
  el.innerHTML=`<div class="section-label" style="margin-bottom:8px">${sortNames[t]} — លទ្ធផល</div><div class="sort-chips">${sorted.map(v=>`<span class="chip">${v}</span>`).join('')}</div>`;
  log(`✓ ${sortNames[t]}: [${sorted.join(', ')}]`,'ok');
}

// FILE
function saveFile() {
  if(!list.length){log('⚠ បញ្ជីទទេ មិនអាចរក្សាទុក','warn');return;}
  const b=new Blob([list.join('\n')],{type:'text/plain'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='sll.txt'; a.click();
  log(`✓ បានរក្សាទុក ${list.length} ប្រអប់ ទៅ sll.txt`,'ok');
}

function loadFile(e) {
  const f=e.target.files[0]; if(!f)return;
  const r=new FileReader();
  r.onload=ev=>{
    const vals=ev.target.result.trim().split('\n').map(l=>parseFloat(l.trim())).filter(v=>!isNaN(v));
    if(!vals.length){log('⚠ រកមិនឃើញទិន្នន័យក្នុងឯកសារ','err');return;}
    list=vals;
    log(`✓ បានផ្ទុក ${list.length} ប្រអប់ ពី ${f.name}`,'ok');
    render();
  };
  r.readAsText(f);
  e.target.value='';
}

render();
log('✓ ប្រព័ន្ធ SLL ត្រៀមខ្លួនរួចជាស្រេច — ចុច 📖 ដើម្បីមើលការណែនាំ','ok');