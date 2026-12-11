import {steps,filters,sample,starter,runWorkflow} from './bulletin-runner.js';
const $=id=>document.getElementById(id);
const savedKey='bulletin.workflow.v1';
const phone=matchMedia('(max-width:640px)');
let graph=starter(), events=sample, source='Haven’s fictional schedule · December 14–20', armed=null, revision=0;
const el=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item};
const button=(name,action)=>{const b=el('button',name);b.onclick=action;return b};
const say=text=>{$('message').textContent=text};
function validLayout(g){
  return g?.version===1&&Array.isArray(g.nodes)&&g.nodes.length<=3&&Array.isArray(g.edges)&&g.edges.length<=2&&
    g.nodes.every(n=>n&&Object.hasOwn(steps,n.type)&&typeof n.id==='string'&&/^[\w-]{1,40}$/.test(n.id)&&Number.isFinite(n.x)&&Number.isFinite(n.y))&&
    new Set(g.nodes.map(n=>n.type)).size===g.nodes.length&&new Set(g.nodes.map(n=>n.id)).size===g.nodes.length&&
    g.edges.every(e=>Array.isArray(e)&&e.length===2&&e.every(id=>g.nodes.some(n=>n.id===id)));
}
try{
  const raw=localStorage.getItem(savedKey);
  if(raw){const g=JSON.parse(raw);if(!validLayout(g))throw Error();graph=g;$('saved').textContent='Reopened on this device'}
}catch{say('Could not reopen the saved layout. Showing the example.')}
if(location.hash==='#board'){
  try{const data=JSON.parse(sessionStorage.getItem('bulletin.selected'));if(!Array.isArray(data?.events))throw Error();events=data.events;source='Selected events from your community bulletin'}
  catch{say('The selected bulletin is unavailable. Showing the sample schedule.')}
}
function save(){try{localStorage.setItem(savedKey,JSON.stringify(graph));$('saved').textContent='Layout saved on this device'}catch{$('saved').textContent='Layout could not be saved'}}
const edits=[];
let savedLayout=JSON.stringify(graph);
let copyText='';
function recordEdit(){
  const next=JSON.stringify(graph);
  if(next===savedLayout)return;
  edits.push(savedLayout);
  if(edits.length>20)edits.shift();
  savedLayout=next;
  $('undo').disabled=false;
}
function clearResults(){
  revision++;copyText='';$('copy-status').textContent='';$('output').replaceChildren();
  $('engine').textContent='';$('result').hidden=true;$('run').textContent='▶ Run workflow';
}
$('undo').onclick=()=>{
  if(!edits.length)return;
  savedLayout=edits.pop();graph=JSON.parse(savedLayout);armed=null;
  $('undo').disabled=!edits.length;save();clearResults();render();say('Previous layout restored.');
};

