const $=id=>document.getElementById(id);
const names=['Birthday invitation','Bake sale poster','Pizza fractions','Mia’s picnic'];
const stages=['Starting the invitation','Adding party details','Checking the invitation','Making a poster','Changing the poster','Asking about pizza','Choosing a fraction','Giving Mia a clue'];
const custom=location.hostname.endsWith('.ishawver.com');
if(custom){$('home').href='https://learn.ishawver.com/';$('play').href='https://promptville.ishawver.com/'}
$('mine').href=$('play').href+'#progress';
function render({rows,visits}){
 const sum=f=>rows.reduce((n,r)=>n+(f(r)?Number(r.n):0),0);
 const turns=f=>sum(r=>r.kind==='turn'&&f(r));
 const all=visits.find(v=>v.lesson===-1)?.starts||0;
 $('status').textContent=all?'Connected · Updated '+new Date().toLocaleString():'Connected. Waiting for the first shared lesson.';
 const stalls=stages.map((name,i)=>[name,turns(r=>r.stage===i&&!r.score),turns(r=>r.stage===i)]).sort((a,b)=>b[1]-a[1]);
 const ratio=(n,d)=>d?n+' of '+d:'No tries yet';
 const line=(a,b)=>'<div class="line row"><b>'+a+'</b><span>'+b+'</span></div>';
 const box=(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>';
 const hint=arm=>{const f=r=>r.arm>=0&&(arm==null||arm===r.arm);return ratio(turns(r=>f(r)&&r.score),turns(f))};
 const weeks=[...new Set(rows.map(r=>r.week))].sort().reverse();
 $('report').innerHTML='<div class="grid">'+[['Visits',all],['Lesson tries',turns(()=>true)],['Goals reached',visits.reduce((n,r)=>n+(r.lesson<0?0:r.wins),0)]].map(([a,b])=>'<div class="tile">'+a+'<strong>'+b+'</strong></div>').join('')+'</div>'+
 box('Who reached the goal?',names.map((name,i)=>{const v=visits.find(x=>x.lesson===i);return line(name,v?ratio(v.wins,v.starts)+' visits':'No shared tries')+(v?'<meter aria-label="'+name+'" max="'+v.starts+'" value="'+v.wins+'"></meter>':'')}).join(''))+
 box('Where to look next',stalls[0][1]?'<p>Most stalled tries were at <b>'+stalls[0][0].toLowerCase()+'</b>. Watch someone try that step.</p>'+stalls.filter(x=>x[2]).map(([a,b,c])=>line(a,ratio(b,c)+' stalled')).join(''):'No stalled tries reported yet.')+
 box('Did the next scored try improve?',line('Hint A',hint(0))+line('Hint B',hint(1))+'<small>Each step has two hints. Once both have ten scored tries at a step, the game can start new volunteers with the more successful one. It then adapts locally.</small>')+
 box('Could they spot a mistake in a new example?',line('Correct first choice',ratio(sum(r=>r.kind==='check'&&r.score),sum(r=>r.kind==='check'))))+
 box('How did it feel?','<p>Rating taps for the invitation and poster. Changing a rating adds another tap.</p>'+['Confusing','Okay','Fun'].map((x,i)=>line(x,sum(r=>r.kind==='rating'&&r.score===i))).join(''))+
 box('Screen size',line('Narrower than 700 pixels',turns(r=>r.device==='small')+' tries')+line('Wider screens',turns(r=>r.device==='large')+' tries'))+
 box('Weeks starting Monday','<small>UTC · First and last weeks may be partial.</small>'+weeks.map(w=>line(w,turns(r=>r.week===w)+' tries · '+turns(r=>r.week===w&&r.score===2)+' goal matches including repeats')).join(''));
}
function unavailable(){
 document.querySelector('h1').textContent='Your progress and game tests';
 $('intro').textContent='See what you’ve finished and how the game held up when we tried different ways of asking for help.';
 $('status').textContent='Group totals aren’t connected here. Your game saves progress in this browser.';
}
if(custom||location.hostname==='127.0.0.1')fetch('/api/results',{credentials:'omit'}).then(r=>r.json()).then(render).catch(unavailable);else unavailable();
if(window.checkedRuns){
 const {day,runs}=window.checkedRuns;
 $('tested').textContent=day+' · Birthday invitation · '+runs.length+' scripted browser paths reached the diner door.';
 for(const [label,width,count] of runs){
  const p=document.createElement('p');p.className='line';
  p.textContent=label+' · '+width+' px · '+count+(count===1?' request':' requests');$('checks').append(p);
 }
}
if(!custom){
 try{
  const data=JSON.parse(localStorage.getItem('promptville.birthday.v1')||'{}');
  const pizza=JSON.parse(localStorage.getItem('promptville.pizza.v1')||'{}');
  const wins=a=>Array.isArray(a)?a.reduce((n,v)=>n+(Number.isSafeInteger(v)?v:0),0):0;
  const scores=[false,true].map(bake=>(data.chats||[]).filter(c=>(c.story==='bake')===bake&&c.reached).length).concat(wins(pizza.counts),wins(pizza.picnicCounts));
  if(scores.some(Boolean)){
   const p=document.createElement('p');p.textContent='Goals saved in this browser, including replays';$('mine').before(p);
   names.forEach((name,i)=>{const row=document.createElement('div');row.className='line';row.textContent=name+' · '+scores[i];$('mine').before(row)});
  }
 }catch{/* The game also works with storage disabled. */}
}

$('agent').href=$('play').href+'?agent=1';
