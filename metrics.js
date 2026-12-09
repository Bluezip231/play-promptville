// A visit lasts one tab. Only fixed categories can leave the game.
(()=>{
 if(window.PromptvilleOffline || !['promptville.ishawver.com','127.0.0.1'].includes(location.hostname) || navigator.webdriver || location.search.includes('agent'))return;
 const key=window.PVPlayer?.key('pv.share.tab') || 'pv.share.tab',token=()=>crypto.randomUUID().replaceAll('-','');
 let visit='',prior=[],failed=false;
 try{visit=sessionStorage.getItem(key)||''}catch{}
 function refresh(){
  const enabled=!!visit;
  document.querySelectorAll('[data-sharing]').forEach(el=>{
   el.textContent=enabled?'Stop sharing this visit':'Share this visit';
   el.setAttribute('aria-pressed',String(enabled));
  });
  document.querySelectorAll('[data-share-status]').forEach(el=>el.textContent=enabled?(failed?'Some results could not be sent. You can keep playing.':'Sharing is on for this tab.'):'Sharing is off.');
 }
 function load(){
  fetch('/api/results',{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json()).then(x=>{if(visit&&Array.isArray(x.rows))prior=x.rows}).catch(()=>{});
 }
 if(visit)load();
 function ui(){return '<details style="padding:10px;text-align:left;font-size:1rem;line-height:1.5"><summary style="cursor:pointer;padding:12px">Help improve the game (optional)</summary><p>Playing yourself? Share how each try went, hints, ratings, practice choices and screen size group. New rounds also share difficulty, step counts, completion and first-try results on repeat play. This helps us pick hints. Totals are public. Your words stay here.</p><p>We use a random tab code. Reports expire after 28 days and daily cleanup. Stop anytime to end future sharing. Please leave this off for automated tests.</p><button type="button" data-sharing class="plain">Share this visit</button><p role="status" data-share-status></p></details>'}
 const start=document.querySelector('[data-action="watch-birthday"]');
 start?.insertAdjacentHTML('afterend',ui());refresh();
 document.addEventListener('toggle',refresh,true);
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-sharing]'))return;
  visit=visit?'':token();failed=false;prior=[];
  try{if(visit)sessionStorage.setItem(key,visit);else sessionStorage.removeItem(key)}catch{}
  if(visit)load();refresh();
 },true);
 window.PVShare={ui,currentVisit:()=>visit,round(r){
  if(!visit || r.shareVisit!==visit || r.source!=='human')return;
  const body=JSON.stringify({id:r.id,visit,revision:r.revision,game:r.game,level:r.level,source:'human',
    first:r.first,baseline:r.baseline??null,done:r.done,steps:r.steps});
  fetch('/api/round',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body})
    .then(res=>{if(!res.ok)throw Error()}).catch(()=>{failed=true;refresh()});
 },send(stage,kind,score,arm=-1){
  if(!visit)return;
  const body=JSON.stringify({id:token(),visit,device:innerWidth<700?'small':'large',stage,kind,score,arm});
  fetch('/api/play',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body}).then(async r=>{if(!r.ok||!(await r.json()).added)throw Error()}).catch(()=>{failed=true;refresh()});
 },first(stage){
  // Community evidence only picks the first hint. Local exploration then takes over.
  const a=[[0,0],[0,0]];
  for(const r of prior)if(r.kind==='turn'&&r.stage===stage&&a[r.arm]){a[r.arm][0]+=r.n;if(r.score)a[r.arm][1]+=r.n}
  return a.every(([n])=>n>=10)&&a[1][1]/a[1][0]>a[0][1]/a[0][0]?1:0;
 }};
})();