function changed(){recordEdit();save();clearResults();render()}
function point(n){
  if(!phone.matches)return [n.x,n.y];
  return [n.mx??(n.type==='filter'?78:8),n.my??({read:4,filter:48,draft:95}[n.type])];
}
const clamp=v=>Math.max(0,Math.min(100,v));
function position(card,n){
  const [x,y]=point(n);
  card.style.left=clamp(x)/100*Math.max(0,$('canvas').clientWidth-card.offsetWidth)+'px';
  card.style.top=clamp(y)/100*Math.max(0,$('canvas').clientHeight-card.offsetHeight)+'px';
}
function layout(){
  for(const n of graph.nodes)position(document.getElementById('card-'+n.id),n);
  const svg=$('wires');svg.replaceChildren();
  for(const [a,b] of graph.edges){
    const ca=document.getElementById('card-'+a), cb=document.getElementById('card-'+b);
    const vertical=phone.matches, x1=ca.offsetLeft+ca.offsetWidth*(vertical ? 0.5 : 1),x2=cb.offsetLeft+cb.offsetWidth*(vertical ? 0.5 : 0);
    const y1=ca.offsetTop+ca.offsetHeight*(vertical?1:.5),y2=cb.offsetTop+cb.offsetHeight*(vertical?0:.5);
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    const bend=vertical?(y1+y2)/2:(x1+x2)/2;
    p.setAttribute('d','M '+x1+' '+y1+' C '+(vertical?[x1,bend,x2,bend]:[bend,y1,bend,y2]).join(' ')+' '+x2+' '+y2);svg.append(p);
  }
}
function move(n,x,y){
  const [kx,ky]=phone.matches?['mx','my']:['x','y'];n[kx]=clamp(x);n[ky]=clamp(y);
}
function connect(from,to){
  if(!from){say('Choose Out on the previous card first.');return}
  if(from===to){say('Choose a different card.');return}
  if(graph.edges.some(([a,b])=>a===from||b===to)){say('Disconnect the existing link first.');return}
  graph.edges.push([from,to]);armed=null;say('Steps connected.');changed();
}
function wireDrag(out,n){
  let dragged=false;
  out.onpointerdown=e=>{
    if(e.button!==0)return;
    dragged=false;let trail=null;
    const box=$('canvas').getBoundingClientRect(), startX=e.clientX, startY=e.clientY;
    out.setPointerCapture(e.pointerId);
    out.onpointermove=m=>{
      if(!dragged && Math.hypot(m.clientX-startX,m.clientY-startY)<5)return;
      dragged=true;
      if(!trail){
        trail=document.createElementNS('http://www.w3.org/2000/svg','path');
        trail.classList.add('trail');$('wires').append(trail);
      }
      trail.setAttribute('d','M '+(startX-box.left)+' '+(startY-box.top)+' L '+(m.clientX-box.left)+' '+(m.clientY-box.top));
    };
    out.onpointerup=m=>{
      if(!dragged)return;
      const input=document.elementFromPoint(m.clientX,m.clientY)?.closest('[data-input]');
      if(input)connect(n.id,input.dataset.input);
      else say('Drop the line on the In button of the next card.');
      trail?.remove();
    };
    out.onlostpointercapture=()=>{trail?.remove();out.onpointermove=null;out.onpointerup=null};
  };
  out.onclick=()=>{
    if(dragged){dragged=false;return}
    armed=armed===n.id?null:n.id;render();say(armed?'Now choose In on the next card.':'Connection canceled.');
  };
}
function makeCard(n){
  const c=el('div','');c.className='card';c.dataset.type=n.type;c.id='card-'+n.id;
  const handle=el('button',steps[n.type]);handle.className='handle';handle.title='Drag to move, or use the arrow keys';c.append(handle);
  handle.onkeydown=e=>{const delta={ArrowRight:[4,0],ArrowLeft:[-4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(delta){e.preventDefault();const [x,y]=point(n);move(n,x+delta[0],y+delta[1]);layout();recordEdit();save()}};
  handle.onpointerdown=e=>{
    if(e.button!==0)return;
    handle.setPointerCapture(e.pointerId);const [x,y]=point(n),startX=e.clientX,startY=e.clientY;
    handle.onpointermove=m=>{move(n,x+(m.clientX-startX)*100/Math.max(1,$('canvas').clientWidth-c.offsetWidth),y+(m.clientY-startY)*100/Math.max(1,$('canvas').clientHeight-c.offsetHeight));layout()};
    handle.onlostpointercapture=()=>{handle.onpointermove=null;recordEdit();save()};
  };
  if(n.type==='filter'){
    const s=el('select','');s.setAttribute('aria-label','Which events to include');
    for(const [value,label] of Object.entries(filters)){const o=el('option',label);o.value=value;s.append(o)}
    s.value=n.mode;s.onchange=()=>{n.mode=s.value;recordEdit();save();clearResults()};c.append(s);
  }
  const ports=el('div','');ports.className='ports';c.append(ports);
  if(n.type!=='read'){
    const input=button('In',()=>connect(armed,n.id));input.dataset.input=n.id;ports.append(input);
  }
  if(n.type!=='draft'){
    const out=el('button','Out');out.className=armed===n.id?'wire-out armed':'wire-out';
    out.setAttribute('aria-pressed',String(armed===n.id));wireDrag(out,n);ports.append(out);
  }
  const remove=button('×',()=>{graph.nodes=graph.nodes.filter(v=>v.id!==n.id);graph.edges=graph.edges.filter(e=>!e.includes(n.id));armed=null;say('Step removed. Use Add step to put it back.');changed()});
  remove.className='remove';remove.setAttribute('aria-label','Remove '+steps[n.type]);ports.append(remove);return c;
}
function render(){
  $('cards').replaceChildren(...graph.nodes.map(makeCard));$('connections').replaceChildren();
  for(const edge of graph.edges){
    const [a,b]=edge.map(id=>steps[graph.nodes.find(n=>n.id===id).type]);
    const row=el('div','');row.className='links';row.append(el('span',a+' → '+b),button('Disconnect',()=>{graph.edges=graph.edges.filter(e=>e!==edge);armed=null;say('Link removed.');changed()}));
    $('connections').append(row);
  }
  const picker=$('kind');
  for(const option of picker.options)option.disabled=graph.nodes.some(n=>n.type===option.value);
  const available=Array.from(picker.options).filter(option=>!option.disabled);
  picker.disabled=$('add').disabled=!available.length;
  if(available.length&&picker.selectedOptions[0]?.disabled)picker.value=available[0].value;
  $('count').textContent=events.length+' events';$('source').textContent=source;layout();
}
$('add').onclick=()=>{const type=$('kind').value;if(graph.nodes.some(n=>n.type===type)){say('That step is already on the canvas.');return}
 const node={...starter().nodes.find(n=>n.type===type)};
 while(graph.nodes.some(n=>n.id===node.id))node.id=crypto.randomUUID();
 graph.nodes.push(node);say('Step added. Connect it using Out and In.');changed()};
$('reset').onclick=()=>{graph=starter();armed=null;say('Example connections restored.');changed()};
$('sample').onclick=()=>{events=sample;source='Haven’s fictional schedule · December 14–20';say('Sample schedule loaded.');clearResults();render()};
$('file').onchange=async()=>{
  const file=$('file').files[0];if(!file)return;
  try{if(file.size>128*1024)throw Error('Choose a file smaller than 128 KB.');const data=JSON.parse(await file.text());
    if(!Array.isArray(data?.events)||data.events.length>200)throw Error('Choose a bulletin JSON with up to 200 events.');
    if(data.graph&&!validLayout(data.graph))throw Error('The workflow layout could not be read.');
    if($('remote'))$('remote').checked=false;
    if(data.graph){graph=data.graph;armed=null;edits.length=0;savedLayout=JSON.stringify(graph);$('undo').disabled=true;save()}
    events=data.events;source='Opened from '+file.name;say('File opened.');clearResults();render()
  }catch(e){say(e instanceof SyntaxError?'That file is not valid JSON.':e.message)}finally{$('file').value=''}
};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({graph,events},null,2)],{type:'application/json'}));
  const a=el('a','');a.href=url;a.download='bulletin-workflow.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const printedDay=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
