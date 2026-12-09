// A player starts this separately from optional gameplay statistics.
window.PVFeedback=(()=>{
 const online=!window.PromptvilleOffline && ['promptville.ishawver.com','127.0.0.1'].includes(location.hostname);
 const names={birthday:'Birthday invitation',bake:'Bake sale poster',pizza:'Pizza fractions',picnic:'Mia’s picnic',general:'The game'};
 const topics={instructions:'I wasn’t sure what to do',reading:'Something was hard to read',reply:'The reply didn’t make sense',bug:'Something didn’t work',idea:'I have an idea'};
 function open(show,lesson,topic='idea',note=''){
  if(!Object.hasOwn(names,lesson))lesson='general';
  const options=(map,v)=>Object.entries(map).map(([key,label])=>'<option value="'+key+'" '+(v===key?'selected':'')+'>'+label+'</option>').join('');
  show('Tell Isaiah what you think','<div id="suggest"><label>Which part?<select id="suggest-game">'+options(names,lesson)+'</select></label><label>What happened?<select id="suggest-topic">'+options(topics,topic)+'</select></label><label>What would make it better? (optional)<textarea rows="3" maxlength="400" id="suggest-note"></textarea></label><small>Please leave out names and personal details.</small><p>'+(online?'Send just these answers privately to Isaiah. Your practice chat stays here. Notes are removed after 28 days at the next daily cleanup.':'You can copy your answers and send them to the person who shared the game. Nothing is sent automatically.')+'</p>'+(online?'<button id="suggest-send" type="button">Send to Isaiah</button>':'')+' <button class="plain" type="button" id="suggest-copy">Copy my feedback</button><p role="status" id="suggest-status"></p><button class="plain" data-action="close">Back to my game</button></div>');
  const el=id=>document.getElementById('suggest-'+id),status=t=>{el('status').textContent=t};
  el('note').value=note;
  let previous='',id='';
  const fields=()=>({lesson:el('game').value,topic:el('topic').value,note:el('note').value.trim()});
  el('copy').onclick=async()=>{
   const x=fields(),text=['Promptville',names[x.lesson],topics[x.topic],x.note].filter(Boolean).join(' — ');
   try{await navigator.clipboard.writeText(text);status('Copied. You can paste this into a message.')}
   catch{const box=document.createElement('textarea');box.value=text;box.readOnly=true;box.setAttribute('aria-label','Select and copy this feedback');el('status').replaceChildren(box);box.select()}
  };
  if(online)el('send').onclick=async()=>{
   const x=fields(),key=JSON.stringify(x),button=el('send'),out=el('status');
   if(previous!==key){id=crypto.randomUUID().replaceAll('-','');previous=key}
   const controls=[button,el('game'),el('topic'),el('note')];
   controls.forEach(c=>c.disabled=true);out.textContent='Sending…';
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
   try{
    const r=await fetch('/api/feedback',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,...x}),signal:abort.signal});
    if(!r.ok||!(await r.json()).received)throw Error();
    button.textContent='Sent';out.textContent='Thank you! Isaiah received your feedback.';
   }catch{controls.forEach(c=>c.disabled=false);out.textContent='I couldn’t confirm delivery. Try again or copy your feedback.'}
   finally{clearTimeout(timer)}
  };
 }
 return {open};
})();
