const $=id=>document.getElementById(id);
const names=['Birthday invitation','Bake sale poster','Pizza fractions','Mia’s picnic'];
const stages=['Starting the invitation','Adding party details','Checking the invitation','Making a poster','Changing the poster','Asking about pizza','Choosing a fraction','Giving Mia a clue'];
const custom=location.hostname.endsWith('.ishawver.com');
if(custom){$('home').href='https://learn.ishawver.com/';$('play').href='https://promptville.ishawver.com/'}
$('mine').href=$('play').href+'#progress';
const roundReport=$('round-report');
const gameStats='<p><a href="'+$('play').href+'#round-stats">Open my round graphs in the game</a></p>';
let shared={}, connection='',feedNote='Showing the AI examples saved with this edition.';
function drawRounds(){
 const ai=PVCharts.recordedAI();
 const note=document.createElement('p');
 note.textContent=feedNote+' Shared human rounds come from people who chose to share in the last 28 days. AI runs can be older. Small groups and repeat scores cannot prove someone learned.';
 const opened=new Map([...roundReport.querySelectorAll('details>summary')].map(x=>[x.textContent.split(' (')[0],x.parentElement.open]));
 const personal=!custom&&PVRounds.records().some(r=>r.source==='human')?PVCharts.personal():'';
 roundReport.innerHTML=PVCharts.graphs([],ai,'Rounds finished',shared)+gameStats+personal;
 const chart=roundReport.querySelector('.round-chart');
 const [people,robots,guide,definitions]=chart.querySelectorAll(':scope > p');
 if(connection)people.textContent='Shared player counts are unavailable here.';
 const details=document.createElement('details');
 details.innerHTML='<summary>How are rounds counted?</summary>';
 details.append(note,guide,definitions);
 chart.append(details);
 for(const el of [people,robots])el.classList.add('total');
 for(const el of roundReport.querySelectorAll('details>summary')){const key=el.textContent.split(' (')[0];if(opened.has(key))el.parentElement.open=opened.get(key);}
}
drawRounds();
if(custom||location.hostname==='bluezip231.github.io'){
 fetch('https://bluezip231.github.io/play-promptville/ai-runs.json',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
 .then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{
   if(!Array.isArray(rows))return;
   const fresh=PVCharts.observations(rows.slice(-104),'ai');
   if(!fresh.length)return;
   window.PVRecordedAI=PVCharts.observations([...PVCharts.recordedAI(),...fresh],'ai');
   const dates=fresh.map(r=>r.observation.match(/\d{4}-\d{2}-\d{2}/)?.[0]).filter(Boolean).sort();
   feedNote='Includes scheduled AI checks'+(dates.length?' through '+dates.at(-1):'')+'.';
   drawRounds();
 }).catch(()=>{});
}
function render({rows,visits,humanRounds}){
 shared=humanRounds&&typeof humanRounds==='object'?humanRounds:{};
 drawRounds();
 const sum=f=>rows.reduce((n,r)=>n+(f(r)?Number(r.n):0),0);
 const turns=f=>sum(r=>r.kind==='turn'&&f(r));
 const all=visits.find(v=>v.lesson===-1)?.starts||0;
 $('status').textContent=all?'Connected · Updated '+new Date().toLocaleString():'Connected. Waiting for the first shared lesson.';
 if(!all&&!rows.length){$('report').innerHTML='<section><h2>What to try first</h2><p>Ask someone to make Biscuit’s invitation on their phone. Let them try on their own. Where do they pause? Can they fix the time without starting over?</p><p>Sharing is optional. Once someone shares a try, lesson results will appear here.</p></section>';return}
 const stalls=stages.map((name,i)=>[name,turns(r=>r.stage===i&&!r.score),turns(r=>r.stage===i)]).sort((a,b)=>b[1]-a[1]);
 const ratio=(n,d)=>d?n+' of '+d:'No tries yet';
 const line=(a,b)=>'<div class="line row"><b>'+a+'</b><span>'+b+'</span></div>';
 const box=(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>';
 const bar=(name,n,d)=>line(name,ratio(n,d))+(d?'<meter aria-label="'+name+'" min="0" max="'+d+'" value="'+n+'"></meter>':'');
 const hints=stages.map((name,i)=>{
   const pair=[0,1].map(arm=>{
     const match=r=>r.stage===i&&r.arm===arm;
     return [turns(r=>match(r)&&r.score>0),turns(match)];
   });
   if(!pair.some(([,n])=>n))return '';
   return '<h3>'+name+'</h3>'+pair.map(([n,d],j)=>bar('Hint '+(j?'B':'A'),n,d)).join('')+
     '<small>'+(pair.every(([,n])=>n>=10)?'Enough tries to guide a starting hint. Players may have needed different amounts of help.':'Too few tries to choose a shared starting hint. Each needs 10.')+'</small>';
 }).join('');
 const checks=names.map((name,i)=>bar(name,sum(r=>r.lesson===i&&r.kind==='check'&&r.score===1),sum(r=>r.lesson===i&&r.kind==='check'))).join('');
 const weeks=[...new Set(rows.map(r=>r.week))].sort().reverse();
 $('report').innerHTML='<div class="grid">'+[['Visits',all],['Lesson tries',turns(()=>true)],['Lesson goals reached',visits.reduce((n,r)=>n+(r.lesson<0?0:r.wins),0)]].map(([a,b])=>'<div class="tile">'+a+'<strong>'+b+'</strong></div>').join('')+'</div>'+
 box('Who reached the goal?',names.map((name,i)=>{const v=visits.find(x=>x.lesson===i);return line(name,v?ratio(v.wins,v.starts)+' visits':'No shared tries')+(v?'<meter aria-label="'+name+'" max="'+v.starts+'" value="'+v.wins+'"></meter>':'')}).join(''))+
 box('Where to look next',stalls[0][1]?'<p>Most stalled tries were at <b>'+stalls[0][0].toLowerCase()+'</b>. Watch someone try that step.</p>'+stalls.filter(x=>x[2]).map(([a,b,c])=>line(a,ratio(b,c)+' stalled')).join(''):'No stalled tries reported yet.')+
 box('What happened after a hint?', '<p>How often the next scored try moved forward. Compare hints within the same step. These counts alone can’t tell us which hint taught more.</p>'+(hints||'No shared tries after a hint yet.'))+
 box('Could they spot a mistake in a new example?', '<p>Correct first choices out of attempts, once per lesson per tab. This checks recognition. Someone may still need help writing their own request.</p>'+checks)+
 box('How did it feel?','<p>Rating taps for the invitation and poster. Changing a rating adds another tap.</p>'+['Confusing','Okay','Fun'].map((x,i)=>line(x,sum(r=>r.kind==='rating'&&r.score===i))).join(''))+
 box('Screen size',line('Narrower than 700 pixels',turns(r=>r.device==='small')+' tries')+line('700 pixels and up',turns(r=>r.device==='large')+' tries'))+
 box('Weeks starting Monday','<small>UTC · First and last weeks may be partial. Includes repeat tries.</small>'+weeks.map(w=>bar(w+' · tries that moved forward',turns(r=>r.week===w&&r.score>0),turns(r=>r.week===w))).join(''));
}
function unavailable(){
 connection='<p>Shared data is unavailable here.</p>';drawRounds();
 document.querySelector('h1').textContent='Game results';
 $('intro').textContent='Open a lesson to see where players got stuck.';
 $('status').textContent='Group totals aren’t connected here. Your game saves progress in this browser.';
}
if(custom||location.hostname==='127.0.0.1')fetch('/api/results',{credentials:'omit'}).then(r=>r.json()).then(render).catch(unavailable);else unavailable();
if(window.checkedRuns){
 const {day,runs}=window.checkedRuns;
 const passed=runs.filter(([, , ,outcome='passed'])=>outcome==='passed').length;
 $('tested').textContent=day+' · Birthday invitation · '+runs.length+' scripted paths checked. '+passed+' reached the diner door.';
 for(const [label,width,count,outcome='passed'] of runs){
  const p=document.createElement('p');p.className='line';
  p.textContent=label+' · '+width+' px · '+count+(count===1?' request':' requests')+' · '+outcome;$('checks').append(p);
 }
}
if(!custom){
 try{
  const data=JSON.parse(localStorage.getItem(PVPlayer.key('promptville.birthday.v1'))||'{}');
  const pizza=JSON.parse(localStorage.getItem(PVPlayer.key('promptville.pizza.v1'))||'{}');
  const wins=a=>Array.isArray(a)?a.reduce((n,v)=>n+(Number.isSafeInteger(v)?v:0),0):0;
  const scores=[false,true].map(bake=>(data.chats||[]).filter(c=>(c.story==='bake')===bake&&c.reached).length).concat(wins(pizza.counts),wins(pizza.picnicCounts));
  if(scores.some(Boolean)){
   const p=document.createElement('p');p.textContent='Goals saved in this browser, including replays';$('mine').before(p);
   names.forEach((name,i)=>{const row=document.createElement('div');row.className='line';row.textContent=name+' · '+scores[i];$('mine').before(row)});
  }
 }catch{/* The game also works with storage disabled. */}
}

$('agent').href=$('play').href+'?agent=1';