function eventTime(date,time){
  const [hour,minute]=time.split(':');
  return printedDay.format(new Date(date+'T12:00:00Z'))+' at '+(+hour%12||12)+':'+minute+(+hour>=12?' PM':' AM');
}
function makeNotice(result){
  const mode=graph.nodes.find(n=>n.type==='filter')?.mode??'all';
  const title={all:'All events in this schedule',changed:'Changes only',canceled:'Cancellations only'}[mode];
  const listed=result.trace.at(-1).input;
  const paper=el('article','');paper.className='draft notice';
  paper.append(el('h3',title));paper.firstChild.className='notice-title';
  const scheduleDates=events.map(e=>e.date).sort();
  const dateRange=scheduleDates.length?[scheduleDates[0],scheduleDates.at(-1)].filter((v,i,a)=>!i||v!==a[0]).join(' to '):'';
  const period=events===sample?'Sample week · December 14–20, 2026':dateRange?'Source event dates · '+dateRange:'Empty schedule';
  const meta=el('p',period+' · '+listed.length+' of '+events.length+' events');meta.className='notice-meta';paper.append(meta);
  const list=el('ul','');list.className='event-list';paper.append(list);
  for(const e of listed){
    const status=e.status==='Canceled'?'Canceled':e.movedFrom?'Moved':'Scheduled';
    const item=el('li','');item.className='notice-event';
    const name=el('h4',(e.sample?'[Sample] ':'')+e.title+' — ');
    const tag=el('span',status);tag.className='event-status '+status.toLowerCase();name.append(tag);
    item.append(name,el('p',eventTime(e.date,e.time)));
    if(e.movedFrom)item.append(el('p','Originally '+eventTime(...e.movedFrom.split(' '))));
    if(e.place)item.append(el('p',e.place));
    if(e.notes)item.append(el('p',e.notes));
    list.append(item);
  }
  if(!listed.length)paper.append(el('p',result.draft));
  const stamp=el('p','Draft prepared '+new Date().toLocaleString());stamp.className='prepared';paper.append(stamp);
  copyText=[title,meta.textContent,result.draft,stamp.textContent].join('\n\n');
  return paper;
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(copyText);$('copy-status').textContent='Bulletin copied.'}
  catch{const range=document.createRange();range.selectNodeContents($('output').querySelector('.notice'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    $('copy-status').textContent='Bulletin selected. Use your device’s Copy command.'}
};
$('print').onclick=()=>window.print();
$('edit').onclick=()=>{const target=document.querySelector('.card select')||$('canvas-title');target.focus();target.scrollIntoView({block:'center'})};
function show(result,engine){
  $('output').replaceChildren();$('result').hidden=false;$('engine').textContent=engine;
  $('run').textContent='▶ Run workflow';$('result-title').textContent=result.ok?'Bulletin draft':'Workflow needs attention';
  $('copy').hidden=$('print').hidden=!result.ok;
  if(result.ok)$('output').append(makeNotice(result));
  else{const message=el('p',result.error);message.className='draft';$('output').append(message)}
  for(const [i,step] of result.trace.entries()){
    const row=el('details','');
    let outcome='stopped';
    if(!step.error){
      if(step.id===graph.nodes.find(n=>n.type==='filter')?.id)outcome=step.output.length+' of '+step.input.length+' included';
      else if(Array.isArray(step.output))outcome=step.output.length+' read';
      else outcome='draft ready';
    }
    row.append(el('summary',(i+1)+'. '+step.step+' · '+outcome));
    if(!step.error && Array.isArray(step.output)){
      const names=step.output.slice(0,3).map(e=>e.title).join(', ');
      row.append(el('p',step.output.length+' '+(step.output.length===1?'event':'events')+(names?' · '+names:'')+(step.output.length>3?'…':'')));
    }
    if(step.error)row.append(el('p',step.error));else for(const key of ['input','output'])row.append(el('strong',key==='input'?'Input':'Output'),el('pre',typeof step[key]==='string'?step[key]:JSON.stringify(step[key],null,2)));
    $('output').append(row);
  }
  $('result-title').focus({preventScroll:true});$('result').scrollIntoView({block:'start'});
}
$('run').onclick=async()=>{
  const run=++revision; say('');$('copy-status').textContent='';
  if(!$('remote')?.checked){show(runWorkflow(graph,events),'On this device');return}
  $('result').hidden=true;$('output').replaceChildren();$('run').textContent='Running…';
  try{const response=await fetch('/api/bulletin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({graph,events})});
    const result=await response.json();if(!Array.isArray(result.trace)){if(result.error&&run===revision){show({ok:false,error:result.error,trace:[]},'Server response');return}throw Error()}if(run===revision)show(result,'On Isaiah’s server');
  }catch{if(run===revision)show({ok:false,error:'The server could not finish this run. Turn off server execution to try on this device.',trace:[]},'Server unavailable')}
};
if(location.hostname==='learn.ishawver.com'||location.hostname==='127.0.0.1'){
  fetch('/api/bulletin').then(async r=>{if(!r.ok||!(await r.json()).bulletinRunner)return;
    const label=el('label',' Run on Isaiah’s server (sends the selected schedule)');const box=el('input','');box.type='checkbox';box.id='remote';box.checked=events===sample;box.onchange=clearResults;label.prepend(box);$('source').after(label);
  }).catch(()=>{});
}
new ResizeObserver(layout).observe($('canvas'));render();
